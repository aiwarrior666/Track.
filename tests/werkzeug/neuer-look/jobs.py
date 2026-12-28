import json
S='a/'
import sys
G=len(sys.argv)>1
def j(n,d): d['out']=S+n+('' if G else '-k')+'.png'; d['proz']=100 if G else 45; d['smp']=40 if G else 14; d['thr']=2 if G else 1; json.dump(d,open(S+n+('' if G else '-k')+'.json','w'))
for n,h in (('blau','4257FF'),('gelb','FFD21F'),('rot','FF4A30')):
    j('scheibe-'+n,dict(view='stapel',elev=27,res=[1000,640],scale=2.06,teile=[dict(x0=-.16,x1=.16,r=1,hex=h,mulde=.66,nabe=.19,loch=.115,kante=.085)],licht=1.45 if n=='gelb' else 1.12))
seq=[('K',14),('T',38),('K',22),('R',12),('K',26),('T',29),('K',30),('R',20),('W',7),('K',34),('T',18),('K',30),('R',28),('K',44),('W',11),('K',36),('R',38),('K',25)]
assert sum(m for _,m in seq)==462
rad=dict(W=.36,R=.56,K=.76,T=1.0); col=dict(W='FF7A1A',R='AEB9FF',K='5C70FF',T='2A35D8')
L=4.9;u=L/462;x=0;t=[]
for k,m in seq:
    t.append(dict(x0=x+.008,x1=x+m*u-.008,r=rad[k],hex=col[k],kante=.07)); x+=m*u
j('nacht',dict(view='stange',yaw=6,res=[1206,520],scale=5.3,center=[L/2,0,0],teile=t,stab=[[-.32,L+.32,.075]],smp=48))
# Langhantel, eine Seite: 25 rot + 5 weiß + Verschluss
g=[dict(x0=-.17,x1=0,r=.22,hex='C9CDD6',mat='stahl',kante=.1),
   dict(x0=.012,x1=.30,r=1,hex='E8331F',mulde=.7,nabe=.2,loch=.12,kante=.07),
   dict(x0=.312,x1=.45,r=.52,hex='ECEDEF',mulde=.7,nabe=.2,loch=.12,kante=.1),
   dict(x0=.462,x1=.68,r=.23,hex='23252B',kante=.1,loch=.12)]
j('hantel',dict(view='stange',yaw=38,elev=9,res=[1206,840],scale=3.5,center=[.42,0,0],teile=g,stab=[[-4,-.1,.066],[0,1.55,.112]],smp=56))
