# Drehkörper: eine Achse, darauf Scheiben. JSON-Aufruf: {out,view:'stapel'|'stange',elev,yaw,res:[w,h],scale,center,smp,teile:[{x0,x1,r,hex,mat,nabe,mulde}],stab:[[x0,x1,r]]}
import bpy,sys,math,json,bmesh
from mathutils import Vector
import addon_utils
q=json.loads(open(sys.argv[1]).read())
bpy.ops.wm.read_factory_settings(use_empty=True); addon_utils.enable('cycles')
sc=bpy.context.scene; sc.render.engine='CYCLES'; c=sc.cycles; c.device='CPU'; c.samples=q.get('smp',56); c.use_denoising=True; c.max_bounces=4; c.use_adaptive_sampling=True; c.adaptive_threshold=q.get('adapt',.05); sc.render.resolution_percentage=q.get('proz',100)
sc.render.threads_mode='FIXED'; sc.render.threads=q.get('thr',2)
sc.render.film_transparent=True; sc.render.resolution_x,sc.render.resolution_y=q['res']
sc.view_settings.view_transform='Standard'
sc.render.image_settings.file_format='PNG'; sc.render.image_settings.color_mode='RGBA'
def lin(h):
    v=[int(h[i:i+2],16)/255 for i in (0,2,4)]; return [x/12.92 if x<=.04045 else ((x+.055)/1.055)**2.4 for x in v]+[1]
mats={}
def mat(h,k):
    if (h,k) in mats: return mats[h,k]
    m=bpy.data.materials.new(h+k); b=m.node_tree.nodes['Principled BSDF']
    def g(n,v): b.inputs[n].default_value=v
    g('Base Color',lin(h))
    if k=='stahl': g('Metallic',1.0); g('Roughness',.24)
    else: g('Roughness',.36); g('Coat Weight',.3); g('Coat Roughness',.16);
    mats[h,k]=m; return m
stange=q['view']=='stange'
def lathe(p,m,N=220):
    vs=[];fs=[]
    for r,z in p:
        for k in range(N):
            a=2*math.pi*k/N; vs.append((z,r*math.cos(a),r*math.sin(a)) if stange else (r*math.cos(a),r*math.sin(a),z))
    n=len(p)
    for i in range(n):
        j=(i+1)%n
        for k in range(N): fs.append((i*N+k,i*N+(k+1)%N,j*N+(k+1)%N,j*N+k))
    me=bpy.data.meshes.new('s'); me.from_pydata(vs,[],fs)
    bm=bmesh.new(); bm.from_mesh(me); bmesh.ops.recalc_face_normals(bm,faces=bm.faces); bm.to_mesh(me); bm.free()
    for f in me.polygons: f.use_smooth=True
    me.materials.append(m); o=bpy.data.objects.new('s',me); sc.collection.objects.link(o)
def arc(cx,cz,r,a0,a1,n=12): return [(cx+r*math.cos(a0+(a1-a0)*i/n),cz+r*math.sin(a0+(a1-a0)*i/n)) for i in range(n+1)]
def dichte(p):  # flache Stücke unterteilen, sonst verzieht die glatte Schattierung
    o=[]
    for i,(a,b) in enumerate(zip(p,p[1:]+p[:1])):
        o.append(a); d=math.dist(a,b)
        if d>.05:
            for t in (.02/d,1-.02/d): o.append((a[0]+(b[0]-a[0])*t,a[1]+(b[1]-a[1])*t))
    return o
H=math.pi/2
for t in q['teile']:
    z0,z1,R=t['x0'],t['x1'],t['r']; T=z1-z0; e=min(t.get('kante',.08)*max(R,.4),T*.42); ri=t.get('loch',.05)
    hub=t.get('nabe',0); inn=hub or ri
    p=[(inn,z0)]+arc(R-e,z0+e,e,-H,0)+arc(R-e,z1-e,e,0,H)
    if t.get('mulde'):
        m,d=t['mulde']*R,t.get('tief',.05)*R
        p+=[(m+.07*R-.14*R*(i/12),z1-d*(.5-.5*math.cos(math.pi*i/12))) for i in range(13)]; p+=[(inn,z1-d)]; zt=z1-d
    else: p+=[(inn,z1)]; zt=z1
    lathe(dichte(p),mat(t['hex'],t.get('mat','satin')))
    if hub:
        he=.012*R; z=zt+.02*R
        lathe(dichte([(ri,z0)]+[(hub,z0)]+arc(hub-he,z-he,he,0,H,5)+arc(ri+he,z-he,he,H,2*H,5)),mat('D9DCE2','stahl'))
for x0,x1,r in q.get('stab',[]):
    e=min(r*.18,.03); lathe(dichte([(.0005,x0)]+arc(r-e,x0+e,e,-H,0,5)+arc(r-e,x1-e,e,0,H,5)+[(.0005,x1)]),mat('C9CDD6','stahl'))
def area(loc,size,pw,col=(1,1,1),sy=None,ziel=(0,0,0)):
    l=bpy.data.lights.new('l','AREA'); l.energy=pw; l.color=col; l.shape='RECTANGLE'; l.size=size; l.size_y=sy or size
    ob=bpy.data.objects.new('l',l); ob.location=loc; ob.rotation_euler=(Vector(ziel)-Vector(loc)).to_track_quat('-Z','Y').to_euler(); sc.collection.objects.link(ob)
f=q.get('licht',1)
if stange:
    cx=q['center'][0]
    area((cx-.5,-1.6,5),7,520*f,sy=1.6,ziel=(cx,0,0)); area((cx+5,-3.5,1.2),2.6,230*f,(1,.97,.93),ziel=(cx,0,0)); area((cx,-5,-2.4),6,34*f,(.8,.87,1),.6,ziel=(cx,0,0))
else:
    area((-3.2,1.2,4.2),2.6,215*f); area((3.4,3.4,1.6),1.2,150*f,(1,.96,.9),3); area((0,-5,.3),5,34*f,(.85,.9,1),.5)
w=bpy.data.worlds.new('w'); sc.world=w; bg=w.node_tree.nodes['Background']; bg.inputs[0].default_value=(.55,.6,.75,1); bg.inputs[1].default_value=.12
cam=bpy.data.cameras.new('c'); cam.type='ORTHO'; cam.ortho_scale=q['scale']; co=bpy.data.objects.new('c',cam)
el,ya=math.radians(q.get('elev',0)),math.radians(q.get('yaw',0)); z=Vector(q.get('center',[0,0,0]))
d=Vector((math.sin(ya)*math.cos(el),-math.cos(ya)*math.cos(el),math.sin(el))); co.location=z+d*10; co.rotation_euler=(-d).to_track_quat('-Z','Y').to_euler()
sc.collection.objects.link(co); sc.camera=co
sc.render.filepath=q['out']; bpy.ops.render.render(write_still=True)
