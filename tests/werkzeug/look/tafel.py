import sys
from PIL import Image,ImageDraw,ImageFont
B='/tmp/claude-0/s/684414209923/scratchpad/look/'
aus,seiten,vs=sys.argv[1],sys.argv[2].split(','),sys.argv[3].split(',')
namen={'IA':'A','IB':'B','IC':'C','HA':'A','HB':'B','HC':'C','GA':'A','GB':'B','GC':'C','0':'ohne Glas','NA':'A','NB':'B','VA':'1','VB':'2','VC':'3','VD':'D'}
import glob
f=[g for g in glob.glob('/usr/share/fonts/**/*.ttf',recursive=True) if 'Bold' in g and 'Sans' in g and 'Oblique' not in g and 'Italic' not in g][0]; ft=ImageFont.truetype(f,70)
rows=[]
for s in seiten:
    n,_,y=s.partition(':'); l=[Image.open(B+f'f-{v}-{n}.png').convert('RGB') for v in vs]
    if y: a,b=[int(q)*2 for q in y.split('-')]; l=[i.crop((0,a,i.width,min(b,i.height))) for i in l]
    rows.append(l)
W=rows[0][0].width; X=len(vs)*(W+40)+40; H=140+sum(max(i.height for i in r)+40 for r in rows)
o=Image.new('RGB',(X,H),(42,42,46)); d=ImageDraw.Draw(o)
for i,v in enumerate(vs): d.text((40+i*(W+40)+W/2,70),namen.get(v,v),font=ft,fill='white',anchor='mm')
y=140
for r in rows:
    for i,im in enumerate(r): o.paste(im,(40+i*(W+40),y))
    y+=max(i.height for i in r)+40
o.save(B+aus+'.png'); k=min(1,1900/o.width); o.resize((int(o.width*k),int(o.height*k))).save(B+aus+'-k.png'); print(o.size)
