"""Makes assets/fonts/Belleza-Lining.ttf from Google's Belleza: python3 scripts/level-digits.py <Belleza_400Regular.ttf>

Belleza's own digits are old style: 3 4 5 7 9 hang below the line and 0 1 2 are short, so "12:45" looks uneven.
This lifts the first group and enlarges the second until all ten share one height. The Open Font License allows it."""
import sys
from fontTools.ttLib import TTFont
from fontTools.pens.boundsPen import BoundsPen
from fontTools.pens.recordingPen import DecomposingRecordingPen
from fontTools.pens.transformPen import TransformPen
from fontTools.pens.ttGlyphPen import TTGlyphPen

f = TTFont(sys.argv[1]); gs, cmap = f.getGlyphSet(), f.getBestCmap()
def box(ch):
    b = BoundsPen(gs); gs[cmap[ord(ch)]].draw(b); return b.bounds
top = box('6')[3]; new = {}
for ch in '01234579':
    g = cmap[ord(ch)]; _, lo, _, hi = box(ch)
    low = -9 if ch in '0359' else 0                     # round shapes dip a hair below the line, flat ones do not
    k = (top - low) / (hi - lo); k = k if ch in '012' else min(k, 1.03)
    rec = DecomposingRecordingPen(gs); gs[g].draw(rec)
    pen = TTGlyphPen(None); rec.replay(TransformPen(pen, (k, 0, 0, k, 0, low - lo * k)))
    new[g] = (pen.glyph(), round(f['hmtx'][g][0] * k))
for g, (glyph, width) in new.items():
    f['glyf'][g] = glyph; glyph.recalcBounds(f['glyf']); f['hmtx'][g] = (width, glyph.xMin)
for n in f['name'].names:
    if n.nameID in (1, 3, 4, 6, 16): n.string = n.toUnicode().replace('Belleza', 'BellezaLining' if n.nameID == 6 else 'Belleza Lining')
f.save('assets/fonts/Belleza-Lining.ttf')
