from PIL import Image,ImageDraw,ImageFont
import glob,numpy as np
B='/tmp/claude-0/s/684414209923/scratchpad/look/'
f=[g for g in glob.glob('/usr/share/fonts/**/*.ttf',recursive=True) if 'Bold' in g and 'Sans' in g and 'Oblique' not in g and 'Italic' not in g][0]
F=lambda n:ImageFont.truetype(f,n)
def kasten(n,k):  # Kästen der Seite von oben: Erholung, zwei kleine, Stress, Vitalwerte
    i=Image.open(B+f'f-{n}-heute.png').convert('RGB'); a=np.asarray(i)[:,390].sum(1); hell=a>60; # Mitte der Seite
    sp=np.asarray(i)[:,60:64].mean((1,2)); innen=sp>18; l=[];s=None
    for y,v in enumerate(innen):
        if v and s is None: s=y
        if not v and s is not None:
            if y-s>120: l.append((s,y))
            s=None
    return i,l
names=[('B','Bisher B'),('VA','A'),('VB','B'),('VC','C')]
for n,t in names: print(n,kasten(n,0)[1])
def aus(n):
    i,l=kasten(n,0); y0,y1=l[3]; return i.crop((20,y0-12,760,y1+12))
R=[('A bisher',['XA','XK']),('1',['VA','KA']),('2',['VB','KB']),('3',['VC','KC'])]
W=2*740+90; rows=[(t,[aus(n) for n in l]) for t,l in R]; H=70+sum(max(i.height for i in l)+120 for t,l in rows)
o=Image.new('RGB',(W,H),(42,42,46)); d=ImageDraw.Draw(o); d.text((30+370,38),'normaler Tag',font=F(28),fill=(190,190,196),anchor='mm'); d.text((60+740+370,38),'Tag mit Auffälligem',font=F(28),fill=(190,190,196),anchor='mm'); y=70
for t,l in rows:
    d.text((34,y+50),t,font=F(64 if len(t)==1 else 40),fill='white',anchor='lm'); y+=95
    for k,i in enumerate(l): o.paste(i,(30+k*770,y))
    y+=max(i.height for i in l)+25
o=o.crop((0,0,W,y+10)); o.save(B+'vital7.png'); print(o.size)
