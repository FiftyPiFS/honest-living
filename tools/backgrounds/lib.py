import os
ROOT = os.path.dirname(os.path.abspath(__file__)); os.chdir(ROOT)  # everything is written to out/ and site/ next to these scripts
for _d in ('out', 'site'): os.makedirs(_d, exist_ok=True)
import bpy, math, random, json, sys, time
from math import *
from mathutils import Vector, Matrix, Euler
from bpy_extras.object_utils import world_to_camera_view
R=random.Random(4)
D=bpy.data
def reset():
    bpy.ops.wm.read_factory_settings(use_empty=True)
    s=bpy.context.scene; s.render.engine='CYCLES'; c=s.cycles
    c.use_denoising=True; c.max_bounces=6; c.diffuse_bounces=3; c.glossy_bounces=3; c.transparent_max_bounces=12; c.sample_clamp_indirect=4; c.caustics_reflective=False; c.caustics_refractive=False
    s.view_settings.view_transform='AgX'; s.view_settings.look='AgX - Medium High Contrast'
    w=D.worlds.new('w'); s.world=w; w.use_nodes=True
    return s
def world(col,st):
    w=bpy.context.scene.world; b=[n for n in w.node_tree.nodes if n.type=='BACKGROUND']
    b=b[0] if b else w.node_tree.nodes.new('ShaderNodeBackground')
    b.inputs[0].default_value=(*col,1); b.inputs[1].default_value=st
    o=[n for n in w.node_tree.nodes if n.type=='OUTPUT_WORLD']; o=o[0] if o else w.node_tree.nodes.new('ShaderNodeOutputWorld')
    w.node_tree.links.new(b.outputs[0],o.inputs[0])
def hexc(h):
    h=h.lstrip('#'); f=lambda v:(v/12.92 if v<=.04045 else ((v+.055)/1.055)**2.4)
    return tuple(f(int(h[i:i+2],16)/255) for i in (0,2,4))
_m={}
def mat(name,a,b=None,rough=.8,metal=0,scale=3,bump=.3,bscale=12,island=.25,grime=None,wet=0,stretch=None,detail=6):
    if name in _m: return _m[name]
    m=D.materials.new(name); m.use_nodes=True; n=m.node_tree.nodes; l=m.node_tree.links
    p=[x for x in n if x.type=='BSDF_PRINCIPLED'][0]
    tc=n.new('ShaderNodeTexCoord'); mp=n.new('ShaderNodeMapping'); l.new(tc.outputs['Object'],mp.inputs[0])
    if stretch: mp.inputs['Scale'].default_value=stretch
    nz=n.new('ShaderNodeTexNoise'); nz.inputs['Scale'].default_value=scale; nz.inputs['Detail'].default_value=detail; nz.inputs['Roughness'].default_value=.62; l.new(mp.outputs[0],nz.inputs['Vector'])
    cr=n.new('ShaderNodeValToRGB'); cr.color_ramp.elements[0].position=.32; cr.color_ramp.elements[1].position=.7
    cr.color_ramp.elements[0].color=(*hexc(b or a),1); cr.color_ramp.elements[1].color=(*hexc(a),1); l.new(nz.outputs[0],cr.inputs[0])
    geo=n.new('ShaderNodeNewGeometry'); hs=n.new('ShaderNodeHueSaturation'); l.new(cr.outputs[0],hs.inputs['Color'])
    mr=n.new('ShaderNodeMapRange'); mr.inputs[3].default_value=1-island; mr.inputs[4].default_value=1+island; l.new(geo.outputs['Random Per Island'],mr.inputs[0]); l.new(mr.outputs[0],hs.inputs['Value'])
    out=hs.outputs[0]
    if grime:
        g=n.new('ShaderNodeTexNoise'); g.inputs['Scale'].default_value=1.1; g.inputs['Detail'].default_value=8; l.new(tc.outputs['Object'],g.inputs['Vector'])
        gr=n.new('ShaderNodeValToRGB'); gr.color_ramp.elements[0].position=.5; gr.color_ramp.elements[1].position=.66; l.new(g.outputs[0],gr.inputs[0])
        mx=n.new('ShaderNodeMix'); mx.data_type='RGBA'; l.new(gr.outputs[0],mx.inputs[0]); l.new(out,mx.inputs[6]); mx.inputs[7].default_value=(*hexc(grime),1); out=mx.outputs[2]
    l.new(out,p.inputs['Base Color'])
    p.inputs['Metallic'].default_value=metal
    if wet:
        w=n.new('ShaderNodeTexNoise'); w.inputs['Scale'].default_value=.7; w.inputs['Detail'].default_value=4; l.new(tc.outputs['Object'],w.inputs['Vector'])
        wr=n.new('ShaderNodeMapRange'); wr.inputs[1].default_value=.42; wr.inputs[2].default_value=.58; wr.inputs[3].default_value=.07; wr.inputs[4].default_value=rough; l.new(w.outputs[0],wr.inputs[0]); l.new(wr.outputs[0],p.inputs['Roughness'])
    else: p.inputs['Roughness'].default_value=rough
    b2=n.new('ShaderNodeTexNoise'); b2.inputs['Scale'].default_value=bscale; b2.inputs['Detail'].default_value=8; l.new(mp.outputs[0],b2.inputs['Vector'])
    bp=n.new('ShaderNodeBump'); bp.inputs['Strength'].default_value=bump; bp.inputs['Distance'].default_value=.06; l.new(b2.outputs[0],bp.inputs['Height']); l.new(bp.outputs[0],p.inputs['Normal'])
    _m[name]=m; return m
def emis(name,col,st):
    if name in _m: return _m[name]
    m=D.materials.new(name); m.use_nodes=True; n=m.node_tree.nodes; p=[x for x in n if x.type=='BSDF_PRINCIPLED'][0]
    p.inputs['Base Color'].default_value=(*hexc(col),1); p.inputs['Emission Color'].default_value=(*hexc(col),1); p.inputs['Emission Strength'].default_value=st; _m[name]=m; return m
def obj(name,verts,faces,m,smooth=False,bevel=0,idx=0):
    me=D.meshes.new(name); me.from_pydata(verts,[],faces); me.update(); o=D.objects.new(name,me); bpy.context.collection.objects.link(o)
    if m: me.materials.append(m)
    if smooth: me.polygons.foreach_set('use_smooth',[True]*len(me.polygons))
    if bevel:
        b=o.modifiers.new('b','BEVEL'); b.width=bevel; b.segments=2; b.limit_method='ANGLE'
    o.pass_index=idx; return o
class Soup:
    """many jittered boxes in one mesh"""
    def __init__(s): s.v=[]; s.f=[]
    def box(s,c,d,rot=(0,0,0),j=.0,taper=1):
        i=len(s.v); M=Euler(rot).to_matrix(); x,y,z=[q/2 for q in d]
        for a,b,e in ((-1,-1,-1),(1,-1,-1),(1,1,-1),(-1,1,-1),(-1,-1,1),(1,-1,1),(1,1,1),(-1,1,1)):
            t=taper if e>0 else 1
            p=Vector((a*x*t,b*y*t,e*z))+Vector((R.uniform(-j,j),R.uniform(-j,j),R.uniform(-j,j))); s.v.append(M@p+Vector(c))
        s.f+=[tuple(i+k for k in q) for q in ((0,3,2,1),(4,5,6,7),(0,1,5,4),(1,2,6,5),(2,3,7,6),(3,0,4,7))]; return s
    def done(s,name,m,bevel=.02,idx=0): return obj(name,s.v,s.f,m,False,bevel,idx)
def box(name,c,d,m,rot=(0,0,0),bevel=.015,j=0,idx=0,taper=1): return Soup().box(c,d,rot,j,taper).done(name,m,bevel,idx)
def lathe(name,prof,c,m,n=24,rot=(0,0,0),idx=0,smooth=True):
    v=[];f=[]; M=Euler(rot).to_matrix()
    for r,z in prof:
        for i in range(n): a=2*pi*i/n; v.append(M@Vector((r*cos(a),r*sin(a),z))+Vector(c))
    for k in range(len(prof)-1):
        for i in range(n): j=(i+1)%n; f.append((k*n+i,k*n+j,(k+1)*n+j,(k+1)*n+i))
    return obj(name,v,f,m,smooth,0,idx)
def cyl(name,a,b,r,m,n=16,idx=0):
    a=Vector(a); b=Vector(b); d=b-a; q=d.to_track_quat('Z','Y').to_euler(); L=d.length
    return lathe(name,[(0,0),(r,0),(r,L),(0,L)],a,m,n,q,idx)
def tube(name,pts,r,m,idx=0,smooth=True,res=4):
    c=D.curves.new(name,'CURVE'); c.dimensions='3D'; c.bevel_depth=r; c.bevel_resolution=res; c.resolution_u=8
    s=c.splines.new('BEZIER' if smooth else 'POLY')
    if smooth:
        s.bezier_points.add(len(pts)-1)
        for p,q in zip(s.bezier_points,pts): p.co=q; p.handle_left_type=p.handle_right_type='AUTO'
    else:
        s.points.add(len(pts)-1)
        for p,q in zip(s.points,pts): p.co=(*q,1)
    o=D.objects.new(name,c); bpy.context.collection.objects.link(o); c.materials.append(m); o.pass_index=idx; return o
def light(kind,p,col,e,size=.3,tgt=None,spot=1.2,blend=.6):
    l=D.lights.new('l',kind); l.color=hexc(col); l.energy=e
    if kind=='AREA': l.size=size
    elif kind!='SUN': l.shadow_soft_size=size
    if kind=='SPOT': l.spot_size=spot; l.spot_blend=blend
    o=D.objects.new('l',l); bpy.context.collection.objects.link(o); o.location=p
    if tgt is not None: o.rotation_euler=(Vector(tgt)-Vector(p)).to_track_quat('-Z','Y').to_euler()
    return o
_f={}
def text(s,c,size,m,rot=(pi/2,0,0),font='fonts/chelsea.ttf',ext=.01,align='CENTER',lead=1):
    t=D.curves.new('t','FONT'); t.body=s; t.size=size; t.extrude=ext; t.align_x=align; t.align_y='CENTER'; t.space_line=lead
    if font not in _f: _f[font]=D.fonts.load(ROOT+'/'+font)
    t.font=_f[font]; o=D.objects.new('t',t); bpy.context.collection.objects.link(o); o.location=c; o.rotation_euler=rot; t.materials.append(m); return o
def wall(name,x0,x1,z0,z1,y,m,holes=(),bw=.62,bh=.34,dep=.5,jit=.025,axis='x',idx=0):
    """courses of blocks; holes = (cx, halfwidth, springz) arched"""
    s=Soup(); mo=Soup(); z=z0; row=0
    while z<z1:
        h=bh*R.uniform(.88,1.12); x=x0-(row%2)*bw*.5
        while x<x1:
            w=bw*R.uniform(.7,1.35); cx=x+w/2; cz=z+h/2; ok=True
            for hx,hw,hz in holes:
                def ins(px,pz): return abs(px-hx)<hw and (pz<hz or hypot(px-hx,pz-hz)<hw)
                if ins(cx,cz) or ins(cx-w*.3,cz) or ins(cx+w*.3,cz): ok=False
            if ok:
                q=R.uniform(-.05,.05)
                c=(cx,y+q,cz) if axis=='x' else (y+q,cx,cz); d=(w-.03,dep,h-.03) if axis=='x' else (dep,w-.03,h-.03)
                mo.box((c[0],c[1]+dep*.12,c[2]) if axis=='x' else (c[0]-dep*.12,c[1],c[2]),tuple(k+.09 if k!=dep else dep*.55 for k in d))
                s.box(c,d,(R.uniform(-.012,.012),R.uniform(-.015,.015),R.uniform(-.02,.02)),jit)
            x+=w
        z+=h; row+=1
    o=s.done(name,m,.03,idx); mo.done(name+'m',mat('mortar','#3a3438','#1f1c24',.95,scale=6,bump=.4),0,idx)
    # mortar backing is supplied by arch surrounds
    for hx,hw,hz in holes:
        a=Soup(); n=max(9,int(hw*pi/.32))
        for i in range(n):
            t=pi*(i+.5)/n; r=hw+.17
            c=(hx+r*cos(t),y-.09,hz+r*sin(t)); d=(.42,dep+.12,pi*r/n-.03)
            if axis!='x': c=(y-.09,hx+r*cos(t),hz+r*sin(t)); d=(dep+.12,.42,pi*r/n-.03)
            a.box(c,d,(0,-t,0) if axis=='x' else (t,0,0),.02)
        zz=z0
        while zz<hz:
            h=.36
            for sg in (-1,1):
                c=(hx+sg*(hw+.17),y-.09,zz+h/2); d=(.42,dep+.12,h-.03)
                if axis!='x': c=(y-.09,hx+sg*(hw+.17),zz+h/2); d=(dep+.12,.42,h-.03)
                a.box(c,d,(0,0,0),.02)
            zz+=h
        a.done(name+'v',m,.035,idx)
    return o
def flags(x0,x1,y0,y1,m,s=.8,z=0,holes=lambda x,y:False):
    S=Soup(); y=y0; r=0
    while y<y1:
        h=s*R.uniform(.75,1.15); x=x0-(r%2)*s*.5
        while x<x1:
            w=s*R.uniform(.8,1.7)
            if not holes(x+w/2,y+h/2): S.box((x+w/2,y+h/2,z-.1+R.uniform(-.015,.015)),(w-.03,h-.03,.2),(R.uniform(-.01,.01),R.uniform(-.01,.01),R.uniform(-.012,.012)),.015)
            x+=w
        y+=h; r+=1
    return S.done('floor',m,.02)
def barrel(c,m,hoop,h=.95,r=.36,rot=(0,0,0),idx=0):
    pr=[(0,0),(r*.82,0),(r*.96,h*.25),(r,h*.5),(r*.96,h*.75),(r*.82,h),(r*.76,h),(r*.76,h-.05),(0,h-.05)]
    lathe('barrel',pr,c,m,18,rot,idx,False)
    M=Euler(rot).to_matrix()
    for q in (.16,.36,.64,.84):
        rr=r*(1-.72*(q-.5)**2)+.012; p=Vector(c)+M@Vector((0,0,h*q)); lathe('hoop',[(rr-.03,-.025),(rr,-.025),(rr,.025),(rr-.03,.025)],p,hoop,18,rot,idx,False)
def crate(c,s,m,rz=0,idx=0):
    S=Soup(); x,y,z=c; sx,sy,sz=s; M=Matrix.Rotation(rz,3,'Z')
    def add(p,d): 
        q=M@Vector(p); S.box((x+q.x,y+q.y,z+q.z),d,(0,0,rz),.008)
    n=4
    for i in range(n):
        zz=sz*(i+.5)/n
        for sg in(-1,1): add((0,sg*sy/2,zz),(sx,.03,sz/n-.015)); add((sg*sx/2,0,zz),(.03,sy,sz/n-.015))
        add((sx*(i+.5)/n-sx/2,0,sz),(sx/n-.012,sy,.03))
    for a in(-1,1):
        for b in(-1,1): add((a*sx/2*.94,b*(sy/2+.02),sz/2),(.09,.035,sz)); 
    for q in(.06,.94):
        add((0,-(sy/2+.022),sz*q),(sx,.03,.09))
    return S.done('crate',m,.008,idx)
def lantern(c,glass,metal,s=1,en=0,col='#ffb35a',hang=None,idx=0):
    x,y,z=c
    lathe('lg',[(0,-.13*s),(.085*s,-.13*s),(.115*s,0),(.085*s,.13*s),(0,.13*s)],c,glass,10,idx=idx)
    lathe('lt',[(.0,.27*s),(.03*s,.24*s),(.06*s,.2*s),(.15*s,.13*s),(.0,.13*s)],c,metal,10,idx=idx); lathe('lb',[(0,-.2*s),(.11*s,-.19*s),(.12*s,-.13*s),(0,-.13*s)],c,metal,10,idx=idx)
    for i in range(5):
        a=2*pi*i/5; tube('lw',[(x+.095*s*cos(a),y+.095*s*sin(a),z-.14*s),(x+.13*s*cos(a),y+.13*s*sin(a),z),(x+.095*s*cos(a),y+.095*s*sin(a),z+.14*s)],.007*s,metal,idx,res=1)
    if hang: tube('lh',[(x,y,z+.25*s),hang],.01,metal,idx,False,1)
    if en: light('POINT',(x,y-.0,z-.02),col,en,.12*s).data.use_shadow=True
def cloth(c,w,h,m,sag=.12,seed=0,idx=0,ny=10,nx=14,flap=.06,rz=0):
    """hanging cloth from top edge centre c"""
    r=random.Random(seed); ph=r.random()*6; v=[];f=[]
    for j in range(ny+1):
        for i in range(nx+1):
            u=i/nx-.5; t=j/ny; X=u*w*(1-.06*t); Y=flap*sin(u*9+ph+t*2)*t+flap*.5*sin(u*17+ph); Z=-t*h-sag*(0.25-u*u)*4*.3+.02*sin(u*12+ph)*t
            a=cos(rz);b=sin(rz); v.append((c[0]+X*a-Y*b,c[1]+X*b+Y*a,c[2]+Z))
    for j in range(ny):
        for i in range(nx): q=j*(nx+1)+i; f.append((q,q+1,q+nx+2,q+nx+1))
    o=obj('cloth',v,f,m,True,0,idx); return o
def vines(pts,leaf,bulb,stem,n=26,seed=1,drop=.5,en=0,idx=0):
    r=random.Random(seed); tube('vs',pts,.018,stem,idx,res=1)
    P=[Vector(p) for p in pts]; V=[];F=[];VB=[];FB=[]
    for k in range(n):
        t=r.random()*(len(P)-1); i=int(t); p=P[i].lerp(P[i+1],t-i); d=drop*r.uniform(.25,1); q=p+Vector((r.uniform(-.08,.08),r.uniform(-.12,.05),-d))
        tube('vd',[p,(p+q)/2+Vector((r.uniform(-.06,.06),0,0)),q],.007,stem,idx,res=1)
        for _ in range(int(3+d*9)):
            u=r.random(); a=p.lerp(q,u); s=r.uniform(.04,.09); th=r.uniform(0,6.28); i0=len(V)
            e=Vector((cos(th),sin(th)*.6,r.uniform(-.7,.1))).normalized(); o=e.cross(Vector((0,0,1))).normalized()*s*.45
            V+=[a,a+e*s*.5+o,a+e*s,a+e*s*.5-o]; F.append((i0,i0+1,i0+2,i0+3))
        s=r.uniform(.028,.05); i0=len(VB)
        for w in((0,0,1.3),(1,0,0),(0,1,0),(-1,0,0),(0,-1,0),(0,0,-1.6)): VB.append(q+Vector(w)*s)
        FB+=[tuple(i0+z for z in t3) for t3 in((0,1,2),(0,2,3),(0,3,4),(0,4,1),(5,2,1),(5,3,2),(5,4,3),(5,1,4))]
        if en and k%max(1,n//4)==0: light('POINT',q+Vector((0,-.15,0)),'#b8e86a',en,.15)
    obj('vl',V,F,leaf,idx=idx); obj('vb',VB,FB,bulb,True,idx=idx)
def shack(c,w,h,wood,roof,win,seed,lit=.6):
    r=random.Random(seed); x,y,z=c; S=Soup(); n=max(4,int(w/.22)); lean=r.uniform(-.09,.09)
    for i in range(n):
        S.box((x+(i+.5)*w/n-w/2+lean*h/2,y,z+h/2),(w/n-.012,.7,h*r.uniform(.96,1.03)),(0,lean,0),.012)
    S.done('sh',wood,.006); q=Soup(); 
    for i in range(6): q.box((x+lean*h+R.uniform(-.03,.03),y-.62+i*.24,z+h+.28-.07*i+.0-(.08 if i==0 else 0)),(w+.35,.3,.05),(.33,lean,0),.015)
    q.done('rf',roof,.006)
    for i in range(r.choice((1,2,2))):
        wx=x+(-.25+.5*i)*w*.9*(1 if i or 1 else 0)+lean*h*.5; wz=z+h*r.uniform(.45,.65); on=r.random()<lit
        box('w',(wx,y-.36,wz),(.3,.04,.36),win if on else _m['dark'],(0,lean+r.uniform(-.08,.08),0),0)
        box('wf',(wx,y-.39,wz),(.03,.03,.38),wood,(0,lean,0),0); box('wf',(wx,y-.39,wz),(.34,.03,.03),wood,(0,lean,0),0); box('wf',(wx,y-.39,wz-.2),(.42,.1,.04),wood,(0,lean,0),0)
def cam(p,tgt,lens,rx,ry):
    c=D.cameras.new('c'); c.lens=lens; c.clip_end=600; o=D.objects.new('c',c); bpy.context.collection.objects.link(o); o.location=p; o.rotation_euler=(Vector(tgt)-Vector(p)).to_track_quat('-Z','Y').to_euler()
    s=bpy.context.scene; s.camera=o; s.render.resolution_x=rx; s.render.resolution_y=ry; s.render.resolution_percentage=100; return o
def project(pts):
    s=bpy.context.scene; bpy.context.view_layer.update(); o={}
    for k,p in pts.items(): v=world_to_camera_view(s,s.camera,Vector(p)); o[k]=[round(v.x*s.render.resolution_x),round((1-v.y)*s.render.resolution_y)]
    return o
def shoot(path,spp,pct=100):
    s=bpy.context.scene; s.cycles.samples=spp; s.render.resolution_percentage=pct; s.render.image_settings.file_format='PNG'; s.render.image_settings.color_depth='16'; s.render.filepath=path; t=time.time(); bpy.ops.render.render(write_still=True); print('RENDER',path,round(time.time()-t,1))
def aux(path,far,pct=100):
    s=bpy.context.scene; m=D.materials.new('aux'); m.use_nodes=True; n=m.node_tree.nodes; n.clear(); l=m.node_tree.links
    cd=n.new('ShaderNodeCameraData'); mr=n.new('ShaderNodeMapRange'); mr.inputs[2].default_value=far; l.new(cd.outputs['View Distance'],mr.inputs[0])
    oi=n.new('ShaderNodeObjectInfo'); cc=n.new('ShaderNodeCombineColor'); l.new(mr.outputs[0],cc.inputs[0]); l.new(oi.outputs['Object Index'],cc.inputs[1]); e=n.new('ShaderNodeEmission'); l.new(cc.outputs[0],e.inputs[0]); o=n.new('ShaderNodeOutputMaterial'); l.new(e.outputs[0],o.inputs[0])
    vl=bpy.context.view_layer; vl.material_override=m; vt=s.view_settings.view_transform; lk=s.view_settings.look; s.view_settings.view_transform='Raw'; s.view_settings.look='None'; dn=s.cycles.use_denoising; s.cycles.use_denoising=False
    w=s.world; s.world=None; shoot(path,12,pct); s.world=w; vl.material_override=None; s.view_settings.view_transform=vt; s.view_settings.look=lk; s.cycles.use_denoising=dn
