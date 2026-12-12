#!/usr/bin/env python3
# -*- coding: utf-8 -*-
"""
打卡记录自动自查归位脚本（严格不虚标）

问题背景：
  孩子换设备/浏览器后，打卡记录会写到"旧设备号"下，而老师端监控按"名单号"查，
  于是显示"没更新"。实际孩子做了，只是记录散落在另一个 student_id 下。

本脚本做什么：
  1. 读 A 班正式名单（姓名 -> 名单号/电话）。
  2. 从线上按班级拉最近 N 周全部真实打卡记录。
  3. 按 student_name 归并：对每个学生每一天，找出"最佳真实记录"
     （评分 = (done, answered, updated_at)，越大越完整）。
  4. 如果名单号下该天缺失、或比最佳记录弱 -> 把最佳记录按名单号上报归位。

铁律（不可违反）：
  - 只搬运线上已经真实存在的记录，绝不凭空造 done / 凑数。
  - done/answered/total/finish_time/correct_rate 全部照抄真实记录，不把 partial 标成 full。
  - 后端 /api/checkins/report 本身有 MAX(只增不减) 合并保护，重复/历史上报都安全。
  - 名单号下已有更强记录时跳过（幂等）。

用法：
  python auto_reconcile_checkins.py            # 自查 + 归位（默认最近 2 周）
  python auto_reconcile_checkins.py --dry-run  # 只打印计划，不写入
  python auto_reconcile_checkins.py --weeks 4  # 覆盖最近 4 周
"""
import sys, json, time, glob, os, argparse, datetime, urllib.request

API = 'https://api.amyeng.top'
CLASS = '少儿英语A班'
CLASS_ENC = '%E5%B0%91%E5%84%BF%E8%8B%B1%E8%AF%ADA%E7%8F%AD'
ROSTER_GLOB = 'C:/Users/amyma/amy-backup/*/students-PRIMARY.json'
EPOCH = datetime.datetime(2026, 9, 27, 16, 0, 0, tzinfo=datetime.timezone.utc)  # 与后端 CK_EPOCH_MS 一致

opener_direct = urllib.request.build_opener()
_pxy = urllib.request.ProxyHandler({'http': 'http://127.0.0.1:7890', 'https': 'http://127.0.0.1:7890'})
opener_proxy = urllib.request.build_opener(_pxy)


def fetch(url, is_post=False, payload=None):
    """先直连、失败回退代理；多次重试。"""
    last = None
    for opener in (opener_direct, opener_proxy):
        for _ in range(3):
            try:
                data = None
                headers = {'Content-Type': 'application/json'}
                if is_post:
                    data = json.dumps(payload, ensure_ascii=False).encode('utf-8')
                req = urllib.request.Request(url, data=data, headers=headers,
                                             method='POST' if is_post else 'GET')
                r = opener.open(req, timeout=30)
                return json.loads(r.read().decode('utf-8'))
            except Exception as e:
                last = e
                time.sleep(1)
    return {'error': str(last)}


def server_week():
    now = datetime.datetime.now(datetime.timezone.utc)
    days = (now - EPOCH).days
    return max(0, days // 7)


def load_roster():
    """取最新一份名单备份，返回 {姓名: (名单号, 电话)}，仅 A 班且 approved。"""
    files = glob.glob(ROSTER_GLOB)
    if not files:
        raise RuntimeError('找不到名单文件: ' + ROSTER_GLOB)
    latest = max(files, key=os.path.getmtime)
    data = json.load(open(latest, encoding='utf-8'))
    roster = {}
    for s in data.get('students', []):
        if s.get('class') == CLASS and s.get('approved'):
            roster[s['name']] = (s['id'], s.get('phone', ''))
    return latest, roster


def score(r):
    """真实记录完整度：done 优先，其次答题数，最后更新时间。"""
    return (bool(r.get('done')), int(r.get('answered') or 0), str(r.get('updated_at') or ''))


def report_payload(name, rid, phone, week, day, best):
    ft = (best.get('finish_time') or '')[:8] or None
    return {
        'student_id': rid,
        'student_name': name,
        'student_class': CLASS,
        'student_phone': phone,
        'week_idx': week,
        'day_idx': day,
        'done': bool(best.get('done')),
        'answered': int(best.get('answered') or 0),
        'total': int(best.get('total') or 0),
        'correct_rate': int(best.get('correct_rate') or 0),
        'wrong_count': int(best.get('wrong_count') or 0),
        'finish_time': ft,
        'client_ver': best.get('client_ver') or 0,
    }


def main():
    ap = argparse.ArgumentParser()
    ap.add_argument('--dry-run', action='store_true', help='只打印计划，不写入')
    ap.add_argument('--weeks', type=int, default=2, help='覆盖最近几周（默认2）')
    args = ap.parse_args()

    roster_file, roster = load_roster()
    cur_week = server_week()
    weeks = list(range(max(0, cur_week - args.weeks + 1), cur_week + 1))

    print('名单文件: %s' % roster_file)
    print('A班人数: %d | 当前周: w%s | 自查周: %s' % (len(roster), cur_week, weeks))
    print('模式: %s' % ('DRY-RUN（不写入）' if args.dry_run else '写入归位'))
    print('-' * 64)

    # 拉全班所有真实记录
    all_rows = []
    for w in weeks:
        url = '%s/api/checkins?class=%s&week=%s' % (API, CLASS_ENC, w)
        d = fetch(url)
        if 'error' in d:
            print('[警告] w%s 拉取失败: %s' % (w, d['error']))
            continue
        rows = d.get('rows', [])
        all_rows.extend(rows)
        print('w%s 拉取 %d 条' % (w, len(rows)))
    if not all_rows:
        print('[中止] 没拉到任何打卡记录，不写入。')
        return 1

    # 按 姓名 -> 周 -> 天 分组
    buckets = {}
    for r in all_rows:
        name = r.get('student_name') or ''
        if name not in roster:
            continue
        buckets.setdefault(name, {}).setdefault(r.get('week_idx'), {}).setdefault(r.get('day_idx'), []).append(r)

    need_fix, skipped, missing = [], 0, []
    for name in sorted(roster):
        rid, phone = roster[name]
        if name not in buckets:
            missing.append(name)
            continue
        for w in sorted(buckets[name]):
            for day in sorted(buckets[name][w]):
                cands = buckets[name][w][day]
                best = max(cands, key=score)
                own = [r for r in cands if r.get('student_id') == rid]
                own_best = max(own, key=score) if own else None
                if own_best is not None and score(own_best) >= score(best):
                    skipped += 1
                    continue
                need_fix.append((name, w, day, own_best, best, rid, phone))

    print('-' * 64)
    print('需归位 %d 条 | 名单号已完整跳过 %d 条 | 本周完全无记录: %s'
          % (len(need_fix), skipped, '、'.join(missing) if missing else '无'))
    if not need_fix:
        print('无需归位，全部已在名单号下。')
        return 0

    tag = {True: '✓完成', False: '◐未完成'}
    for name, w, day, own, best, rid, phone in need_fix:
        status = '补缺失' if own is None else '完善弱记录'
        print('  %-16s w%s d%s  %-8s  %s %s/%s  来源号=%s'
              % (name, w, day, status, tag[bool(best.get('done'))],
                 best.get('answered'), best.get('total'), best.get('student_id')))
        if not args.dry_run:
            payload = report_payload(name, rid, phone, w, day, best)
            res = fetch(API + '/api/checkins/report', is_post=True, payload=payload)
            ok = isinstance(res, dict) and res.get('ok')
            print('      -> 归位%s' % ('成功' if ok else '失败:' + str(res)[:80]))
            time.sleep(0.2)

    print('-' * 64)
    print('完成。共归位 %d 条真实记录（未虚标任何完成状态）。' % (0 if args.dry_run else len(need_fix)))
    return 0


if __name__ == '__main__':
    sys.exit(main())
