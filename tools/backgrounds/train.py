import sys, os; sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from lib2 import *
pct=int(sys.argv[1]); spp=int(sys.argv[2]); which=sys.argv[3:] or ['wagon','far','near']; STATES='states' in which # only the small pictures of things that change
W,H=2100,1080
if 'wagon' in which or STATES:
    s=reset(); lib._m.clear(); R.seed(31); M=mats(); s.render.film_transparent=True
    S=Soup()
    for i in range(16): S.box((0,-6.6+i*.62,-.06),(24,.59,.12),(0,0,R.uniform(-.001,.001)),.004)
    S.done('dk',M['deck'],.012)
    box('edge',(0,3.25,-.1),(24,.16,.42),M['iron']); S=Soup(); [S.box((-11+i*1.5,3.32,-.1),(.1,.08,.5)) for i in range(16)]; S.done('eb',M['brass'],.02)
    # stakes + chains + ice
    for x in(-7.0,-4.3,-1.5,1.0): box('stk',(x,3.05,1.0),(.16,.16,2.1),M['wood'],j=.01); lathe('ring',[(.09,-.03),(.13,-.03),(.13,.03),(.09,.03),(.09,-.03)],(x,2.92,1.5),M['iron'],12,(pi/2,0,0))
    def ice(x,y,z,w,d,h,rz=0):
        o=box('ice',(x,y,z+h/2),(w,d,h),M['ice'],(R.uniform(-.015,.015),R.uniform(-.015,.015),rz),.07,.05); return o
    for a in((-6.35,2.2,0,1.25,1.4,1.15),(-4.95,2.25,0,1.3,1.4,1.1),(-5.7,2.25,1.13,1.35,1.3,1.0),(-3.3,2.2,0,1.5,1.4,1.2),(-1.0,2.3,0,1.35,1.4,1.05),(.35,2.3,0,1.2,1.4,1.15),(-.35,2.3,1.12,1.3,1.3,.95)): ice(*a,R.uniform(-.05,.05))
    S=Soup(); [S.box((-6.5+R.uniform(0,7.4),1.42+R.uniform(-.3,.1),.05),(.16,.16,.1),(R.random(),R.random(),R.random()),.03) for _ in range(22)]; S.done('chips',M['ice'],.01)
    for i in range(60): 
        x=-6.8+R.random()*8; lathe('st',[(0,-.02),(R.uniform(.12,.3),0),(.02,.05)],(x,R.uniform(1.2,1.6),0),M['straw'],7)
    tube('ch1',[(-7,2.9,1.5),(-6.2,1.5,1.2),(-5.4,1.5,1.05),(-4.3,2.9,1.5)],.03,M['iron']); tube('ch2',[(-1.5,2.9,1.5),(-.6,1.55,1.05),(.3,1.55,1.05),(1,2.9,1.5)],.03,M['iron'])
    # the fish that got frozen
    box('fsh',(-3.35,1.72,.62),(.52,.05,.16),M['rust'],(0,.12,0),.05)
    # mail sacks and barrel
    for x,y,r,h in((-2.45,1.5,.36,.62),(-1.95,1.2,.32,.5)): lathe('sk',[(0,0),(r,.02),(r*1.12,h*.35),(r*.9,h*.75),(r*.35,h),(r*.5,h*1.18),(0,h*1.15)],(x,y,0),M['cloth'],14)
    sign('RETURN\nTO SENDER',(-2.42,1.06,.36),.56,.3,M['paper'],M['ink'],.105,.05)
    barrel((1.95,1.5,0),M['wood'],M['iron'],.95,.4); lathe('br',[(0,0),(.32,0)],(1.95,1.5,.87),mat('brine','#6fa79a','#3f6f6a',.05,bump=.05),18); sign('SALT SKYFISH',(1.95,1.06,.5),.72,.2,M['paper'],M['ink'],.1,.02)
    box('fs2',(1.88,1.42,.95),(.12,.06,.34),M['rust'],(.2,.3,0),.04)
    # brake
    bx,by=3.35,1.7
    lathe('bb',[(0,0),(.26,0),(.26,.1),(.1,.16),(.08,1.15),(0,1.2)],(bx,by,0),M['iron'],14); lathe('bw',[(.42,-.04),(.5,-.04),(.5,.04),(.42,.04),(.42,-.04)],(bx,by-.12,1.35),M['woodr'],24,(pi/2-.35,0,0)); lathe('bh',[(0,-.06),(.1,-.06),(.1,.08),(0,.08)],(bx,by-.12,1.35),M['brass'],14,(pi/2-.35,0,0))
    for a in range(3): t=a*pi/3+.2; cyl('bs',(bx-.45*cos(t),by-.12-.45*sin(t)*sin(.35)*0,1.35-.45*sin(t)),(bx+.45*cos(t),by-.12,1.35+.45*sin(t)),.025,M['brass'],8)
    for i in range(12): x=bx+R.uniform(-.42,.42); L=R.uniform(.12,.4); lathe('ic',[(0,0),(.05,0),(.03,-L*.5),(.004,-L)],(x,by-.16,1.35-.45*sqrt(max(0,1-((x-bx)/.5)**2))),M['ice'],7)
    lathe('ifz',[(0,0),(.16,.02),(.2,.2),(.13,.42),(0,.5)],(bx,by,.9),M['ice'],12); sign('BRAKE',(bx,by-.25,.62),.56,.2,M['paper'],M['ink'],.13,.02)
    # brake van
    vx,vy=6.15,2.1; S=Soup()
    for i in range(16):
        x=vx-1.75+i*.234
        if 3<=i<=6: S.box((x,vy-.9,.42),(.22,.07,.85)); S.box((x,vy-.9,2.35),(.22,.07,.55))
        elif 9<=i<=12: S.box((x,vy-.9,2.42),(.22,.07,.4))
        else: S.box((x,vy-.9,1.32),(.22,.07,2.65))
    [S.box((vx-1.85,vy-.75+i*.22,1.32),(.07,.21,2.65)) for i in range(8)]; S.done('vn',M['woodr'],.008); box('vb',(vx,vy+.9,1.3),(3.7,.07,2.6),M['wood']); box('dr',(vx+.72,vy-.5,1.1),(.9,.05,2.2),M['wood'],(0,0,.5))
    v=[];f=[]
    for i in range(13): t=i/12; x=vx-2.05+4.1*t; z=2.62+.5*sin(pi*t); v+=[(x,vy-1.25,z),(x,vy+1.2,z)]
    f=[(2*i,2*i+1,2*i+3,2*i+2) for i in range(12)]; o=obj('rf',v,f,M['iron']); q=o.modifiers.new('s','SOLIDIFY'); q.thickness=.08
    v=[(x,y,z+.1+.05*sin(x*4)) for x,y,z in v]; o=obj('rs',v,f,M['snow'],True); q=o.modifiers.new('s','SOLIDIFY'); q.thickness=.14
    box('wl',(vx-.7,vy-.45,1.45),(.9,.05,1.1),M['win'],bevel=0); box('wf',(vx-.7,vy-.93,1.45),(.05,.05,1.2),M['cream']); box('wf',(vx-.7,vy-.93,1.45),(.95,.05,.05),M['cream']); box('ws',(vx-.7,vy-1.0,.88),(1.1,.22,.06),M['cream'])
    light('POINT',(vx-.6,vy-1.3,1.5),'#ffb45a',70,.2); tube('ch',[(vx+1.3,vy+.2,2.8),(vx+1.3,vy+.2,3.7)],.11,M['iron']); lathe('cc',[(.02,.3),(.24,.1),(.24,.06),(0,.06)],(vx+1.3,vy+.2,3.7),M['iron'],14)
    sign('N. ICE RAIL  No.7',(vx-.55,vy-.98,2.3),1.75,.27,M['woodb'],M['cream'],.17)
    lantern((vx-1.95,vy-1.25,2.2),M['lamp'],M['iron'],1.15,60,hang=(vx-1.9,vy-1.1,2.75))
    lantern((-4.3,1.4,2.05),M['lamp'],M['iron'],1,40,hang=(-4.3,2.9,2.3)); tube('hk',[(-4.3,2.95,2.05),(-4.3,2.4,2.42),(-4.3,1.4,2.32)],.03,M['iron'])
    # snow drift on deck
    for i in range(9): x=R.uniform(-8,8); y=R.choice((2.9,-3.6,-4.4)); lathe('sd',[(0,.13),(.5,.09),(.9,0)],(x,y,0),M['snow'],14)
    crate((4.6,-4.2,0),(1,.9,.8),M['wood'],.25,2); lathe('snc',[(0,.16),(.4,.12),(.62,0)],(4.6,-4.2,.82),M['snow'],14,idx=2)
    light('SUN',(0,0,0),'#b6ccff',2.6,.08).rotation_euler=Euler((radians(52),0,radians(32))); light('AREA',(0,-7,6),'#9fb2f0',700,7,(0,2,.5)); light('AREA',(-2,7,4),'#8fd0ff',700,5,(-2,1.5,.8)); world((.22,.3,.5),.7)
    cam((0,-11.5,2.9),(0,3,1.75),33,W,H)
    dump('train',{'rime':(4.55,1.3,0),'brake':(bx,by-.2,1.35),'barrel':(1.95,1.4,.95),'mail':(-2.35,1.1,.4),'fish':(-3.35,1.6,.65),'icetop':(-5.7,2,2.13),'icetop2':(-.35,2,2.07),'van':(vx,vy-1,1.4),'door':(vx+.72,vy-.9,1),'chim':(vx+1.3,vy+.2,4.0),'lant':(-4.3,1.4,2),'edge':(0,3.25,0)})
    # the ice on the brake thaws, so it is left out of the main render. The mountains move behind it, so it has to be see-through
    ice_=named('ic','ifz'); hidden(ice_,True)
    if not STATES: shoot(ROOT+'/out/train.png',spp,pct); aux2(ROOT+'/out/train_aux.png',pct)
    hidden(ice_,False); state('train','brakeice',(1440,540,1650,720),spp,pct)
def strip(name,L,rx,ry,z0,build,sky_=None,transp=False):
    s=reset(); lib._m.clear(); R.seed(5); M=mats(); build(M,L); s.render.film_transparent=transp
    c=D.cameras.new('c'); c.type='ORTHO'; c.ortho_scale=L; c.clip_end=900; o=D.objects.new('c',c); bpy.context.collection.objects.link(o); hh=L*ry/rx; o.location=(0,-120,z0+hh/2); o.rotation_euler=(pi/2,0,0); s.camera=o; s.render.resolution_x=rx; s.render.resolution_y=ry
    shoot(ROOT+f'/out/{name}.png',max(16,spp//2),pct)
def P(x,L,k,seed,o=6):
    a=2*pi*x/L; r=L*k/(2*pi); return noise.fractal(Vector((r*cos(a),r*sin(a),seed)),1,2,o)
if 'far' in which:
    s=reset(); lib._m.clear(); R.seed(5); M=mats(); L=80; s.render.film_transparent=True
    def Q(x,y,k,seed,o): a=2*pi*x/L; r=L*k/(2*pi); return Vector((r*cos(a),r*sin(a),y*k+seed))
    def fz(u,v):
        x=-L/2-3+(L+6)*u; y=96*v; g=0;amp=1;k=.055;w=1
        for o in range(7):
            n=1-abs(noise.noise(Q(x,y,k,o*7.7,1))*1.6); n=max(0,n)**2*w; g+=n*amp; w=min(1,n*1.6); amp*=.5; k*=2.03
        env=.10+.9*min(1,v*1.25)**1.3; return (x,y,g*10.5*env-7*(1-env)-1.5)
    m=D.materials.new('mtn'); m.use_nodes=True; n=m.node_tree.nodes; l=m.node_tree.links; p=[x for x in n if x.type=='BSDF_PRINCIPLED'][0]; ge=n.new('ShaderNodeNewGeometry'); sp=n.new('ShaderNodeSeparateXYZ'); l.new(ge.outputs['Normal'],sp.inputs[0]); nz=n.new('ShaderNodeTexNoise'); nz.inputs['Scale'].default_value=.9; nz.inputs['Detail'].default_value=8; tc=n.new('ShaderNodeTexCoord'); l.new(tc.outputs['Object'],nz.inputs['Vector'])
    ad=n.new('ShaderNodeMath'); ad.operation='MULTIPLY_ADD'; ad.inputs[1].default_value=.35; l.new(nz.outputs[0],ad.inputs[0]); l.new(sp.outputs[2],ad.inputs[2]); cr=n.new('ShaderNodeValToRGB'); cr.color_ramp.elements[0].position=.58; cr.color_ramp.elements[1].position=.74; cr.color_ramp.elements[0].color=(*hexc('#4a4f7c'),1); cr.color_ramp.elements[1].color=(*hexc('#eaf1ff'),1); l.new(ad.outputs[0],cr.inputs[0]); l.new(cr.outputs[0],p.inputs['Base Color']); p.inputs['Roughness'].default_value=.85
    surf('mt',fz,900,620,m)
    light('SUN',(0,0,0),'#cfe0ff',3.6,.05).rotation_euler=Euler((radians(62),0,radians(52))); world((.18,.26,.55),.75)
    rx,ry=3200,1080; c=D.cameras.new('c'); c.type='ORTHO'; c.ortho_scale=L; c.clip_end=900; o=D.objects.new('c',c); bpy.context.collection.objects.link(o); t=radians(13); o.rotation_euler=(pi/2-t,0,0); tgt=Vector((0,48,17.5)); o.location=tgt-Vector((0,cos(t),-sin(t)))*200; s.camera=o; s.render.resolution_x=rx; s.render.resolution_y=ry
    shoot(ROOT+'/out/train_far.png',max(16,spp//2),pct); 
    aux(ROOT+'/out/train_far_aux.png',300,pct)
if 'near' in which:
    def near(M,L):
        def g(u,v): x=-L/2-2+(L+4)*u; return (x,10-9*v,1.35+.9*P(x,L,.12,4,6)-3.2*v+.12*P(x,L,.9,8,4))
        surf('gs',g,400,24,M['snow'])
        for i in range(11): 
            x=-L/2+(i+.5)*L/11+R.uniform(-1,1); h=R.uniform(.7,2.2); box('ib',(x,7.0,.85+h/2),(R.uniform(.8,2.2),1.2,h),M['ice'],(R.uniform(-.2,.2),R.uniform(-.2,.2),R.random()),.12,.2)
        for i in range(4):
            x=-L/2+(i+.5)*L/4; cyl('tp',(x,4,0),(x,4,7.6),.12,M['wood'],10); box('ta',(x,3.9,7.1),(1.7,.12,.13),M['wood']); box('ta',(x,3.9,6.6),(1.3,.12,.12),M['wood']); [lathe('is',[(0,0),(.07,0),(.07,.16),(0,.2)],(x+q,3.9,7.17),M['copper'],8) for q in(-.7,.7)]; lathe('sc',[(0,.14),(.2,.05),(.24,0)],(x,4,7.55),M['snow'],10)
            for z,q in((7.3,.7),(6.75,-.5)):
                a=(x+q,3.9,z); b=(x+q+L/4,3.9,z); tube('wr',[a,((a[0]+b[0])/2,3.9,z-.75),b],.022,M['dark'])
                if i==3: tube('wr',[(a[0]-L,3.9,z),((a[0]+b[0])/2-L,3.9,z-.75),(b[0]-L,3.9,z)],.022,M['dark'])
        light('SUN',(0,0,0),'#c4d6ff',2.8,.05).rotation_euler=Euler((radians(52),0,radians(38))); world((.2,.3,.55),.7)
    strip('train_near',34,3400,1080,-2.6,near,transp=True)
