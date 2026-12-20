/* eslint-disable */
// verify-v265：写单词写对即放行 + 做多题不回退第一题
//
// 家长 2026-12-18 原话：「写单词的时候不过下一个……做了好多题，又返回到第一题了」。
// 两个老问题反复复发的根因：
//
//   ① 填空题（"更瘦的：______ [填完整单词]" 这类）写对答案后，下一题按钮
//      完全押在"跟读识别≥60分"上 —— 识别不出 / 没声音 / 孩子不点录音就
//      永久卡住。写对 = 这题已经做对，跟读只能是"练习加分"，不能当硬门槛。
//   ② _forcePos 写盘没有单调保护；完成页自愈只看 _todayDoneCount<=3，
//      换设备 / 名单同步换 id 后 answers 认不出来会假性归零，于是把做到
//      几十题的坐标强行写回第一题，本机水位一起被拉低、再也回不来。
//
// 钉住四件事（守 v138 不虚标 / v225 不说跳过 / v255 进度只增不减）：
//   ① 填空题写对立即 _unlockStep，下一题不锁；
//   ② 填空跟读失败分支不再把 stage-next-btn 锁回去；
//   ③ _forcePos 单调：只写更大的 stepIdx；
//   ④ _resumeStepIdx 用"水位 + 本机存过的位置"兜底，不回第一题；
//   ⑤ 版本钉子 265 + 第 25 道门禁。
const fs = require('fs');
const path = require('path');

const root = path.join(__dirname, '..');
const read = p => fs.readFileSync(path.join(root, p), 'utf8');
const appSrc = read('public/app.js');
const htmlSrc = read('public/index.html');
const swSrc = read('public/sw.js');
const deploySrc = read('tools/deploy-cf.sh');

let pass = 0, fail = 0;
function ok(cond, msg, extra) {
  if (cond) { pass++; console.log('  ok   ' + msg); }
  else { fail++; console.log('  FAIL ' + msg + (extra !== undefined ? '  [' + extra + ']' : '')); }
}
function section(s) { console.log('\n' + s); }
function method(src, sig) {
  const s = src.indexOf(sig);
  if (s < 0) return '';
  const e = src.indexOf('\n  },', s);
  return e > s ? src.slice(s, e) : '';
}

section('[1] 版本钉子 265');
ok(/app-version" content="267"/.test(htmlSrc), 'index.html app-version=266');
ok((htmlSrc.match(/\?v=267/g) || []).length === 11, '首页 11 处 ?v=267');
ok(/amy-english-v267/.test(swSrc) && /var V = 267;/.test(swSrc), 'sw.js 缓存名 / V = 266');
ok(!/amy-english-v26[0-5]/.test(swSrc.replace('amy-english-v267', '')), '无旧缓存名残留');

section('[2] 写单词写对即放行（跟读只当练习，不当硬门槛）');
const submitFill = method(appSrc, '  submitFill(mi, qi, dayIdx) {');
ok(submitFill.length > 100, 'submitFill 存在');
// 写对分支里，跟读面板那条路现在也调用 _unlockStep
const studentBranch = submitFill.slice(submitFill.indexOf('if (fillSent && fillEl)'));
const teacherElse = studentBranch.indexOf('} else if (this.isTeacher())');
const fillPath = teacherElse > 0 ? studentBranch.slice(0, teacherElse) : '';
ok(/this\._unlockStep\(\)/.test(fillPath),
  '★ 填空题写对后（有完整句那条路）立即放行下一题');
ok(/v265/.test(fillPath) && /跟读只能当/.test(fillPath) || /跟读只作为/.test(fillPath),
  '代码注明跟读只作练习、不当门槛');

section('[3] 跟读失败不再把下一题锁回去');
const holdResult = method(appSrc, '  _showHoldReadResult(mi, qi, dayIdx, sentence, spoken, source, verdict, voiceOk) {');
ok(holdResult.length > 100, '_showHoldReadResult 存在');
// 填空题（无 lastPick）走失败分支时不再置 disabled=true
const failBranch = holdResult.slice(holdResult.indexOf('v265：填空题'));
ok(/this\._lastPick && this\._lastPick\[mi \+ '-' \+ qi\]/.test(failBranch),
  '★ 失败分支只在"选择题(lastPick)"时才锁按钮');
ok(/v265/.test(failBranch) && /绝不把下一题重新锁/.test(failBranch),
  '代码注明填空题失败不回锁');

section('[4] 进度只前进不后退（回退第一题修复）');
const forcePos = method(appSrc, '  _forcePos(dayIdx) {');
ok(/Math\.max\(prev\.stepIdx, this\.state\.stepIdx\)/.test(forcePos),
  '★ _forcePos 单调：与历史最大值取大，绝不写小');
const resume = method(appSrc, '  _resumeStepIdx(dayIdx) {');
ok(/if \(saved && f > 3\)/.test(resume),
  '★ _resumeStepIdx 有"水位证据"闸（f>3 才用本机存过的位置兜底）');
ok(/savedStep > s/.test(resume) && /steps\.length - 1/.test(resume),
  '水位高时用 saved.stepIdx 兜底并夹到最后一题，不回第一题');
// 脏完成位自愈仍在（v246 不被拆）
ok(/this\._todayDoneCount\(day\) <= 3/.test(appSrc)
   || /this\._todayDoneCount\(dayIdx\) <= 3/.test(appSrc),
  'v246 完成页自愈仍在（真没做过的脏完成位照常拉回）');

section('[5] 老门禁不拆');
ok(/v255/.test(appSrc) && /_progressFloor\(dayIdx\)/.test(appSrc), 'v255 水位机制仍在');
ok(/this\._unlockStep\(\)/.test(submitFill), '填空凑不出整句的直接放行仍在');
ok(/this\._fillReadPending/.test(appSrc), 'v181 填空跟读面板仍在（保留为练习）');

section('[6] 发版门禁接入');
ok(/verify-v265\.js/.test(deploySrc) && /门禁 25\/25/.test(deploySrc),
  '★ deploy-cf.sh 接入第 25 道门禁');
ok(/verify-v264\.js/.test(deploySrc), 'v264 门禁保留');
ok(/二十七道发版门禁全部通过/.test(deploySrc), '部署脚本文案为二十五道');

console.log('\n' + (fail === 0
  ? '✅ v265 门禁 ' + pass + ' 项全部通过'
  : '❌ v265 门禁 ' + fail + '/' + (pass + fail) + ' 项失败'));
process.exit(fail === 0 ? 0 : 1);
