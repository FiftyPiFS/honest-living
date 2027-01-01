import sys, os; sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from grime import *
from lib2 import *
STATES=sys.argv[4:]==['states'] # only the small pictures of things that change
KF=int(sys.argv[4].split(',')[0]) if len(sys.argv)>4 and not STATES else 0
which,pct,spp=sys.argv[1],int(sys.argv[2]),int(sys.argv[3]); W,H=2100,1080
s=reset(); R.seed(hash(which)%1 or {'cistern':3,'hock':5,'coldstore':8,'dome':13,'terraces':21,'clink':34,'hall':55,'clocks':89,'drill':144,'belfry':233,'gearset':7}[which]); M=mats(); q=random.Random(9)
M['plaster']=mat('plaster','#b9a58e','#8a735f',.9,scale=1.6,bump=.25,bscale=6,island=.1,grime='#5a4a3c'); M['marble']=mat('marble','#cfc9d4','#8f8aa6',.25,scale=1.3,bump=.06,island=.18); M['marbled']=mat('marbled','#4d5a66','#2c3442',.2,scale=1.6,bump=.05,island=.2); M['velvet']=mat('velvet','#7c2b34','#4c1822',.95,scale=8,bump=.2); M['green']=mat('green','#3f6a52','#24402f',.8,scale=5,bump=.25,bscale=12,island=.2); M['gold']=mat('gold','#e8b84a','#a8772a',.25,1,scale=4,bump=.08,island=.08); M['water']=mat('water','#0c1a1c','#081012',.03,scale=1,bump=.12,bscale=1.6); M['hide']=mat('hide','#8a6a4c','#5a4230',.95,scale=9,bump=.5); M['slate']=mat('slate','#4c5566','#2c3040',.7,scale=4,bump=.4,island=.35)
def door(x,y,w,h,m,z=0,knob=1,idx=0):
    S=Soup(); n=max(4,int(w/.18)); [S.box((x-w/2+(i+.5)*w/n,y,z+h/2),(w/n-.012,.08,h),(0,0,0),.006) for i in range(n)]; [S.box((x,y-.05,z+h*k),(w*.94,.04,.12),(0,0,0),.006) for k in(.2,.8)]; S.done('dr',m,.008,idx)
    for a in(-1,1): box('df',(x+a*(w/2+.07),y-.02,z+h/2),(.13,.2,h+.12),M['wood'],idx=idx)
    box('dt',(x,y-.02,z+h+.08),(w+.36,.22,.16),M['wood'],idx=idx)
    if knob: lathe('dk',[(0,0),(.05,0),(.05,.06),(0,.07)],(x+w*.38,y-.06,z+h*.46),M['brass'],10,(pi/2,0,0),idx)
def window(x,y,z,w,h,m,g=None,idx=0):
    box('w',(x,y,z),(w,.06,h),g or M['win'],bevel=0,idx=idx); S=Soup(); [S.box((x+k*w/2,y-.05,z),(.06,.07,h+.1)) for k in(-1,0,1)]; [S.box((x,y-.05,z+k*h/2),(w+.1,.07,.06)) for k in(-1,0,1)]; S.box((x,y-.12,z-h/2-.05),(w+.3,.24,.07)); S.done('wf',m,.008,idx)
def gear(c,r,n,m,d=.18,rot=(pi/2,0,0),spokes=6,ph=0,idx=0):
    E3=Euler(rot).to_matrix(); S=Soup(); C=Vector(c)
    for i in range(n):
        a=2*pi*i/n+ph; p=E3@Vector((r*1.03*cos(a),r*1.03*sin(a),0)); S.box(C+p,(r*.16,2*pi*r/n*.5,d),(E3@Matrix.Rotation(a,3,'Z')).to_euler(),.004)
    for i in range(spokes):
        a=2*pi*i/spokes+ph; p=E3@Vector((r*.45*cos(a),r*.45*sin(a),0)); S.box(C+p,(r*.8,r*.11,d*.7),(E3@Matrix.Rotation(a,3,'Z')).to_euler(),.004)
    S.done('gt',m,.01,idx); lathe('gr',[(r*.8,-d/2),(r*.97,-d/2),(r*.97,d/2),(r*.8,d/2),(r*.8,-d/2)],c,m,max(24,n*2),rot,idx,False); lathe('gh',[(0,-d*.8),(r*.16,-d*.8),(r*.16,d*.8),(0,d*.8)],c,m,18,rot,idx,False)
def clutter(x0,x1,y,z,n,sc=1,idx=0):
    x=x0
    while x<x1:
        t=q.randrange(8); w=q.uniform(.12,.3)*sc; m=M[q.choice(('woodr','woodb','woodp','brass','copper','cream','red','iron','wood','green'))]; X=x+w/2; h=q.uniform(.14,.36)*sc
        if t<2: box('cb',(X,y,z+h/2),(w,.2*sc,h),m,(0,0,q.uniform(-.2,.2)),idx=idx)
        elif t==2: lathe('cv',[(0,0),(w*.28,0),(w*.5,h*.35),(w*.4,h*.7),(w*.2,h*.85),(w*.3,h),(0,h)],(X,y,z),m,14,idx=idx)
        elif t==3: [box('bk',(X-w/2+k*w/4+.03,y,z+h*.4),(w/4.6,.17*sc,h*q.uniform(.7,.95)),M[q.choice(('woodr','woodb','green','cream','velvet'))],idx=idx) for k in range(4)]
        elif t==4: lathe('cc',[(0,-.03),(w*.45,-.03),(w*.45,.03),(w*.36,.04),(0,.03)],(X,y,z+w*.45),M['brass'],18,(pi/2,0,0),idx); lathe('cf',[(0,0),(w*.35,0)],(X,y-.045,z+w*.45),M['cream'],18,(pi/2,0,0),idx); box('ch',(X,y-.055,z+w*.53),(.012,.01,w*.25),M['ink'],bevel=0,idx=idx)
        elif t==5: lathe('cs',[(0,0),(w*.35,0),(w*.08,.04),(w*.07,h*.7),(w*.3,h*.75),(w*.1,h*.8),(w*.05,h*1.1),(0,h*1.1)],(X,y,z),M['brass'],12,idx=idx)
        elif t==6: lathe('cg',[(w*.4*sin(k*pi/9),-w*.4*cos(k*pi/9)) for k in range(10)],(X,y,z+w*.4),m,16,idx=idx)
        else: bottle((X,y,z),M[q.choice(('glass','green'))],s=1.1*sc,idx=idx)
        x+=w+q.uniform(.01,.05)
def shelves(x0,x1,y,zs,m=None,dep=.36,sc=1):
    for z in zs: box('sf',((x0+x1)/2,y,z),(x1-x0,dep,.05),m or M['wood'],j=.01); clutter(x0+.05,x1-.1,y-.02,z+.03,0,sc)
    for x in(x0,x1): box('sp',(x,y,(min(zs)+max(zs)+.5)/2),(.07,dep,max(zs)-min(zs)+.6),m or M['wood'])
def gaslamp(x,y,h=3.1,en=60,idx=0):
    lathe('gl',[(0,0),(.2,0),(.2,.12),(.11,.22),(.07,.5),(.055,h-.3),(.1,h-.26),(.05,h-.2),(0,h-.2)],(x,y,0),M['iron'],12,idx=idx); lantern((x,y,h),M['lamp'],M['iron'],1.35,en,idx=idx)
def standard(p=(0,-11.5,2.9),t=(0,3,1.75),l=33): cam(p,t,l,W,H)
CHANGES=pct and (len(sys.argv)<5 or STATES) # each room that has things that change renders them after end()
def end(pts):
    if STATES: return
    if len(sys.argv)>4:
        k,x0,y0,x1,y1=[int(v) for v in sys.argv[4].split(',')]; sc=s.render; sc.use_border=True; sc.use_crop_to_border=True; sc.border_min_x=x0/W; sc.border_max_x=x1/W; sc.border_min_y=1-y1/H; sc.border_max_y=1-y0/H; shoot(ROOT+f'/out/{which}_r{k}.png',spp,pct); return
    dump(which,pts)
    if pct: shoot(ROOT+f'/out/{which}.png',spp,pct); aux2(ROOT+f'/out/{which}_aux.png',pct)

GEARS=((-5.6,6.4,3.4,2.6,34,'brass',.34,6),(-2.35,7.0,5.5,1.55,20,'copper',.3,5),(-1.9,6.2,2.3,1.35,18,'iron',.3,5),(4.9,6.6,4.2,2.9,38,'gold',.36,8),(1.75,7.4,6.1,1.5,20,'iron',.3,5),(7.6,6.0,1.5,1.4,18,'copper',.3,5),(-7.7,5.6,.6,1.1,14,'iron',.3,4),(2.6,5.8,1.2,1.0,14,'brass',.26,4))
if which=='gearset':
    sc=bpy.context.scene; sc.render.film_transparent=True; sc.render.image_settings.color_mode='RGBA'; world((.22,.2,.3),.9); light('AREA',(-5,-7,5),'#ffd2a0',1500,4,(0,0,0)); light('AREA',(6,-6,2),'#9fb0ff',500,4,(0,0,0))
    standard((0,-14,0),(0,0,0)); sc.camera.data.type='ORTHO'
    for i,(x,y,z,r_,n,m,d,k) in enumerate(GEARS):
        old=set(D.objects); gear((0,0,0),r_,n,M[m],d,(pi/2,0,0),k); sc.camera.data.ortho_scale=r_*2.3; px=int(r_*2.3*105); sc.render.resolution_x=sc.render.resolution_y=px; shoot(ROOT+f'/out/gear{i}.png',spp,100)
        for o in set(D.objects)-old: D.objects.remove(o)
if which=='cistern':
    G=junkmats(); wall('bk',-14,14,-2,11,16,M['stone'],[(-7,2.2,4.6),(0,2.2,4.6),(7,2.2,4.6)]); box('bkd',(0,21,4),(60,.1,30),mat('deep','#0a1a1c','#081012',.9),bevel=0); box('wa',(0,10,-1.35),(40,16,.1),M['water'],bevel=0)
    for x in(-8.7,-2.9,2.9,8.7): lathe('pi',[(.85,-2),(.85,-.9),(.6,-.6),(.55,4.6),(.75,5.0),(1.0,5.6),(1.6,7.4)],(x,9.6,0),M['stone'],14,smooth=False)
    for r_ in range(4):
        for i in range(9):
            x=-10+i*2.5+R.uniform(-.3,.3); y=12.6+R.uniform(-.4,.4); shack((x,y,-1.1+r_*2.05),R.uniform(1.5,2.1),R.uniform(1.4,1.7),R.choice((M['wood'],M['woodp'],M['woodb'])),M['slate'],M['win'],i*7+r_*31,.55)
        box('ga',(0,11.7,-1.18+r_*2.05),(24,.8,.09),M['wood'],j=.03); rail(-11.5,11.5,11.3,M['wood'],-1.13+r_*2.05,.6,.7)
    # near deck
    S=Soup(); [S.box((-9+i*.42,0,-.08+R.uniform(-.015,.015)),(.39,7.4,.1),(0,R.uniform(-.01,.01),R.uniform(-.008,.008)),.01) for i in range(44)]; S.done('dk',M['deck'],.01); [cyl('po',(x,3.55,-2),(x,3.55,1.15 if abs(x)>.5 else .2),.1,M['wood'],9) for x in(-1.7,-.2,1.2,2.6)]; rail(-1.7,2.6,3.55,M['wood'],0,.95,.55)
    # left: the Latches
    def front(x0,x1,m,h=3.5,y=3.2):
        S=Soup(); n=int((x1-x0)/.24); [S.box((x0+(i+.5)*(x1-x0)/n,y,h/2),((x1-x0)/n-.012,.12,h*R.uniform(.97,1.02)),(0,R.uniform(-.012,.012),0),.014) for i in range(n)]; S.done('fr',m,.006); Q2=Soup(); [Q2.box((x0+(i+.5)*.36-.1,y-.35,h+.12+R.uniform(-.03,.03)),(.4,1.2,.05),(.3,R.uniform(-.05,.05),0),.02) for i in range(int((x1-x0)/.36)+1)]; Q2.done('rfl',M['rust'],.004)
    front(-8.2,-4.3,M['wood']); front(-3.9,-1.75,M['woodb'],3.2); front(2.7,7.9,M['woodp'],3.6)
    box('la',(-6.15,3.1,1.1),(1.15,.1,2.2),M['dark'],bevel=0); cloth((-6.45,3.0,2.25),.75,1.95,M['red'],.05,3); sign('LATCH\n(nothing to declare)',(-6.15,3.05,2.62),1.5,.42,M['wood'],M['cream'],.15,.03); window(-4.95,3.1,1.7,.5,.5,M['wood']); bedding((-7.6,2.3,.03),G,0,3,1.1); bedding((-7.5,1.5,.03),G,0,8,1.1); boards((-7.5,3.1,1.8),.7,.7,G,3,0,5)
    door(-2.85,3.08,.85,1.95,M['woodr'],.22); box('st',(-2.85,2.6,.11),(1.2,.8,.22),M['stone'],j=.02); sign('M. ABBOT\nNO.',(-2.0,3.08,1.5),.52,.42,M['cream'],M['ink'],.12,-.03); window(-3.6,3.1,1.75,.34,.5,M['wood'])
    door(3.6,3.08,.85,1.95,M['wood']); window(4.9,3.1,1.65,.8,.7,M['wood']); sign('DENNICK\nWashing taken in\nand mostly given back',(6.2,3.05,2.1),1.55,.66,M['wood'],M['cream'],.145,-.02)
    lathe('tub',[(0,.1),(.62,.1),(.62,0),(.68,0),(.78,.62),(.72,.62),(.62,.14),(0,.14)],(5.5,1.9,0),M['wood'],20); lathe('tw',[(0,.52),(.7,.52)],(5.5,1.9,0),mat('suds','#d7dee4','#9fb0b4',.6,scale=12,bump=.8,bscale=14),20)
    tube('ln',[(2.75,2.6,2.75),(4.6,2.3,2.5),(6.3,2.7,2.75)],.012,M['rope']); [cloth((3.05+i*.55,2.45,2.62-.1*sin(i)),.5,.7,m,.06,i) for i,m in enumerate((M['cloth'],G['rag'],M['red'],G['rag2'],M['cloth']))]
    lathe('bt',[(0,-1.4),(.9,-1.3),(1.1,-.9),(1.05,-.9),(.85,-1.2),(0,-1.25)],(.6,5.2,0),M['woodb'],20); door(7.35,3.02,.9,2.2,M['dark'],0,0); sign('HOCK\n& ALTERATIONS',(7.05,2.95,2.75),1.5,.5,M['woodr'],M['cream'],.17,.05)
    dirty(.95,soft=('cream','ink'),skip=('water',)); heap((1.9,2.6),.55,.4,G,4,0,24); litter(-7.5,7.5,-3.6,2.4,120,G); bucket((-.9,2.7,0),G); filthyfloor(-7,7,-3.6,1.8,9,G)
    vines([(-4.3,3.0,3.6),(-3,2.9,3.35),(-1.7,3.0,3.5)],M['leaf'],M['bulb'],M['stem'],14,3,.5,6); lantern((-5.35,2.75,2.3),M['lamp'],M['iron'],1,55); lantern((4.25,2.75,2.35),M['lamp'],M['iron'],1,55); lantern((-.2,3.5,1.5),M['lamp'],M['iron'],1,40); [light('POINT',(x,11,z),'#6fe0c8',160,.6) for x,z in((-6,2),(0,4),(6,1))]
    barrel((-6.9,-4.6,0),M['wood'],M['iron'],1,.4,idx=2); light('AREA',(-3,-7,6),'#ffd9b0',900,7,(0,2,1)); light('AREA',(5,-5,7),'#8fb8d8',620,6,(1,3,1)); world((.09,.14,.15),1.0); standard()
    # the way back to Sump Street, with an arrow painted on. Last, so that nothing else in the room shifts
    sign('SUMP\nSTREET',(-7.34,3.05,2.72),.88,.78,M['woodb'],M['cream'],.23,-.05); [box('ar',c,(w_,.012,.034),M['cream'],(0,a_,0),bevel=0) for c,w_,a_ in(((-7.31,3.012,2.43),.52,-.05),((-7.51,3.012,2.467),.15,-.75),((-7.51,3.012,2.373),.15,.65))]
    end({'latch':(-6.15,3,1.1),'abbot':(-2.85,2.9,1.1),'step':(-2.85,2.4,.25),'dennick':(3.6,2.9,1),'tub':(5.5,1.9,.5),'lines':(5,2.4,2.4),'hock':(7.35,2.9,1.2),'beds':(-7.5,1.9,.3),'heap':(1.9,2.6,.3),'water':(.6,5,0),'sq':(-.3,2,0),'win':(-4.95,3,1.7)})

if which=='hock':
    wall('bk',-9,9,0,5.6,4,M['plaster'],bw=1.5,bh=.9,jit=.008); S=Soup(); [S.box((0,-6+i*.42,-.06),(18,.4,.1),(0,0,0),.008) for i in range(26)]; S.done('fl',M['deck'],.01); [box('bm',(x,1,5.0),(.3,8,.35),M['wood'],j=.02) for x in(-6,-2,2,6)]; box('ceil',(0,0,5.4),(20,12,.2),M['wood'])
    shelves(-7.6,-4.4,3.6,(.5,1.15,1.8,2.45,3.1,3.8)); shelves(-3.9,-1.2,3.6,(1.95,2.6,3.25,3.95)); shelves(-.9,2.4,3.6,(1.95,2.6,3.25,3.95)); shelves(2.9,5.0,3.6,(.5,1.15,1.8,2.45,3.1,3.8))
    # counter with grille
    box('ct',(-.6,2.1,1.0),(4.6,.8,.09),M['wood']); S=Soup(); [S.box((-2.8+i*.31,1.75,.48),(.29,.06,.96),(0,0,0),.006) for i in range(15)]; S.done('cp',M['green'],.008); box('gt',(-.6,1.8,2.62),(4.6,.12,.12),M['wood']); [cyl('gb',(-2.8+i*.2,1.8,1.05),(-2.8+i*.2,1.8,2.6),.014,M['brass'],6) for i in range(23) if not 7<i<16]; [box('gp',(x,1.8,1.85),(.1,.12,1.6),M['wood']) for x in(-2.85,-1.42,.32,1.65)]; sign('UNREDEEMED',(-.6,1.72,2.95),2.3,.42,M['woodr'],M['cream'],.3)
    # ring case
    box('rc',(1.05,1.95,1.1),(.95,.5,.12),M['velvet']); gold=[lathe('ri',[(.055,-.014),(.075,-.014),(.075,.014),(.055,.014),(.055,-.014)],(.78+i*.27,1.85,1.24),M['gold'],18,(pi/2-.4,0,0)) for i in range(3)]; gems=[lathe('rj',[(0,-.03),(.03,0),(0,.035)],(.78+i*.27,1.85,1.33),m,6) for i,m in enumerate((emis('g1','#ff5a5a',1.2),emis('g2','#5aff9a',1.2),emis('g3','#6aa0ff',1.2)))]
    # clock hands on the wall, dummy with the coat
    tube('h1',[(5.7,3.7,2.1),(5.72,3.7,3.2)],.05,M['iron']); lathe('hs',[(0,-.02),(.16,0),(0,.02)],(5.72,3.68,3.25),M['iron'],4,(pi/2,0,0)); tube('h2',[(6.25,3.7,2.1),(6.25,3.7,2.75)],.05,M['iron']); lathe('hs',[(0,-.02),(.16,0),(0,.02)],(6.25,3.68,2.8),M['iron'],4,(pi/2,0,0)); sign('PAIR OF HANDS\none careless owner',(6.0,3.6,1.75),1.3,.36,M['cream'],M['ink'],.12,.03)
    lathe('dm',[(0,.0),(.35,0),(.3,.06),(.04,.1),(.04,.9),(.3,1.0),(.42,1.5),(.5,2.0),(.36,2.25),(.1,2.32),(.1,2.5),(0,2.55)],(4.3,2.0,0),M['canvas'],18); surf('coat',lambda u,v:(4.3+(.56+.22*v)*cos(-2.9+u*5.9-pi/2+.0),2.0+(.42+.2*v)*sin(-2.9+u*5.9-pi/2),2.24-1.75*v+.02*sin(u*40)),60,20,mat('coat','#5a4632','#33271c',.95,scale=6,bump=.4)); S=Soup(); [S.box((4.3+a,1.42-.08*(z<1),z),(.24,.03,.22),(0,R.uniform(-.1,.1),0),.01) for a in(-.38,.02,.38) for z in(.8,1.2,1.6)]; S.done('pk',M['hide'],.01)
    # hanging things
    for i in range(16): x=-7+i*.9; y=R.uniform(.8,2.8); z=R.uniform(3.4,4.1); tube('hg',[(x,y,4.9),(x,y,z)],.01,M['rope']); (lathe('ps',[(0,-.03),(.2,-.03),(.24,.08),(0,.08)],(x,y,z),M[R.choice(('copper','iron','brass'))],16,(pi/2,0,0)) if i%3 else crate((x,y,z-.3),(.35,.3,.3),M['wood']))
    door(7.35,3.0,1.0,2.2,M['woodr']); window(7.35,3.86,3.3,1.0,.7,M['wood'],M['blue']); crate((-6.4,1.7,0),(.9,.7,.7),M['wood'],.2); clutter(-6.8,-6.0,1.7,.72,0,1.1); barrel((-5.2,1.9,0),M['wood'],M['iron'],.8,.32); [cyl('um',(-5.2+a,1.9,.4),(-5.2+a*1.8,1.85,1.35),.03,M[m],8) for a,m in((-.1,'woodr'),(.02,'iron'),(.12,'woodb'))]; tarp([(-3.6,1.5,.03),(3.2,1.5,.03),(3.0,-1.6,.03),(-3.8,-1.5,.03)],M['velvet'],0,3)
    dirty(.6,soft=('cream','ink','gold','brass'),skip=('g1','g2','g3')); lantern((-3.4,1.6,3.1),M['lamp'],M['iron'],1.2,260,hang=(-3.4,1.6,4.8)); lantern((2.4,1.5,3.0),M['lamp'],M['iron'],1.2,260,hang=(2.4,1.5,4.8)); lantern((5.6,1.6,3.2),M['lamp'],M['iron'],1,170,hang=(5.6,1.6,4.8))
    crate((6.4,-4.4,0),(1,.8,.8),M['wood'],.3,2); light('AREA',(0,-7,5),'#ffdcb0',1150,6,(0,3,1.8)); world((.16,.11,.10),1.0); standard()
    # the green ring goes off in the cat's mouth, so the game draws it over the finished picture. It is left out of the main render, and rendered separately, after everything else
    ring=(gold[1],gems[1])
    for o in ring: o.hide_render=True
    end({'keeper':(-.55,2.45,1.05),'rings':(1.05,1.85,1.25),'hands':(5.95,3.6,2.5),'coat':(4.3,1.6,1.3),'door':(7.35,2.9,1.1),'shelfL':(-6,3.4,2.2),'cat':(-2.2,2.0,1.1),'umb':(-5.2,1.9,.9),'crate':(-6.4,1.5,.6)})
    if CHANGES:
        if not STATES:
            hidden(ring,False); shoot(ROOT+'/out/hock_ring.png',spp,pct); hidden(ring,True)
        hidden(at((6.0,3.57,1.75),.12)+named('h1','h2','hs'),True); state('hock','nohands',(1730,250,1910,570),spp,pct); hidden(at((6.0,3.57,1.75),.12)+named('h1','h2','hs'),False)
        hidden(named('coat','pk'),True); state('hock','nocoat',(1530,380,1830,800),spp,pct)

def hand(n,c,l,w,deg,m=None): a=radians(deg); return box(n,(c[0]+l*.42*sin(a),c[1],c[2]+l*.42*cos(a)),(w,.03,l),m or M['ink'],(0,a,0)) # a clock's hand, in degrees from twelve
def straw(c,w,d,h,n,m=None):
    x,y,z=c; surf('st',lambda u,v:(x+w*(u-.5),y+d*(v-.5),z+h*(max(0,sin(pi*u)*sin(pi*v))**.4)*(1+.25*fb(u*7,v*4,c[0]))),40,16,m or M['straw']); S=Soup()
    for i in range(n): a=R.uniform(-1,1); S.box((x+a*w*.47,y+R.uniform(-.45,.45)*d,z+h*(1-a*a*.5)*R.uniform(.7,1.12)),(R.uniform(.12,.3),.014,.014),(R.uniform(-.3,.3),R.uniform(-.7,.7),R.uniform(-1.2,1.2)))
    S.done('sw',m or M['straw'],0)
if which=='coldstore':
    def gnd(u,v): x=-13+26*u; y=-8+16*v; z=.09*fb(x*.35,y*.35,2)+.03*fb(x*1.7,y*1.7,5)-.02; return (x,y,min(z,.05) if y<2.8 else z+.12*(y-2.8))
    surf('g',gnd,200,110,M['snow'])
    # the cavern: a back wall and a roof, furred with frost, and the shaft that the ice comes down
    frock=mat('frock','#6f7f9c','#2c3658',.9,scale=1.1,bump=.9,bscale=3,island=.1,grime='#9fb6d6')
    surf('cw',lambda u,v:(-20+40*u,16.5-2.6*fb(u*9,v*4,11)-1.4*abs(fb(u*22,v*9,3)),-1+14*v),200,90,frock)
    surf('cr',lambda u,v:(-20+40*u,5.2+12*v,7.5+.6*v+.35*abs(20*u-10)*.1-1.5*abs(fb(u*9,v*3,7))-.5*abs(fb(u*26,v*8,9))),260,80,frock)
    Q=random.Random(41)
    for k in range(46): x=Q.uniform(-11,11); L=Q.uniform(.3,1.25); lathe('icl',[(0,.1),(.07+.05*L,.1),(.05+.03*L,-L*.4),(.006,-L)],(x,Q.uniform(5.4,8.5),6.0+.03*abs(x)),M['ice'],8)
    # the stacks: every block anybody in the city is going to want before autumn
    S=Soup()
    for r_ in range(7):
        for i in range(24):
            x=-13+i*1.12+R.uniform(-.04,.04); top=6.3-abs(x+3.4)*.36+.8*sin(x*.6)
            if r_*1.0<top: S.box((x,8.2+.55*r_+R.uniform(-.2,.2),r_*1.0+.5),(1.08,1.6,.97),(0,0,0),.035)
    S.done('face',M['ice'],.05)
    # the slide that it comes down, from the harbour
    a=Vector((13.5,11.5,9.2)); b=Vector((2.9,9.0,3.5)); d=b-a; n_=d.normalized(); rot=(0,atan2(a.z-b.z,a.x-b.x)*-1,atan2(a.y-b.y,a.x-b.x)); c=(a+b)/2
    box('sl0',c,(d.length,1.3,.12),M['deck'],rot); rail=[box('sl1',c+Vector((0,q,.22)),(d.length,.1,.5),M['woodb'],rot) for q in(-.68,.68)]
    blocks=[]
    for t in(.16,.47,.80): p=a+d*t; blocks.append(box('sl2',p+Vector((0,-.02,.52)),(.95,.95,.9),M['ice'],rot,.05))
    hidden(blocks,True)   # the game slides one down, so none of them are in the picture
    for t in(.1,.36,.62,.9):
        p=a+d*t
        for q in(-.6,.6): cyl('sl3',(p.x,p.y+q,0),(p.x,p.y+q,p.z-.05),.09,M['wood'],8)
    # the winch that hauls the trucks back up, with a bar on it the height of an ox
    wx,wy=1.95,5.5; lathe('wd',[(0,0),(.62,0),(.62,.12),(.4,.2),(.36,1.0),(.4,1.1),(.62,1.18),(.62,1.3),(.16,1.3),(.13,2.0),(0,2.0)],(wx,wy,.25),M['wood'],20); [lathe('wc',[(.385,z),(.43,z+.035),(.385,z+.07)],(wx,wy,.25),M['rope'],20) for z in [.22+.072*k for k in range(10)]]
    box('wb',(wx+.15,wy-.15,2.0),(3.3,.15,.17),M['woodb'],(0,.02,-.1)); box('wk',(wx+1.7,wy-.45,1.76),(.1,.1,.5),M['iron']); tube('wr',[(wx-.1,wy-.43,.8),(-1,4.6,.5),(-4.4,4.35,.62)],.028,M['rope'])
    # track + a train of ice at the left
    S=Soup(); [S.box((-12+i*.62,4.3,.06),(.2,1.5,.1),(0,0,R.uniform(-.03,.03)),.01) for i in range(42)]; S.done('sl',M['wood'],.01); [box('rl',(0,4.3+a,.16),(26,.07,.1),M['iron']) for a in(-.5,.5)]
    box('fc',(-7.0,4.3,.62),(5.2,1.5,.2),M['iron']); [lathe('wh',[(0,-.05),(.34,-.05),(.36,.05),(0,.05)],(x,3.65,.42),M['iron'],20,(pi/2,0,0)) for x in(-9,-7.6,-6,-4.8)]; S=Soup(); [S.box((-8.9+i*.98,4.3,1.25+r_*.95),(.94,1.3,.92),(0,0,0),.03) for i in range(4) for r_ in range(2 if i<3 else 1)]; S.done('ib',M['ice'],.05)
    # hut with stove door
    front=(5.6,3.4); S=Soup(); [S.box((3.9+i*.29,3.1,1.25),(.28,.14,2.5),(0,0,0),.012) for i in range(12)]; S.done('hu',M['woodr'],.008); box('hr',(5.6,3.5,2.75),(4.2,2.0,.16),M['wood'],(.18,0,0)); surf('hs',lambda u,v:(3.4+4.4*u,2.45+2.0*v,2.80+.36*v+.14*sin(pi*u)+.08*abs(fb(u*6,v*3,2))),50,16,M['snow']); door(4.5,3.0,.8,1.9,M['woodb']); window(6.6,3.0,1.6,.7,.7,M['wood']); sign('COLD STORE\ndepth 941 ft.   pop. enough',(5.6,2.95,2.35),2.6,.46,M['wood'],M['cream'],.17); cyl('ch',(7.0,3.9,2.8),(7.0,3.9,4.2),.13,M['iron'])
    lathe('stv',[(0,0),(.3,0),(.34,.1),(.36,.7),(.3,.8),(.1,.84),(.1,1.6),(0,1.6)],(3.35,2.3,0),M['iron'],16); box('sg',(3.35,1.96,.45),(.3,.04,.3),emis('fire','#ff7a22',14),bevel=0); light('POINT',(3.35,1.7,.5),'#ff8a3a',60,.2)
    # gong, trough, bale, fishing hole
    for x in(-.35,.85): cyl('gp',(x,2.75,0),(x,2.75,2.35),.06,M['wood'])
    cyl('gx',(-.5,2.75,2.3),(1.0,2.75,2.3),.06,M['wood']); lathe('go',[(0,-.03),(.1,-.05),(.42,-.03),(.46,.03),(.42,.05),(0,.03)],(.25,2.72,1.5),M['brass'],28,(pi/2,0,0)); [tube('gr',[(.25+a,2.72,2.3),(.25+a*.8,2.72,1.88)],.012,M['rope']) for a in(-.25,.25)]; sign('DINNER',(.25,2.68,.55),.9,.28,M['wood'],M['cream'],.17)
    S=Soup(); S.box((-2.2,2.3,.35),(1.8,.06,.4),(-.2,0,0)); S.box((-2.2,2.75,.35),(1.8,.06,.4),(.2,0,0)); S.box((-2.2,2.5,.17),(1.8,.4,.05)); [S.box((-2.2+a,2.5,.3),(.06,.6,.55)) for a in(-.9,.9)]; S.done('tr',M['wood'],.01)
    lathe('hay',[(0,-.55),(.42,-.55),(.45,0),(.42,.55),(0,.55)],(6.3,.9,.42),M['straw'],18,(0,pi/2,.2)); lathe('hc',[(.44,-.4),(.5,-.4),(.5,.4),(.44,.4)],(6.3,.9,.42),M['ice'],18,(0,pi/2,.2))
    patch((-5.1,1.0),(.62,.34),M['water'],.07,3); lathe('hole',[(.5,.0),(.56,.1),(.75,.05)],(-5.1,1.0,.03),M['snow'],20); crate((-6.1,1.4,0),(.55,.5,.42),M['wood'],.3); [box('pk',(x,6.6,3.3),(.3,.3,6.8),M['wood'],(0,a_,0)) for x,a_ in((-4.1,.015),(3.6,-.02))]; box('pkb',(-.25,6.6,5.75),(9.4,.34,.36),M['wood'],(0,.012,0)); [box('pka',(x+q*.5,6.5,5.25),(1.3,.16,.18),M['wood'],(0,q*.8,0)) for x,q in((-4.1,1),(3.6,-1))]; [lantern((x,6.3,4.9),M['lamp'],M['iron'],1.25,110,hang=(x,6.35,5.6)) for x in(-1.9,1.5)]
    lantern((3.75,2.7,2.2),M['lamp'],M['iron'],1,60); lantern((-3.4,2.9,1.9),M['lamp'],M['iron'],1,50); cyl('lp',(-3.4,3.0,0),(-3.4,3.0,2.2),.05,M['wood'])
    lathe('fs',[(0,.5),(.7,.38),(1.2,.1),(1.5,-.1)],(-5.6,-4.6,0),M['snow'],18,idx=2); light('AREA',(-3,-8,7),'#a9b8ff',900,7,(0,2,.5)); light('AREA',(-2,6,1),'#8fe0ff',430,8,(-2,9,4)); light('AREA',(12,8.5,8.5),'#dff0ff',420,2.5,(3,8,1)); world((.13,.18,.40),.75); standard()
    # the stove has a door with slots in it, wedged shut with the gong beater. Later it is a fish
    S=Soup(); [S.box((3.35+a,1.92,.45),(.05,.05,.4)) for a in(-.185,.185)]; [S.box((3.35,1.92,.45+a),(.42,.05,.06)) for a in(-.18,-.06,.06,.18)]; S.done('sdr',M['iron'],.006)
    beater=[cyl('bt',(2.98,1.42,.03),(3.30,1.84,.5),.026,M['wood'],10),lathe('bb',[(.1*sin(k*pi/10),-.1*cos(k*pi/10)) for k in range(11)],(3.33,1.86,.55),M['canvas'],14)]
    end({'train':(-7,3.6,1.4),'hole':(-5.1,1,.1),'crate':(-6.1,1.4,.4),'trough':(-2.2,2.5,.4),'gong':(.25,2.7,1.5),'stove':(3.35,2,.5),'door':(4.5,3,1),'hut':(5.6,3,2.3),'hay':(6.3,.9,.45),'beast':(-.6,4.2,.1),'face':(-1,8,4),'foreman':(5.7,2.4,0),'sky':(1,20,12)})
    if CHANGES:
        # a block for the slide, and everything that it goes behind: the near board, the posts and the icicles
        layer('coldstore','block',(1420,80,1620,250),[blocks[2]],spp,pct); cover('coldstore','slide',(1100,0,2100,380),[rail[0]]+named('icl','pk','pkb','pka','ch'),spp,pct); hidden(blocks,True)
        hidden(beater,True); fm=mat('stiff','#a9c4d6','#5f7f98',.35,.3,scale=6,bump=.15,island=0); a=Vector((2.98,1.42,.03)); b=Vector((3.33,1.84,.56)); d=b-a; rot=d.to_track_quat('Z','Y').to_euler(); L=d.length
        lathe('fi',[(0,L),(.035,L*.97),(.085,L*.82),(.105,L*.6),(.08,L*.35),(.03,L*.16),(.02,L*.12)],a,fm,16,rot).scale=(1,1,1); lathe('fe',[(0,0),(.022,0),(0,.012)],a+d*.84+Vector((.02,-.09,.02)),M['ink'],10,(pi/2,0,0)); E3=rot.to_matrix()
        for k in(-1,1): obj('ft',[a+E3@Vector(p) for p in((0,0,L*.17),(k*.13,0,0),(k*.03,0,.03))],[(0,1,2)],fm).modifiers.new('s','SOLIDIFY').thickness=.02
        state('coldstore','fishdoor',(1400,600,1640,840),spp,pct)
        straw((-2.2,2.52,.42),1.72,.42,.36,90); state('coldstore','dinner',(570,600,930,800),spp,pct)
        # the bale, with a boy-sized bite sawn out of the near top corner
        old=named('hay','hc'); hidden(old,True); new=[]
        for nm,pr,m in(('hay2',[(0,-.55),(.42,-.55),(.45,0),(.42,.55),(0,.55)],M['straw']),('hc2',[(.44,-.4),(.5,-.4),(.5,.4),(.44,.4),(.44,-.4)],M['ice'])):
            o=lathe(nm,pr,(6.3,.9,.42),m,28,(0,pi/2,.2),smooth=False); w_=o.modifiers.new('w','WELD'); w_.merge_threshold=.001; new.append(o)
        cut=box('cut',(5.83,.62,.80),(.62,.8,.62),M['straw'],(.1,.12,.2),bevel=0); cut.hide_render=True
        for o in new: k=o.modifiers.new('c','BOOLEAN'); k.object=cut; k.operation='DIFFERENCE'; k.solver='EXACT'
        straw((5.62,.35,.02),.7,.4,.1,50); state('coldstore','bite',(1850,640,2100,860),spp,pct)

if which=='dome':
    n=30
    for r_ in range(9):
        for i in range(n):
            a=pi*(i+.5)/n; x=-7.6*cos(a); y=1.5+4.6*sin(a); box('wb',(x,y,.3+r_*.52),(.86,.3,.5),M['stone'],(0,0,pi/2-a+ (0)),.03,.02)
    def dm(u,v): a=pi*u; e=v*1.25; return (-7.7*cos(a)*cos(e),1.5+4.7*sin(a)*cos(e),4.9+4.6*sin(e))
    surf('dm',dm,60,24,M['copper']); 
    for i in range(0,13): a=pi*i/12; tube('rb',[(-7.55*cos(a)*cos(e),1.5+4.55*sin(a)*cos(e),4.9+4.5*sin(e)) for e in(0,.3,.6,.9,1.2)],.06,M['brass'])
    lathe('cor',[(7.35,4.7),(7.75,4.7),(7.75,5.0),(7.35,5.0)],(0,1.5,0),M['iron'],60).scale=(1,.61,1)
    # slit of sky
    box('sl',(1.6,5.0,7.0),(1.3,.05,4.4),emis('night','#0a1040',.5),(-.55,0,0),0); S=Soup(); [S.box((1.6+R.uniform(-.55,.55),4.93-(z-7)*.60,z),(.035,.02,.035)) for z in [R.uniform(5.4,8.6) for _ in range(50)]]; S.done('st',emis('star','#eaf1ff',9),0)
    flags(-9,9,-7,6.5,M['marbled'],1.1); lathe('ro',[(2.4,.012),(2.6,.02),(2.62,.0)],(0,2.6,0),M['gold'],50)
    # the orrery
    ox,oy,oz=0,3.0,2.75; lathe('op',[(0,0),(.95,0),(.95,.12),(.6,.2),(.3,.4),(.16,.9),(.12,1.9),(.2,2.0),(0,2.05)],(ox,oy,0),M['brass'],24); lathe('su',[(.42*sin(k*pi/14),-.42*cos(k*pi/14)) for k in range(15)],(ox,oy,oz),emis('sun','#ffc45a',9),24); light('POINT',(ox,oy-.7,oz),'#ffc070',160,.4)
    for r_,tilt,m,ps in((1.0,(.25,.1,0),'copper',.12),(1.55,(-.2,.22,.4),'gold',.17),(2.15,(.16,-.2,1),'brass',.24),(2.7,(-.1,.12,2),'gold',.15)):
        E3=Euler(tilt).to_matrix(); lathe('or',[(r_-.03,-.03),(r_+.03,-.03),(r_+.03,.03),(r_-.03,.03),(r_-.03,-.03)],(ox,oy,oz),M[m],72,tilt); a=r_*2.3+3.6; p=Vector((ox,oy,oz))+E3@Vector((r_*cos(a),r_*sin(a),0)); lathe('pl',[(ps*sin(k*pi/12),-ps*cos(k*pi/12)) for k in range(13)],p,mat('pl%d'%int(r_*10),R.choice(('#5b8fb0','#b5685a','#8a6ab0','#6aa08a')),'#c9a45a',.4,scale=5,bump=.1,island=0),18)
    # three dials on pedestals
    for i,(x,t) in enumerate(((-2.7,'ISLE'),(0,'MOON'),(2.7,'HOUSE'))): y=1.25 if i!=1 else .95; lathe('pd',[(0,0),(.32,0),(.32,.1),(.16,.2),(.14,.85),(.3,.95),(.34,1.05),(0,1.12)],(x,y,0),M['marble'],18); lathe('dl',[(0,-.03),(.3,-.03),(.33,.03),(.28,.05),(0,.04)],(x,y-.05,1.18),M['brass'],24,(.9,0,0)); box('dp',(x,y-.2,1.27),(.03,.02,.2),M['red'],(-.65,0,.4)); text(t,(x,y-.34,.99),.13,M['ink'],(pi/2,0,0))
    # great telescope at right, books at left, desk
    cyl('t1',(4.6,2.4,1.5),(2.6,4.4,5.0),.42,M['brass'],26); cyl('t2',(4.85,2.15,1.1),(4.6,2.4,1.5),.28,M['iron'],20); [cyl('tr',Vector((4.6,2.4,1.5)).lerp(Vector((2.6,4.4,5.0)),k),Vector((4.6,2.4,1.5)).lerp(Vector((2.6,4.4,5.0)),k+.03),.47,M['gold'],26) for k in(.1,.4,.7)]; gear((4.3,2.55,.9),.75,22,M['iron'],.14); box('tb',(4.3,2.9,.4),(1.3,.8,.8),M['iron'],j=.01); S=Soup(); [S.box((5.6,1.7,.25+i*.3),(.7,.24,.06)) for i in range(5)]; [S.box((5.6+a,1.75,.8),(.06,.3,1.7)) for a in(-.35,.35)]; S.done('lad',M['wood'],.01)
    shelves(-6.4,-4.2,3.0,(.4,1.0,1.6,2.2,2.8),sc=1.05); box('ds',(6.4,2.2,.8),(1.0,.7,.07),M['wood']); clutter(6.0,6.8,2.2,.84,0,1); [box('dl',(6.4+a,2.2,.4),(.07,.6,.8),M['wood']) for a in(-.45,.45)]; door(-7.0,1.9,.9,2.1,M['woodr'])
    S=Soup(); 
    for i in range(46): a=R.uniform(.2,2.95); l=R.uniform(.2,.9); lathe('ic',[(.05,0),(.03,-l*.5),(0,-l)],(-7.3*cos(a),1.5+4.35*sin(a),4.72),M['ice'],5)
    for x in(-5.6,5.9): lathe('sn',[(0,.3),(.5,.2),(.9,0)],(x,3.2,0),M['snow'],14)
    lantern((-4.0,2.5,2.4),M['lamp'],M['iron'],1,60); lantern((6.0,2.3,2.3),M['lamp'],M['iron'],1,50); light('SPOT',(1.8,8,11),'#9fc0ff',2200,.3,(0,2.5,0),.5); light('AREA',(-3,-7,6),'#c0c8ff',420,7,(0,2,1.5)); world((.10,.12,.28),.7); standard((0,-11.5,3.0),(0,3,2.35),31)
    # Hundreds of Astronomers Royal have lived here, and some of them liked their comforts. None of this uses R, so nothing else shifts
    g=random.Random(77); M['gold2']=mat('gilt','#f0c04e','#b8842c',.22,1,scale=4,bump=.05,island=.05); mat('cor2','#f0c04e')
    def wallat(a,z,d=.3): return Vector((-(7.45-d)*cos(a),1.5+(4.45-d)*sin(a),z)),atan2(4.45*cos(a),7.45*sin(a))
    def onwall(a,z,u,v,d): p,t=wallat(a,z,d); return p+Vector((u*cos(t),u*sin(t),v))
    def slab(nm,a,z,w,h,th,m,d=.3,u=0,v=0,bev=.01): p,t=wallat(a,z,d); return box(nm,onwall(a,z,u,v,d),(w,th,h),m,(0,0,t),bev)
    for o in named('cor'): o.data.materials.clear(); o.data.materials.append(M['gold2'])
    for k in range(13):                                                                     # marble pilasters with gilt ends
        a=.42+k*(pi-.84)/12
        if k in(0,1,12): continue
        slab('pil',a,2.3,.34,4.3,.16,M['marble'],.22); slab('pic',a,4.5,.5,.3,.26,M['gold2'],.24); slab('pib',a,.16,.46,.32,.24,M['gold2'],.24)
    # their portraits, painted by portraits.mjs with the game's own people: six across and two down
    import os
    pim=D.images.load(os.path.join(os.path.dirname(os.path.abspath(__file__)),'portraits.png')); pmat=D.materials.new('portraits'); pmat.use_nodes=True; pn=pmat.node_tree.nodes; pt_=pn.new('ShaderNodeTexImage'); pt_.image=pim
    pb=[x for x in pn if x.type=='BSDF_PRINCIPLED'][0]; pmat.node_tree.links.new(pt_.outputs['Color'],pb.inputs['Base Color']); pb.inputs['Roughness'].default_value=.6
    def portrait(i,a,z,w,h):
        slab('pf',a,z,w,h,.08,M['gold2'],.2); slab('pi',a,z,w*.87,h*.9,.03,M['dark'],.245,bev=0)
        cw,ch=w*.82,h*.86; o=obj('pp',[onwall(a,z,u*cw/2,v*ch/2,.275) for u,v in((-1,-1),(1,-1),(1,1),(-1,1))],[(0,1,2,3)],pmat); uv=o.data.uv_layers.new(name='UVMap'); x,y=i%6,1-i//6
        for l,(u,v) in enumerate(((0,0),(1,0),(1,1),(0,1))): uv.data[l].uv=((x+.01+u*.98)/6,(y+.01+v*.98)/2)
    for k,i in zip(range(2,11),(9,0,1,2,3,8,6,4,5)): portrait(i,.42+(k+.5)*(pi-.84)/12,3.8,.9,1.22)
    for k,i in((3,10),(8,7)): portrait(i,.42+(k+.5)*(pi-.84)/12,2.66,.74,.98)
    # a marble chimneypiece, laid but not lit, with a clock and candlesticks
    fx,fy=-1.95,5.15; [box('fj',(fx+a_,fy,.62),(.26,.4,1.24),M['marble'],bevel=.02) for a_ in(-.72,.72)]; box('fl',(fx,fy,1.34),(1.7,.42,.26),M['marble'],bevel=.02); box('fm',(fx,fy-.06,1.52),(1.95,.6,.1),M['marble'],bevel=.02); box('fg',(fx,fy-.235,1.34),(1.3,.03,.05),M['gold2']); box('fb',(fx,fy+.12,.6),(1.2,.1,1.2),M['dark'],bevel=0); [cyl('fw',(fx-.3+i*.12,fy-.15,.12+.09*(i%2)),(fx+.05+i*.1,fy+.02,.16+.1*(i%2)),.05,M['wood'],8) for i in range(4)]; [cyl('fr',(fx+a_,fy-.24,.05),(fx+a_,fy-.24,.34),.018,M['gold2'],6) for a_ in[-.5+.1*i for i in range(11)]]; cyl('fr',(fx-.52,fy-.24,.34),(fx+.52,fy-.24,.34),.022,M['gold2'],8)
    lathe('mc',[(0,-.05),(.16,-.05),(.18,0),(.15,.04),(0,.04)],(fx,fy-.1,1.78),M['gold2'],24,(pi/2,0,0)); lathe('mf',[(0,0),(.135,0)],(fx,fy-.16,1.78),M['cream'],20,(pi/2,0,0)); [box('mh',(fx,fy-.17,1.81),(.012,.01,.09),M['ink'],bevel=0)]; [(lathe('ms',[(0,0),(.09,0),(.02,.04),(.02,.3),(.05,.33),(0,.33)],(fx+a_,fy-.1,1.57),M['gold2'],12),cyl('ma',(fx+a_,fy-.1,1.9),(fx+a_,fy-.1,2.06),.022,M['cream'],8)) for a_ in(-.7,-.45,.45,.7)]
    # a buttoned sofa nobody is sitting on
    sx,sy=2.05,4.3; vp=mat('plum','#8a2f4a','#5a1a30',.9,scale=7,bump=.15); box('so',(sx,sy,.42),(1.7,.72,.24),vp,bevel=.09); surf('sb',lambda u,v:(sx-.9+1.8*u,sy+.36+.1*v,.5+v*(.62+.16*sin(pi*u))),30,8,vp).modifiers.new('s','SOLIDIFY').thickness=.16; [lathe('sa',[(0,-.38),(.15,-.38),(.17,0),(.15,.38),(0,.38)],(sx+a_,sy,.68),vp,16,(pi/2,0,0)) for a_ in(-.9,.9)]; [lathe('sl',[(0,0),(.035,0),(.06,.22),(0,.24)],(sx+a_,sy-.28,0),M['gold2'],8) for a_ in(-.75,.75)]; [lathe('sn2',[(.025*sin(k*pi/6),-.025*cos(k*pi/6)) for k in range(7)],(sx-.6+i*.3,sy+.25,.86+.16*(i%2)),M['gold2'],8) for i in range(5)]; [box('cu',(sx+a_,sy+.1,.68),(.36,.14,.34),m_,(-.3,.2*a_,.1),.06) for a_,m_ in((-.55,M['gold2']),(.5,mat('robe1','#2b4a7c',rough=.9)))]
    # a great rug with the sky woven into it
    rg=mat('rug','#6a2038','#4a1428',.98,scale=12,bump=.12); rb=mat('rugb','#1f2a5c','#141b40',.98,scale=12,bump=.12); rt=mat('rugt','#d9ac52','#b98a38',.98,scale=12,bump=.1)
    for r_,z,m_ in((3.5,.013,rt),(3.4,.017,rb),(2.95,.021,rt),(2.88,.025,rg),(1.3,.029,rt),(1.22,.033,rb)): lathe('rg',[(0,0),(r_,0)],(0,-1.35,z+.035),m_,64).scale=(1,.46,1)
    def rstar(x,y,r_,z,n_=8,k_=.42,ph=0): obj('rs',[(x+(r_ if k%2==0 else r_*k_)*sin(k*pi/n_+ph),y+.46*(r_ if k%2==0 else r_*k_)*cos(k*pi/n_+ph),z+.035) for k in range(2*n_)],[tuple(reversed(range(2*n_)))],rt)
    rstar(0,-.621,1.05,.038); [rstar(3.17*cos(k*pi/12),-.621+.46*3.17*sin(k*pi/12),.15,.03,5) for k in range(24)]; [rstar(2.1*cos(k*pi/6+.26),-.621+.46*2.1*sin(k*pi/6+.26),.3 if k%2 else .18,.034,6 if k%2 else 4) for k in range(12)]
    # a chandelier, candles out, with icicles where the crystals were
    cx,cy,cz=-3.35,2.6,4.1; cyl('ch',(cx,cy,cz),(cx,cy,9),.025,M['gold2'],8); lathe('cb',[(0,-.3),(.08,-.22),(.05,-.1),(.13,0),(.05,.12),(.04,.5),(0,.55)],(cx,cy,cz),M['gold2'],16)
    for rr,zz,nn in((.78,0,10),(.42,.36,6)):
        lathe('cr',[(rr-.02,-.02),(rr+.02,-.02),(rr+.02,.02),(rr-.02,.02),(rr-.02,-.02)],(cx,cy,cz+zz),M['gold2'],40)
        for k in range(nn): t=2*pi*k/nn+.2; x,y=cx+rr*cos(t),cy+rr*sin(t); lathe('cp',[(0,0),(.05,.02),(.06,.05),(0,.05)],(x,y,cz+zz+.02),M['gold2'],10); cyl('cc',(x,y,cz+zz+.06),(x,y,cz+zz+.2),.018,M['cream'],8); lathe('ci',[(.022,0),(.013,-.14),(0,-.16-.16*(k%3)/2)],(x,y,cz+zz-.02),M['ice'],6)
    # a blackboard, from one of the others, and a bust of one of the grand ones
    a=pi-.66; slab('bb',a,2.95,1.5,1.05,.07,M['wood'],.42); slab('bc',a,2.95,1.38,.93,.06,mat('board','#22302c','#1a2420',.9),.46,bev=0); p,t=wallat(a,2.95,.5)
    def chalk(s_,u,v,sz): text(s_,onwall(a,2.95,u,v,.505),sz,M['cream'],(pi/2,0,t),ext=.003)
    chalk('WHERE DOES IT GO\nAT NIGHT?',0,.27,.13); chalk('sun + 1 = tomorrow',0,-.03,.12); chalk('DO NOT RUB OUT',.0,-.3,.15); slab('bu',a,2.95,1.12,.014,.01,M['cream'],.5,0,-.4,0)
    bx,by=7.2,1.75; lathe('bp',[(0,0),(.34,0),(.34,.12),(.24,.2),(.21,1.2),(.3,1.3),(.3,1.38),(0,1.38)],(bx,by,0),M['marble'],20); lathe('bt',[(0,0),(.12,0),(.1,.08),(.27,.22),(.3,.36),(.1,.44),(.09,.52),(0,.52)],(bx,by,1.38),M['marble'],20); lathe('bh',[(.15*sin(k*pi/10),-.19*cos(k*pi/10)) for k in range(11)],(bx,by,2.06),M['marble'],18); box('bn',(bx,by-.16,2.04),(.05,.09,.09),M['marble'],bevel=.02); lathe('bw',[(.19,-.02),(.2,.06),(.05,.2),(0,.2)],(bx,by+.02,2.13),M['marble'],14); lathe('bs',[(.2,.0),(.14,.1),(0,.13)],(bx,by,2.3),M['snow'],12)
    light('AREA',(0,-4,7),'#ffd9a0',260,5,(0,5,3.2))
    end({'orrery':(0,3,2.75),'d1':(-2.7,1.2,1.2),'d2':(0,.9,1.2),'d3':(2.7,1.2,1.2),'scope':(4.4,2.4,1.8),'books':(-5.3,2.9,1.7),'door':(-7,1.8,1),'desk':(6.4,2,1),'slit':(1.6,4.6,7)})
    if CHANGES: # the planets go round, and a flag comes up
        ball=named('pl'); hidden(ball,True); state('dome','still',(560,300,1500,780),spp,pct)
        for i,o in enumerate(ball):
            c=project({'c':sum((Vector(v) for v in o.bound_box),Vector())/8})['c']; layer('dome',f'planet{i}',(c[0]-48,c[1]-48,c[0]+48,c[1]+48),[o],spp,pct); print('PLANET',i,c)
        flag=[cyl('fp',(1.15,2.25,0),(1.15,2.25,1.86),.022,M['brass'],10),lathe('fk',[(0,0),(.045,.03),(0,.09)],(1.15,2.25,1.85),M['gold'],12),box('fb',(1.15,2.22,1.6),(1.12,.03,.42),M['brass'],j=.004),text('DAY OF\nFILIUS',(1.15,2.19,1.6),.2,M['ink'],lead=.85)]
        layer('dome','flag',(1080,480,1310,860),flag,spp,pct)

if which=='terraces':
    sky([(0,'#e8a07a'),(.36,'#e08a80'),(.44,'#a86a92'),(.55,'#5a4a8c'),(.75,'#2a2a66'),(1,'#141440')],1.1); [cloud(*a) for a in((280,-60,'#ffd9b0','#a06a92',.022,1,.10,250,60),(200,-50,'#ffcaa0','#7a5488',.03,2,.04,190,36))]
    flags(-9,9,-7,2.6,M['pale'],.75); box('rd',(0,4.1,-.12),(24,2.9,.1),M['marbled'],bevel=0); [box('tr',(0,3.6+a,-.05),(24,.06,.06),M['iron']) for a in(0,.8)]; box('kb',(0,2.65,-.02),(24,.16,.14),M['marble'])
    # far side: balustrade and the city falling away to the harbour
    box('pv',(0,6.0,-.05),(24,1.4,.12),M['pale']); [lathe('ba',[(.09,.05),(.13,.2),(.05,.45),(.1,.7),(.12,.75)],(-3.6+i*.36,6.5,0),M['marble'],10) for i in range(21)]; box('bt',(0,6.5,.82),(8,.32,.12),M['marble'])
    for i in range(110): y=q.uniform(14,60); x=q.uniform(-1,1)*(y*.62); w=q.uniform(1.4,3.2); h=q.uniform(2,6); z=-4.6-y*.055+q.uniform(-1,1.2); box('ct',(x,y,z+h/2),(w,w,h),M[q.choice(('plaster','stone','pale'))]); box('cr',(x,y,z+h+.3),(w*1.1,w*1.1,.7),M['slate'],taper=.2); [box('cw',(x+a*w*.25,y-w/2-.02,z+h*b),(.22,.03,.34),M['win'],bevel=0) for a in(-1,1) for b in(.45,.75) if q.random()<.55]
    for x,h in((-26,13),(24,11)): lathe('lh',[(1.2,-16),(.9,h-9),(1.3,h-8.8),(.8,h-8),(.8,h-6.6),(0,h-5.6)],(x,95,0),M['pale'],14); lathe('ll',[(.9,h-8),(.9,h-6.7)],(x,95,0),M['lamp'],12)
    # left: stairs down, then the hat shop. right: the Office of Days
    def house(x0,x1,y,h,m,dz=0):
        box('hb',((x0+x1)/2,y+1.5,h/2),(x1-x0,3,h),m,bevel=.03); [box('hc',((x0+x1)/2,y-.08,z),(x1-x0+.3,.4,.18),M['marble']) for z in(3.1,h)]
    house(-8.9,-3.0,3.2,8,M['plaster']); box('sh',(-4.55,3.05,1.35),(2.4,.16,2.5),M['velvet']); window(-4.95,2.98,1.45,1.35,1.5,M['gold']); door(-3.72,2.96,.75,2.1,M['velvet']); sign('MADAME DE LATCHE\nHats for Heads',(-4.55,2.9,2.82),2.5,.52,M['velvet'],M['cream'],.21); [ (lathe('ht',[(0,0),(.2,0),(.2,.02),(.1,.03),(.1,.16),(0,.17)],(-5.35+i*.4,2.78,.95+.35*(i%2)),M[m],16)) for i,m in enumerate(('woodr','gold','woodb'))]; surf('aw',lambda u,v:(-5.85+2.6*u,2.95-.95*v,2.62-.42*v-.05*abs(sin(u*pi*7))*(v>.98)),70,8,M['cream'])
    box('ar',(-6.95,3.05,1.2),(1.3,.2,2.4),M['dark'],bevel=0); lathe('ad',[(0,0),(.68,0)],(-6.95,2.96,2.35),M['dark'],30,(pi/2,0,0)); [box('ap',(-6.95+a,3.0,1.2),(.2,.24,2.4),M['marble']) for a in(-.74,.74)]; lathe('arch',[(.66,-.12),(.86,-.12),(.86,.12),(.66,.12)],(-6.95,3.0,2.35),M['marble'],30,(pi/2,0,0)); sign('LOWER LEVELS\nplease do not',(-6.6,2.85,3.42),1.45,.44,M['iron'],M['cream'],.15)
    for x in(-8.0,-6.2,-4.2): window(x,3.12,4.6,.7,1.3,M['marble']); rail(x-.5,x+.5,2.85,M['iron'],3.95,.55,.16)
    house(3.0,9.4,3.2,9,M['marble']); [lathe('cl',[(.42,0),(.42,.2),(.3,.35),(.27,3.6),(.4,3.8),(.44,4.0)],(x,2.55,0),M['marble'],18) for x in(3.5,4.9,6.9,8.3)]; box('ent',(5.9,2.5,4.35),(6.2,.8,.7),M['marble']); text('THE OFFICE OF DAYS',(5.35,2.07,4.35),.36,M['gold'],ext=.03); door(5.9,3.05,1.5,2.9,M['green'],.25); [box('sp',(5.9,2.5-.3*i,.2-.1*i),(3+.4*i,.7,.12),M['marble']) for i in(0,1)]; sign('CLOSED\nthere being no today',(5.9,2.96,1.9),1.1,.5,M['cream'],M['ink'],.13,.03)
    lathe('ck',[(0,-.1),(.8,-.1),(.8,.08),(.7,.12),(0,.1)],(5.9,2.7,5.7),M['gold'],36,(pi/2,0,0)); lathe('cf',[(0,0),(.68,0)],(5.9,2.55,5.7),M['cream'],36,(pi/2,0,0)); hand('h1',(5.9,2.5,5.7),.5,.07,300); hand('h2',(5.9,2.5,5.7),.36,.08,115) # ten to four, and staying there
    # plinth with a statue of a man pointing at a date
    lathe('pl',[(.7,0),(.7,.15),(.5,.3),(.46,1.1),(.6,1.2),(0,1.2)],(1.15,2.0,0),M['marble'],8,(0,0,pi/8),smooth=False); lathe('bd',[(0,0),(.32,0),(.24,.6),(.34,1.0),(.2,1.2),(.08,1.25),(.17,1.4),(.15,1.6),(0,1.68)],(1.15,2.0,1.2),M['copper'],16); cyl('am',(1.35,1.95,2.3),(1.85,1.75,2.75),.07,M['copper'],8); lathe('hat',[(.0,.0),(.3,0),(.17,.04),(.16,.34),(0,.35)],(1.15,2.0,2.82),M['copper'],16)
    sign('TRAM\nHarbour & Clink',(-1.35,2.3,2.35),1.35,.6,M['green'],M['cream'],.2); cyl('tp',(-1.35,2.36,0),(-1.35,2.36,2.6),.05,M['iron']); [gaslamp(x,2.35,3.2,150) for x in(-2.35,2.35)]; box('bn',(-.2,2.2,.48),(1.5,.45,.07),M['wood']); [box('bl',(-.2+a,2.2,.24),(.07,.4,.48),M['iron']) for a in(-.6,.6)]
    [ (lathe('po',[(.0,0),(.26,0),(.34,.5),(.38,.5),(.38,.58),(0,.58)],(x,2.2,0),M['copper'],14), lathe('to',[(0,-.1),(.3,.0),(.42,.35),(.3,.7),(0,.85)],(x,2.2,.62),M['leaf'],12)) for x in(-2.95,3.0)]; tube('tw',[(-12,4,5.2),(0,4,5.0),(12,4,5.2)],.015,M['iron'])
    lathe('fp',[(0,0),(.3,0),(.42,.7),(.46,.8),(0,.8)],(-4.2,-4.5,0),M['copper'],14,idx=2); lathe('ft',[(0,-.1),(.4,.0),(.6,.5),(.4,1.0),(0,1.2)],(-4.2,-4.5,.85),M['leaf'],14,idx=2)
    light('SUN',(0,0,0),'#ffb48a',2.2,.1).rotation_euler=Euler((radians(62),0,radians(28))); light('AREA',(-2,-7,6),'#ffc8b0',420,7,(0,2,1)); light('AREA',(0,9,3),'#b08ae0',400,8,(0,3,2)); light('POINT',(-4.9,1.9,1.8),'#ffc070',60,.3); light('POINT',(5.9,1.6,2.6),'#ffc070',120,.3); world((.42,.28,.42),.75); standard((0,-11.5,2.9),(0,3,2.15))
    end({'down':(-6.95,3,1.2),'shop':(-4.55,2.9,1.5),'sdoor':(-3.72,2.9,1),'tram':(-1.35,2.3,2.35),'bench':(-.2,2.2,.5),'statue':(1.15,2,2.2),'odoor':(5.9,3,1.6),'oclock':(5.9,2.6,5.7),'view':(0,8,1.5),'tramY':(0,3.9,0),'onote':(5.9,2.9,1.9)})
    if CHANGES: # half past ten, on the night the clocks go again
        hidden(named('h1','h2'),True); hand('h3',(5.9,2.5,5.7),.5,.07,180); hand('h4',(5.9,2.5,5.7),.36,.08,315); state('terraces','halfpastten',(1760,0,1980,150),spp,pct)

if which=='clink':
    wall('bk',-9,9,0,6.2,4,M['stone'],[(-4.6,1.35,1.5),(.0,1.35,1.5)],bw=.9,bh=.45); flags(-9,9,-7,6.5,M['flr'],.9); wall('bb',-9,9,0,6,7,M['stone'],bw=.9,bh=.45); [box('dv',(x,5.5,2),(.3,3,4.4),M['stone']) for x in(-6.6,-2.3,2.2)]; [lathe('rbv',[(.5,0),(.5,.2),(.36,.35),(.34,3.6),(.5,3.9),(.7,4.4)],(x,3.5,0),M['stone'],10,smooth=False) for x in(-6.9,-2.3,2.3,6.9)]
    for cx in(-4.6,0): [cyl('br',(cx-1.25+i*.23,3.75,0),(cx-1.25+i*.23,3.75,1.5+sqrt(max(0,1.35**2-(-1.25+i*.23)**2))),.032,M['iron'],8) for i in range(12)]; [box('bh',(cx,3.74,z),(2.7,.07,.08),M['iron']) for z in(.4,1.5)]
    # Gran's cell is lovely
    tarp([(-5.7,6.4,.03),(-3.5,6.4,.03),(-3.5,4.4,.03),(-5.7,4.4,.03)],M['velvet'],0,4); lathe('ac',[(0,.0),(.5,0),(.55,.45),(.5,.5),(0,.5)],(-4.9,5.6,0),M['green'],14); surf('acb',lambda u,v:(-4.9+.55*cos(pi*u),5.6+.5*sin(pi*u),.45+.85*v),20,8,M['green']); shelves(-4.2,-3.2,6.7,(.9,1.5,2.1),sc=.8); cloth((-5.6,6.75,2.6),.8,1.2,M['red'],.05,2); window(-4.6,6.72,2.3,.5,.5,M['iron'],M['blue']); lathe('ket',[(0,0),(.16,0),(.18,.14),(.06,.2),(0,.22)],(-3.75,5.4,.6),M['copper'],14); lathe('sto',[(0,0),(.22,0),(.24,.55),(0,.6)],(-3.75,5.4,0),M['iron'],14); light('POINT',(-4.5,5.0,2.2),'#ffb86a',240,.3)
    # Maddock's is not
    box('bed',(.75,6.0,.42),(1.1,1.8,.1),M['wood']); G=junkmats(); bedding((.6,5.6,.46),G,0,3,.8); S=Soup(); [S.box((-.95+(i%5)*.1+(i//5)*.62-(i//15)*1.86,6.8,2.6-(i//15)*.42),(.02,.03,.28),(0,.0 if i%5<4 else 1.1,0)) for i in range(45)]; S.done('ty',M['cream'],0); light('POINT',(0,5.0,2.4),'#8fb0e0',110,.3); bucket((-.8,5.0,0),G)
    # the desk and the day-board
    box('dk',(4.6,2.3,.98),(2.2,.8,.08),M['wood'],j=.01); box('df',(4.6,1.95,.48),(2.1,.06,.95),M['green']); [box('bo',(4.1+i*.07,2.3,1.05+.05*i),(.55,.4,.06),M[m],(0,0,.2*i),.005) for i,m in enumerate(('woodr','woodb','velvet'))]; lathe('bell',[(0,0),(.1,0),(.09,.05),(.02,.1),(0,.13)],(5.4,2.15,1.03),M['brass'],14); box('bd',(4.6,3.68,2.75),(2.5,.06,1.5),M['wood']); box('bp',(4.6,3.64,2.7),(2.3,.03,1.2),M['paper']); text('DAYS SERVED TODAY',(4.6,3.6,3.15),.2,M['ink']); text('0',(4.6,3.6,2.6),.7,M['velvet'])
    [ (cyl('kh',(5.95+i*.13,3.7,2.0),(5.95+i*.13,3.7,1.72),.012,M['brass'],6), lathe('kr',[(.03,-.008),(.045,0),(.03,.008)],(5.95+i*.13,3.68,2.05),M['brass'],12,(pi/2,0,0))) for i in range(5)]; door(7.4,3.2,1.15,2.5,M['iron']); sign('WAY OUT\n(others)',(7.4,3.05,3.05),1.1,.42,M['wood'],M['cream'],.15); box('vb',(-2.3,2.2,.45),(1.6,.42,.08),M['wood']); [box('vl',(-2.3+a,2.2,.22),(.08,.36,.45),M['wood']) for a in(-.65,.65)]; door(-7.75,3.3,1.0,2.3,M['wood']); sign('VISITING\nGratia, two till three',(-2.3,3.1,3.35),1.6,.46,M['cream'],M['ink'],.14)
    dirty(.7,soft=('cream','paper','ink','velvet','green','red'),skip=('fire',)); [lantern((x,2.9,2.7),M['lamp'],M['iron'],1.1,150) for x in(-6.9,2.3,6.55)]; barrel((6.3,-4.6,0),M['wood'],M['iron'],1,.42,idx=2); light('AREA',(0,-7,6),'#d8d0ff',620,7,(0,3,1.2)); light('AREA',(5,-4,5),'#ffd0a0',300,4,(4.6,3,1.5)); world((.12,.11,.18),.9); standard()
    end({'gran':(-4.6,4.6,0),'maddock':(0,4.6,0),'gaoler':(4.6,2.8,0),'desk':(4.6,2,1),'board':(4.6,3.6,2.7),'keys':(6.2,3.6,1.9),'out':(7.4,3,1.2),'in':(-7.75,3.2,1.1),'bench':(-2.3,2.2,.5),'vsign':(-2.3,3.1,3.35),'cellL':(-4.6,3.7,1.5),'cellR':(0,3.7,1.5)})
    if CHANGES: # the night Mr Grice lost his keys
        hidden(named('kh','kr'),True); state('clink','nokeys',(1770,460,1930,580),spp,pct)
        for cx,side in((-4.6,-1),(0,1)): turn([o for o in named('br','bh') if abs(sum(v[0] for v in o.bound_box)/8-cx)<1.4],(cx+side*1.3,3.75,0),'Z',side*radians(104))
        state('clink','open',(200,280,1420,860),spp,pct); aux2(ROOT+'/out/clink_open_aux.png',pct)

if which=='hall':
    box('bk',(0,5.6,5),(24,.4,11),M['pale'],bevel=0); flags(-9,9,-7,5.6,M['marble'],1.15); [lathe('cl',[(.62,0),(.62,.25),(.44,.42),(.4,5.4),(.6,5.7),(.7,6.1)],(x,4.6,0),M['marbled'],20) for x in(-7.6,-3.4,3.4,7.6)]; [box('cn',(0,5.0,z),(24,1.0,.2),M['gold']) for z in(6.2,)]; box('cpt',(0,0,.03),(2.6,10,.04),M['velvet'],bevel=0); [box('cpe',(a,0,.05),(.12,10,.02),M['gold'],bevel=0) for a in(-1.2,1.2)]
    # the great calendar with a hole in it
    box('cb',(0,5.3,3.75),(5.4,.12,3.7),M['wood']); box('cp',(0,5.22,3.65),(5.1,.05,3.3),M['paper']); text('NIVEUS',(0,5.15,5.05),.42,M['ink'])
    for r_ in range(4):
        for c in range(7):
            x=-2.13+c*.71; z=4.42-r_*.68; k=r_*7+c+1
            if k==17: box('gone',(x,5.17,z),(.6,.06,.56),M['dark']); continue
            box('d',(x,5.17,z),(.6,.03,.56),M['cream'],(0,q.uniform(-.02,.02),0)); text(str(k),(x,5.14,z+.03),.27,M['velvet' if c==6 else 'ink'])
    # counters
    for x0,t in((-5.6,'LOSSES'),(5.5,'WEATHER')):
        box('ct',(x0,2.7,1.0),(2.6,.8,.1),M['marbled']); box('cf',(x0,2.35,.48),(2.5,.08,.96),M['green']); [cyl('cb',(x0-1.2+i*.2,2.4,1.05),(x0-1.2+i*.2,2.4,2.3),.014,M['brass'],6) for i in range(13) if not 4<i<8]; box('cx',(x0,2.4,2.36),(2.6,.12,.12),M['gold']); sign(t,(x0,2.36,2.68),1.7,.44,M['green'],M['cream'],.3); lantern((x0-1.15,2.3,2.75),M['lamp'],M['gold'],1,70)
    # number board, ticket machine, rope
    box('nb',(-2.35,4.55,5.55),(0.01,.01,.01),M['dark']); sign('NOW SERVING',(2.55,3.4,3.0),1.5,.34,M['iron'],M['cream'],.2); box('nn',(2.55,3.4,2.55),(1.5,.1,.52),M['dark']); cyl('np',(2.55,3.45,0),(2.55,3.45,2.3),.06,M['gold']); lathe('tk',[(0,0),(.3,0),(.3,.08),(.1,.15),(.08,.95),(.24,1.0),(.24,1.4),(0,1.5)],(-2.9,2.0,0),M['gold'],16); box('ts',(-2.9,1.74,1.22),(.18,.05,.03),M['dark']); box('tt',(-2.9,1.68,1.17),(.14,.1,.01),M['cream'],(.4,0,0))
    for i in range(4): x=-1.5+i*1.0; lathe('rp',[(0,0),(.17,0),(.17,.03),(.03,.06),(.03,.92),(.06,.98),(0,1.04)],(x,2.3,0),M['gold'],12); (tube('rr',[(x,2.3,.92),(x+.5,2.3,.66),(x+1,2.3,.92)],.035,M['velvet']) if i<3 else 0)
    # pneumatic tubes
    for i,x in enumerate((6.95,7.2,7.45)): tube('pt',[(x,3.9,1.2),(x,3.9,5.6-.3*i),(x-1.2-.3*i,3.9,5.9-.3*i),(-7,4.0,5.95-.3*i)],.09,M['copper'],smooth=False); lathe('pm',[(.09,0),(.15,-.12),(.13,-.16),(.0,-.16)],(x,3.9,1.25),M['brass'],14)
    sign('TUBES',(7.2,3.75,1.75),.9,.28,M['wood'],M['cream'],.18); door(7.2,5.1,1.2,2.6,M['iron']) if 0 else None
    # doors: Holm's up the steps at left, the vault behind the calendar
    door(-7.5,3.9,1.0,2.4,M['wood']) if 0 else None; box('vd',(0,5.12,.98),(1.7,.14,1.96),M['iron'],j=.01); lathe('vw',[(.24,-.03),(.3,0),(.24,.03)],(0,5.0,1.05),M['brass'],20,(pi/2,0,0)); [cyl('vs',(0,4.99,1.05),(.28*cos(a),4.99,1.05+.28*sin(a)),.02,M['brass'],6) for a in(0,2.09,4.19)]; [lathe('bo',[(0,0),(.05,0),(.04,.03),(0,.04)],(-.75+1.5*(i%2),5.04,.2+.4*(i//2)),M['brass'],8,(pi/2,0,0)) for i in range(10)]
    sign('ALMANAC\nauthorised days only',(-1.75,4.98,1.2),1.3,.5,M['cream'],M['ink'],.14); shelves(-7.4,-6.9,5.2,(.5,1.1)) if 0 else None; S=Soup(); [S.box((-8.1+(i%8)*.32,5.2,2.8+(i//8)*.3),(.29,.3,.27)) for i in range(48)]; 
    clutter(-6.5,-4.8,2.7,1.06,0,.8); clutter(4.6,5.2,2.7,1.06,0,.8); lathe('fp',[(0,0),(.18,0),(.18,.03),(.03,.06),(.03,.92),(.06,.98),(0,1.04)],(5.2,-4.3,0),M['gold'],12,idx=2); [lathe('ch',[(.7,-.03),(.76,-.03),(.76,.03),(.7,.03),(.7,-.03)],(x,1.5,5.6),M['gold'],36) for x in(-4,4)]; [lantern((x+.72*cos(a),1.5+.72*sin(a),5.75),M['lamp'],M['gold'],.7,30) for x in(-4,4) for a in(.4,2.5,4.6)]
    light('AREA',(0,-7,7),'#dfe0ff',760,8,(0,4,2)); light('AREA',(0,1,8),'#ffe0b8',500,6,(0,4,2)); world((.20,.20,.30),.9); standard((0,-11.5,3.0),(0,3,2.35),31)
    # the way out: as grand as everything else here
    dx,dy=-9.27,5.32; box('wf',(dx,dy,1.62),(1.3,.16,3.24),M['gold']); box('wd',(dx,dy-.07,1.52),(1.06,.12,3.04),M['green']); [box('wp',(dx,dy-.14,z),(.78,.04,h_),M['green'],bevel=.03) for z,h_ in ((.62,.86),(2.05,1.6))]; box('wt',(dx,dy-.06,3.32),(1.44,.3,.14),M['gold'])
    lathe('wk',[(0,0),(.05,0),(.05,.06),(.085,.1),(.06,.16),(0,.17)],(dx+.41,dy-.14,1.34),M['gold'],16,(pi/2,0,0)); box('wn',(-9.2,dy-.02,3.74),(1.2,.05,.62),M['gold'],bevel=.02); box('wv',(-9.2,dy-.04,3.74),(1.1,.05,.52),M['velvet']); text('WAY OUT',(-9.2,dy-.07,3.82),.24,M['cream']); text('if finished',(-9.2,dy-.07,3.6),.15,M['cream'])
    end({'losses':(-5.6,2.9,1.05),'weather':(5.5,2.9,1.05),'cal':(0,5.2,3.7),'gap':(-.71,5.15,3.06),'vault':(0,5,1),'vsign':(-1.75,5,1.2),'number':(2.55,3.35,2.55),'ticket':(-2.9,1.8,1.2),'tubes':(7.2,3.8,1.4),'rope':(0,2.3,.7),'door':(-7.6,3,1.2)})
    if CHANGES: # the vault, open: the works are behind it
        turn(named('vd','vw','vs','bo'),(.85,5.06,0),'Z',radians(118)); box('vi',(0,5.21,.98),(1.62,.02,1.9),M['dark'],bevel=0); gear((-.25,5.17,1.15),.52,16,M['brass'],.05); gear((.42,5.17,.55),.36,12,M['copper'],.05,ph=.2); light('POINT',(-.1,4.75,1.7),'#ffc060',14,.15)
        state('hall','vaultopen',(860,540,1360,830),spp,pct)

if which=='clocks':
    box('bk',(0,9.5,5),(26,.4,14),mat('dk2','#2a2438','#15121f',.9),bevel=0); S=Soup(); [S.box((-9+i*.5,0,-.08),(.46,7.2,.12),(0,0,0),.008) for i in range(37)]; S.done('fl',M['deck'],.01); rail(-9,9,3.5,M['brass'],0,.95,.6)
    [cyl('ax',(x,y-.1,z),(x,9.4,z),.11,M['iron'],12) for x,y,z,*_ in GEARS]
    # pendulum, cage and lectern in the middle
    lathe('dz',[(1.5,0),(1.5,.16),(1.35,.16),(1.35,.3),(0,.3)],(0,2.4,0),M['marbled'],8,(0,0,pi/8),smooth=False); [cyl('cg',(1.15*cos(a),2.4+.75*sin(a),.3),(1.15*cos(a),2.4+.75*sin(a),2.5),.028,M['gold'],8) for a in [i*pi/9 for i in range(18)]]; [lathe('ch',[(1.13,-.03),(1.18,-.03),(1.18,.03),(1.13,.03),(1.13,-.03)],(0,2.4,z),M['gold'],40).__setattr__('scale',(1,.65,1)) for z in()] ; lathe('ct',[(1.2,2.5),(1.0,2.75),(.5,3.0),(.1,3.1),(.1,3.3),(0,3.35)],(0,2.4,0),M['gold'],18); lathe('lc',[(0,.3),(.3,.3),(.1,.4),(.09,1.05),(.2,1.15),(0,1.15)],(0,2.4,0),M['brass'],14); box('bk1',(0,2.3,1.27),(1.0,.62,.12),M['velvet'],(.35,0,0)); box('bk2',(0,2.27,1.35),(.92,.56,.06),M['paper'],(.35,0,0)); light('POINT',(0,1.9,2.2),'#ffe0a0',70,.2)
    # four stations
    box('w1',(-6.6,2.6,1.3),(.7,.6,1.5),M['iron'],j=.01); tube('wc',[(-6.6,2.6,2.05),(-6.6,2.6,8)],.03,M['brass'],smooth=False); text('8\nCWT',(-6.6,2.28,1.3),.3,M['cream']); lathe('mo',[(0,-.08),(.75,-.08),(.8,0),(.7,.06),(0,.06)],(-3.55,3.0,1.75),mat('moon','#cfd6ea','#7f88a8',.5,scale=2,bump=.3),30,(pi/2,0,0)); [box('mf',(-3.55+.92*cos(a),3.0,1.75+.92*sin(a)),(.1,.06,.2),M['gold'],(0,-a+pi/2,0)) for a in [i*pi/6 for i in range(12)]]; cyl('mp',(-3.55,3.1,0),(-3.55,3.1,1),.07,M['brass'])
    cyl('lv',(3.3,2.7,0),(3.62,2.7,1.45),.05,M['iron']); lathe('lb',[(0,-.09),(.09,0),(0,.09)],(3.62,2.7,1.5),M['red'],12); box('lx',(3.3,2.7,.2),(.7,.5,.4),M['iron']); sign('CHIMES',(3.3,2.42,.24),.56,.2,M['cream'],M['ink'],.12); S=Soup(); [S.box((6.2,2.9,.3+i*.4),(.75,.06,.07)) for i in range(14)]; [S.box((6.2+a,2.95,3),(.07,.08,6)) for a in(-.4,.4)]; S.done('lad',M['wood'],.008)
    box('ds',(-8.0,2.4,.8),(1.0,.7,.08),M['wood']); clutter(-8.4,-7.6,2.4,.85,0,.9); door(8.15,3.0,.95,2.2,M['iron']); gear((-6.1,-4.6,.2),1.0,16,M['iron'],.3,(pi/2-.3,.2,0),5,0,2)
    [lantern((x,2.9,3.0),M['lamp'],M['iron'],1.1,120,hang=(x,2.9,8)) for x in(-5.1,2.1,7.2)]; light('AREA',(-4,3,8),'#ffc27a',900,5,(-3,7,3)); light('AREA',(5,3,9),'#8fb0ff',700,5,(4,7,3)); light('AREA',(0,-7,6),'#ffe0c0',420,7,(0,2,1)); world((.09,.08,.15),.9); standard((0,-11.5,3.0),(0,3,2.35),31)
    # back to the hall: a spare dial with its one hand pointing at the door
    X,Y,Z=7.86,2.84,2.95; lathe('hd',[(0,0),(.37,0),(.42,.03),(.42,.09),(0,.09)],(X,Y,Z),M['brass'],32,(pi/2,0,0)); lathe('hf',[(0,0),(.36,0)],(X,Y-.1,Z),M['cream'],32,(pi/2,0,0)); [box('ht',(X+.31*sin(k*pi/6),Y-.105,Z+.31*cos(k*pi/6)),(.02,.01,.06 if k%3 else .09),M['ink'],(0,k*pi/6,0),0) for k in range(12)]
    text('HALL',(X,Y-.11,Z+.1),.2,M['ink']); box('hh',(X+.03,Y-.12,Z-.12),(.03,.012,.22),M['ink'],(0,-.2,0),0); lathe('hp',[(0,0),(.06,0),(0,.11)],(X+.05,Y-.12,Z-.21),M['ink'],3,(pi,.2,0)); lathe('hc',[(0,0),(.035,0),(0,.03)],(X,Y-.12,Z-.02),M['brass'],12,(pi/2,0,0))
    end({'cage':(0,2.3,1.5),'book':(0,2.2,1.35),'weight':(-6.6,2.4,1.3),'moon':(-3.55,2.9,1.75),'chime':(3.5,2.6,.9),'ladder':(6.2,2.8,2),'door':(8.15,2.9,1.1),'desk':(-8,2.3,.9),'pend':(.22,4.9,2.2),'topgear':(4.9,6.4,4.2),**{'g%d'%i:g[:3] for i,g in enumerate(GEARS)},**{'e%d'%i:(g[0]+g[3],g[1],g[2]) for i,g in enumerate(GEARS)}})
    if CHANGES: # the cage opens like a flower: each bar takes its own slice of the roof with it
        hidden(named('cg','ct'),True); prof=[(1.2,2.5),(1.0,2.75),(.5,3.0),(.1,3.1),(.02,3.3)]
        for f in range(1,7):
            new=[]; t=f/6; ang=radians(46)*t*t*(3-2*t)
            for i in range(18):
                a=i*pi/9; foot=Vector((1.15*cos(a),2.4+.75*sin(a),.3)); new.append(b:=cyl('pb',foot,foot+Vector((0,0,2.2)),.028,M['gold'],8)); v=[]
                for r_,z in prof:
                    for k in(-1,0,1): e=a+k*pi/18*.96; v.append((r_*cos(e),2.4+r_*sin(e)*.72,z))
                w_=obj('pw',v,[(3*j+k,3*j+k+1,3*j+k+4,3*j+k+3) for j in range(4) for k in(0,1)],M['gold'],True); w_.modifiers.new('s','SOLIDIFY').thickness=.02; new.append(w_)
                for o in(b,w_): turn([o],foot,Vector((-sin(a),cos(a),0)),ang)
            state('clocks',f'cage{f}',(560,200,1540,840),spp,pct)
            if f<6: [D.objects.remove(o) for o in new]
        hidden(named('bk2'),True); g_=mat('goldleaf','#ffb01e','#d98408',.4,.6,scale=6,bump=.1); box('bk3',(0,2.27,1.35),(.92,.56,.06),g_,(.35,0,0)); light('POINT',(0,2.0,1.9),'#ffb030',12,.2); state('clocks','gold',(860,440,1240,800),spp,pct,'cage6')

if which=='drill':
    G=junkmats(); 
    def cave(u,v): x=-12+24*u; z=-.4+9.5*v; return (x,6.8+1.6*fb(x*.3,z*.3,3)-2.3*max(0,abs(x)-6)/6-1.8*max(0,z-5)/4,z)
    surf('cv',cave,150,70,M['rock']); surf('ce',lambda u,v:(-12+24*u,-8+17*v,6.3+1.3*fb(u*6,v*5,8)+1.6*abs(fb(u*9,v*7,2))),150,90,M['rock']); surf('gd',lambda u,v:(-12+24*u,-8+16*v,.12*fb(u*9,v*7,4)-.05+.5*max(0,(-8+16*v)-3.5)*.4),130,90,M['rock'])
    for i in range(34): x=R.uniform(-9,9); y=R.uniform(2,6.5); h=R.uniform(.5,1.9); lathe('st',[(.22,0),(.1,-h*.5),(0,-h)],(x,y,6.2),M['rock'],7)
    # the machine: a corkscrew as big as a tram
    dx=-1.0; box('fr',(dx,4.2,5.0),(3.4,1.6,.4),M['iron'],j=.02); [box('fl',(dx+a,4.2,2.5),(.24,.5,5),M['iron'],(0,-a*.04,0),j=.01) for a in(-1.6,1.6)]; [box('fx',(dx,4.0,z),(3.3,.1,.12),M['iron'],(0,t,0)) for z,t in((1.6,.5),(1.6,-.5),(3.6,.5),(3.6,-.5))]; cyl('sh',(dx,4.2,.1),(dx,4.2,5.4),.26,M['rust'],18)
    v=[];f=[]; N=170
    for i in range(N+1): a=i*.26-2*pi*KF/5; z=.0+i*.026; r_=.95 if z>.7 else .2+.75*z/.7; v+=[(dx+.22*cos(a),4.2+.22*sin(a),z),(dx+r_*cos(a),4.2+r_*sin(a),z-.06),(dx+r_*cos(a),4.2+r_*sin(a),z+.02),(dx+.22*cos(a),4.2+.22*sin(a),z+.14)]
    for i in range(N): f+=[(4*i+k,4*i+(k+1)%4,4*i+4+(k+1)%4,4*i+4+k) for k in range(4)]
    obj('screw',v,f,M['iron'],False,.004); lathe('eng',[(0,0),(.8,0),(.9,.2),(.9,1.1),(.6,1.4),(0,1.5)],(dx,4.2,5.2),M['copper'],20); sign('OFFICE OF DAYS\nsurveying (loud)',(dx,3.35,5.0),2.6,.5,M['cream'],M['ink'],.19); lathe('pit',[(1.5,.02),(1.1,.16),(.95,-.3)],(dx,4.2,.12),M['dark'],22)
    # control desk, hopper, gauge on a great pipe
    box('cd',(2.3,2.6,.6),(1.5,.7,1.2),M['green'],j=.01); [ (cyl('cl',(1.8+i*.33,2.3,1.2),(1.83+i*.33,2.2,1.55),.025,M['brass'],8), lathe('ck',[(0,-.06),(.06,0),(0,.06)],(1.83+i*.33,2.2,1.6),M['red'],10)) for i in range(3)]; tube('gp',[(9.5,3.6,3.4),(6.5,3.6,3.3),(5.1,3.7,2.9),(5.1,3.7,-.4)],.32,M['copper'],smooth=False); lathe('ga',[(0,-.12),(.62,-.12),(.66,0),(.6,.06),(0,.05)],(5.1,3.25,2.0),M['brass'],32,(pi/2,0,0)); lathe('gf',[(0,0),(.55,0)],(5.1,3.13,2.0),M['cream'],32,(pi/2,0,0)); text('GAS UNDER SPIRE',(5.1,3.1,2.28),.1,M['ink']); text('E          F',(5.1,3.1,1.78),.16,M['ink']); sign('MAIN',(5.1,3.3,1.05),.8,.28,M['wood'],M['cream'],.18); [lathe('fg',[(.33,-.06),(.44,-.06),(.44,.06),(.33,.06)],(5.1,3.7,z),M['iron'],16) for z in(.5,2.8)]
    lathe('hp',[(.25,.5),(.3,.55),(.72,1.35),(.78,1.35),(.78,1.42),(.68,1.42)],(-3.6,3.2,0),M['rust'],4,(0,0,pi/4),smooth=False); [cyl('hl',(-3.6+a,3.2+b,0),(-3.6+a,3.2+b,.95),.05,M['iron'],8) for a in(-.4,.4) for b in(-.3,.3)]; sign('GRIT ONLY',(-3.6,2.62,1.0),.95,.28,M['cream'],M['ink'],.17); tube('hh',[(-3.2,3.6,.6),(-2.4,4.0,.5),(-1.5,4.1,1.1)],.13,M['copper'])
    # ladder up to Lamp Seven's hole, with gold light in it; crab ledge
    S=Soup(); [S.box((-7.0,3.7,.3+i*.4),(.7,.06,.07)) for i in range(16)]; [S.box((-7.0+a,3.75,3.2),(.07,.08,6.6)) for a in(-.38,.38)]; S.done('lad',M['wood'],.008); light('SPOT',(-7,3.2,9.5),'#ffd48a',2600,.2,(-7,3.0,0),.5); surf('le',lambda u,v:(5.9+2.6*u,2.6+1.3*v,1.0+.1*fb(u*4,v*3,1)-.9*(v<.03)),26,12,M['rock']); [lathe('hm',[(.0,0),(.2,0),(.16,.14),(.05,.18),(0,.18)],(6.4+i*.55,3.0,1.05),M[m],12) for i,m in enumerate(('copper','iron','tin' if 'tin' in M else 'brass','rust'))]
    crate((.2,1.9,0),(.8,.6,.6),M['wood'],-.2); crate((.9,2.15,0),(.6,.5,.5),M['wood'],.3); [lathe('cr',[(.16,-.1),(.13,h*.7),(0,h)],(x,y,.1),emis('cry','#6fd8ff',2.2),6,(R.uniform(-.4,.4),R.uniform(-.4,.4),0),smooth=False) for x,y,h in [(R.uniform(3,8),R.uniform(4.6,6),R.uniform(.3,1.1)) for _ in range(12)]+[(R.uniform(-9,-4.4),R.uniform(4.6,6),R.uniform(.3,.9)) for _ in range(8)]]
    [light('POINT',(x,4.4,1.0),'#6fd8ff',150,.4) for x in(-5.4,3.6,7)]; [lantern((x,2.9,z),M['lamp'],M['iron'],1.1,150) for x,z in((1.15,3.1),(-4.9,2.6),(3.9,3.4))]; cyl('lp',(1.15,3.0,0),(1.15,3.0,3.4),.05,M['wood']); cyl('lp',(-4.9,3.0,0),(-4.9,3.0,2.9),.05,M['wood']); cyl('lp',(3.9,3.0,0),(3.9,3.0,3.7),.05,M['wood']); lathe('fr',[(.9,-.4),(.8,.5),(.4,1.0),(0,1.1)],(-5.3,-4.7,0),M['rock'],9,idx=2)
    light('AREA',(0,-7,6),'#c8b8f0',1150,7,(0,3,1)); light('AREA',(5,-3,5),'#ffd9a0',420,3,(4,3,1)); world((.14,.14,.24),1.0); standard()
    end({'ladder':(-7,3.6,1.5),'hopper':(-3.6,2.8,1.2),'screw':(-1,3.4,2),'desk':(2.3,2.3,1.3),'gauge':(5.1,3.1,2.0),'ledge':(7.1,2.9,1.1),'crates':(.4,1.8,.5),'holm':(3.5,2.3,0),'sign':(-1,3.3,5)})

if which=='belfry':
    sky([(0,'#3a3a7a'),(.36,'#4a4490'),(.43,'#5a4a90'),(.52,'#2c2c6c'),(.7,'#14164a'),(1,'#060820')],1.1); [cloud(*a) for a in((280,-70,'#8a80c0','#34306a',.022,1,.10,250,60),(180,-64,'#6a62a8','#241f50',.03,2,.04,190,40))]; S=Soup()
    for i in range(420): k=R.choice((.22,.28,.4,.6)); S.box((R.uniform(-170,170),296,R.uniform(8,115)),(k,.1,k),(0,pi/4,0))
    S.done('stars',emis('star','#eaf1ff',5),0); lathe('mn',[(9*sin(k*pi/16),-9*cos(k*pi/16)) for k in range(17)],(-62,280,62),emis('moonl','#fff0c8',2.2),32)
    flags(-9,9,-7,5.2,M['stone'],.85)
    for i in range(300): y=q.uniform(26,150); x=q.uniform(-1,1)*y*.8; w=q.uniform(1.6,3.6); h=q.uniform(2,8); z=-11-y*.10; box('ct',(x,y,z+h/2),(w,w,h),M['stone']); box('cr',(x,y,z+h+.4),(w*1.1,w*1.1,.9),M['slate'],taper=.2); [box('cw',(x+a*w*.25,y-w/2-.03,z+h*b),(.26,.03,.4),M['win'],bevel=0) for a in(-1,1) for b in(.4,.7) if q.random()<.6]
    for x,y in((-34,130),(26,130)): lathe('lh',[(1.8,-40),(1.4,-3),(2.0,-2.6),(1.3,-2),(1.3,0),(0,1.4)],(x,y,0),M['pale'],14); lathe('ll',[(1.45,-2),(1.45,-.2)],(x,y,0),emis('lh','#fff0b0',30),12)
    # arches, beams, THE BELL
    [lathe('pr',[(.75,0),(.75,.3),(.55,.5),(.5,4.4),(.7,4.7),(.85,5.2)],(x,4.6,0),M['pale'],10,(0,0,.3),smooth=False) for x in(-7.9,-3.9,3.9,7.9)]; [ [box('vs',(cx+2.0*r2*cos(a),4.6,4.9+1.7*sin(a)),(.85,.9,.62),M['pale'],(0,-a+pi/2,0),.03) for a in [k*pi/14 for k in range(15)]] for cx,r2 in((-5.9,.95),(0,1.92),(5.9,.95))]; box('tb',(0,4.6,7.6),(20,1.2,1.4),M['pale'],j=.01); [box('bm',(0,y,6.35),(19,.4,.45),M['wood'],j=.02) for y in(2.0,3.4)]; rail(-3.4,3.4,4.7,M['iron'],0,.95,.35); rail(-7.4,-4.4,4.7,M['iron'],0,.95,.35); rail(4.4,7.4,4.7,M['iron'],0,.95,.35)
    lathe('be',[(0,2.75),(.35,2.75),(.62,2.55),(.75,1.9),(.86,1.1),(1.1,.45),(1.42,.06),(1.42,0),(1.3,0),(1.0,.45),(.7,1.4),(0,2.4)],(0,2.7,2.45),mat('bellm','#b8863a','#5a4a2a',.35,1,scale=2.2,bump=.15),48); [lathe('bn',[(r_-.02,-.03),(r_+.03,0),(r_-.02,.03)],(0,2.7,z),M['gold'],48) for r_,z in((1.17,2.85),(.88,3.5),(.74,4.4))]; text('LAST',(0,1.72,3.35),.36,M['gold'],(pi/2-.18,0,0),ext=.02); cyl('ya',(-1.0,2.7,5.45),(1.0,2.7,5.45),.17,M['wood']); lathe('cp',[(0,-.26),(.2,-.1),(.24,.08),(.1,.3),(0,.32)],(0,2.6,2.25),M['iron'],18); cyl('cr',(0,2.65,2.4),(0,2.7,4.6),.05,M['iron'])
    lathe('bw',[(1.0,-.06),(1.12,-.06),(1.12,.06),(1.0,.06),(1.0,-.06)],(1.75,2.7,5.3),M['wood'],30,(0,pi/2,0)); tube('ro',[(1.75,1.62,5.3),(1.78,1.6,3),(1.75,1.55,.95)],.035,M['rope']); lathe('sl',[(.03,-.35),(.07,-.2),(.07,.2),(.03,.35)],(1.76,1.56,1.3),M['velvet'],10)
    lathe('ht',[(.7,.02),(.7,.14),(.85,.14),(.85,.0)],(-6.2,1.7,0),M['wood'],4,(0,0,pi/4),smooth=False); box('hd',(-6.2,1.7,.06),(.95,.95,.04),M['dark'],bevel=0); S=Soup(); [S.box((-6.2+a,2.1,.7),(.07,.07,1.4)) for a in(-.3,.3)]; [S.box((-6.2,2.1,.3+.35*i),(.6,.06,.06)) for i in range(4)]; S.done('ld',M['wood'],.006)
    box('cs',(5.6,2.4,.5),(.8,.7,.09),M['wood']); [box('cl',(5.6+a,2.4+b,.25),(.07,.07,.5),M['wood']) for a in(-.35,.35) for b in(-.3,.3)]; box('cb',(5.6,2.72,.95),(.8,.08,.9),M['wood']); lathe('tb',[(0,0),(.35,0),(.05,.05),(.05,.65),(.4,.7),(0,.72)],(6.75,2.2,0),M['wood'],14); clutter(6.5,7.0,2.2,.73,0,.7); sign('ONE PULL ONLY.\nMEAN IT.',(3.6,3.3,1.75),1.3,.5,M['cream'],M['ink'],.17); cyl('sp',(3.6,3.36,0),(3.6,3.36,2.0),.05,M['wood'])
    lantern((5.0,2.6,2.6),M['lamp'],M['iron'],1.2,130,hang=(5.0,2.6,6.2)); lantern((-4.6,2.6,2.7),M['lamp'],M['iron'],1.2,130,hang=(-4.6,2.6,6.2)); lathe('fc',[(.6,0),(.6,.3),(.45,.5),(.42,3)],(-5.6,-4.6,0),M['pale'],10,idx=2,smooth=False)
    light('SUN',(0,0,0),'#a8b8ff',1.3,.05).rotation_euler=Euler((radians(60),0,radians(-30))); light('AREA',(0,-7,5),'#ffd8b0',420,7,(0,3,2.2)); light('AREA',(-8,8,6),'#8fa8ff',900,6,(0,3,3)); world((.12,.13,.32),.9); standard((0,-11.5,2.9),(0,3,2.35),31)
    end({'bell':(0,2,3.3),'clapper':(0,2.4,2.2),'rope':(1.75,1.5,1.4),'hatch':(-6.2,1.7,.4),'chair':(5.6,2.4,.6),'sign':(3.6,3.2,1.75),'table':(6.75,2.2,.9),'view':(-2,8,2),'lh1':(-34,130,-7),'lh2':(26,130,-7)})
    if CHANGES: # the bell, its clapper and its rope, each on their own, and the tower without them
        bell=named('be','bn')+[o for o in D.objects if o.type=='FONT' and o.data.body=='LAST']; clap=named('cp','cr'); rope=named('ro')+at((1.76,1.56,1.275),.06); print('BELL',project({'pivot':(0,2.7,5.45)}),len(rope))
        layer('belfry','bell',(850,170,1250,620),bell,spp,pct); layer('belfry','clapper',(990,300,1110,650),clap,spp,pct); layer('belfry','rope',(1210,100,1340,860),rope,spp,pct)
        hidden(bell+clap+rope,True); state('belfry','nobell',(820,60,1420,980),spp,pct)
