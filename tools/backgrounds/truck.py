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
    dump('truck',{'rime':(4.55,1.3,0),'brake':(bx,by-.2,1.35),'barrel':(1.95,1.4,.95),'mail':(-2.35,1.1,.4),'fish':(-3.35,1.6,.65),'icetop':(-5.7,2,2.13),'icetop2':(-.35,2,2.07),'van':(vx,vy-1,1.4),'door':(vx+.72,vy-.9,1),'chim':(vx+1.3,vy+.2,4.0),'lant':(-4.3,1.4,2),'edge':(0,3.25,0)})
    # the ice on the brake thaws, so it is left out of the main render. The mountains move behind it, so it has to be see-through
    ice_=named('ic','ifz'); hidden(ice_,True)
    if not STATES: shoot(ROOT+'/out/truck.png',spp,pct); aux2(ROOT+'/out/truck_aux.png',pct)
    hidden(ice_,False); state('truck','brakeice',(1440,540,1650,720),spp,pct)
def strip(name,L,rx,ry,z0,build,sky_=None,transp=False):
    s=reset(); lib._m.clear(); R.seed(5); M=mats(); build(M,L); s.render.film_transparent=transp
    c=D.cameras.new('c'); c.type='ORTHO'; c.ortho_scale=L; c.clip_end=900; o=D.objects.new('c',c); bpy.context.collection.objects.link(o); hh=L*ry/rx; o.location=(0,-120,z0+hh/2); o.rotation_euler=(pi/2,0,0); s.camera=o; s.render.resolution_x=rx; s.render.resolution_y=ry
    shoot(ROOT+f'/out/{name}.png',max(16,spp//2),pct)
def P(x,L,k,seed,o=6):
    a=2*pi*x/L; r=L*k/(2*pi); return noise.fractal(Vector((r*cos(a),r*sin(a),seed)),1,2,o)
# What goes past. The truck climbs to the right up the outside of the cliff, and the picture is level with the truck, so everything that stands upright leans
LEAN=tan(radians(9))
def leaning(objs,z0=0):
    bpy.context.view_layer.update(); k=Matrix.Identity(4); k[0][2]=LEAN; k[0][3]=-LEAN*z0
    for o in objs:                                                     # the points themselves, because an object can turn and stretch but not lean
        if o.type in ('MESH','CURVE','FONT'): o.data.transform(o.matrix_world.inverted()@k@o.matrix_world)
        else: o.location=k@o.location
def wrapped(L,x): return [x+k for k in(-L,0,L) if -L/2-6<x+k<L/2+6]   # whatever hangs over one end has to come in at the other
if 'far' in which:
    def far(M,L):
        q=random.Random(7); rk=mat('cliff','#8d6f86','#3f3054',.9,scale=.5,bump=.9,bscale=1.2,island=.1,grime='#4a4f4a'); win=emis('fw','#ffc46a',6); roofs=[mat('fr%d'%i,a,b,.85,scale=2,bump=.3) for i,(a,b) in enumerate((('#5b4a66','#2f2744'),('#6f4f52','#3a2836'),('#4f5f6a','#2a3344')))]
        top=lambda x: 23+3.2*P(x,L,.06,2)+1.2*P(x,L,.3,5)
        surf('cf',lambda u,v:((x:=-L/2-6+(L+12)*u),12-5*P(x,L,.10,1+v*1.6)-1.6*P(x,L,.5,3+v*7)-2*v,-4+(top(x)+4)*v),620,190,rk)
        for i in range(74):                                            # the undercity, hanging on
            x0=q.uniform(-L/2,L/2); z=q.uniform(1.5,21); w,h,d=q.uniform(1.6,3.6),q.uniform(1.6,3.8),2.6; y=q.uniform(1.6,4.6)-z*.02; c=q.choice(roofs); t=q.uniform(-.03,.03); wn=[(q.choice((-.28,0,.28))*w,q.uniform(-.25,.28)*h) for _ in range(q.choice((1,1,2,3)))]; lit=q.random()<.8; r_=q.uniform(.15,.3)*q.choice((1,-1)); side=q.choice((-1,1))
            for x in wrapped(L,x0):
                box('fh',(x,y,z+h/2),(w,d,h),c,(0,t,0),.03); box('fo',(x,y-.15,z+h+.12),(w*1.16,d*1.15,.16),roofs[(i+1)%3],(0,r_*.5,0),.02)
                for a,b in wn: box('fw',(x+a,y-d/2-.03,z+h/2+b),(.34,.06,.46),win if lit else M['dark'],(0,t,0),0)
                for e in(-1,1): cyl('fs',(x+e*w*.4,y-d*.4,z),(x+e*w*.3,y+1.6,z-1.7),.07,M['wood'],6)
                if i%3==0: cyl('fc',(x+w*.3,y,z+h),(x+w*.3,y,z+h+1.0),.1,M['iron'],8)
                if i%4==0: box('fl',(x+side*(w*.5+.9),y-.4,z+.2),(1.9,1.0,.08),M['deck'],bevel=0); tube('fv',[(x+side*w*.5,y-.8,z+1.0),(x+side*(w*.5+1.8),y-.8,z+1.0)],.025,M['iron'])
        for z0,r_ in((8.5,.42),(16.8,.3)):                              # the pipes go all the way along
            tube('fp',[(x,.6+.3*sin(2*pi*3*x/L),z0+.5*sin(2*pi*2*x/L)) for x in [-L/2-8+(L+16)*k/24 for k in range(25)]],r_,M['iron'])
        leaning([o for o in D.objects if o.type!='CAMERA'],8)
        light('SUN',(0,0,0),'#ffa476',2.3,.1).rotation_euler=Euler((radians(70),0,radians(-38))); light('SUN',(0,0,0),'#8f8fe0',.9,.2).rotation_euler=Euler((radians(40),0,radians(30))); world((.24,.20,.40),.7)
    strip('truck_far',80,3200,1080,0,far,transp=True); aux(ROOT+'/out/truck_far_aux.png',300,pct)
if 'near' in which:
    def near(M,L):
        q=random.Random(3)
        def g(u,v): x=-L/2-2+(L+4)*u; return (x,10-9*v,1.35+.5*P(x,L,.12,4,6)-3.2*v+.22*P(x,L,.9,8,4))
        surf('gs',g,400,24,M['rock']); made=[]
        for i in range(4):                                              # lamps, and everybody's washing hung between them
            x=-L/2+(i+.5)*L/4
            for X_ in wrapped(L,x):
                made+=[cyl('tp',(X_,4,0),(X_,4,7.2),.12,M['wood'],10),box('ta',(X_+.5,3.9,6.9),(1.5,.12,.13),M['wood'])]
                was=set(D.objects); lantern((X_+1.05,3.85,5.95),M['lamp'],M['iron'],1.7,70,hang=(X_+1.05,3.9,6.8)); made+=list(set(D.objects)-was)
            if i%2==0:
                sag=lambda t: 6.1-1.5*t*(1-t)*2
                hung=[(.14+.15*k+q.uniform(-.02,.02),q.uniform(.55,.95),q.uniform(.8,1.5),q.choice('red cloth cream canvas'.split())) for k in range(5)]
                for X_ in wrapped(L,x):
                    made.append(tube('wr',[(X_+L/4*t,3.9,sag(t)) for t in(0,.25,.5,.75,1)],.02,M['dark']))
                    for t,w,h,m in hung:
                        xx=X_+L/4*t; made.append(surf('wsh',lambda u,v,xx=xx,w=w,h=h,t=t:(xx+w*(u-.5)+.05*sin(v*4),3.88+.09*sin(u*9+v*3),sag(t)-h*v-.03*sin(u*7)),14,12,M.get(m) or M['cloth']))
        for i in range(9):
            x=-L/2+(i+.5)*L/9+q.uniform(-1,1); k=i%3; h=q.uniform(.7,1.1)
            z=g((x+L/2+2)/(L+4),1/3)[2]-.06
            if k==0: made.append(box('ib',(x,7.0,z+h/2),(1.0,1.0,h),M['ice'],(0,0,q.random()),.08))
            elif k==1: barrel((x,7.0,z),M['wood'],M['iron'],1.1,.42)
            else: crate((x,7.0,z),(1.1,.9,.9),M['wood'],q.random())
        leaning(made,1)
        light('SUN',(0,0,0),'#ffb088',2.0,.05).rotation_euler=Euler((radians(60),0,radians(-38))); light('SUN',(0,0,0),'#8f8fe0',1.0,.2).rotation_euler=Euler((radians(40),0,radians(30))); world((.24,.20,.42),.7)
    strip('truck_near',34,3400,1080,-2.6,near,transp=True)
