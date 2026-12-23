"""Pack the browser build (dist/) into one HTML file. Usage: python3 scripts/one-page.py out.html"""
import base64, glob, re, sys
js = open(glob.glob('dist/_expo/static/js/web/*.js')[0], encoding='utf8').read()
def inline(m):
    data = open('dist' + m[2], 'rb').read()
    kind = 'font/ttf' if m[2].endswith('ttf') else 'image/jpeg'
    return f'{m[1]}data:{kind};base64,{base64.b64encode(data).decode()}{m[1]}'
js, n = re.subn(r'''(["'])(/assets/[^"'?]+\.(?:ttf|jpg))(?:\?[^"']*)?\1''', inline, js)
assert n >= 6, f'only {n} files inlined'
js = js.replace('</script', '<\\/script')
open(sys.argv[1], 'w', encoding='utf8').write(f'''<!DOCTYPE html>
<html lang="en"><head><meta charset="utf-8"><title>Masjid-e-Salaam app prototype</title>
<meta name="claude:search" content="A working prototype of a mosque app for phones, in navy and brass. People see the next prayer counting down inside an arch, browse prayer times by day or month, look at example events, walk through a donation that takes no money, and read announcements.">
<meta name="viewport" content="width=device-width, initial-scale=1, viewport-fit=cover">
<meta name="apple-mobile-web-app-capable" content="yes">
<style>html,body{{height:100%;margin:0;background:#EAEDF3}}@media(prefers-color-scheme:dark){{html,body{{background:#0B1428}}}}body{{overflow:hidden}}#root{{display:flex;height:100%;flex:1}}</style>
</head><body><noscript>This prototype needs JavaScript.</noscript><div id="root"></div><script>{js}</script></body></html>''')
print(n, 'files inlined')
