import sys
from PIL import Image, ImageDraw, ImageFont
B=sys.argv[1].rstrip('/')+'/';F='/usr/share/fonts/opentype/inter/'
def f(n,g): return ImageFont.truetype(F+n,g)
def tafel(k,titel,unter,out,namen):
    im=[Image.open(f'{B}{k}-{v}.png').convert('RGB') for v in '0ABC']; w,h=im[0].size; R=56; K=300
    o=Image.new('RGB',(4*w+5*R,K+h+R),(30,30,36)); d=ImageDraw.Draw(o)
    d.text((R,44),titel,font=f('InterDisplay-Bold.otf',60),fill='#fff'); d.text((R,122),unter,font=f('Inter-Regular.otf',32),fill='#B9B9C2')
    for i,(v,n) in enumerate(zip(['Heute','A','B','C'],namen)):
        x=R+i*(w+R); g=54 if i==0 else 88; d.text((x,K-28-g*.95 if i else K-88),v,font=f('InterDisplay-Bold.otf',g),fill='#fff' if i else '#B9B9C2'); b=d.textlength(v,font=f('InterDisplay-Bold.otf',g)); d.text((x+b+22,K-74),n,font=f('Inter-Regular.otf',32),fill='#C9C9D1')
        m=Image.new('L',(w,h),0); ImageDraw.Draw(m).rounded_rectangle((0,0,w,h),70,fill=255); o.paste(im[i],(x,K),m)
    o.save(B+out); print(out,o.size)
N=['so ist es jetzt','Nur Zahlen','Verläufe','Licht']
tafel('heute','Startseite','Echte App, nur die drei Bögen und die Stress-Karte sind neu. Alle Werte erfunden','T1-startseite.png',N)
tafel('stress','Stress','Ohne Tacho und ohne Mond. Alle Werte erfunden','T2-stress.png',N)
tafel('erh','Erholung','Ohne Bogen. Alle Werte erfunden','T3-erholung.png',N)
