import sys, os; sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from lib2 import *
pct=int(sys.argv[1]); spp=int(sys.argv[2]); W,H=2100,1080
s=reset(); R.seed(41); M=mats(); s.render.film_transparent=True
bul=lambda x: .10*((x)/8)**2*1.6
S=Soup(); [S.box((-13+i*3.6+(j*1.37)%3.6,-6.8+j*.27,-.05+R.uniform(-.004,.004)),(3.58,.25,.1),(0,0,0),.003) for j in range(36) for i in range(8)]; S.done('dk',M['deck'],.01)
S=Soup(); [S.box((-11+i*.5,3.02,.25+bul(-11+i*.5)),(.49,.16,.62),(0,0,0),.006) for i in range(45)]; S.done('bw',M['woodb'],.012)
def rl(x0,x1):
    k=x0
    while k<=x1+.01: lathe('bal',[(.03,0),(.055,.08),(.03,.2),(.06,.34),(.03,.44)],(k,3.02,.55+bul(k)),M['cream'],9); k+=.36
    v=[(x0+(x1-x0)*i/8,3.02,1.04+bul(x0+(x1-x0)*i/8)) for i in range(9)]; tube('tr',v,.075,M['wood'])
rl(-9,-1.95); rl(.55,9)
for x in(-1.95,.55): box('gp',(x,3.02,.75+bul(x)),(.18,.2,1.1),M['wood']); lathe('gb',[(0,0),(.1,.02),(.12,.12),(0,.24)],(x,3.02,1.28+bul(x)),M['brass'],12)
tube('gr',[(-1.95,3.02,1.05),(-.7,3.02,.8),(.55,3.02,1.05)],.03,M['rope'])
# mast, boom, sail, rigging
mx=-3.0; lathe('ms',[(.3,0),(.3,.1),(.23,.2),(.2,6)],(mx,1.6,0),M['wood'],16); 
for z in(.6,1.5,2.6): lathe('mb',[(.2,-.05),(.25,-.05),(.25,.05),(.2,.05)],(mx,1.6,z),M['iron'],16)
lathe('mr',[(.26,0),(.33,.03),(.33,.1),(.26,.13)],(mx,1.6,1.0),M['rope'],16); 
cyl('bm',(mx,1.6,3.95),(3.4,1.9,4.25),.11,M['wood'],12)
surf('sail',lambda u,v:(mx+.2+(6.0-3.6*v)*u,1.75+.9*sin(pi*u)*sin(pi*min(1,v*.9+.1)),4.12+.3*u+3*v),40,24,M['canvas'])
for i in range(3): box('pt',(-1.6+i*1.5,1.92+.55,4.75+.25*i),(.6,.03,.5),[M['red'],M['woodp'],M['cloth']][i],(0,.1*i-.1,0),0)
for a,b in(((mx,1.6,5.5),(-7.2,3.0,1.2)),((mx,1.6,5.5),(-6.2,3.0,1.15)),((mx,1.6,5.5),(-5.2,3.0,1.1)),((mx,1.6,5.8),(7.5,3,1.15)),((3.3,1.9,4.2),(5.0,3.0,1.1))): tube('rg',[a,tuple((p+q)/2-(.08 if i==2 else 0) for i,(p,q) in enumerate(zip(a,b))),b],.022,M['rope'])
S=Soup(); 
for k in range(7): t=.12+k*.1; S.box((-7.2+t*3.2-(1-t)*(-1.0),3.0-t*1.0,1.2+t*4.3),((1-t)*2.1,.03,.03))
S.done('rat',M['rope'],0)
# helm on a raised step
hx,hy=-5.3,1.5; box('hp',(hx,hy,.14),(1.7,1.6,.28),M['woodr'],j=.01); lathe('hb',[(0,0),(.22,0),(.22,.1),(.12,.18),(.1,.85),(.16,.95),(0,1.0)],(hx,hy+.15,.28),M['wood'],12)
lathe('hw',[(.46,-.04),(.55,-.04),(.55,.04),(.46,.04),(.46,-.04)],(hx,hy-.05,1.35),M['wood'],26,(pi/2,0,0)); lathe('hh',[(0,-.07),(.12,-.07),(.12,.07),(0,.07)],(hx,hy-.05,1.35),M['brass'],14,(pi/2,0,0))
for a in range(8): t=a*pi/4; cyl('hs',(hx,hy-.05,1.35),(hx+.72*cos(t),hy-.05,1.35+.72*sin(t)),.027,M['wood'],8)
lathe('cb',[(0,0),(.17,0),(.17,.6),(.24,.7),(.24,.85),(0,.86)],(hx+1.15,hy,0),M['wood'],14); lathe('cg',[(.2,0),(.2,.08),(.12,.18),(0,.21)],(hx+1.15,hy,.86),M['brass'],16)
# buoyancy core hatch : canon says caged in brass, throbbing
qx,qy=2.35,1.7; box('ht',(qx,qy,.17),(2.1,1.5,.34),M['wood'],j=.01); lathe('cr',[(0,.0),(.42,.1),(.55,.5),(.42,.92),(0,1.05)],(qx,qy,.36),M['blue'],24)
for a in range(8): t=a*pi/4; tube('cg',[(qx+.3*cos(t),qy+.3*sin(t),.34),(qx+.66*cos(t),qy+.66*sin(t),.86),(qx+.3*cos(t),qy+.3*sin(t),1.44)],.035,M['brass'])
for z,r in((.5,.55),(.86,.67),(1.22,.55)): lathe('cz',[(r-.03,-.03),(r+.03,-.03),(r+.03,.03),(r-.03,.03),(r-.03,-.03)],(qx,qy,z),M['brass'],28)
lathe('ct',[(0,0),(.32,0),(.32,.08),(.1,.16),(.1,.26),(0,.28)],(qx,qy,1.44),M['brass'],20); light('POINT',(qx,qy-1.0,.9),'#8fe0ff',70,.4); sign('DO NOT LEAN',(qx,qy-.79,.2),.95,.2,M['paper'],M['ink'],.12)
# deckhouse
cx,cy=6.1,2.0; S=Soup()
for i in range(15):
    x=cx-1.65+i*.235
    if 4<=i<=7: S.box((x,cy-.8,2.05),(.225,.07,.5))
    else: S.box((x,cy-.8,1.15),(.225,.07,2.3))
[S.box((cx-1.72,cy-.68+i*.22,1.15),(.07,.21,2.3)) for i in range(7)]; S.done('dh',M['woodp'],.008); box('dt',(cx,cy,2.36),(3.7,2.0,.12),M['cream'],j=.01); box('dd',(cx-.35,cy-.72,.9),(.92,.05,1.8),M['wood']); lathe('kn',[(0,0),(.05,.01),(.05,.06),(0,.07)],(cx-.05,cy-.76,.9),M['brass'],10,(pi/2,0,0))
lathe('ph',[(.17,0),(.25,0),(.25,.07),(.17,.07),(.17,0)],(cx+.95,cy-.84,1.45),M['brass'],22,(pi/2,0,0)); lathe('pg',[(0,0),(.17,0)],(cx+.95,cy-.87,1.45),M['win'],20,(pi/2,0,0)); sign('SECOND THOUGHTS',(cx-.1,cy-.86,2.1),2.3,.3,M['woodb'],M['cream'],.22)
tube('dp',[(cx+1.2,cy,2.4),(cx+1.2,cy,3.1),(cx+1.2,cy-.35,3.35)],.13,M['copper']); lantern((cx-1.95,cy-1.0,1.95),M['lamp'],M['iron'],1.05,14,hang=(cx-1.9,cy-.9,2.4))
# deck clutter
barrel((-7.0,2.2,0),M['wood'],M['iron'],.95,.36); crate((-1.0,2.35,0),(.8,.6,.55),M['wood'],.12); lathe('cl',[(.2,0),(.4,.03),(.42,.12),(.36,.2),(.24,.22),(.2,.1)],(.35,2.2,0),M['rope'],20)
lathe('bk',[(0,.02),(.17,.02),(.22,.34),(.2,.34),(.16,.08)],(3.95,1.7,0),M['iron'],16); tube('bh',[(3.74,1.7,.33),(3.95,1.7,.62),(4.16,1.7,.33)],.013,M['iron'])
lathe('fp',[(.3,0),(.3,.1),(.22,.2),(.2,7)],(-4.35,-4.3,0),M['wood'],14,idx=2); lathe('fr',[(.24,0),(.33,.03),(.33,.12),(.24,.15)],(-4.35,-4.3,.75),M['rope'],16,idx=2); barrel((4.35,-4.3,0),M['wood'],M['iron'],.9,.4,idx=2)
light('SUN',(0,0,0),'#fff0cf',4.2,.06).rotation_euler=Euler((radians(50),0,radians(34))); light('AREA',(-2,-7,6),'#bfe0ff',520,7,(0,2,.5)); light('AREA',(0,7,-3),'#ffe9c8',700,8,(0,2,2)); world((.45,.68,.85),.75)
cam((0,-11.5,2.9),(0,3,1.75),33,W,H)
dump('ship',{'teal':(mx+.55,1.35,0),'mast':(mx,1.5,1.4),'helm':(hx,hy,1.35),'compass':(hx+1.15,hy,1),'core':(qx,qy,.9),'gap':(-.7,3.02,.9),'gap0':(-1.95,3.02,1.3),'gap1':(.55,3.02,1.3),'house':(cx,cy-.8,1.2),'bucket':(3.95,1.6,.3),'coil':(.35,2,.2),'crate':(-1,2.1,.55),'sail':(1,1.9,4.4),'railm':(3.5,3,1.1)})
shoot(ROOT+'/out/ship.png',spp,pct); aux2(ROOT+'/out/ship_aux.png',pct)
