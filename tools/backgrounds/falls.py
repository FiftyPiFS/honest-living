import sys, os; sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from lib2 import *
pct=int(sys.argv[1]); spp=int(sys.argv[2]); which=sys.argv[3:] or ['night','dusk']
s=reset(); W,H=2100,1080; R.seed(21); M=mats()
flags(-10,10,-7,2.7,M['flr'],.75); 
bpy.context.view_layer.objects.active=None
D.objects['floor'].pass_index=1
o=box('sub',(0,-2,-.3),(22,9.4,.12),M['dark'],bevel=0,idx=1)
S=Soup(); [S.box((-10+i*.7,2.75+R.uniform(-.03,.03),.05),(.68,.5,.34),(0,0,R.uniform(-.03,.03)),.02) for i in range(30)]; S.done('kerb',M['stone'],.04,1)
S=Soup(); [S.box((-10+i*.9,2.75,-.7),(.88,.6,1.1),(0,0,0),.03) for i in range(24)]; S.done('kb',M['stone'],.05,1)
rail(-3.3,4.2,2.75,M['brass'],.2,1.0,.5,1,True)
for x in(-3.4,4.3): lathe('pl',[(.24,0),(.24,.12),(.17,.2),(.15,.95),(.22,1.05),(.22,1.15),(0,1.35)],(x,2.75,.2),M['stone'],12,idx=1)
# amphitheatre cliff with a worn channel
CX=.6
def cliff(u,v):
    x=-19+38*u; z=-13+18.2*v; bow=.035*(x-CX)**2*.5; ch=exp(-((x-CX)/2.9)**4); r=1.5*fb(x*.23,z*.16,3)+.5*abs(fb(x*.9,z*.5,7,5))
    y=17.5-bow-r*(1-ch*.86)+ch*(1.7+.55*sin(z*1.1+x*.4)*.5)+(.16*fb(x*2.6,z*.2,5)+.22*fb(x*.8,z*1.1,9))*ch; top=.45*fb(x*.5,2,9)
    if v>.985: y+=3
    return (x,y,z+top*v*(1-ch)-ch*.7*max(0,v-.8)*5)
cl=surf('cliff',cliff,300,150,M['rock'])
cl.data.materials.append(M['pale'])
for p in cl.data.polygons:
    q=p.center; w=2.75+.5*fb(q.z*.5,3,1,4)+.35*fb(q.z*1.7,q.x,2,3)
    if abs(q.x-CX)<w and q.z<4.6: p.material_index=1
from mathutils import Matrix
def boulder(c,r,m,seed,idx=0):
    n=22;k=14
    def f(u,v):
        a=2*pi*u; b=pi*(v-.5); d=Vector((cos(a)*cos(b),sin(a)*cos(b),sin(b))); g=1+.35*noise.fractal(d*1.3+Vector((seed,0,0)),1,2,5); return (c[0]+d.x*r[0]*g,c[1]+d.y*r[1]*g,c[2]+d.z*r[2]*g)
    return surf('bd',f,n,k,m,idx)
for i in range(30):
    x=CX+R.uniform(-2.5,2.5); z=R.uniform(-8.5,3.6); q=R.uniform(.25,.8); boulder((x,18.3,z),(q*1.2,q*1.1,q*.55),M['pale'],i*3.1)
# intake: weir + three great pipes stealing the river
box('weir',(CX,17.0,4.7),(6.6,1.2,.7),M['stone'],j=.03,idx=0)
for i in range(3):
    z=4.15-.62*i; tube('pp',[(CX+1.2-i*.3,17,4.6-.2*i),(CX+2.6,15.9,z),(CX+5.4,15.1,z-.25),(CX+10,14.6,z-1.6),(16,14.2,z-4.4)],.27,M['rust'],res=6)
    for q,x in enumerate((CX+3.4,CX+6.2,CX+8.8)): lathe('fl',[(.24,-.08),(.36,-.08),(.36,.08),(.24,.08)],(x,15.55-.19*(x-CX-3.4),z-[.07,.45,1.12][q]),M['iron'],14,(0,pi/2+.1*q,0),smooth=False)
# viaduct
vz=5.85
S=Soup(); [S.box((-20+i*1.02,14.6,vz),(1.0,2.0,.42),(0,0,0),.02) for i in range(42)]; [S.box((-20+i*1.02,13.65,vz+.34),(1.0,.22,.34),(0,0,0),.02) for i in range(42)]; S.done('vd',M['stone'],.03,1)
piers=[-15.6,-9.6,-3.7,4.9,10.9,16.9]
for a,b in zip(piers,piers[1:]):
    c=(a+b)/2; hw=(b-a)/2-.55; hh=hw*(.62 if hw<3.4 else .5); T=Soup(); n=int(hw*pi/.42)
    for i in range(n): t=pi*(i+.5)/n; T.box((c+(hw+.2)*cos(t),14.6,vz-.4-hh+(hh+.2)*sin(t)),(.42,1.8,pi*hw/n*.95),(0,-t,0),.02)
    T.done('ar',M['stone'],.03,1)
    P=Soup()
    for i in range(int((b-a)/.5)):
        x=a+(i+.5)*.5; dx=(x-c)/(hw+.35)
        zt=vz-.2; zb=vz-.4-hh+(hh+.35)*sqrt(max(0,1-dx*dx)) if abs(dx)<1 else vz-.4-hh
        if zt-zb>.12: P.box((x,14.6,(zt+zb)/2),(.49,1.55,zt-zb),(0,0,0),.01)
    P.done('sp',M['stone'],.02,1)
for x in piers:
    P=Soup(); z=vz-3.0
    if abs(x)<8: zz=-9
    else: zz=-6
    while z>zz: P.box((x,14.6,z),(1.05+.03*(vz-z),1.6,.46),(0,0,R.uniform(-.02,.02)),.03); z-=.48
    P.done('pr',M['stone'],.04,1)
for x in(-6.6,.6,7.8): lantern((x,13.5,vz+1.0),M['lamp'],M['iron'],1.5,90,'#ffa646',idx=1); cyl('lp',(x,13.55,vz),(x,13.55,vz+.75),.04,M['iron'],8,1)
# city tiers above
for i in range(34):
    x=R.uniform(-17,17); t=R.choice((0,1,2)); 
    if abs(x-CX)<4 and t==0: continue
    w=R.uniform(1.2,2.3); h=R.uniform(1.4,2.8); shack((x,20.5+t*3.2,5.0+t*1.3),w,h,R.choice((M['stone'],M['woodb'],M['stone'])),M['rust'],M['win'],i+60,.6)
# KIOSK left
kx,ky=-5.35,2.0
S=Soup(); 
for i in range(10): S.box((kx-.95+i*.21,ky-.55,.5),(.2,.07,1.0),(0,R.uniform(-.01,.01),0),.006)
for q in(-1.02,1.02): [S.box((kx+q,ky-.45+i*.22,1.25),(.07,.21,2.5),(0,0,0),.006) for i in range(5)]
S.done('kf',M['woodb'],.008,1); box('kbk',(kx,ky+.5,1.25),(2.1,.06,2.5),M['wood'],idx=1); box('kc',(kx,ky-.6,1.03),(2.35,.5,.07),M['deck'],idx=1)
for i in range(7):
    x0=kx-1.3+i*.372; x1=x0+.372; v=[]
    for y,z in ((ky+.6,2.95),(ky-.1,2.8),(ky-.75,2.5),(ky-.95,2.28)): v+=[(x0,y,z),(x1,y,z)]
    v+=[((x0+x1)/2,ky-.95,2.14)]; obj('aw',v,[(0,1,3,2),(2,3,5,4),(4,5,7,6),(6,7,8)],[M['cloth'],M['woodb']][i%2],idx=1)
sign('TICKETS',(kx,ky-1.0,2.62),1.35,.34,M['woodr'],M['cream'],.25,.03,1)
sign('Next fall:\nSHORTLY',(kx-.42,ky-.61,.52),.95,.55,M['paper'],M['ink'],.17,-.03,1)
box('sh',(kx,ky+.38,1.62),(1.9,.2,.05),M['wood'],idx=1)
for i,(c,e) in enumerate((('#b6362f',0),('#5b9fc0',0),('#b6362f',0),('#d9a441',0),('#5b9fc0',0),('#b6362f',0))): lathe('gl',[(0,0),(.075,0),(.095,.2),(.085,.2),(.07,.03)],(kx-.75+i*.3,ky+.36,1.65),mat('g'+c,c,c,.12,bump=0),14,idx=1)
light('POINT',(kx,ky-.1,2.15),'#ffc070',45,.15); lantern((kx+1.25,ky-.75,1.95),M['lamp'],M['iron'],1,30,hang=(kx+1.2,ky-.7,2.4),idx=1)
# stove
lathe('st',[(0,0),(.24,0),(.27,.1),(.27,.55),(.2,.62),(0,.62)],(-3.55,1.55,.12),M['iron'],16,idx=1); [cyl('sl',(-3.55+a,1.55+b,0),(-3.55+a*.9,1.55+b*.9,.15),.03,M['iron'],6,1) for a,b in((-.2,-.15),(.2,-.15),(0,.2))]; box('sf',(-3.55,1.27,.42),(.24,.03,.17),emis('fire','#ff7a22',18),bevel=0,idx=1); light('POINT',(-3.55,.95,.45),'#ff7a30',22,.1)
lathe('kt',[(0,0),(.16,0),(.19,.09),(.15,.2),(.05,.25),(0,.27)],(-3.55,1.55,.74),M['copper'],16,idx=1); tube('ks',[(-3.4,1.55,.8),(-3.28,1.52,.9),(-3.24,1.5,.98)],.025,M['copper'],1); tube('kh',[(-3.68,1.55,.93),(-3.55,1.55,1.14),(-3.42,1.55,.93)],.015,M['iron'],1)
# telescope
cyl('tp',(-1.55,2.1,0),(-1.55,2.1,1.0),.05,M['iron'],10,1); lathe('tb',[(.22,0),(.22,.06),(.06,.12)],(-1.55,2.1,0),M['iron'],14,idx=1); cyl('tt',(-1.8,1.85,1.02),(-1.25,2.45,1.22),.1,M['brass'],16,1); cyl('tt2',(-1.92,1.72,.98),(-1.8,1.85,1.02),.065,M['brass'],14,1)
# SIGN board at the rail
sign('THE EDGE-FALL',(1.55,2.62,.92),2.15,.62,M['woodb'],M['cream'],.27,-.02,1); t=text('wonder of the skies (temporarily paused)',(1.55,2.57,.7),.088,M['cream'],(pi/2,-.02,0)); t.pass_index=1
# SIGNAL post
gx,gy=3.45,1.75
lathe('gb',[(0,0),(.3,0),(.3,.1),(.14,.2),(.075,.35),(.065,3.5),(.12,3.6),(0,3.75)],(gx,gy,0),M['iron'],14,idx=1); S=Soup(); [S.box((gx,gy-.1,.6+i*.36),(.36,.05,.045)) for i in range(7)]; S.done('ld',M['iron'],.01,1)
box('gl',(gx,gy-.16,2.98),(.46,.36,.56),M['iron'],idx=1); lathe('gr',[(.14,0),(.19,0),(.19,.12),(.14,.12),(.14,0)],(gx,gy-.32,3.0),M['brass'],20,(pi/2,0,0),idx=1); lathe('gd',[(0,0),(.14,0)],(gx,gy-.35,3.0),M['dark'],20,(pi/2,0,0),idx=1)
S=Soup(); S.box((gx+.52,gy-.05,3.42),(1.0,.04,.17),(0,-.35,0)); S.done('arm',M['woodr'],.01,1); S=Soup(); S.box((gx+.82,gy-.08,3.31),(.12,.04,.175),(0,-.35,0)); S.done('arm2',M['cream'],.005,1)
sign('FALLS HALT\nrequest stop: show red',(gx,gy-.2,1.6),1.28,.46,M['paper'],M['ink'],.115,.02,1)
# SLUICE wheel
wx,wy=5.95,1.8
lathe('sb',[(0,0),(.5,0),(.5,.15),(.34,.25),(.28,.8),(.36,.95),(.36,1.05),(0,1.1)],(wx,wy,0),M['stone'],10,smooth=False,idx=1)
lathe('sw',[(.62,-.045),(.72,-.045),(.72,.045),(.62,.045),(.62,-.045)],(wx,wy-.42,1.15),M['brass'],28,(pi/2,0,0),idx=1); lathe('sh',[(0,-.06),(.14,-.06),(.14,.06),(0,.06)],(wx,wy-.42,1.15),M['brass'],16,(pi/2,0,0),idx=1); cyl('ax',(wx,wy-.4,1.15),(wx,wy+.1,1.15),.06,M['iron'],10,1); box('ab',(wx,wy+.05,1.05),(.3,.3,.5),M['iron'],idx=1)
for a in range(4): t=a*pi/4; cyl('spk',(wx-.65*cos(t),wy-.42,1.15-.65*sin(t)),(wx+.65*cos(t),wy-.42,1.15+.65*sin(t)),.028,M['brass'],8,1)
box('kh',(wx,wy-.49,1.15),(.05,.02,.1),M['dark'],bevel=0,idx=1); tube('chn',[(wx-.6,wy-.5,1.4),(wx-.1,wy-.56,.85),(wx+.55,wy-.5,1.5)],.03,M['iron'],1)
sign('SLUICE\nby order: SHUT',(wx+.05,wy-.44,.42),.85,.36,M['woodr'],M['cream'],.13,.03,1); tube('sp',[(wx+.3,wy+.2,.4),(wx+1.2,wy+.4,.3),(9.5,2.2,.35)],.13,M['rust'],1)
# steps up right to the halt
S=Soup(); [S.box((8.0,.9+i*.32,.1+i*.26),(1.7,.36,.28),(0,0,R.uniform(-.02,.02)),.02) for i in range(14)]; S.done('stp',M['stone'],.03,1); wall('rw',6.95,7.2,0,5,2.6,M['stone'],idx=1)
sign('UP TO THE HALT',(8.0,.62,2.62),1.7,.34,M['woodp'],M['cream'],.18,.03,1); [cyl('sp',(x,.66,0),(x,.66,2.6),.05,M['wood'],8,1) for x in(7.3,8.7)]
# left way
wall('lw',-10,-7.1,0,6,2.9,M['stone'],[(-8.1,.8,1.8)],idx=1); box('lk',(-8.1,3.7,2),(2.4,.1,5),M['dark'],bevel=0,idx=1); light('POINT',(-8.1,3.2,1.5),'#c8f07a',25,.3)
sign('To the EDGE',(-6.68,2.22,3.72),1.1,.5,M['paper'],M['ink'],.18,-.03,1); vines([(-9.4,2.5,3.7),(-8,2.4,3.35),(-6.7,2.4,3.6)],M['leaf'],M['bulb'],M['stem'],18,5,.6,5,1)
lathe('fp',[(.8,0),(.8,.3),(.62,.45),(.58,.6),(.56,6)],(-4.6,-4.6,0),M['stone'],12,idx=2,smooth=False); barrel((4.3,-4.3,0),M['wood'],M['iron'],1.0,.4,idx=2)
cam((0,-11.5,2.9),(0,3,1.75),33,W,H)
dump('falls',{'marl':(-4.15,1.75,0),'kiosk':(kx,ky-.6,1.8),'glass':(kx,ky+.3,1.7),'stove':(-3.55,1.3,.5),'scope':(-1.6,2,1.05),'sign':(1.55,2.6,.85),'signal':(gx,gy-.35,3.0),'post':(gx,gy,0),'sluice':(wx,wy-.42,1.15),'steps':(8,.9,0),'left':(-8.1,2.7,0),'lip0':(CX-2.9,17.3,4.4),'lip1':(CX+2.9,17.3,4.4),'bot0':(CX-2.9,17.3,-7),'bot1':(CX+2.9,17.3,-7),'via':(0,13.6,vz+.4),'pipes':(CX+5,15,3.6)})
from grime import *
G=junkmats(); dirty(.95,soft=('cream','paper','ink'),skip=('ice',))
filthyfloor(-7.5,7.8,-4.2,2.0,24,G,1); gutter(-6.6,7,2.4,G,1); litter(-7.5,7.8,-4,2.2,200,G,1)
heap((-2.65,2.05),.5,.42,G,3,1,30); heap((4.7,2.0),.74,.66,G,8,1,50); heap((-6.6,1.5),.42,.3,G,15,1,16); bedding((2.35,1.95,.03),G,1,4,1.1); bucket((-4.05,1.15,0),G,1); boards((-5.0,1.36,.35),.7,.4,G,2,1,3); boards((7.05,2.3,2.2),.9,1.1,G,4,1,6)
# the rest of the sign to the Edge: its backing, small print and arrow. Last, so that the litter stays where it was
box('eb',(-6.68,2.26,3.72),(1.22,.05,.62),M['woodb'],(0,-.03,0),idx=1); text('no refunds',(-6.55,2.17,3.55),.085,M['ink'],(pi/2,-.03,0)).pass_index=1; [box('ea',c,(w_,.012,.022),M['ink'],(0,a_,0),0,idx=1) for c,w_,a_ in (((-7.0,2.17,3.56),.24,-.03),((-7.09,2.17,3.585),.09,-.75),((-7.09,2.17,3.53),.09,.7))]
base=set(D.objects)
if 'night' in which:
    sky([(0,'#1c3452'),(.35,'#24446a'),(.55,'#1b2c52'),(1,'#0b1230')],1.0); 
    for a in((280,-75,'#7fa6c4','#2f4d72',.022,1,.12,250,95),(200,-60,'#5f86ab','#223a60',.03,2,.08,190,60),(260,25,'#4a6690','#22345c',.02,8,-.3,250,60)): cloud(*a)
    light('SUN',(0,0,0),'#a9c6ff',1.5,.1).rotation_euler=Euler((radians(48),0,radians(-28))); light('AREA',(-4,-7,6),'#8fa8e8',900,6,(0,2,.5)); light('AREA',(2,7,-3),'#4f8ac0',700,9,(1,16,1)); world((.16,.24,.44),.8)
    light('POINT',(CX,12.5,2),'#6fa4d8',420,1.5)
    shoot(ROOT+'/out/falls_night.png',spp,pct); aux2(ROOT+'/out/falls_aux.png',pct)
if 'dusk' in which:
    for q in list(set(D.objects)-base): D.objects.remove(q)
    sky([(0,'#ffb978'),(.30,'#ff9a72'),(.42,'#e0708a'),(.56,'#8c5a9c'),(.75,'#463f80'),(1,'#1f2350')],1.15)
    for a in((280,-75,'#fff0c8','#d98a96',.022,1,.12,250,95),(200,-60,'#ffe2b0','#b0709a',.03,2,.08,190,60),(260,25,'#c07a9a','#584a88',.02,8,-.34,250,60)): cloud(*a)
    light('SUN',(0,0,0),'#ffb070',3.0,.1).rotation_euler=Euler((radians(70),0,radians(-34))); light('AREA',(0,8,-5),'#ffa06a',3200,10,(1,16,2)); light('AREA',(-3,-7,5),'#a9a0e8',800,6,(0,1.5,.5)); world((.34,.24,.40),.7)
    shoot(ROOT+'/out/falls_dusk.png',spp,pct)
