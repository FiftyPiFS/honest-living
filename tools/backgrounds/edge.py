import sys, os; sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from lib import *
import lib2
pct=int(sys.argv[1]); spp=int(sys.argv[2]); which=sys.argv[3:] or ['off','on']
s=reset(); W,H=2100,1080; R.seed(11)
stone=mat('stone','#9a8784','#54485a',.85,scale=2.2,bump=.6,bscale=7,island=.28,grime='#43503f')
rock=mat('rock','#7f6d74','#3d3446',.9,scale=1.4,bump=.9,bscale=3,island=.1,grime='#3f4c3a')
flr=mat('flr','#857a78','#4a4350',.75,scale=2,bump=.35,bscale=9,island=.26,wet=1)
wood=mat('wood','#8c5a34','#4a2c1c',.75,scale=5,bump=.4,bscale=14,island=.3,stretch=(6,6,.7))
woodp=mat('woodp','#3f6f6a','#20403f',.7,scale=4,bump=.4,bscale=14,island=.2,grime='#5a3c26',stretch=(5,5,.8))
iron=mat('iron','#474650','#6b3d26',.5,.7,scale=3,bump=.35,bscale=20,island=.1)
rust=mat('rust','#5f6a68','#8a4a28',.55,.5,scale=2.4,bump=.45,bscale=16,island=.1)
brass=mat('brass','#c9973f','#7d5a22',.32,1,scale=5,bump=.1,island=.1)
paper=mat('paper','#efe0b8','#cdb788',.95,scale=6,bump=.08,island=.05); ink=mat('ink','#1c1520',rough=.9,bump=0); wax=mat('wax','#b3282a','#7a1518',.35,bump=.1); chalk=mat('chalk','#eee6da','#b7aca4',.95,bump=.3)
cream=mat('cream','#ecd9a8','#c9ad72',.8,bump=.05); rope=mat('rope','#a98b5a','#6b5432',.9,scale=30,bump=.6,bscale=40); dark=mat('dark','#07060a',bump=0)
leaf=mat('leaf','#5f8a3a','#2f5230',.7,scale=9,bump=.1,island=.4); stem=mat('stem','#40502c'); kelp=mat('kelp','#4f7a52','#274437',.6,scale=6,bump=.2,island=.35)
bulb=emis('bulb','#c4e85a',2.6); glass=mat('glass','#b9b7a0','#77756a',.15,bump=.02); lampm=emis('lampm','#ffc062',.0); lamp=emis('lamp','#ffb04a',12)
# sky dome plane
m=D.materials.new('sky'); m.use_nodes=True; n=m.node_tree.nodes; l=m.node_tree.links; n.clear()
tc=n.new('ShaderNodeTexCoord'); sp=n.new('ShaderNodeSeparateXYZ'); l.new(tc.outputs['UV'],sp.inputs[0])
cr=n.new('ShaderNodeValToRGB'); e=cr.color_ramp.elements; e[0].position=0; e[0].color=(*hexc('#ffb978'),1); e[1].position=1; e[1].color=(*hexc('#1f2350'),1)
for p,c in ((.30,'#ff9a72'),(.42,'#e0708a'),(.56,'#8c5a9c'),(.75,'#463f80')): q=e.new(p); q.color=(*hexc(c),1)
l.new(sp.outputs[1],cr.inputs[0]); em=n.new('ShaderNodeEmission'); em.inputs[1].default_value=1.15; l.new(cr.outputs[0],em.inputs[0]); o=n.new('ShaderNodeOutputMaterial'); l.new(em.outputs[0],o.inputs[0])
sk=obj('sky',[(-260,300,-95),(260,300,-95),(260,300,120),(-260,300,120)],[(0,1,2,3)],m); uv=sk.data.uv_layers.new(); [setattr(uv.data[i],'uv',v) for i,v in enumerate(((0,0),(1,0),(1,1),(0,1)))]
# clouds: billowed displaced sheets lit from beneath
def cloud(y,z,col,col2,sc,seed,th,w,h):
    m=D.materials.new('cl'); m.use_nodes=True; n=m.node_tree.nodes; l=m.node_tree.links; n.clear()
    tc=n.new('ShaderNodeTexCoord'); mp=n.new('ShaderNodeMapping'); mp.inputs['Location'].default_value=(seed*7.3,seed*3.1,seed); mp.inputs['Scale'].default_value=(sc,1,sc*1.9); l.new(tc.outputs['Object'],mp.inputs[0])
    nz=n.new('ShaderNodeTexNoise'); nz.inputs['Scale'].default_value=1; nz.inputs['Detail'].default_value=9; nz.inputs['Roughness'].default_value=.55; l.new(mp.outputs[0],nz.inputs['Vector'])
    sp=n.new('ShaderNodeSeparateXYZ'); l.new(tc.outputs['UV'],sp.inputs[0])
    ma=n.new('ShaderNodeMath'); ma.operation='MULTIPLY_ADD'; ma.inputs[1].default_value=-1.0; ma.inputs[2].default_value=.62+th; l.new(sp.outputs[1],ma.inputs[0])
    ad=n.new('ShaderNodeMath'); ad.operation='ADD'; l.new(ma.outputs[0],ad.inputs[0]); l.new(nz.outputs[0],ad.inputs[1])
    al=n.new('ShaderNodeMapRange'); al.inputs[1].default_value=.60; al.inputs[2].default_value=.70; l.new(ad.outputs[0],al.inputs[0])
    cr=n.new('ShaderNodeValToRGB'); cr.color_ramp.elements[0].position=.62; cr.color_ramp.elements[1].position=1.0; cr.color_ramp.elements[0].color=(*hexc(col2),1); cr.color_ramp.elements[1].color=(*hexc(col),1); l.new(ad.outputs[0],cr.inputs[0])
    em=n.new('ShaderNodeEmission'); em.inputs[1].default_value=1.1; l.new(cr.outputs[0],em.inputs[0]); tr=n.new('ShaderNodeBsdfTransparent'); mx=n.new('ShaderNodeMixShader'); l.new(al.outputs[0],mx.inputs[0]); l.new(tr.outputs[0],mx.inputs[1]); l.new(em.outputs[0],mx.inputs[2]); o=n.new('ShaderNodeOutputMaterial'); l.new(mx.outputs[0],o.inputs[0])
    q=obj('cl',[(-w,y,z),(w,y,z),(w,y,z+h),(-w,y,z+h)],[(0,1,2,3)],m); uv=q.data.uv_layers.new(); [setattr(uv.data[i],'uv',v) for i,v in enumerate(((0,0),(1,0),(1,1),(0,1)))]
cloud(280,-75,'#fff0c8','#d98a96',.022,1,.12,250,95); cloud(220,-62,'#ffe2b0','#b0709a',.03,2,.08,200,62); cloud(160,-52,'#ffd49c','#8a5c96',.042,3,.1,150,46); cloud(110,-42,'#ffbf88','#64488a',.06,4,.12,110,33); cloud(270,20,'#c07a9a','#584a88',.02,8,-.34,250,60)
# distant isles
def isle(x,y,z,r,seed,town=True):
    from mathutils import noise
    rr=random.Random(seed); v=[];f=[]; N=90; K=40
    for k in range(K+1):
        t=k/K; q=(1.02-.0*t)*(1-t)**.62*(1+.12*sin(t*9)); h=-1.2*t**1.15
        for i in range(N):
            a=2*pi*i/N; p=Vector((cos(a)*1.6,sin(a)*1.6,t*3.2+seed)); d=noise.fractal(p,1,2,6); g=r*q*(1+.34*d); v.append((x+g*cos(a),y+g*sin(a)*.6,z+h*r+r*.05*noise.noise(p*3)+(-.16*r*abs(noise.noise(p*2.2)) if t>.05 else 0)))
    for k in range(K):
        for i in range(N): j=(i+1)%N; f.append((k*N+i,(k+1)*N+i,(k+1)*N+j,k*N+j))
    f.append(tuple(range(N))); im=mat('isle','#8a6a8e','#5a4676',.95,scale=.4,bump=.5,bscale=1); obj('isle',v,f,im,True)
    S=Soup(); 
    if town:
        for i in range(22):
            px=rr.uniform(-.75,.75); h=r*rr.uniform(.08,.34)*(1.25-abs(px)); S.box((x+px*r,y-r*.2+rr.uniform(-.1,.1)*r,z+h/2),(r*.09,r*.09,h),(0,rr.uniform(-.05,.05),0),0,rr.choice((.75,.2,.05,.9)))
        S.done('tn',im,0); L=Soup(); [L.box((x+rr.uniform(-.7,.7)*r,y-r*.34,z+rr.uniform(.02,.16)*r),(r*.014,.1,r*.02)) for i in range(20)]; L.done('tl',emis('tl','#ffd98a',5),0)
isle(-17,130,3,13,3); isle(30,200,17,12,5); isle(12,250,-6,12,9)
# ledge floor, irregular edge at y=3
flags(-9.5,9,-7,3.1,flr)
box('sub',(0,-1.8,-.3),(22,10,.12),mat('mortar','#3a3438','#1f1c24',.95,scale=6,bump=.4),bevel=0)
S=Soup(); [S.box((-9.5+i*.62,3.15+R.uniform(-.05,.05),.03),(.6,.42,.3),(0,0,R.uniform(-.04,.04)),.03) for i in range(31)]; S.done('kerb',stone,.04)
def craggy(name,x0,x1,z0,z1,y,amp,m,nx,nz,f,seed,idx=0):
    from mathutils import noise
    v=[];F=[]
    for j in range(nz+1):
        for i in range(nx+1):
            x=x0+(x1-x0)*i/nx; z=z0+(z1-z0)*j/nz; p=Vector((x*f+seed,z*f,seed)); d=noise.fractal(p,1,2,6)+.8*abs(noise.noise(p*.6)); dx,dz=noise.noise(p*1.3)*.2,noise.noise(p*1.7+Vector((9,0,0)))*.2; v.append((x+dx,y-amp*d,z+dz))
    for j in range(nz):
        for i in range(nx): q=j*(nx+1)+i; F.append((q,q+1,q+nx+2,q+nx+1))
    return obj(name,v,F,m,False,0,idx)
# ceiling rock (isle underside) with hang
from mathutils import noise
v=[];F=[]; nx,ny=260,130
for j in range(ny+1):
    for i in range(nx+1):
        x=-11+22*i/nx; y=-6+12.5*j/ny; p=Vector((x*.45,y*.45,3)); z=5.0+.018*(x)**2*-.6-1.0*abs(noise.fractal(p,1,2,6))-.9*max(0,noise.noise(p*2.1))**1; z-= .5*max(0,(y-3)/3)+.16*abs(noise.fractal(p*4.5,1,2,5))+.05*noise.fractal(p*13,1,2,4); v.append((x,y,z))
for j in range(ny):
    for i in range(nx): q=j*(nx+1)+i; F.append((q,q+nx+1,q+nx+2,q+1))
obj('ceil',v,F,rock,True)
box('lip',(0,6.6,7.5),(24,.4,6),rock,bevel=0)
S=Soup()
for i in range(34):
    x=R.uniform(-8,8); L=R.uniform(.3,1.3); S.box((x,R.uniform(3,6.2),4.3-L/2-.03*abs(x)),(.22,.22,L),(R.uniform(-.1,.1),pi,0),.02,.1)
S.done('stal',rock,.02)
# kelp hangs
for i in range(26):
    x=R.uniform(-7.5,6); y=R.uniform(4,6); L=R.uniform(.7,2.1); z=4.2; v=[];F=[]; ph=R.random()*6
    for k in range(12): t=k/11; w=.09*sin(pi*(.12+.86*t)); xx=x+.16*sin(ph+t*5)*t; v+=[(xx-w,y,z-L*t),(xx+w,y+.03,z-L*t)]
    F=[(2*k,2*k+1,2*k+3,2*k+2) for k in range(11)]; obj('kp',v,F,kelp,True)
vines([(-7,2.4,3.5),(-5.8,2.8,3.1),(-4.6,3.3,3.7)],leaf,bulb,stem,26,5,.6,6)
# left wall w/ passage back
wall('lw',-3.4,3.6,0,6,-7.0,stone,[(1.0,.95,1.9)],axis='y'); wall('lwf',-10,-6.7,0,6,3.0,stone)
box('lp',(-8.6,.9,2),(.2,4,5),dark,bevel=0); light('POINT',(-7.7,.6,1.9),'#ffb565',70,.3)
# right pier wall facing camera - where the notice hangs
wall('rwall',4.0,10,0,6.2,3.0,stone,(),.7,.38)
for i in range(3): box('bt',(3.95-.0,2.9-.05*i,.5+i*.55),(.6-.12*i,.8,.55),stone,j=.02)
# LAMP SEVEN: iron post
px,py=1.75,1.55
lathe('pb',[(0,0),(.36,0),(.36,.12),(.27,.18),(.2,.42),(.13,.5),(.1,.6),(.085,2.75),(.14,2.8),(.14,2.88),(.06,2.95),(.05,3.0),(0,3.0)],(px,py,0),iron,16)
for a in(0,1,2,3): tube('sc',[(px+.1*cos(a*pi/2),py+.1*sin(a*pi/2),2.6),(px+.36*cos(a*pi/2),py+.36*sin(a*pi/2),2.75),(px+.24*cos(a*pi/2),py+.24*sin(a*pi/2),2.95),(px+.1*cos(a*pi/2),py+.1*sin(a*pi/2),2.86)],.018,iron)
hz=3.32
lgl=lathe('LG',[(.13,-.3),(.2,-.26),(.27,.16),(.25,.2)],(px,py,hz),glass,8,smooth=False); lathe('Lc',[(0,.5),(.03,.46),(.05,.38),(.17,.3),(.32,.19),(.3,.17),(0,.17)],(px,py,hz),iron,8,smooth=False); lathe('Lb',[(0,-.38),(.12,-.36),(.15,-.3),(.14,-.27),(0,-.27)],(px,py,hz),iron,8)
for i in range(8): a=2*pi*(i)/8; cyl('Lw',(px+.14*cos(a),py+.14*sin(a),hz-.3),(px+.275*cos(a),py+.275*sin(a),hz+.18),.012,iron,6)
fl=lathe('flame',[(0,-.2),(.07,-.12),(.085,-.03),(.05,.07),(0,.15)],(px,py,hz),lampm,10)
S=box('pl',(px,py-.13,1.55),(.42,.03,.34),brass,(0,.03,0)); text('7',(px,py-.155,1.555),.32,ink,(pi/2,.03,0))
# feed pipe with valve box (crab's house)
tube('fd',[(9.5,2.55,.55),(5,2.5,.5),(3.4,2.2,.42),(2.95,1.75,.4)],.09,rust); tube('fd2',[(2.45,1.58,.36),(2.1,1.55,.3),(1.85,1.55,.3)],.07,rust)
vb=lathe('vb',[(0,0),(.36,0),(.38,.05),(.36,.1),(.33,.12),(.33,.62),(.36,.64),(.38,.7),(.36,.74),(.2,.84),(0,.86)],(2.72,1.6,0),rust,18)
lathe('hole',[(0,0),(.19,0)],(2.72,1.255,.36),dark,18,(pi/2,0,0)); lathe('hr',[(.18,0),(.25,0),(.25,.06),(.18,.06),(.18,0)],(2.72,1.29,.36),brass,18,(pi/2,0,0))
lathe('vw',[(.17,-.02),(.21,-.02),(.21,.02),(.17,.02),(.17,-.02)],(2.72,1.6,1.02),brass,18); cyl('vs',(2.72,1.6,.84),(2.72,1.6,1.04),.03,brass)
for a in(0,1,2): cyl('vk',(2.72-.19*cos(a*pi/3),1.6-.19*sin(a*pi/3),1.02),(2.72+.19*cos(a*pi/3),1.6+.19*sin(a*pi/3),1.02),.015,brass,6)
# railing with a gap
def rail(x0,x1):
    S=Soup(); k=x0
    while k<=x1+.01: S.box((k,2.95,.55),(.05,.05,1.1),(R.uniform(-.03,.03),R.uniform(-.04,.04),0)); k+=.42
    S.done('rl',iron,.006); tube('rt',[(x0-.05,2.95,1.1),((x0+x1)/2,2.95,1.07),(x1+.05,2.95,1.1)],.035,iron); tube('rb',[(x0-.05,2.95,.35),(x1+.05,2.95,.35)],.02,iron)
rail(-6.5,-2.5); rail(-.9,3.6); tube('rg',[(-2.45,2.95,1.0),(-1.7,2.95,.55),(-.95,2.95,1.0)],.025,rope)
box('sg',(-1.7,2.9,.62),(.9,.04,.34),wood,(0,.1,0)); railwords=[text('MIND THE\nABYSS',(-1.7,2.87,.62),.125,cream,(pi/2,.1,0),lead=.9)]
# bench, junk
box('bs',(-4.2,2.2,.45),(1.5,.42,.07),wood,(0,.02,0),j=.01); box('bb',(-4.2,2.42,.85),(1.5,.06,.28),wood,(.15,.02,0),j=.01)
for q in(-.6,.6): box('bl',(-4.2+q,2.2,.22),(.08,.38,.44),iron)
crate((-6.0,2.3,0),(.85,.75,.7),wood,.15); barrel((-5.95,2.3,.71),wood,iron,.55,.24)
tube('win',[(-6.2,3.1,3.0),(-6.0,4.2,3.3)],.05,wood)
# NOTICE on right wall
nx_,nz_=5.75,1.75; f=2.62
box('nb',(nx_,f,nz_),(1.18,.05,1.62),wood,(0,.025,0)); box('nt',(nx_,f-.035,nz_),(1.04,.015,1.46),paper,(0,.025,0),.003)
r=(pi/2,.025,0); y=f-.05
text('BY PROCLAMATION',(nx_,y,nz_+.6),.105,ink,r); text('of the Astronomer Royal',(nx_,y,nz_+.49),.07,ink,r); text('THE DAY\nOF FILIUS\nIS CANCELLED',(nx_,y,nz_+.17),.165,ink,r,lead=.82); text('Rents, debts and leases due\nthe day after shall be due\nTOMORROW.',(nx_,y,nz_-.27),.066,ink,r,font='fonts/elite.ttf',lead=.95)
lathe('wx',[(0,-.02),(.1,-.02),(.11,0),(.09,.02),(0,.025)],(nx_+.3,y,nz_-.56),wax,14,(pi/2,0,0)); [box('rb',(nx_+.27+.07*q,y+.005,nz_-.7),(.05,.01,.16),wax,(0,.2*(q-.5),0),0) for q in(0,1)]
# drill hole + chalk
lathe('dh',[(0,0),(.17,0)],(4.62,2.66,1.35),dark,20,(pi/2,0,0)); lathe('dr',[(.17,0),(.22,0),(.21,.05),(.17,.05)],(4.62,2.69,1.35),chalk,20,(pi/2,0,0))
for a in(.7,-.7): box('cx',(4.62,2.66,1.35),(.9,.02,.045),chalk,(0,a,0),0)
text('No. 7',(4.62,2.66,1.93),.17,chalk); text('DRILL HERE',(4.62,2.66,.82),.125,chalk)
# the ICE INCLINE: a trestle up the outside of the cliff, from the cold store to the quay. Trucks stop at the gap if the lamp shows red
def line_(x): return -.12+.27*(x+1.7)
iy=4.7; S=Soup()
for q in(-.5,.5): S.box((-1.2,iy+q,line_(-1.2)-.1),(13,.1,.14),(0,-atan(.27),0))
S.done('ir',iron,.01); S=Soup()
for k in range(21): x=-7.2+k*.6; S.box((x,iy,line_(x)-.22),(.16,1.5,.1),(0,-atan(.27),0))
for k in range(7):
    x=-6.6+k*1.75
    for q in(-.55,.55): S.box((x,iy+q*1.15,line_(x)-3.3),(.15,.15,6.2),(q*.06,0,0))
    if k<6:
        for z in(-1.0,-2.9): S.box((x+.87,iy-.7,line_(x+.87)+z-.35),(2.5,.07,.12),(0,(-.72 if z>-2 else .5),0))
S.done('it',wood,.012)
tube('ic',[(-7.5,iy,line_(-7.5)+.04),(5.5,iy,line_(5.5)+.04)],.022,iron)
S=Soup(); [S.box((-2.35+i*.27,3.85,-.05),(.25,1.35,.07),(0,0,random.Random(i).uniform(-.02,.02))) for i in range(6)]; S.done('id',wood,.01)        # planks across to it
gx,gy=-.42,2.7; lathe('ib',[(0,0),(.2,0),(.2,.08),(.1,.16),(.055,.3),(.05,2.5),(.09,2.6),(0,2.7)],(gx,gy,0),iron,12); box('il',(gx,gy-.08,2.36),(.4,.3,.46),iron); lathe('ig',[(.12,0),(.165,0),(.165,.1),(.12,.1),(.12,0)],(gx,gy-.22,2.38),brass,20,(pi/2,0,0)); lathe('ih',[(0,0),(.12,0)],(gx,gy-.24,2.38),dark,20,(pi/2,0,0))
box('is',(gx+.12,gy-.12,1.62),(1.06,.04,.5),paper,(0,.02,0)); railwords+=[text('ICE INCLINE',(gx+.12,gy-.15,1.75),.135,ink,(pi/2,.02,0)), text('goods only\nto stop, show RED',(gx+.12,gy-.15,1.53),.095,ink,(pi/2,.02,0),lead=.95)]
# an empty truck, rendered by itself so that it can come down and stop
def truck():
    x0=-1.7; z=line_(x0); o=[]
    S=Soup(); [S.box((x0-1.25+i*.28,iy,z+.78),(.27,1.45,.09)) for i in range(10)]; o.append(S.done('kd',wood,.01))
    o.append(box('kb',(x0,iy-.66,z+.66),(2.85,.1,.18),iron)); o.append(box('kb2',(x0-1.05,iy-.66,z+.28),(.12,.1,.7),iron)); o.append(box('kb3',(x0+1.05,iy-.66,z+.52),(.12,.1,.3),iron))
    for q,h in((-1.0,-.02),(1.0,.5)): o.append(lathe('kw',[(0,-.05),(.2,-.05),(.22,.05),(0,.05)],(x0+q,iy-.6,line_(x0+q)+.2),iron,18,(pi/2,0,0)))
    for q in(-1.3,1.3): o.append(box('ks',(x0+q,iy-.62,z+1.25),(.1,.1,.95),wood))
    o.append(tube('kc',[(x0-1.3,iy-.66,z+1.62),(x0,iy-.72,z+1.36),(x0+1.3,iy-.66,z+1.62)],.025,iron)); o.append(box('kn',(x0+.55,iy-.74,z+.68),(1.0,.03,.24),paper)); o.append(text('ICE  No.7',(x0+.55,iy-.76,z+.68),.15,ink))
    for q,h in((-.95,.86),(.02,.78)): o.append(box('kz',(x0+q,iy+.05,z+.83+h/2),(.9,1.0,h),lib2.mats()['ice'],(0,0,q*.05),.05))
    return [q for q in o if q]
# foreground
lathe('fp',[(.8,0),(.8,.3),(.62,.45),(.58,.6),(.56,6)],(-4.5,-4.6,0),stone,12,idx=1,smooth=False); barrel((4.35,-4.3,0),wood,iron,1.0,.4,idx=1); tube('fgk',[(4.8,-4.1,0),(4.75,-4.1,2),(4.6,-4.0,5)],.12,rust,1); 
# lights
light('SUN',(0,0,0),'#ff9e68',2.6,.1,None).rotation_euler=Euler((radians(105),0,radians(172)))
light('AREA',(0,7.5,-2.5),'#ffa06a',2300,9,(0,1,3.5)); light('AREA',(-3,-7,5),'#8f96e0',900,6,(0,1.5,.5)); light('AREA',(5,-5,4.5),'#6f6cc0',30,3,(5.5,2.5,1.5))
world((.24,.22,.42),.75)
cam((0,-11.5,2.9),(0,3,1.75),33,W,H)
from grime import *
G=junkmats(); dirty(1.0,soft=('cream','paper','ink','chalk','wax'),skip=('sky','cl','isle','tl'))
filthyfloor(-6.8,7.5,-4.2,2.5,24,G); gutter(3.8,8,2.55,G); litter(-6.8,7.5,-4,2.6,190,G,avoid=((1.2,3.3),))
heap((6.95,2.05),.7,.66,G,3,n=48); heap((-3.05,2.4),.5,.42,G,8,n=30); heap((-6.6,.6),.5,.34,G,23,n=22); soak(4.75,2.68,1.9,4.2,.09,G,3); soak(6.75,2.68,.2,4.4,.12,G,5); heap((3.85,2.35),.34,.2,G,14,n=14)
tarp([(-7.0,3.1,1.95),(-5.35,3.05,1.75),(-5.25,1.75,1.12),(-7.0,1.7,1.2)],G['tarp'],seed=2); cyl('tp',(-5.25,1.75,0),(-5.25,1.75,1.15),.035,G['board'],7); rag((-4.2,2.15,.49),(1.35,.44),G['rag2'],.16,5); bucket((-2.7,2.2,0),G)
boards((7.35,2.58,2.4),1.1,1.0,G,4,seed=3)
# back to Sump Street: somebody's bedsheet, on a pole over the way through. Both signs are last, so that nothing else shifts
cyl('bsp',(-6.98,.32,3.12),(-5.3,.28,3.04),.03,G['board'],7); cloth((-5.86,.3,3.08),1.14,.84,mat('sheet','#c9bb9c','#8d7f69',.95,scale=5,bump=.25),.035,4)
text('SUMP ST.',(-5.86,.19,2.79),.225,ink,(pi/2,.05,0)); [box('ar',c,(w_,.012,.04),ink,(0,a_,0),0) for c,w_,a_ in (((-5.86,.19,2.52),.62,.03),((-6.10,.19,2.565),.16,-.72),((-6.10,.19,2.465),.16,.72))]
# along the pipe to the Edge-fall: a pipe-fitter's plate, clamped on and riveted
box('ep',(6.96,2.33,1.16),(1.12,.04,.5),iron,(0,-.03,0)); [box('es',(x,2.40,.82),(.07,.05,.72),rust) for x in (6.6,7.3)]; [lathe('er',[(.09,-.06),(.14,-.06),(.14,.06),(.09,.06),(.09,-.06)],(x,2.52,.52),iron,14,(0,pi/2,0)) for x in (6.6,7.3)]
[lathe('ev',[(0,0),(.026,0),(.02,.014),(0,.018)],(6.96+a*.5,2.305,1.16+b*.19),brass,8,(pi/2,0,0)) for a in (-1,1) for b in (-1,1)]; text('EDGE-FALL',(6.96,2.295,1.25),.185,cream,(pi/2,-.03,0)); [box('ea',c,(w_,.012,.03),cream,(0,a_,0),0) for c,w_,a_ in (((6.93,2.30,1.03),.56,-.03),((7.15,2.30,1.075),.15,.75),((7.15,2.30,.995),.15,-.75))]
pts={'lampglass':(px,py,hz),'post':(px,py-.1,1.3),'postf':(px,py-.4,0),'valve':(2.72,1.25,.36),'valvetop':(2.72,1.6,1.02),'valvef':(2.72,1.2,0),'notice':(nx_,f,nz_),'n0':(nx_-.6,f,nz_-.8),'n1':(nx_+.6,f,nz_+.8),'hole':(4.62,2.66,1.35),'bench':(-4.2,2.2,.5),'gap':(-1.7,2.9,.6),'exit':(-6.8,1.0,0),'exitm':(-6.7,1.0,1.3),'g0':(0,2.4,0),'g1':(0,-2.6,0),'gl':(-6.4,1,0),'gr':(6.3,2.2,0),'k1':(0,-1,0),'k2':(0,-1,1.35),'crate':(-6,2,.7),'kelp':(-1,5,3)}
json.dump(project(pts),open('out/edge.json','w')); print(open('out/edge.json').read())
if 'off' in which: shoot(ROOT+'/out/edge_off.png',spp,pct); aux(ROOT+'/out/edge_aux.png',45,pct)
if 'on' in which:
    pn=[x for x in lampm.node_tree.nodes if x.type=='BSDF_PRINCIPLED'][0]; pn.inputs['Emission Strength'].default_value=40
    lgl.hide_render=True
    light('POINT',(px,py-.05,hz),'#ffb45a',620,.12); light('SPOT',(px+.6,py-1.2,3.2),'#ffc47a',900,.3,(5.3,2.7,1.5),1.0,.8)
    shoot(ROOT+'/out/edge_on.png',spp,pct)
    # whatever stands in front of the truck as it comes down. Only its shape is used: post2.py takes the colours from the main picture
    front='rl rt rb rg sg ib il ig ih is  pb sc Lc Lb Lw LG flame pl  vb hole hr vw vs vk fd fd2  rwall rwallm bt dh dr cx kerb  kp stal ceil'.split()
    lib2.layer('edge','rail',(520,60,2100,830),[o for o in D.objects if o.name.split('.')[0] in front]+railwords,spp,pct)
    lib2.layer('edge','truck',(560,420,1130,760),truck(),spp,pct)
