/* eslint-disable */
// smoke-online：部署后拿线上真实数据冒烟（不是静态代码检查）。
//
// 起因：v268/v269 全过了 29 道静态门禁，线上 /api/checkins?class= 却稳定 500，
// 老师端打卡监控全班显示"没打卡"。静态门禁验不出拼错的 SQL 和数据形状，
// 所以每次发版成功后必须用真实班级数据打一次，不通过就报错（部署本身已成功）。
//
// 用法：node tools/smoke-online.js [baseUrl]
const https = require('https');

const BASE = process.argv[2] || 'https://amyeng.top';
const CLASS = '少儿英语A班';
const WEEK = 12;   // 2026-12-21~27 这一周（后台 week_idx 从 0 起算）

function get(path, timeoutMs) {
  return new Promise((resolve, reject) => {
    const req = https.get(BASE + path, { headers: { 'Cache-Control': 'no-store' } }, res => {
      let buf = '';
      res.setEncoding('utf8');
      res.on('data', d => { buf += d; });
      res.on('end', () => {
        let data = null;
        try { data = JSON.parse(buf); } catch (e) { /* 下面按原样报错 */ }
        resolve({ status: res.statusCode, data, raw: buf.slice(0, 300) });
      });
    });
    req.setTimeout(timeoutMs || 20000, () => req.destroy(new Error('timeout')));
    req.on('error', reject);
  });
}

async function retry(path, times) {
  let last;
  for (let i = 0; i < times; i++) {
    try { return await get(path); } catch (e) { last = e; }
  }
  throw last;
}

(async () => {
  let bad = 0;
  const health = await retry('/api/health', 2);
  if (health.status === 200 && health.data && health.data.ok === true) {
    console.log('  ok   /api/health → {"ok":true}');
  } else { bad++; console.log('  FAIL /api/health →', health.status, health.raw); }

  const url = '/api/checkins?class=' + encodeURIComponent(CLASS) + '&week=' + WEEK;
  const r = await retry(url, 3);
  const d = r.data || {};
  if (r.status === 200 && !d.error && Array.isArray(d.rows)) {
    console.log('  ok   ' + url + ' → HTTP 200，rows ' + d.rows.length + ' 条');
    if (d.rows.length === 0) { bad++; console.log('  FAIL 返回 0 行，打卡监控仍是空的'); }
    const days = [...new Set(d.rows.map(x => x.day_idx))].sort();
    const names = [...new Set(d.rows.map(x => x.student_name))];
    const done = d.rows.filter(x => x.done).length;
    console.log('       覆盖天数 ' + days.join(',') + ' ｜ 学生 ' + names.length + ' 人 ｜ 已打卡 ' + done + ' 格');
  } else {
    bad++;
    console.log('  FAIL 按班查打卡 →', r.status, JSON.stringify(d).slice(0, 300), r.raw);
  }

  if (bad) { console.log('\n❌ 线上真实数据冒烟未通过（' + bad + ' 项）'); process.exit(1); }
  console.log('\n✅ 线上真实数据冒烟通过：老师端打卡监控能读到真实数据');
})().catch(e => { console.log('\n❌ 线上冒烟请求失败：' + (e && e.message || e)); process.exit(1); });
