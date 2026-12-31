import sys, os; sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from lib import *
pct=int(sys.argv[1]); spp=int(sys.argv[2])
s=reset(); W,H=2400,1080
stone=mat('stone','#8a7f78','#4c4650',.85,scale=2.2,bump=.55,bscale=7,island=.3,grime='#3d4a3c')
stone2=mat('stone2','#a08b74','#5e4f4b',.8,scale=2.5,bump=.5,bscale=8,island=.22,grime='#454a3a')
flr=mat('flr','#77706c','#403c46',.75,scale=2,bump=.35,bscale=9,island=.28,wet=1)
wood=mat('wood','#8c5a34','#4a2c1c',.75,scale=5,bump=.4,bscale=14,island=.3,stretch=(6,6,.7))
woodp=mat('woodp','#3f6f6a','#20403f',.7,scale=4,bump=.4,bscale=14,island=.2,grime='#5a3c26',stretch=(5,5,.8))
woodr=mat('woodr','#a8432f','#6a2520',.7,scale=4,bump=.4,bscale=14,island=.2,grime='#5a3c26',stretch=(5,5,.8))
iron=mat('iron','#4b4a52','#6b3d26',.5,.7,scale=3,bump=.35,bscale=20,island=.1)
rust=mat('rust','#5f6a68','#8a4a28',.55,.5,scale=2.4,bump=.45,bscale=16,island=.1)
brass=mat('brass','#c9973f','#7d5a22',.32,1,scale=5,bump=.1,island=.1)
copper=mat('copper','#c2714a','#4f8a78',.4,.8,scale=2.5,bump=.2,island=.1)
dark=mat('dark','#0b0a10',rough=.9,bump=0); rope=mat('rope','#a98b5a','#6b5432',.9,scale=30,bump=.6,bscale=40)
slate=mat('slate','#4c5566','#2c3040',.7,scale=4,bump=.4,island=.35)
paper=mat('paper','#e6d6ac','#bfa878',.95,scale=6,bump=.08,island=.12); ink=mat('ink','#1c1520',rough=.9,bump=0); cream=mat('cream','#ecd9a8','#c9ad72',.8,bump=.05)
straw=mat('straw','#c9a75a','#8a6b30',.9,scale=20,bump=.6)
bun=mat('bun','#d99a4e','#a8612a',.5,scale=8,bump=.1,island=.2)
c1=mat('c1','#9a4438','#5e2624',.95,scale=5,bump=.3);c2=mat('c2','#a89a78','#6d5f47',.95,scale=5,bump=.3);c3=mat('c3','#5a6c78','#343f4a',.95,scale=14,bump=.2);c4=mat('c4','#c98a3a','#8f5a26',.95,scale=14,bump=.2)
leaf=mat('leaf','#5f8a3a','#2f5230',.7,scale=9,bump=.1,island=.4); stem=mat('stem','#40502c',rough=.8)
bulb=emis('bulb','#c4e85a',3.2); lamp=emis('lamp','#ffb04a',14); fire=emis('fire','#ff7a22',18); win=emis('win','#ffb257',5); wing=emis('wing','#7fd8c0',1.6)
# shell
wall('back',-10,10,0,7.2,4,stone,[(.6,2.0,2.1),(-6.35,.95,2.0),(7.15,1.05,1.9)])
flags(-10,10,-7,4.3,flr)
box('sub',(0,-1.2,-.3),(22,11,.12),mat('mortar','#3a3438'),bevel=0)
box('kerb',(0.6,4.4,-.05),(4,.5,.25),stone2,j=.03)
# ceiling ribs
for x in (-4.65,3.35):
    lathe('col',[(.62,0),(.62,.25),(.46,.38),(.42,.5),(.4,3.7),(.48,3.8),(.62,4.0),(.66,4.3)],(x,3.55,0),stone2,12,smooth=False)
S=Soup()
for x0,x1 in ((-4.65,3.35),(3.35,11.3),(-12.6,-4.65)):
    n=26; hw=(x1-x0)/2; cx=(x0+x1)/2
    for i in range(n):
        t=pi*(i+.5)/n; S.box((cx+hw*cos(t),3.45,4.3+hw*.55*sin(t)),(.5,.8,pi*hw/n*.8),(0,atan2(-hw*.55*cos(t),-hw*sin(t))*1 +pi*0,0),.02)
S.done('ribs',stone2,.03)
# stairs up left
S=Soup()
for i in range(12): S.box((-6.35,4.4+i*.36,.12+i*.24),(1.9,.4,.26),(0,0,R.uniform(-.02,.02)),.02)
S.done('st',stone2,.03)
for sx in(-7.5,-5.2): box('sw',(sx,6.6,2.5),(.3,5,6),stone,j=.02)
light('SPOT',(-6.2,9.5,7.5),'#cfe0ff',2600,.4,(-6.1,2.6,0),.75,.7); light('AREA',(-6.35,7.5,5.6),'#b8d2ff',160,1.4,(-6.35,4.2,1))
# right passage
for sy in (5.85,8.45): box('rw',(sy,5.3,2.2),(.3,2.2,5),stone,j=.02)
flags(5.9,8.4,4.3,6.2,flr); light('AREA',(7.15,8.8,1.7),'#ff9d6e',260,2.2,(6.9,3,.4))
sky=emis('skyp','#ff9a78',.75); box('skyb',(7.15,9.4,2),(5,.1,9),sky,bevel=0)
# cistern hall beyond
wt=mat('water','#0e2a2c','#0a1a20',.06,scale=1.4,bump=.12,bscale=1.6,stretch=(1,.35,1)); box('water',(0,24,-.75),(60,40,.4),wt,bevel=0)
for y,xs in ((12,(-4.4,5.6)),(17,(-6.2,7.4))):
    for x in xs: lathe('c',[(.75,-.8),(.6,0),(.5,.3),(.48,5),(.9,6.4)],(x,y,0),stone2,10,smooth=False)
box('far',(0,31,6),(60,1,16),stone,bevel=0)
for i,(x,z,w,h) in enumerate([(-5.2,0,1.7,1.5),(-3.4,0,1.6,1.8),(-1.6,0,1.7,1.4),(.2,0,1.5,1.7),(2.0,0,1.8,1.5),(3.9,0,1.6,1.8),(5.6,0,1.7,1.5),(-4.4,1.95,1.7,1.4),(-2.5,2.0,1.6,1.6),(-.7,1.9,1.6,1.4),(1.2,2.0,1.7,1.6),(3.1,1.95,1.5,1.4),(4.9,2.0,1.7,1.5),(-3.2,3.9,1.5,1.3),(-1.4,3.95,1.6,1.5),(.5,3.9,1.5,1.4),(2.3,3.95,1.6,1.3),(4.1,3.9,1.5,1.4),(-.6,5.7,1.5,1.3),(1.4,5.7,1.4,1.3)]):
    shack((x*1.0+.6,21-z*.1,z-.45),w,h,[wood,woodp,wood,woodr,woodp][i%5],slate,win,i+20,.8)
for i in range(3): 
    box('dk',(.6,20.1-.1*i,-.52+1.95*i),(13,1.0,.1),wood,j=.02)
    for k in range(9): cyl('ps',(-5+k*1.4+.2*i,19.7-.1*i,-.8+1.95*i),(-5+k*1.4+.2*i,19.7-.1*i,.2+1.95*i),.035,wood,6)
for x,y,z in ((-2.2,19,.75),(1.6,18.8,.9),(3.6,19,.6),(-.4,19.2,2.8),(2.9,19.2,2.7),(.3,19.2,4.8)): lantern((x,y,z),lamp,iron,1.3,75,'#ffa646')
light('AREA',(.6,13,5.5),'#5fc9b8',900,5,(.6,21,1.5)); light('POINT',(-2.5,9,3.4),'#3f95a0',260,1.5); light('POINT',(3.6,8.5,1),'#66c0a8',120,1)
# raft
S=Soup(); [S.box((1.2+i*.22,7.4,-.48),(.2,1.7,.12),(0,0,.1),.02) for i in range(5)]; S.done('raft',wood,.02); crate((1.6,7.5,-.42),(.6,.6,.5),wood,.3)
tube('rail',[(-1.3,4.75,.85),(.6,4.8,.62),(2.5,4.75,.85)],.03,rope)
for x in(-1.35,2.55): cyl('po',(x,4.75,0),(x,4.75,1.0),.06,wood)
# LAMP OFFICE
bx,by=-3.05,3.0
S=Soup()
for i in range(11):
    x=bx-1.05+i*.21
    S.box((x,by-.55,.55),(.2,.07,1.1),(0,R.uniform(-.01,.01),0),.006)
    if i<2 or i>8: S.box((x,by-.55,1.75),(.2,.07,1.5),(0,0,0),.006)
    else: S.box((x,by-.55,2.42),(.2,.07,.3),(0,0,0),.006)
for sx in(-1.1,1.1):
    for i in range(5): S.box((bx+sx,by-.45+i*.21,1.3),(.07,.2,2.6),(0,0,0),.006)
S.done('lo',woodp,.008)
box('lob',(bx,by+.45,1.3),(2.2,.06,2.6),wood); 
S=Soup(); [S.box((bx,by-.72+i*.3,2.95-.09*abs(i-0)+.05),(2.7,.36,.06),(-.2,.02,0),.02) for i in range(5)]; S.done('lor',slate,.01)
box('loc',(bx,by-.68,1.12),(1.75,.42,.07),brass,bevel=.02); box('loc2',(bx,by-.6,1.03),(1.6,.25,.1),wood)
for sx in(-.73,.73): box('jm',(bx+sx,by-.6,1.72),(.08,.1,1.15),brass)
box('jt',(bx,by-.6,2.3),(1.55,.1,.08),brass)
box('sg',(bx,by-.82,2.72),(2.3,.06,.5),woodr,(0,-.035,0)); S=Soup()
for a in((0,.25,2.34,.05),(0,-.25,2.34,.05)): S.box((bx,by-.86,2.72+a[1]),(a[2],.05,a[3]),(0,-.035,0))
S.done('sgf',brass,.01)
text('LAMP OFFICE',(bx,by-.87,2.79),.27,cream,(pi/2,-.035,0)); text('(lower)',(bx+.55,by-.87,2.57),.14,cream,(pi/2,-.035,0))
light('POINT',(bx+.3,by-.1,2.1),'#ffb765',38,.15)
for i in range(7): box('pp',(bx-.55+R.uniform(-.03,.03),by-.62,1.17+i*.022),(.28,.2,.018),paper,(0,0,R.uniform(-.3,.3)),.002)
cyl('bell',(bx+.55,by-.72,1.16),(bx+.55,by-.72,1.19),.07,wood); lathe('bl',[(.075,0),(.07,.04),(.03,.075),(0,.08)],(bx+.55,by-.72,1.19),brass,14)
for x,z,w,h,r in ((-.8,.62,.36,.46,.08),(-.32,.68,.3,.4,-.05),(.75,.6,.4,.5,.04)): 
    box('nt',(bx+x,by-.6,z),(w,.01,h),paper,(0,r,0),.002)
    S=Soup(); [S.box((bx+x+R.uniform(-.02,.02),by-.61,z+h*.32-k*.055),(w*.72*R.uniform(.6,1),.005,.014),(0,r,0)) for k in range(6)]; S.done('ln',ink,0)
text('NO\nSINGING',(bx+.22,by-.6,.66),.12,cream,(pi/2,.03,0),lead=.9)
# pole rack
for i,dx in enumerate((1.28,)): 
    tube('hook',[(bx+dx,by-.75,2.0),(bx+dx+.1,by-.8,2.0)],.02,brass)
# clock without hands
lathe('ck',[(0,0),(.3,0),(.33,.03),(.33,.1),(0,.1)],(-1.72,3.62,3.05),brass,24,(pi/2,0,0)); lathe('ck2',[(0,0),(.27,0)],(-1.72,3.5,3.05),paper,24,(pi/2,0,0))
for k in range(12): box('ct',(-1.72+.22*sin(k*pi/6),3.49,3.05+.22*cos(k*pi/6)),(.02,.01,.05),ink,(0,k*pi/6,0),0)
# PEL's corner : crate, basket, vines
crate((-1.25,2.35,0),(.72,.55,.5),wood,.1); barrel((-1.95,2.75,0),wood,iron,.85,.33)
lathe('bk',[(0,.02),(.2,.02),(.27,.24),(.25,.24),(.18,.05)],(-.55,2.1,0),straw,16); 
for i,(a,b,cc) in enumerate(((-.62,.2,c1),(-.48,.22,c3),(-.55,.3,c4))): lathe('wl',[(.11*sin(t*pi/8),-.11*cos(t*pi/8)) for t in range(9)],(a,2.1-.03*i,b),mat('wool%d'%i,*(('#c23a30','#8f2522'),('#4f7796','#33506a'),('#c98a3a','#8f5a26'))[i],.95,scale=14,bump=.3),14)
S=Soup(); [S.box((5.95+k*.62,6.1,.5),(.05,.05,1)) for k in range(5)]; S.box((7.15,6.1,.98),(2.7,.06,.06)); S.box((7.15,6.1,.55),(2.7,.05,.05)); S.done('erl',iron,.005)
vines([(-4.4,3.1,3.75),(-2.6,2.9,3.35),(-1.0,2.95,3.6),(.6,2.95,4.15),(2.2,2.95,3.6),(3.2,3.1,3.9)],leaf,bulb,stem,24,3,.75,7)
# STALL
sx,sy=4.75,2.15
S=Soup()
for i in range(12): S.box((sx-1.15+i*.21,sy-.45,.68),(.2,.05,.68),(0,R.uniform(-.015,.015),0),.006)
for q in(-1.2,1.2): [S.box((sx+q,sy-.35+i*.2,.68),(.05,.19,.68),(0,0,0),.006) for i in range(5)]
S.done('ct',woodr,.008); box('ctt',(sx,sy-.1,1.06),(2.7,1.0,.08),wood,j=.01)
for wx in(-.8,.85):
    lathe('wh',[(.36,-.05),(.42,-.05),(.42,.05),(.36,.05),(.36,-.05)],(sx+wx,sy-.62,.42),wood,20,(pi/2,0,0),smooth=False); cyl('hb',(sx+wx,sy-.7,.42),(sx+wx,sy-.5,.42),.07,iron)
    for k in range(6): a=k*pi/6; cyl('sp',(sx+wx-.37*cos(a),sy-.62,.42-.37*sin(a)),(sx+wx+.37*cos(a),sy-.62,.42+.37*sin(a)),.018,wood,6)
for q in(-1.25,1.25): cyl('ap',(sx+q,sy-.45,1),(sx+q,sy-.55,2.95),.04,wood); cyl('ap',(sx+q,sy+.5,1),(sx+q,sy+.5,3.3),.04,wood)
for i in range(9):
    v=[];f=[]; x0=sx-1.45+i*.322; x1=x0+.322
    prof=[(sy+.6,3.32),(sy+.1,3.2),(sy-.4,2.98),(sy-.85,2.7),(sy-.87,2.5)]
    for y,z in prof: v+=[(x0,y,z+.02*sin(i)),(x1,y,z+.02*sin(i+1))]
    v+=[((x0+x1)/2,sy-.87,2.38)]; k=len(prof)
    f=[(2*j,2*j+1,2*j+3,2*j+2) for j in range(k-1)]+[(2*k-2,2*k-1,2*k)]
    obj('aw',v,f,[c1,c2][i%2],False)
# fryer
lathe('fr',[(0,0),(.3,0),(.33,.12),(.33,.3),(.38,.32),(.38,.36),(.3,.36),(.29,.28),(0,.28)],(sx+.75,sy-.15,1.1),copper,20); lathe('oil',[(0,0),(.29,0)],(sx+.75,sy-.15,1.4),mat('oil','#e0932a','#a8601a',.08,bump=.05),20)
box('fb',(sx+.75,sy-.47,.72),(.42,.06,.26),iron); box('fg',(sx+.75,sy-.5,.72),(.32,.02,.17),fire,bevel=0)
for k in range(4): cyl('gr',(sx+.63+.08*k,sy-.52,.62),(sx+.63+.08*k,sy-.52,.82),.012,iron,6)
light('POINT',(sx+.75,sy-.8,.75),'#ff7a30',26,.12); tube('chim',[(sx+1.0,sy+.3,1.1),(sx+1.0,sy+.35,2.9),(sx+1.25,sy+.6,3.6),(sx+1.3,sy+1.3,4.3)],.08,rust)
box('tr',(sx-.7,sy-.2,1.12),(.9,.6,.04),iron)
for i in range(11):
    a=(i%4)*.2;b=(i//4)*.18; lathe('bn',[(.1*sin(t*pi/6),.065*-cos(t*pi/6)) for t in range(7)],(sx-1.0+a+(.1 if i//4==1 else 0),sy-.38+b,1.2+(0 if i<8 else .1)-(0.0)),bun,12)
box('sb',(sx-.1,sy-.92,2.28),(1.15,.05,.4),wood,(0,.05,0)); text('BUNS*',(sx-.1,sy-.96,2.3),.3,cream,(pi/2,.05,0))
box('ast',(sx-.35,sy-.52,.84),(.86,.01,.22),paper,(0,-.04,0),.002); text('*probably',(sx-.35,sy-.535,.84),.15,ink,(pi/2,-.04,0))
lantern((sx-1.15,sy-.75,2.2),lamp,iron,1.1,34,hang=(sx-1.2,sy-.6,2.9))
# washing line
rp=[(-2.05,2.4,3.02),(-.2,2.2,2.84),(1.4,2.1,2.8),(3.45,1.65,2.98)]
tube('wl',rp,.016,rope)
cloth((-.95,2.27,2.9),.62,.75,c3,.05,1); cloth((2.35,1.92,2.86),.5,.62,c2,.05,2); cloth((2.95,1.8,2.9),.42,.85,c4,.05,3)
# overhead pipes
tube('bp',[(-10,2.6,5.15),(-3,2.5,5.0),(3,2.5,5.1),(10,2.6,5.0)],.34,rust,res=8)
for x in(-6,-2.3,1.9,5.6): lathe('fl',[(.3,-.09),(.45,-.09),(.45,.09),(.3,.09)],(x,2.51,5.06),iron,16,(0,pi/2,0),smooth=False)
tube('p2',[(-8.4,3.6,0),(-8.4,3.6,3.2),(-7.8,3.6,3.9),(-4,3.6,4.1)],.12,copper); tube('p3',[(6.0,3.55,0.2),(5.95,3.55,2.8),(5.2,3.5,3.7),(5.0,3.4,4.8)],.1,copper)
# right exit dressing
box('es',(7.15,3.35,3.3),(1.5,.06,.36),wood,(0,.06,0)); text('THE EDGE',(7.15,3.31,3.36),.21,cream,(pi/2,.06,0)); text('mind it',(7.35,3.31,3.19),.1,cream,(pi/2,.06,0))
barrel((8.6,2.6,0),wood,iron); crate((-7.6,2.7,0),(.9,.8,.75),wood,.2); crate((-7.7,2.7,.76),(.6,.6,.5),wood,-.2); barrel((-5.05,2.7,0),wood,iron,.8,.3)
# stair sign
box('ss',(-6.35,3.35,3.35),(1.7,.06,.36),woodp,(0,-.04,0)); text('UP (allegedly)',(-6.35,3.31,3.35),.2,cream,(pi/2,-.04,0))
lantern((-4.65,2.95,2.35),lamp,iron,1.0,30,hang=(-4.65,3.1,3.0)); lantern((3.3,2.95,3.05),lamp,iron,1.0,26,hang=(3.35,3.1,3.6))
# foreground occluders
lathe('fp',[(.8,0),(.8,.3),(.62,.45),(.58,.6),(.56,6)],(-4.55,-4.7,0),stone,12,idx=1,smooth=False)
barrel((3.75,-4.4,0),wood,iron,1.0,.4,idx=1); crate((4.5,-4.2,0),(.8,.8,.85),wood,.3,1); lathe('cr',[(.22,0),(.3,.03),(.3,.12),(.2,.15),(.18,.05)],(3.75,-4.4,1.0),rope,20,idx=1)
tube('fpp',[(-9,-3.9,4.5),(0,-3.8,4.38),(9,-3.9,4.55)],.16,rust,1,res=6)
# fills
light('AREA',(0,-6,6.2),'#ffd9b0',640,6,(0,1.5,0)); light('AREA',(-8,-3,4),'#8fb0e8',330,3,(-3,2,1)); light('AREA',(8,-3,4),'#ff9a70',260,3,(4,2,1))
world((.14,.2,.3),.5)
cam((0,-11.5,2.9),(0,3,1.55),31,W,H)
from grime import *
G=junkmats(); dirty(1.0,soft=('cream','paper','ink','bun'),skip=('water','oil','skyp','wool0','wool1','wool2'))
filthyfloor(-8,8.5,-4.2,2.6,30,G); gutter(-9,9,3.05,G); litter(-8,8.5,-4,2.7,250,G)
heap((2.75,2.7),.74,.78,G,3,n=60); heap((-4.5,2.5),.5,.42,G,8,n=30); heap((6.75,2.15),.66,.5,G,5,n=44); heap((-1.95,2.2),.34,.22,G,12,n=14); heap((1.2,3.7),.6,.2,G,21,n=22)
heap((-2.9,-4.7),1.0,.62,G,31,1,46)
for x,z0,z1,w in((-3.95,0,3.9,.09),(-1.0,.2,2.9,.07),(3.95,0,3.6,.11),(5.4,1.2,4.2,.10),(-7.9,1.0,4.0,.12),(5.75,.1,3.1,.06)): soak(x,3.70,z0,z1,w*1.5,G,x)
box('lo1',(2.98,2.86,1.72),(.92,.04,.62),G['board'],(0,.05,0),j=.01); text('BED 1 SOL\nFLOOR HALF\nDOORWAY FREE',(2.98,2.83,1.72),.135,cream,(pi/2,.05,0),lead=.95)
# somebody lives behind the crates
tarp([(-8.6,3.2,2.35),(-6.95,3.2,2.05),(-6.75,1.75,1.25),(-8.7,1.7,1.35)],G['tarp'],seed=2); cyl('tp',(-6.75,1.75,0),(-6.75,1.75,1.28),.035,G['board'],7); bedding((-7.75,1.75,.03),G,seed=4)
boards((4.1,3.2,1.95),1.0,.95,G,4,seed=2); boards((-3.65,2.40,.52),.62,.62,G,3,seed=9); boards((5.45,1.66,.62),.62,.45,G,2,seed=4); boards((1.0,20.4,1.0),1.4,1.0,G,3,seed=6)
S=Soup(); [S.box((-3.35+i*.33,2.36+.02*i,3.0+.02*(i%2)),(.36,.5,.03),(-.2,.1*(i%3-1),.1*(i%2)),.02) for i in range(3)]; S.done('rp',G['tin'],.004)
bucket((-2.45,1.95,0),G); bucket((3.05,1.95,0),G)
tarp([(3.9,2.4,3.12),(4.7,2.4,3.16),(4.75,1.5,2.82),(3.95,1.5,2.78)],G['rag2'],seed=5,nx=12,ny=8)
# way to the Second Cistern: whatever boards came to hand, roped up under the arch. Last, so that nothing else shifts
for c,w_,h_,m,t,sz,a_ in (((.52,2.84,3.98),1.12,.36,woodp,'SECOND',.27,.05),((.66,2.82,3.56),1.36,.38,wood,'CISTERN',.29,-.035)):
    box('cs',c,(w_,.05,h_),m,(0,a_,0),j=.012); text(t,(c[0],c[1]-.04,c[2]),sz,cream,(pi/2,a_,0))
for a,b in (((.14,3.0,4.5),(.12,2.86,4.12)),((.96,3.0,4.5),(.94,2.86,4.08)),((.2,2.86,3.82),(.18,2.84,3.72)),((1.0,2.86,3.78),(1.02,2.84,3.74))): tube('cr',[a,((a[0]+b[0])/2+.015,(a[1]+b[1])/2,(a[2]+b[2])/2),b],.016,rope)
box('cg',(.98,2.78,3.33),(.74,.02,.17),paper,(0,.07,0),.002); text('mind the goose',(.98,2.765,3.33),.1,ink,(pi/2,.07,0))
pts={'quibb':(bx,by-.2,1.16),'qw0':(bx-.7,by-.5,1.16),'qw1':(bx+.7,by-.5,2.28),'pel':(-1.25,2.05,.5),'pelf':(-1.25,2.0,0),'tull':(sx+.05,sy+.35,1.1),'tc':(sx,sy-.6,1.1),'cat':(1.4,2.1,2.8),'fry':(sx+.75,sy-.15,1.42),'buns':(sx-.7,sy-.3,1.25),'clock':(-1.72,3.5,3.05),'stairs':(-6.35,3.9,0),'edge':(7.15,3.9,0),'arch':(.6,4.2,1.5),'pole':(bx+1.3,by-.7,1.3),'bell':(bx+.55,by-.72,1.25),'wool':(-.55,2.1,.25),'loor':(bx,by-.7,0),'sign':(bx,by-.8,2.7),'g1':(0,-2.6,0),'g0':(0,2.4,0),'gl':(-7,2.4,0),'gr':(7.1,2.4,0),'k1':(0,-1,0),'k2':(0,-1,1.35),'k3':(0,2.2,0),'k4':(0,2.2,1.35),'rail':(.6,4.8,.62)}
json.dump(project(pts),open('out/market.json','w')); print(open('out/market.json').read())
if sys.argv[3:]!=['states']: shoot(ROOT+'/out/market.png',spp,pct); aux(ROOT+'/out/market_aux.png',45,pct)
if pct: # things that change
    from lib2 import at,hidden,state
    red=at((-.62,2.1,.2),.03); hidden(red,True); state('market','nored',(1060,690,1190,800),spp,pct); hidden(red,False)
    for a_,l_,w_ in((240,.23,.028),(320,.15,.036)): t=radians(a_); box('hd',(-1.72+l_*.42*sin(t),3.47,3.05+l_*.42*cos(t)),(w_,.015,l_),iron,(0,t,0),0); lathe('hs',[(0,-.008),(.035,0),(0,.008)],(-1.72+l_*sin(t),3.47,3.05+l_*cos(t)),iron,4,(pi/2,0,0))
    lathe('hc',[(0,0),(.022,0),(0,.02)],(-1.72,3.465,3.05),iron,10,(pi/2,0,0)); state('market','clockgoing',(890,260,1050,410),spp,pct)
    for t in [o for o in D.objects if o.type=='FONT' and '*' in o.data.body]:
        bpy.context.view_layer.update(); was=t.dimensions.x; left=t.data.body[0]=='*'; t.data.body=t.data.body.replace('*',''); bpy.context.view_layer.update(); t.location.x+=(was-t.dimensions.x)/2*(1 if left else -1)
    state('market','nostar',(1760,400,2060,740),spp,pct)
