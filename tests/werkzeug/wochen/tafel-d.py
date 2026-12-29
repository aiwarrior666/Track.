# python3 tafel-d.py <Ordner>: seine Wahl C mit Einklappen, links heute, daneben die drei Zustände
import sys
from PIL import Image
sys.argv = [sys.argv[0], sys.argv[1]]
src = open(__file__.replace('tafel-d.py', 'tafel.py')).read().split("R = 56; W = 780")[0]; exec(src)
R = 56; W = 780; K = 300; h = (1255 - 425) * 2 - 10
o = Image.new('RGB', (4 * W + 5 * R, K + h + R), (30, 30, 36)); d = ImageDraw.Draw(o)
d.text((R, 44), 'C: Wochen, alles einklappbar', font=f(FT, 60), fill='#fff'); d.text((R, 122), 'Jede Zeile mit Pfeil klappt auf und zu. Alle Werte erfunden.', font=f(FX, 32), fill='#B9B9C2')
for i, (v, n, q) in enumerate([('Heute', '', 'seite-0'), ('1', 'beim Öffnen', 'd-auf'), ('2', 'frühere Wochen offen', 'd-alt'), ('3', 'alles zu', 'd-zu')]):
    x = R + i * (W + R); g = 72 if i else 54; d.text((x, K - 98 if i else K - 84), v, font=f(FT, g), fill='#fff' if i else '#B9B9C2'); d.text((x + d.textlength(v, font=f(FT, g)) + 24, K - 70), n, font=f(FX, 34), fill='#C9C9D1')
    setz(o, d, Image.open(B + q + '.png').convert('RGB').crop((0, 850, 780, 850 + h)), x, K)
o.save(B + 'W3-einklappen.png'); print(o.size)
