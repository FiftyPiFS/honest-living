import sys, os; sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from lib2 import *
pct=int(sys.argv[1]); spp=int(sys.argv[2]); W,H=2100,1080
s=reset(); R.seed(71); M=mats()
house=[mat('h%d'%i,a,b,.85,scale=1.1,bump=.3,bscale=4,island=.22) for i,(a,b) in enumerate((('#b9a596','#7c6a6c'),('#a58478','#6d5058'),('#9aa3a8','#626a7c'),('#c9b48c','#8a7460'),('#8d6f6a','#5a4450')))]
slate=mat('slate','#59657c','#343c54',.7,scale=2,bump=.3,island=.3); tile_=mat('tile','#a8584a','#6b3438',.8,scale=2,bump=.3,island=.3); cl=mat('clf','#b5a49e','#6f6680',.92,scale=.35,bump=.9,bscale=1.1,island=.05,grime='#4d6048')
hull=[mat('hu%d'%i,a,b,.7,scale=2,bump=.3,bscale=6,island=.15,stretch=(.4,3,3)) for i,(a,b) in enumerate((('#7a4a34','#4a2c24'),('#34567c','#1f3350'),('#6f3038','#421c28'),('#3f6f6a','#20403f')))]; black=mat('blk','#2b2a34','#15141c',.5,.4,scale=1,bump=.4); frost=mat('frost','#dfefff','#a9c6e0',.6,scale=1.5,bump=.5)
# ---- sky: morning of a day that isn't happening, and the weather everybody is running from
sky([(0,'#ffd9a0'),(.30,'#ffcf9e'),(.40,'#f7b79a'),(.50,'#c9a4b4'),(.62,'#7fa3c4'),(1,'#3f6f9c')],1.05)
cloud(285,-60,'#ffe9c4','#e0a99a',.02,1,.10,260,80); cloud(275,-60,'#8a83a6','#45436a',.015,12,.06,420,116,.9); cloud(240,-70,'#fff0d2','#c08f9e',.028,2,.20,260,84); cloud(180,-60,'#fff2d8','#a583a0',.04,3,.10,170,52); cloud(128,-50,'#fff3dc','#9880a4',.055,4,.12,120,36); cloud(84,-37,'#fff4e0','#9d8cb0',.085,5,.10,90,26); cloud(50,-26,'#fff6e6','#a898ba',.12,6,.08,60,16)
# ---- the bowl: two arms of the continent, almost closing
L_=[(-13,9),(-19,18),(-30,34),(-40,58),(-39,86),(-28,112),(-13,126)]; R_=[(14.5,9),(22,20),(33,36),(42,60),(42,86),(34,106),(20,118)]
def along(P,t):
    q=t*(len(P)-1); i=min(int(q),len(P)-2); a,b=P[i],P[i+1]; f=q-i; f2=f; x=a[0]+(b[0]-a[0])*f2; y=a[1]+(b[1]-a[1])*f2; return x,y
def arm(name,P,top,sg):
    def f(u,v):
        x,y=along(P,u); T=top(u); z=-26+(T+26)*v; st=max(0,z+7); back=floor(st/4.2)*3.4 if z>-7 else -(-7-z)*.22; n=1.6*fb(u*13,z*.16,3)+.5*fb(u*40,z*.5,8); out=back+n+abs(fb(u*9,1,4))*1.2
        return (x+sg*out,y+out*.25,z+.35*fb(u*30,z*.4,2))
    return surf(name,f,240,90,cl)
tL=lambda u: 25-21*max(0,(u-.60)/.40)**1.05; tR=lambda u: 16-12*max(0,(u-.55)/.45)
arm('armL',L_,tL,-1); arm('armR',R_,tR,1)
winp=Soup(); wine=Soup(); W2=[Soup() for _ in house]; RF=[Soup(),Soup()]; 
def prism(S,c,w,d,h,rz):
    i=len(S.v); M_=Matrix.Rotation(rz,3,'Z'); 
    for p in((-w/2,-d/2,0),(w/2,-d/2,0),(w/2,d/2,0),(-w/2,d/2,0),(-w/2*.96,0,h),(w/2*.96,0,h)): S.v.append(M_@Vector(p)+Vector(c))
    S.f+=[tuple(i+k for k in q) for q in((0,1,5,4),(2,3,4,5),(0,4,3),(1,2,5),(0,3,2,1))]
def hse(x,y,z,w,h,rz,k):
    d=w*.8; W2[k].box((x,y,z+h/2),(w,d,h),(0,R.uniform(-.02,.02),rz),.03); prism(RF[R.random()<.33],(x,y,z+h-.02),w*1.16,d*1.2,w*R.uniform(.42,.8),rz); n=max(1,int(w/.75)); m=max(1,int(h/1.15))
    for a in range(n):
        for b in range(m):
            on=R.random()<.5; p=Matrix.Rotation(rz,3,'Z')@Vector(((a+.5)*w/n-w/2,-d/2-.02,(b+.55)*h/m)); (wine if on else winp).box((x+p.x,y+p.y,z+p.z),(.27,.06,.4),(0,0,rz))
    if R.random()<.5: W2[1].box((x+w*.25,y,z+h+w*.45),(.28,.28,.9))
for P,top,sg,n in((L_,tL,-1,7),(R_,tR,1,5)):
    for tier in range(n):
        u=.05
        while u<.97:
            z=-7+tier*4.2; x,y=along(P,u); T=top(u)
            if z+1<T:
                off=tier*3.4+1.0+R.uniform(-.2,.6); k_=1+.35*u; w=R.uniform(1.7,3.1)*k_; h=R.uniform(2.0,4.4)*k_; rz=-sg*(-.5+.9*(1-u)) if u<.6 else sg*.35*0; hse(x+sg*off,y+off*.25-.5,z-.15,w,h,-rz*.8,R.randrange(5))
            u+=R.uniform(.017,.028)*(1.25 if sg>0 else 1)
for u,t in((.24,5),(.36,6),(.50,5),(.66,3)): # bell towers
    x,y=along(L_,u); off=t*3.4+2.2; z=-7+t*4.2; W2[0].box((x-off,y,z+3.4),(1.7,1.7,7.5),(0,.02,0),.04); lathe('sp',[(1.35,0),(.5,2.2),(.12,4.6),(0,5)],(x-off,y,z+7.1),slate,8,smooth=False); wine.box((x-off+.1,y-.9,z+5.9),(.5,.08,.9))
for i,S in enumerate(W2): S.done('hs%d'%i,house[i],.02)
RF[0].done('rf0',slate,0); RF[1].done('rf1',tile_,0); wine.done('we',emis('we','#ffc878',4),0); winp.done('wp',mat('wp','#3a4258','#262c40',.2,bump=0),0)
# ---- lighthouses on both headlands
def lhouse(x,y,z,h):
    lathe('lh',[(1.5,-6),(1.35,0),(1.0,h*.8),(1.25,h*.82),(1.25,h*.86),(.8,h*.86)],(x,y,z),mat('lhw','#f0e6d4','#c3b4a8',.8,scale=1.2,bump=.2),20); 
    for k in(.2,.52): lathe('lb',[(1.32-.36*k+.03,h*k),(1.32-.36*(k+.13)+.03,h*(k+.13))],(x,y,z),M['red'],20)
    lathe('ll',[(0,h*.86),(.62,h*.87),(.62,h*1.03),(0,h*1.03)],(x,y,z),M['lamp'],14); lathe('lc',[(.95,h*1.03),(.3,h*1.14),(0,h*1.2)],(x,y,z),M['red'],14)
lhouse(-13.5,124,3.2,11); lhouse(20.5,116,3.2,10.5)
# ---- tether-piers, gantries
def pier(x0,y0,x1,y1,z,w):
    d=Vector((x1-x0,y1-y0,0)); n=int(d.length/.55); a=atan2(d.y,d.x); S=Soup()
    for i in range(n): p=Vector((x0,y0,z))+d*(i+.5)/n; S.box(p,(.5,w,.16),(0,0,a),.02)
    S.done('pr',M['deck'],.01); T=Soup()
    for i in range(0,n,7):
        p=Vector((x0,y0,z))+d*(i+.5)/n; q=Vector((-sin(a),cos(a),0))*w*.45
        for g in(-1,1): T.box(p+q*g+Vector((0,0,-7)),(.26,.26,14.6)); T.box(p+q*g+Vector((0,0,.5)),(.16,.16,1.0))
        T.box(p+Vector((0,0,-3)),(.16,w*1.25,.2),(0.5,0,a))
    T.done('pt',M['wood'],.01)
B=-4.4
pier(-22,25,-7,31,B,2.0); pier(-34,50,-14,56,B-.2,2.6); pier(26,30,11,35,B,2.0); pier(40,62,21,67,B-.2,2.8); pier(-38,86,-20,87,B-.2,2.6)
def crane(x,y,z,h,sg,ang=.7):
    S=Soup()
    for a in(-.6,.6):
        for b in(-.6,.6): S.box((x+a,y+b,z+h*.35),(.18,.18,h*.7),(0,0,0))
    for k in range(4): S.box((x,y-.6,z+h*.7*(k+.5)/4),(1.5,.1,.12),(0,.7*(1 if k%2 else -1),0))
    S.done('cr',M['iron'],.01); box('cb',(x,y,z+h*.76),(1.7,1.5,1.1),M['woodr']); e=(x+sg*h*.75*cos(ang),y,z+h*.8+h*.75*sin(ang)); cyl('jb',(x,y,z+h*.8),e,.13,M['iron'],8); cyl('js',(x-sg*.9,y,z+h*.98),e,.03,M['iron'],6); cyl('jr',e,(e[0],y,z+h*.35),.03,M['rope'],6); crate((e[0],y,z+h*.35-1),(1.1,1.0,.9),M['wood'],.3)
crane(-15,28.4,B,7.5,1); crane(-24,53.5,B-.2,10,1,.85); crane(19,32.6,B,8,-1,.6); crane(31,65,B-.2,11,-1,.8)
# ---- ships at rest
def ship(x,y,z,L,hm,rz,masts=2,furled=True):
    MZ=Matrix.Rotation(rz,3,'Z'); wd=L*.24; ht=L*.2
    def f(u,v):
        a=(u-.5)*2; pr=max(0,1-abs(a)**2.6)**.55; k=sin(pi*v); X_=a*L/2*(1+.10*(1-abs(2*v-1))*(1 if a>0 else .3)); Y_=-cos(pi*v)*wd/2*pr*(1-.12*k); Z_=-ht*k**.7*(.45+.55*pr)+.16*L*abs(a)**3*(.7 if a>0 else 1); p=MZ@Vector((X_,Y_,Z_)); return (x+p.x,y+p.y,z+p.z)
    surf('hl',f,40,16,hm); surf('dkk',lambda u,v:(lambda p:(x+p.x,y+p.y,z+p.z))(MZ@Vector(((u-.5)*L*.94,(v-.5)*wd*max(0,1-abs(2*u-1)**2.6)**.55,.14*L*abs(2*u-1)**3*.8-.03*L))),24,4,M['deck'])
    for i in range(masts):
        a=(i+.5)/masts-.5; p=MZ@Vector((a*L*.8,0,0)); hh=L*(.62-.06*i); cyl('mm',(x+p.x,y+p.y,z-.2),(x+p.x,y+p.y,z+hh),L*.012,M['wood'],8)
        for k,zz in enumerate((.42,.66,.88)):
            wd2=L*(.17-.035*k); d=MZ@Vector((.35,.94,0)); a1=Vector((x+p.x,y+p.y,z+hh*zz))-d*wd2; a2=Vector((x+p.x,y+p.y,z+hh*zz))+d*wd2; cyl('yd',a1,a2,L*.007,M['wood'],6)
            if furled: tube('fs',[a1+Vector((0,0,-.02*L)),(a1+a2)/2+Vector((0,0,-.035*L)),a2+Vector((0,0,-.02*L))],L*.014,M['canvas'],res=2)
        for g in(-1,1): q=MZ@Vector((a*L*.8+g*L*.16,g*wd*.4,0)); cyl('st',(x+p.x,y+p.y,z+hh*.92),(x+q.x,y+q.y,z+.02*L),L*.0022,M['rope'],4)
    p=MZ@Vector((L*.5,0,.13*L)); q=MZ@Vector((L*.72,0,.25*L)); cyl('bw',(x+p.x,y+p.y,z+p.z),(x+q.x,y+q.y,z+q.z),L*.009,M['wood'],6)
ship(-11,25.5,B-.4,7.5,hull[2],.35); ship(-8.5,36.5,B-.8,9,hull[1],.2,3); ship(-19,49,B-.6,12,hull[0],.2,3); ship(14.5,28,B-.4,7,hull[3],2.8); ship(13.5,41,B-.8,9.5,hull[0],2.9,2); ship(26,57,B-.6,13,hull[1],3.0,3); ship(-24,64,B-.6,13,hull[3],.1,3); ship(-27,95,B-.6,13,hull[2],-.1,3); ship(31,82,B-.6,13,hull[0],3.1,3); ship(2.5,78,B-1.2,11,hull[2],.5,3)
# the deep-rig: black-bellied, frosted, just in
_n0=set(D.objects)
surf('rg',lambda u,v:(22+(u-.5)*20,92+cos(pi*v)*-3.2*max(0,1-abs(2*u-1)**3)**.5,-2.6-4.2*sin(pi*v)**.8*(.5+.5*max(0,1-abs(2*u-1)**3)**.5)),40,16,black); S=Soup(); S.box((22,92,-2.4),(18.5,5,.5)); S.box((17,92,-.6),(4,3.4,3)); S.box((26,92,-1.2),(3,3,2)); S.done('rgd',M['iron'],.05); 
for x in(20,22.8,29): cyl('ch',(x,92,-2),(x,92,4.2 if x<28 else 2.4),.42,black,12); lathe('cc',[(.55,-.4),(.55,.2),(.4,.2)],(x,92,4.2 if x<28 else 2.4),M['woodr'],12)
S=Soup(); [S.box((22+R.uniform(-9,9),88.9+R.uniform(0,.4),-3.2-R.uniform(0,2)),(R.uniform(.3,1.4),.3,R.uniform(.2,1.0)),(0,0,0),.1) for _ in range(46)]; S.done('fr',frost,.05); tube('drl',[(26,92,-1),(28,92,5.2),(30.5,92,-1.2)],.16,M['iron'],smooth=False)
for o in set(D.objects)-_n0: o.location.z+=B+.6
# ---- QUAY
flags(-10,10,-7,2.75,M['flr'],.85); box('sub',(0,-2,-.3),(22,9.6,.12),M['dark'],bevel=0); S=Soup(); [S.box((-10+i*.95,2.9,0),(.93,.55,.42),(0,0,R.uniform(-.02,.02)),.02) for i in range(22)]; S.done('kb',M['stone'],.04); S=Soup(); [S.box((-10+i*.9,3.0,-.2-k*.5),(.88,.5,.48),(0,0,0),.03) for i in range(24) for k in range(1,5)]; S.done('kw',M['stone'],.04)
def boll(x,y=2.35): lathe('bo',[(.2,0),(.2,.06),(.13,.12),(.11,.42),(.2,.5),(.2,.6),(.1,.66),(0,.66)],(x,y,.05),M['iron'],16)
for x in(-3.0,-.4,2.2): boll(x)
tube('mr1',[(-3.0,2.35,.5),(-3.6,3.4,.1),(-6.5,10,-2.2),(-9,24,-4.6)],.045,M['rope']); tube('mr2',[(2.2,2.35,.5),(3.2,3.6,0),(8,12,-2.4),(12,24,-4.6)],.045,M['rope'])
lathe('cl',[(.22,0),(.46,.03),(.48,.14),(.4,.24),(.24,.26),(.2,.1)],(-1.55,2.1,.0),M['rope'],22)
# harbour office
ox,oy=-5.5,2.25; S=Soup()
for i in range(14):
    x=ox-1.45+i*.223
    if 8<=i<=11: S.box((x,oy-.65,.45),(.215,.07,.9)); S.box((x,oy-.65,2.32),(.215,.07,.36))
    else: S.box((x,oy-.65,1.25),(.215,.07,2.5),(0,R.uniform(-.008,.008),0))
[S.box((ox+1.5,oy-.55+i*.22,1.25),(.07,.21,2.5)) for i in range(6)]; S.done('of',M['woodb'],.008); box('ob',(ox,oy+.6,1.25),(3,.07,2.5),M['wood']); box('owin',(ox+.7,oy-.5,1.5),(.95,.05,1.2),M['win'],bevel=0); box('ow1',(ox+.7,oy-.69,1.5),(.05,.05,1.25),M['cream']); box('ow2',(ox+.7,oy-.69,1.5),(.95,.05,.05),M['cream']); box('ow3',(ox+.7,oy-.74,.92),(1.15,.24,.06),M['cream'])
S=Soup(); [S.box((ox,oy-.95+k*.3,2.98-.1*abs(k-3)),(3.5,.34,.06),(-.3 if k<3 else .3,0,0),.015) for k in range(7)]; S.done('orf',slate,.01); sign('HARBOUR OFFICE',(ox-.05,oy-.86,2.5),2.6,.38,M['woodr'],M['cream'],.26,.02); light('POINT',(ox+.7,oy-1.1,1.5),'#ffc070',40,.2)
box('nbd',(ox-.72,oy-.72,1.35),(1.2,.05,1.3),M['wood'],(0,.02,0)); 
for a,b,w,h,r_ in((-.98,1.62,.5,.56,.06),(-.42,1.55,.46,.7,-.05),(-.95,.98,.44,.4,-.04),(-.42,.95,.42,.34,.08)):
    box('nn',(ox+a+.02,oy-.755,b),(w,.01,h),M['paper'],(0,r_,0),.002); S=Soup(); [S.box((ox+a+.02,oy-.765,b+h*.3-k*.07),(w*.7*R.uniform(.6,1),.005,.018),(0,r_,0)) for k in range(int(h/.09))]; S.done('nl',M['ink'],0)
text('CLOSED',(ox-.40,oy-.775,1.74),.13,M['red'],(pi/2,-.05,0))
# storm-cone mast
cyl('sm',(-3.55,2.2,0),(-3.55,2.2,5.2),.075,M['wood'],12); cyl('sy',(-4.35,2.2,4.3),(-2.75,2.2,4.3),.045,M['wood'],8); lathe('sc',[(0,0),(.27,.0),(.02,.62),(0,.64)],(-2.95,2.2,3.3),black,16); lathe('sc2',[(0,.64),(.27,.64),(.02,.02),(0,0)],(-4.1,2.2,3.3),black,16); tube('sr',[(-2.95,2.2,3.94),(-2.95,2.2,4.3)],.012,M['rope']); tube('sr2',[(-4.1,2.2,3.94),(-4.1,2.2,4.3)],.012,M['rope'])
# goods
crate((.95,2.1,0),(.9,.75,.7),M['wood'],.1); crate((1.05,2.15,.71),(.62,.55,.5),M['wood'],-.15); barrel((1.75,2.25,0),M['wood'],M['iron'],.9,.33); lathe('sk',[(0,0),(.4,.02),(.45,.25),(.35,.5),(.14,.66),(.2,.78),(0,.76)],(-.95,1.6,0),M['cloth'],14)
# the Second Thoughts: bow in from the right, gangplank down
S=Soup(); [S.box((8.3-.10*i,3.9,-.2+i*.32),(4.2+.34*i,1.5,.30),(0,0,.10),.01) for i in range(6)]; S.done('stt',M['woodb'],.02); S=Soup(); [S.box((7.5,3.55,1.75),(6.0,.14,.16),(0,.0,.10))]; S.done('gw',M['cream'],.02); cyl('bsp',(5.0,3.4,1.7),(2.9,2.9,2.75),.085,M['wood'],12); cyl('bm',(7.7,4.4,1),(7.7,4.4,8),.17,M['wood'],14); surf('jb',lambda u,v:(7.55-3.6*u*(1-v),4.2-.8*u*(1-v)-.4*sin(pi*u)*sin(pi*v),2.6-.0*u+3.8*v),24,24,M['canvas'])
S=Soup(); [S.box((5.05+i*.19,2.55+i*.055,.12+i*.125),(.17,.78,.05),(0,-.58,.25)) for i in range(11)]; S.done('gpk',M['deck'],.006); tube('gr',[(5.0,2.15,1.05),(6.0,2.4,1.55),(7.1,2.75,2.35)],.03,M['rope']); 
for x,y,z in((5.0,2.15,0),(7.05,2.75,1.3)): cyl('gp',(x,y,z),(x,y,z+1.08),.045,M['brass'],10)
sign('BERTH 4',(4.35,1.95,1.55),1.2,.36,M['woodr'],M['cream'],.26,-.03); sign('Second Thoughts',(4.35,1.94,1.2),1.2,.24,M['paper'],M['ink'],.14,-.03); cyl('bp',(4.35,2.02,0),(4.35,2.02,1.8),.05,M['wood'],10); lantern((3.0,2.85,2.4),M['lamp'],M['iron'],1,16,hang=(2.95,2.9,2.72))
# quayside lamp + train buffers at far left
for x in(-7.4,): box('bf',(x,1.9,.55),(.5,1.3,1.1),M['woodr'],j=.01); [cyl('bfb',(x+.2,1.9+g,.75),(x+.62,1.9+g,.75),.09,M['iron'],12) for g in(-.4,.4)]; [lathe('bfd',[(0,0),(.17,0),(.17,.05),(0,.05)],(x+.62,1.9+g,.75),M['iron'],14,(0,pi/2,0)) for g in(-.4,.4)]
S=Soup(); [S.box((-9.5+k*.45,1.9,.02),(.2,2.0,.08)) for k in range(5)]; S.done('slp',M['wood'],.01); [box('rl',(-8.6,1.9+g,.1),(2.4,.07,.09),M['iron']) for g in(-.5,.5)]
# foreground
lathe('fp',[(.3,0),(.3,.1),(.2,.2),(.17,.85),(.34,1.0),(.34,1.2),(.15,1.3),(0,1.3)],(-4.0,-4.4,0),M['iron'],16,idx=2); lathe('fc',[(.32,0),(.6,.04),(.6,.2),(.5,.32),(.34,.34),(.3,.1)],(-4.0,-4.4,.0),M['rope'],20,idx=2); crate((4.35,-4.3,0),(.95,.85,.85),M['wood'],.25,2)
light('SUN',(0,0,0),'#ffdcae',6.2,.03).rotation_euler=Euler((radians(64),0,radians(-38))); light('AREA',(-2,-7,6),'#b9c8f0',520,7,(0,2,.5)); light('AREA',(0,9,-4),'#ffe0b8',900,9,(0,3,2)); world((.50,.52,.66),.75)
cam((0,-11.5,2.9),(0,3,1.75),33,W,H)
dump('harbour',{'win':(ox+.7,oy-.7,1.5),'board':(ox-.72,oy-.75,1.35),'office':(ox,oy-.7,0),'mast':(-3.55,2.2,3.5),'cone':(-2.95,2.2,3.6),'plank':(5.2,2.4,.2),'berth':(4.35,1.95,1.4),'rig':(22,89,-5),'lhL':(-13.5,124,3.2+10.4),'lhR':(20.5,116,3.2+9.9),'crate':(1,1.9,.7),'buf':(-7.2,1.9,.8),'mouth':(3,120,-6),'coil':(-1.5,2.1,.2),'sack':(-.95,1.6,.4),'keel':(-3.0,1.6,0),'c1':(-12,27,2.5),'c2':(16,30.6,3)})
shoot(ROOT+'/out/harbour.png',spp,pct); 
a=[o for o in bpy.data.objects if o.name.startswith('cl') and o.name!='cl']
aux2(ROOT+'/out/harbour_aux.png',pct); aux(ROOT+'/out/harbour_d.png',200,pct)
# the tram stop, from chapter three on. The game draws it over the finished picture, so it is rendered separately, after everything else
navy=mat('navy','#1f3f5c','#172f48',.18,scale=2,bump=.03,island=0); white=mat('white','#f0e6cc','#dccfae',.25,bump=.02,island=0)
X,Y,Z=-6.0,1.05,.74; cyl('tp',(X,Y+.06,0),(X,Y+.06,1.1),.045,M['iron'],12); lathe('tb',[(0,0),(.2,0),(.2,.05),(.07,.12)],(X,Y+.06,0),M['iron'],16); lathe('tk',[(0,0),(.07,.03),(.05,.1),(0,.13)],(X,Y+.06,1.1),M['iron'],12)
box('te',(X,Y,Z),(1.3,.03,.56),white,bevel=.03); box('ti',(X,Y-.012,Z),(1.23,.03,.49),navy,bevel=.03); text('TRAM',(X+.1,Y-.035,Z+.08),.25,white); text('Terraces & Clink',(X,Y-.035,Z-.14),.125,white)
[box('ta',c,(w_,.012,.032),white,(0,a_,0),0) for c,w_,a_ in (((X-.42,Y-.035,Z+.08),.24,0),((X-.5,Y-.035,Z+.115),.11,-.75),((X-.5,Y-.035,Z+.045),.11,.75))]
shoot(ROOT+'/out/harbour_tram.png',spp,pct)
