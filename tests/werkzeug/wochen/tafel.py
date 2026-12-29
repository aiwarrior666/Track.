# python3 tafel.py <Ordner>: Tafeln W1 (Seite und frühere Woche) und W2 (Blatt „Plan“)
import sys
from PIL import Image, ImageDraw, ImageFont
B = sys.argv[1].rstrip('/') + '/'; F = '/usr/share/fonts/opentype/inter/'
f = lambda n, g: ImageFont.truetype(F + n, g)
FT, FX = 'InterDisplay-Bold.otf', 'Inter-Regular.otf'
def bild(n, y0, y1): return Image.open(B + n + '.png').convert('RGB').crop((0, y0 * 2, 780, y1 * 2))
def setz(o, d, im, x, y):
    m = Image.new('L', im.size, 0); ImageDraw.Draw(m).rounded_rectangle((0, 0) + im.size, 48, fill=255); o.paste(im, (x, y), m)
R = 56; W = 780
h1, h2 = (985 - 425) * 2, (1050 - 425) * 2; K = 300
o = Image.new('RGB', (4 * W + 5 * R, K + h1 + 110 + h2 + R), (30, 30, 36)); d = ImageDraw.Draw(o)
d.text((R, 44), 'Gym: Wochen im Plan', font=f(FT, 60), fill='#fff'); d.text((R, 122), 'Oben die laufende Woche, unten Woche 3 angetippt. Alle Werte erfunden.', font=f(FX, 32), fill='#B9B9C2')
for i, (v, n) in enumerate([('Heute', ''), ('A', 'Reihe mit Nummern'), ('B', 'Blättern im Kasten'), ('C', 'Liste darunter')]):
    x = R + i * (W + R); g = 88 if i else 54; d.text((x, K - 112 if i else K - 84), v, font=f(FT, g), fill='#fff' if i else '#B9B9C2')
    d.text((x + d.textlength(v, font=f(FT, g)) + 24, K - 70), n, font=f(FX, 34), fill='#C9C9D1')
    setz(o, d, bild('seite-' + ('0ABC'[i]), 425, 985), x, K)
    y = K + h1 + 110
    if i: d.text((x, y - 58), 'frühere Woche', font=f(FX, 32), fill='#B9B9C2'); setz(o, d, bild('frueher-' + 'ABC'[i - 1], 425, 1050), x, y)
    else: d.text((x, y - 58), 'frühere Woche: gibt es heute nicht', font=f(FX, 32), fill='#B9B9C2')
o.save(B + 'W1-wochen.png'); print(o.size)
h = (610 - 95) * 2; o = Image.new('RGB', (2 * W + 3 * R, K + h + R), (30, 30, 36)); d = ImageDraw.Draw(o)
d.text((R, 44), '„Training planen“ unter „Anpassen“', font=f(FT, 56), fill='#fff'); d.text((R, 122), 'Auf der Seite Gym fällt die Zeile weg. Gleich bei A, B und C.', font=f(FX, 32), fill='#B9B9C2')
for i, (v, n) in enumerate([('Heute', '0'), ('Neu', 'A')]):
    x = R + i * (W + R); d.text((x, K - 84), v, font=f(FT, 54), fill='#fff' if i else '#B9B9C2'); setz(o, d, bild('blatt-' + n, 95, 610), x, K)
o.save(B + 'W2-anpassen.png'); print(o.size)
