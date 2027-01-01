import sys, os; sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from lib2 import *
from grime import patch
STATES=sys.argv[3:]==['states'] # only the small pictures of things that change
pct=int(sys.argv[1]); spp=int(sys.argv[2]); W,H=2100,1080
s=reset(); R.seed(51); M=mats()
def gnd(u,v):
    x=-13+26*u; y=-8+13*v; z=.10*fb(x*.35,y*.35,2)+.03*fb(x*1.7,y*1.7,5)-.02
    if y>3.0: z+=.10*(y-3.0)+.35*abs(fb(x*.5,1,7))*(y-3)
    return (x,y,min(z,.05) if y<2.6 else z)
surf('g',gnd,220,110,M['snow'])
# cleared path flags peeping through
S=Soup(); [S.box((R.uniform(-7,7),R.uniform(-3,1.7),.0),(R.uniform(.5,1.0),R.uniform(.4,.7),.14),(0,0,R.uniform(-.2,.2)),.02) for _ in range(22)]; S.done('fl',mat('slab','#8d93ad','#5b6184',.8,scale=2,bump=.4,island=.2),.03)
sky([(0,'#8fb6e0'),(.36,'#7f9fe0'),(.44,'#5f78cc'),(.55,'#3a469c'),(.72,'#1d2060'),(1,'#0a0a2c')],1.05)
S=Soup()
for i in range(420): x=R.uniform(-170,170); z=R.uniform(18,115); q=R.choice((.22,.28,.4,.62)); S.box((x,296,z),(q,.1,q),(0,pi/4,0))
S.done('stars',emis('star','#eaf1ff',5),0)
for a in((280,-80,'#fff3df','#a9b4e4',.022,1,.10,250,88),(200,-66,'#ffeede','#8a96d2',.03,2,.04,190,58),(140,-54,'#ffe6dc','#7480c0',.045,3,.04,140,38)): cloud(*a)
# glacier teeth
for i in range(26):
    x=-13+i*1.05+R.uniform(-.3,.3); y=R.uniform(5.2,9.5); edge=abs(x+1.2)/11; h=R.uniform(.7,1.7)+4.6*edge**1.6; w=R.uniform(.7,1.4)
    if -4.8<x<2.0: h*=.5
    lathe('sp',[(w,-.6),(w*.9,h*.2),(w*.62,h*.55),(w*.24,h*.86),(0,h)],(x,y,0),M['ice'],R.choice((5,6,7)),(R.uniform(-.12,.12),R.uniform(-.14,.14),R.random()),smooth=False)
# OBSERVATORY
ox,oy=5.6,4.4
lathe('ob',[(2.6,0),(2.6,.3),(2.4,.4),(2.4,2.7),(2.6,2.8),(2.6,3.05),(2.3,3.05)],(ox,oy,0),M['stone'],28,smooth=False)
lathe('od',[(2.35*cos(t*pi/2/14),3.05+2.2*sin(t*pi/2/14)) for t in range(15)],(ox,oy,0),M['copper'],36)
for a in range(12): t=a*pi/6+.13; tube('rb',[(ox+2.37*cos(q)*cos(t),oy+2.37*cos(q)*sin(t),3.05+2.22*sin(q)) for q in [k*pi/2/8 for k in range(9)]],.035,M['brass'])
box('slit',(ox-1.15,oy-1.55,4.1),(.72,1.0,1.9),M['dark'],(-.55,-.45,.62),.05); cyl('tl',(ox-.4,oy-.9,3.6),(ox-2.6,oy-3.0,5.1),.36,M['brass'],22); cyl('tl2',(ox-2.55,oy-2.95,5.07),(ox-2.8,oy-3.2,5.24),.43,M['brass'],22)
for q in(.25,.5,.75): p=Vector((ox-.4,oy-.9,3.6)).lerp(Vector((ox-2.6,oy-3.0,5.1)),q); cyl('tr',p,p+Vector((-.09,-.085,.06)),.4,M['iron'],20)
S=Soup(); [S.box((ox-.7+(i-2)*.2,oy-2.52,1.0),(.19,.08,2.0),(0,0,0),.006) for i in range(5)]; S.done('door',M['woodr'],.01); lathe('dk',[(0,0),(.05,0),(.05,.06),(0,.07)],(ox-.4,oy-2.58,1.0),M['brass'],10,(pi/2,0,0)); lathe('sno',[(0,2.33),(.9,2.12),(1.5,1.62),(1.72,1.4)],(ox+.1,oy+.1,3.05),M['snow'],26)
for x in(ox-1.75,ox+.75): box('wn',(x,oy-2.33,1.6),(.5,.12,.7),M['win'],(0,0,.0),.02); box('wq',(x,oy-2.42,1.6),(.04,.04,.72),M['iron']); box('wq',(x,oy-2.42,1.6),(.52,.04,.04),M['iron'])
light('POINT',(ox-1.0,oy-3.2,1.7),'#ffb45a',90,.3)
sign('PLEASE DO NOT\nTOUCH THE SKY',(ox-1.95,oy-2.75,.85),1.25,.5,M['woodb'],M['cream'],.165,-.04)
# DESK with awning
dx,dy=.95,1.75
box('dt',(dx,dy,.82),(2.1,.85,.08),M['wood'],j=.01); [box('dl',(dx+a,dy+b,.4),(.1,.1,.8),M['wood']) for a in(-.95,.95) for b in(-.33,.33)]; box('df',(dx,dy-.38,.62),(1.9,.05,.26),M['wood'])
for q in range(5): box('pp',(dx-.5+R.uniform(-.1,.1)+q*.02,dy-.05+R.uniform(-.1,.1),.87+q*.012),(.5,.36,.01),M['paper'],(0,0,R.uniform(-.4,.4)),0)
tube('sc',[(dx-.95,dy-.42,.9),(dx-.95,dy-.46,.6),(dx-.9,dy-.44,.28)],.03,M['paper']); box('hang',(dx-.3,dy-.44,.52),(.7,.012,.62),M['paper'],(0,.03,0),0); 
for a,b,c,d in((-.52,.6,-.2,.7),(-.2,.7,-.1,.42),(-.1,.42,-.42,.36),(-.42,.36,-.52,.6)): tube('cst',[(dx+a,dy-.455,b),(dx+c,dy-.455,d)],.008,M['ink'],smooth=False); lathe('cs',[(0,0),(.03,0)],(dx+a,dy-.46,b),M['ink'],8,(pi/2,0,0))
lathe('iw',[(0,0),(.09,0),(.1,.09),(.05,.12),(.05,.15),(0,.15)],(dx+.55,dy-.15,.86),M['woodb'],14); lathe('ii',[(0,0),(.1,0),(.07,.1),(0,.13)],(dx+.55,dy-.15,.99),M['ice'],10); tube('ql',[(dx+.75,dy-.1,.88),(dx+.9,dy-.02,1.1),(dx+.98,dy+.05,1.32)],.014,M['cream'])
lathe('gb',[(.23*sin(t*pi/12),-.23*cos(t*pi/12)) for t in range(13)],(dx-.8,dy+.12,1.25),mat('globe','#5b8fb0','#c98a5a',.4,scale=3,bump=.05,island=0),20); lathe('gs',[(0,0),(.16,0),(.03,.06),(.03,.14),(0,.14)],(dx-.8,dy+.12,.86),M['brass'],14); lathe('gm',[(.26,-.012),(.285,-.012),(.285,.012),(.26,.012)],(dx-.8,dy+.12,1.25),M['brass'],24,(pi/2-.3,.3,0))
for a in(-1.25,1.25): cyl('ap',(dx+a,dy+.6,0),(dx+a,dy+.6,2.75),.045,M['wood']); cyl('ap2',(dx+a,dy-.55,0),(dx+a,dy-.6,2.45),.04,M['wood'])
surf('awn',lambda u,v:(dx-1.45+2.9*u,dy+.75-1.6*v,2.85-.42*v-.18*sin(pi*u)*sin(pi*v)+.02*sin(u*30)),40,16,M['canvas']); surf('aws',lambda u,v:(dx-1.4+2.8*u,dy+.7-1.1*v,2.92-.28*v-.12*sin(pi*u)+.12*abs(fb(u*5,v*3,2))),40,16,M['snow'])
lantern((dx+1.05,dy-.5,1.95),M['lamp'],M['iron'],1,40,hang=(dx+1.1,dy-.5,2.4))
# big brass telescope left of desk
tx,ty=-2.15,1.9
for a in range(3): t=a*2*pi/3+.5; cyl('tg',(tx,ty,1.2),(tx+.55*cos(t),ty+.45*sin(t),0),.04,M['wood'],8)
cyl('tt',(tx+.75,ty-.1,.95),(tx-.55,ty+.1,1.75),.13,M['brass'],20); cyl('tu',(tx-.5,ty+.1,1.72),(tx-.95,ty+.17,2.0),.17,M['brass'],20); cyl('te',(tx+.75,ty-.1,.95),(tx+.95,ty-.13,.83),.07,M['iron'],14)
# standing stone of tallies
box('ts',(-4.15,2.4,.95),(1.35,.4,2.0),M['stone'],(0,.05,.1),.09,.06); S=Soup()
for r_ in range(6):
    for c in range(4):
        X=-4.62+c*.27; Z=1.68-r_*.23
        if r_==5 and c>1: continue
        for k in range(4): S.box((X+k*.045,2.14+.10*(X+4.15)*1.0-.0,Z),(.014,.05,.13),(0,R.uniform(-.1,.1),.1))
        S.box((X+.065,2.13+.10*(X+4.15),Z),(.21,.05,.014),(0,.5,.1))
S.done('ty',M['cream'],0); lathe('tss',[(0,.12),(.5,.08),(.72,0)],(-4.1,2.4,1.95),M['snow'],12)
# the packet moored at left: bowsprit + sail + plank
box('plk',(-7.2,1.4,.12),(2.2,.7,.08),M['wood'],(0,.04,0)); S=Soup(); [S.box((-9.0,2.6,.0+i*.3),(2.8+.16*i,1.6,.28),(0,0,.12),.01) for i in range(5)]; S.done('hul',M['woodb'],.02); cyl('bs',(-7.9,2.4,1.5),(-5.35,2.0,2.35),.09,M['wood'],12); cyl('ms',(-8.2,3.2,0),(-8.2,3.2,8),.16,M['wood'],14)
surf('jib',lambda u,v:(-8.1+2.55*u*(1-v),3.1-1.05*u*(1-v)-.35*sin(pi*u)*sin(pi*v),1.75+.65*u*(1-v)+3.6*v),24,24,M['canvas']); lantern((-5.35,2.0,2.05),M['lamp'],M['iron'],.9,26,hang=(-5.38,2.0,2.33)); tube('mo',[(-7.6,1.9,1.3),(-6.6,1.7,.6),(-5.9,1.8,.35)],.03,M['rope']); lathe('bo',[(0,0),(.15,0),(.12,.3),(.17,.4),(0,.45)],(-5.85,1.85,0),M['iron'],12)
# foreground
for x,h,w in((-4.7,2.4,.7),(-5.3,3.4,.9)): lathe('fi',[(w,-.3),(w*.85,h*.3),(w*.4,h*.75),(0,h)],(x,-4.7,0),M['ice'],6,(.05,.12,.4),2,False)
lathe('fs',[(0,.5),(.6,.38),(1.1,.1),(1.4,-.1)],(4.6,-4.6,0),M['snow'],18,idx=2); crate((4.3,-4.4,.1),(.8,.7,.8),M['wood'],.3,2)
light('SUN',(0,0,0),'#ffd2b0',2.4,.08).rotation_euler=Euler((radians(68),0,radians(40))); light('AREA',(-2,-7,6),'#a9b8ff',560,7,(0,2,.5)); light('AREA',(0,9,-2),'#cfe0ff',900,8,(0,3,2)); world((.26,.32,.62),.75)
cam((0,-11.5,2.9),(0,3,1.75),33,W,H)
dump('rock',{'dame':(dx+.05,dy+.55,.88),'damef':(1.7,1.0,0),'desk':(dx,dy-.3,.86),'ink':(dx+.55,dy-.15,.95),'chart':(dx-.3,dy-.45,.5),'globe':(dx-.8,dy,1.25),'scope':(tx,ty,1.3),'eye':(tx+.95,ty-.1,.85),'tally':(-4.15,2.2,1.1),'ship':(-7,2,1.2),'plank':(-6.6,1.4,.1),'door':(ox-.7,oy-2.5,1),'dome':(ox-.5,oy-1,4),'sign':(ox-1.95,oy-2.75,.85),'awn':(dx,dy-.6,2.4)})
# the door is one big lump of ice. Last, so that nothing else shifts
for i in range(9):   # a waterfall that stopped halfway: long icicles from the lintel, mounds at the foot, and the door still showing between them
    x=ox-1.27+i*.143+R.uniform(-.02,.02); l=(1.9,.8,2.2,1.2,.55,1.5,2.2,.7,2.0)[i]; r_=.075+.045*l; y=oy-2.68-R.uniform(0,.08)
    lathe('dic',[(0,.12),(r_*.8,.08),(r_,-.1),(r_*.72,-l*.35),(r_*.8,-l*.42),(r_*.45,-l*.75),(0,-l)],(x,y,2.16),M['ice'],9,(R.uniform(-.03,.03),R.uniform(-.04,.04),R.random()))
for x,r_,h in((-1.25,.24,.5),(-.95,.2,.3),(-.62,.3,.62),(-.3,.22,.36),(-.1,.24,.55)): lathe('dis',[(r_*1.5,-.05),(r_*1.1,h*.25),(r_*.6,h*.7),(0,h)],(ox+x,oy-2.72,0),M['ice'],9,(0,R.uniform(-.1,.1),R.random()))
lathe('dit',[(.13,-.62),(.16,-.3),(.13,0),(.17,.35),(.12,.6)],(ox-.7,oy-2.6,2.18),M['ice'],9,(0,pi/2,0))
# a thin new moon, lit from the sun's side. The orrery asks how she looks. She's low enough to be seen on a phone held sideways, which cuts off the top
mr,mk=7.0,.66; mx,my,mz=-53,284,18.6; n_=40; arc=[-pi/2+pi*k/n_ for k in range(n_+1)]; tl=radians(-24)
pts=[(mr*cos(a),mr*sin(a)) for a in arc]+[(mr*mk*cos(a),mr*sin(a)) for a in reversed(arc[1:-1])]
obj('moon',[(mx+x*cos(tl)-z*sin(tl),my,mz+x*sin(tl)+z*cos(tl)) for x,z in pts],[tuple(range(len(pts)))],emis('moonl','#fff0c8',3.2))
import bmesh; k_=(296+11.5)/(my+11.5); bm=bmesh.new(); st_=D.objects['stars'].data; bm.from_mesh(st_); bmesh.ops.delete(bm,geom=[v for v in bm.verts if hypot(v.co.x-mx*k_,v.co.z-2.9-(mz-2.9)*k_)<mr*k_+.9],context='VERTS'); bm.to_mesh(st_); bm.free()   # no stars shine through the dark of the moon
# the guard's box, with nobody in it: observatory blue with gold stars, and a notice where the guard should be
gx,gy=-1.12,3.6; navy=mat('navy','#27336e','#151c46',.6,scale=3,bump=.15,island=.1)
for a in(-.42,.42): box('gs_',(gx+a,gy,1.15),(.07,.72,2.3),navy,bevel=.01)
box('gb_',(gx,gy+.33,1.15),(.84,.06,2.3),M['dark'],bevel=0); box('gt_',(gx,gy-.3,2.14),(.84,.08,.32),navy,bevel=.01); box('gf_',(gx,gy,.06),(.95,.8,.12),M['wood'])
lathe('gr_',[(.74,0),(.68,.07),(.1,.5),(0,.52)],(gx,gy,2.3),M['copper'],4,(0,0,pi/4),smooth=False); lathe('gn_',[(.5,.16),(.34,.33),(.1,.56),(0,.6)],(gx-.02,gy,2.3),M['snow'],12); lathe('gk_',[(.07*sin(k*pi/8),-.07*cos(k*pi/8)) for k in range(9)],(gx,gy,2.94),M['brass'],12)
def star5(x,y,z,r_): obj('gst',[(x+(r_ if k%2==0 else r_*.42)*sin(k*pi/5),y,z+(r_ if k%2==0 else r_*.42)*cos(k*pi/5)) for k in range(10)],[tuple(reversed(range(10)))],M['brass'])
for x,z,r_ in((gx-.26,2.14,.07),(gx,2.14,.11),(gx+.26,2.14,.07)): star5(x,gy-.35,z,r_)
box('gq_',(gx,gy+.1,.62),(.42,.34,.06),M['wood']); [box('gl_',(gx+a,gy+.1,.36),(.05,.05,.5),M['wood']) for a in(-.16,.16)]; lathe('gw_',[(.2,0),(.17,.07),(.08,.13),(0,.14)],(gx,gy+.1,.65),M['snow'],12)   # a stool, snowed on
sign('GUARD\nRECALLED',(gx,gy-.32,1.42),.76,.44,M['paper'],M['ink'],.15,-.05); lathe('gd_',[(.75,-.05),(.55,.12),(.2,.2),(0,.2)],(gx,gy-.45,0),M['snow'],14)
# it was built to impress: gilt round the top, columns with gold heads, a sun over the door and a star on the dome
gilt=mat('gilt','#f0c04e','#b8842c',.22,1,scale=4,bump=.05,island=.05)
for r_,z in((2.63,2.84),(2.63,3.02)): lathe('gc_',[(r_-.02,-.035),(r_+.03,0),(r_-.02,.035)],(ox,oy,z),gilt,56)
for dx_ in(-2.28,-1.42,.06,1.3,1.95):
    y=oy-(2.44**2-dx_**2)**.5; t=asin(dx_/2.44); lathe('co_',[(.19,.3),(.19,.42),(.13,.5),(.115,2.42),(.15,2.5)],(ox+dx_,y-.06,0),M['stone'],14); lathe('cp_',[(.14,0),(.2,.1),(.2,.2),(.14,.2)],(ox+dx_,y-.06,2.46),gilt,14)
hx,hy,hz=ox-.7,oy-2.72,2.5; lathe('hs_',[(0,-.04),(.2,-.03),(.22,.02),(0,.05)],(hx,hy,hz+.42),gilt,24,(pi/2,0,0)); [cyl('hr_',(hx+.26*cos(k*pi/8),hy,hz+.42+.26*sin(k*pi/8)),(hx+(.42 if k%2 else .34)*cos(k*pi/8),hy,hz+.42+(.42 if k%2 else .34)*sin(k*pi/8)),.022,gilt,8) for k in range(16)]
cyl('tp_',(ox+.1,oy,5.2),(ox+.1,oy,5.75),.05,gilt,12); obj('ts_',[(ox+.1+(.3 if k%2==0 else .12)*sin(k*pi/8),oy-.03,5.98+(.3 if k%2==0 else .12)*cos(k*pi/8)) for k in range(16)],[tuple(reversed(range(16)))],gilt).modifiers.new('s','SOLIDIFY').thickness=.06
if not STATES: shoot(ROOT+'/out/rock.png',spp,pct); aux2(ROOT+'/out/rock_aux.png',pct)
if pct:
    hidden(named('iw','ii'),True); state('rock','noink',(1240,620,1330,710),spp,pct); hidden(named('iw','ii'),False)
    hidden(named('dic','dis','dit'),True); box('din',(ox-.7,oy-2.49,1.0),(.98,.03,2.0),M['dark'],bevel=0); turn(named('door','dk'),(ox-.22,oy-2.5,0),'Z',radians(112)); lathe('dg',[(.25,-.014),(.28,-.014),(.28,.014),(.25,.014),(.25,-.014)],(ox-.74,oy-2.53,1.2),M['brass'],24,(pi/2-.5,.3,0)); lathe('dg2',[(.09*sin(k*pi/8),-.09*cos(k*pi/8)) for k in range(9)],(ox-.74,oy-2.54,1.2),emis('lit','#ffb23a',3),14)
    patch((ox-.75,oy-3.1),(.7,.3),mat('wet','#5f83b8','#3f5f98',.05,bump=.02),.05,3); state('rock','dooropen',(1500,460,1960,880),spp,pct)
