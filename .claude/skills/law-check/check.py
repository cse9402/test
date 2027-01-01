#!/usr/bin/env python3
"""영상과 안내 파일에 적은 법령·조례의 시행일이 국가법령정보센터의 현행과 같은지 확인합니다.

사용법: python3 check.py [이름 일부 ...]   예: python3 check.py 건축물관리법 경기도
이름을 적으면 그 글자가 들어간 것만 확인합니다. 적지 않으면 laws.json 전체를 확인합니다.
목록에 적힌 법령 이름만 국가법령정보센터(www.law.go.kr)에 보냅니다.
끝날 때의 번호: 0 = 모두 같음, 1 = 바뀐 것이 있음, 2 = 확인하지 못한 것이 있음
"""
import concurrent.futures as cf
import json, os, re, subprocess, sys, time, urllib.parse

HERE = os.path.dirname(os.path.abspath(__file__))
KIND = {'법령': 'efYd', '행정규칙': 'efYd', '자치법규': 'ancYd'}


def fetch(url):
    for i in range(4):
        r = subprocess.run(['curl', '-sSL', '--connect-timeout', '5', '--max-time', '12', url], capture_output=True)
        text = r.stdout.decode('utf-8', 'replace')
        if r.returncode == 0 and len(text) > 3000:
            return text
        time.sleep(1)
    return ''


def look(item):
    """한 건을 조회합니다. 이름이 다르거나 날짜를 읽지 못하면 '확인 못 함'으로 둡니다."""
    url = 'https://www.law.go.kr/%s/%s' % tuple(urllib.parse.quote(x) for x in (item['종류'], item['이름'].replace(' ', '')))
    out = {**item, '주소': 'https://www.law.go.kr/%s/%s' % (item['종류'], item['이름'].replace(' ', ''))}
    page = fetch(url)
    if not page:
        return {**out, '결과': '확인 못 함', '현행': '', '까닭': '연결되지 않음'}
    title = re.search(r'<title>([^<&]*)', page)
    title = title.group(1).split('|')[0].strip() if title else ''
    if title.replace(' ', '') != item['이름'].replace(' ', ''):
        return {**out, '결과': '확인 못 함', '현행': '', '까닭': '다른 문서가 열림: ' + (title or '제목 없음')}
    found = [d for d in re.findall(r'%s" value="(\d{8})"' % KIND[item['종류']], page)]
    if not found:
        return {**out, '결과': '확인 못 함', '현행': '', '까닭': '날짜를 읽지 못함'}
    now = found[0]
    return {**out, '현행': now, '결과': '같음' if now == item['기준일'] else '바뀜', '까닭': ''}


def day(s):
    return '%d. %d. %d.' % (int(s[:4]), int(s[4:6]), int(s[6:])) if s else '-'


def main():
    items = json.load(open(os.environ.get('LAWS', os.path.join(HERE, 'laws.json')), encoding='utf-8'))
    words = [w.replace(' ', '') for w in sys.argv[1:]]
    if words:
        items = [x for x in items if any(w in x['이름'].replace(' ', '') for w in words)]
    if not items:
        print('확인할 법령이 없습니다.')
        sys.exit(2)
    with cf.ThreadPoolExecutor(5) as ex:
        rows = list(ex.map(look, items))
    print('확인한 날: ' + time.strftime('%Y. %-m. %-d.') + ' (세계 표준시)\n')
    print('| 결과 | 이름 | 적어 둔 날 | 현행 | 쓰인 곳 |\n|---|---|---|---|---|')
    for r in rows:
        print('| %s | [%s](%s) | %s | %s | %s |' % (r['결과'] + (f" ({r['까닭']})" if r['까닭'] else ''), r['이름'], r['주소'], day(r['기준일']), day(r['현행']), ', '.join(r['쓰인 곳'])))
    bad = [r for r in rows if r['결과'] == '바뀜']
    miss = [r for r in rows if r['결과'] == '확인 못 함']
    print(f"\n같음 {len(rows) - len(bad) - len(miss)}건, 바뀜 {len(bad)}건, 확인 못 함 {len(miss)}건")
    sys.exit(1 if bad else 2 if miss else 0)


if __name__ == '__main__':
    main()
