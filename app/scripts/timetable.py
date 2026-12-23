"""Turn the masjid's own timetable PDF into src/timetable.json.
   pdftotext -layout timetable.pdf t.txt && python3 scripts/timetable.py t.txt 2026
Each day: [hijri day, hijri month, fajr, sunrise, zuhr, asr, isha, then jama'ah fajr, zuhr, asr, maghrib, isha]
in minutes after midnight. A ditto mark repeats the time above. Maghrib begins at its jama'ah time."""
import calendar, datetime as dt, json, re, sys
src, year = sys.argv[1], int(sys.argv[2])
MONTHS = {m: i for i, m in enumerate(calendar.month_name) if m}
out, month, hm, last = {}, 0, None, [None] * 5
def mins(t, i):                      # i: 0 fajr, 1 sunrise, 2 zuhr, 3 asr, 4 maghrib, 5 isha
    h, m = map(int, t.split(':'))
    return (h + (12 if i > 1 and h < 11 else 0)) * 60 + m
for line in open(src, encoding='utf8'):
    if (m := re.match(r'\s*([A-Z][a-z]+) %d\s*$' % year, line)) and m[1] in MONTHS: month = MONTHS[m[1]]
    m = re.match(r'\s*(\d{1,2})\s+(Mon|Tue|Wed|Thu|Fri|Sat|Sun)[a-z]*\s+(\d{1,2})\s*([A-Za-z].*?)?\s+(\d+:.*)', line)
    if not m: continue
    day = dt.date(year, month, int(m[1]))
    assert day.strftime('%a') == m[2], f'{day} is not a {m[2]}'
    cells = m[5].split()
    assert len(cells) == 10, f'{day}: {cells}'
    hm = m[4] or hm
    begin = [mins(t, i) for t, i in zip(cells[:5], (0, 1, 2, 3, 5))]
    last = [mins(t, i) if ':' in t else last[k] for k, (t, i) in enumerate(zip(cells[5:], (0, 2, 3, 4, 5)))]
    out[day.isoformat()] = [int(m[3]), hm, *begin, *last]
assert len(out) == 365 + calendar.isleap(year), len(out)
for d, (hd, hmon, f, s, z, a, i, jf, jz, ja, jm, ji) in out.items():
    for ok, why in ((f < s < z < a < jm < i or i <= jm, 'begins order'), (f <= jf < s, 'fajr'), (z <= jz < a, 'zuhr'), (a <= ja < jm, 'asr'), (i <= ji, 'isha')):
        if not ok: print('CHECK', d, why, [f'{x//60}:{x%60:02}' for x in (f, s, z, a, i, jf, jz, ja, jm, ji)])
print(len(out), 'days', dict.fromkeys(v[1] for v in out.values()).keys())
json.dump(out, open('src/timetable.json', 'w'), separators=(',', ':'))
