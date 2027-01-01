"""python build.py [all | names...] [--preview | --states]     e.g.  python build.py harbour cistern
Full renders use the settings recorded inside the game's original renders. --preview is a quick small render into out/, with no finished images.
--states renders only the small pictures of things that change, and needs the full render already in out/."""
import subprocess, sys, os
os.chdir(os.path.dirname(os.path.abspath(__file__)))
ROOMS = 'cistern hock coldstore dome terraces clink hall clocks drill belfry'.split()
OLD = 'market edge falls truck harbour ship rock'.split()
CHANGE = 'market truck rock hock coldstore dome terraces clink hall clocks belfry'.split()   # rooms where things come, go or move during the story
args = [a for a in sys.argv[1:] if a not in ('--preview', '--states')]; small = '--preview' in sys.argv; states = '--states' in sys.argv
def py(*a): print('>', *a, flush=True); subprocess.run([sys.executable, *map(str, a)], check=True)
every = OLD + ROOMS + ['gears', 'sky', 'title']
if not args: sys.exit(__doc__ + '\nNames: ' + ' '.join(every))
names = every if args == ['all'] else args
bad = [n for n in names if n not in every]
if bad: sys.exit('Unknown: ' + ' '.join(bad) + '\nNames: ' + ' '.join(every))
SPP = dict(harbour=40, ship=40, rock=40, truck=40)                          # everything else is 34
for n in names:
    pct, spp = (25, 8) if small else (100, SPP.get(n, 34))
    if states:
        if n not in CHANGE: print(n, 'has nothing that changes'); continue
        py(*(('rooms.py', n) if n in ROOMS else (n + '.py',)), 100, spp, 'states'); py('post2.py', n)
    elif n == 'sky':
        if not small: py('clouds.py')
    elif n == 'gears':
        py('rooms.py', 'gearset', pct, spp)
        if not small: py('post2.py', 'gears')
    elif n == 'title':                                                      # the game's name on boards, see-through
        py('title.py', pct, 64 if not small else spp)
        if not small: py('post2.py', 'title')
    elif n in ROOMS:
        py('rooms.py', n, pct, spp)
        if small: continue
        if n == 'drill':                                                    # five frames of the turning screw
            for k in range(5): py('rooms.py', 'drill', 100, 20, f'{k},560,0,1300,780')
        py('post2.py', n, *(['reel_drill'] if n == 'drill' else []))
    else:
        py(n + '.py', pct, spp)
        if not small and n == 'market': py('post2.py', n)
        if not small: py('post.py' if n in ('market', 'edge') else 'post2.py', n, *(['strips'] if n == 'truck' else []))
        if not small and n == 'edge': py('post2.py', n)                          # after post.py, because it uses the picture that makes
