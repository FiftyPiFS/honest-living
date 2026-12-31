import sys, os; sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from lib2 import *
from grime import *
# The game's name on painted boards, roped together, on a see-through background. Used by the landing page, the title screen and the share image.
pct=int(sys.argv[1]); spp=int(sys.argv[2]); W,H=1600,1120
s=reset(); R.seed(7); M=mats()
rows=(('AN',(-.95,0,2.62),1.5,.72,M['woodp'],.62,.05),('HONEST',(.05,-.03,1.62),4.5,1.16,M['woodr'],1.06,-.028),('LIVING',(.22,.02,.46),3.5,.9,M['wood'],.8,.035))
for t,c,w,h,m,z,a in rows:
    n=2 if h<1 else 3
    for i in range(n): box('b',(c[0]+R.uniform(-.05,.05),c[1]+.006*i,c[2]-h/2+h*(i+.5)/n),(w*R.uniform(.97,1.03),.1,h/n-.012),m,(0,a+R.uniform(-.006,.006),0),j=.014)
    text(t,(c[0],c[1]-.075,c[2]-.02),z,M['cream'],(pi/2,a,0),ext=.022)
    for q in (-1,1):
        x=c[0]+q*w*.45; lathe('nl',[(0,0),(.045,0),(.035,.02),(0,.028)],(x,c[1]-.055,c[2]+h*.32-q*w*.45*a),M['iron'],10,(pi/2,0,0))
def hang(a,b): tube('r',[a,((a[0]+b[0])/2+.03,a[1]-.02,(a[2]+b[2])/2),b],.03,M['rope'],res=6)
hang((-1.5,.0,5.2),(-1.5,-.07,2.9)); hang((-.42,.0,5.2),(-.42,-.07,2.84))
hang((-1.45,-.07,2.42),(-1.42,-.09,2.02)); hang((-.4,-.07,2.36),(-.38,-.09,1.98)); hang((1.75,.0,5.2),(1.7,-.09,2.0))
hang((-1.2,-.09,1.2),(-1.17,-.06,.76)); hang((1.62,-.09,1.12),(1.65,-.06,.66))
tag=(1.78,-.16,.06); box('tg',tag,(1.25,.016,.34),M['paper'],(0,-.09,0),.003); text('everything returned',(tag[0],tag[1]-.014,tag[2]),.135,M['ink'],(pi/2,-.09,0),ext=.002)
light('AREA',(-3.5,-5,5.5),'#ffd2a0',420,2.2,(0,0,1.6)); light('AREA',(5,-3.5,2.5),'#ff9a5c',170,1.6,(0,0,1.3)); light('AREA',(-5,-2,.5),'#5fb6b0',110,2,(0,0,1.4)); world((.16,.15,.24),.55)
cam((0,-11,1.6),(0,0,1.63),66,W,H); s.render.film_transparent=True
dirty(.75,soft=('cream','paper','ink'))
shoot(ROOT+'/out/title.png',spp,pct)
