"""Build the qualitative spectroscopy diagram and its matching WebGL axis textures."""
from pathlib import Path
from io import BytesIO
from html import escape
import re
import math
import matplotlib as mpl
from matplotlib.mathtext import math_to_image

out = Path(__file__).resolve().parents[1] / "assets" / "images"
mpl.rcParams.update({"svg.hashsalt":"core-lab-energy", "svg.fonttype":"path", "mathtext.fontset":"stix"})
def tex(expr, name):
    buf = BytesIO()
    math_to_image("$"+expr+"$",buf,format="svg",dpi=144,color="#203c50")
    s = buf.getvalue().decode()
    box = re.search(r'viewBox="([^"]+)"',s)[1]
    w,h = map(float,box.split()[2:])
    g = s[s.index('<defs>'):s.index('</svg>')]
    g = re.sub(r'<g id="patch_1">.*?</g>', '',g, flags=re.S)
    g = re.sub(r'(id="|xlink:href="#)([^"]+)',lambda m:m[1]+name+'-'+m[2],g)
    root = f'<svg xmlns="http://www.w3.org/2000/svg" xmlns:xlink="http://www.w3.org/1999/xlink" width="{int(w*12)}" height="{int(h*12)}" viewBox="{box}">{g}</svg>'
    (out/f'core-level-{name}.svg').write_text(root,encoding='utf-8')
    return f'<symbol id="{name}" viewBox="{box}">{g}</symbol>',w/h

vac,rv=tex(r'E_{\mathrm{vac}}','vac')
fermi,rf=tex(r'E_{\mathrm{F}}','fermi')
ink='#203c50'; blue='#31598d'; orange='#a85515'; muted='#516777'
parts=[]
def add(s):parts.append(s)
def label(x,y,s,size=15,color=ink,weight=400,anchor='start'):
    add(f'<text x="{x}" y="{y}" font-size="{size}" fill="{color}" font-weight="{weight}" text-anchor="{anchor}">{escape(s)}</text>')
def arrow(x,y,X,Y,c='el'):
    add(f'<path d="M{x} {y} L{X} {Y}" class="{c}" marker-end="url(#{c})"/>')
def wave(x,y,X,Y):
    dx=X-x;dy=Y-y;l=math.hypot(dx,dy);n=max(2,round(l/13))
    pts=[]
    for k in range(n*12+1):
        t=k/(n*12);a=3*math.sin(2*math.pi*n*t)
        pts.append(f'{x+t*dx-a*dy/l:.2f},{y+t*dy+a*dx/l:.2f}')
    add('<polyline points="'+' '.join(pts)+'" class="light" marker-end="url(#light)"/>')
def dot(x,y,open=False):
    add(f'<circle cx="{x}" cy="{y}" r="4.8" fill="{"white" if open else blue}" stroke="{blue}" stroke-width="2"/>')
add('<svg xmlns="http://www.w3.org/2000/svg" xmlns:xlink="http://www.w3.org/1999/xlink" width="1140" height="408" viewBox="0 0 1140 408" role="img" aria-labelledby="title desc"><title id="title">內層電子光譜的四種能階路徑</title><desc id="desc">XPS 量直接飛出的光電子；AES 量電子補位時推出的另一顆電子；XAS 掃描入射光能量看吸收，本圖畫的是躍遷到未佔據態；XES 量電子補位時放出的光子。</desc><defs>')
for k,c in [('el',blue),('light',orange),('axis',muted)]:
    add(f'<marker id="{k}" orient="auto" markerUnits="userSpaceOnUse" markerWidth="10" markerHeight="10" refX="8.5" refY="5"><path d="M0 0 L9 5 L0 10 L2 5 Z" fill="{c}"/></marker>')
add(vac+fermi+'</defs><style>text{font-family:"Microsoft JhengHei","PingFang TC",Arial,sans-serif}.el,.light,.axis{fill:none;stroke-width:2.7;stroke-linecap:round}.el{stroke:#31598d}.light{stroke:#a85515}.axis{stroke:#516777;stroke-width:1.4}</style><rect width="1140" height="408" fill="#fff"/>')
label(12,31,'能量',16);arrow(30,321,30,49,'axis')
for name,y,ratio in [('vac',145,rv),('fermi',211,rf)]:
    add(f'<use href="#{name}" x="53" y="{y-30}" width="{20*ratio:.2f}" height="20"/>')
for y,s in [(153,'真空能階'),(181,'未佔據態'),(221,'費米能階'),(264,'較外層'),(324,'內層')]:label(52,y,s,14)
for i,(name,entry,readout) in enumerate([
 ('XPS','X 光直接打出電子','量光電子的動能'),('AES','X 光造洞（也可用電子束）','量歐傑電子的動能'),
 ('XAS','掃描入射 X 光能量','量吸收強度隨入射能量的變化'),('XES','X 光先打出內層電子','量發射 X 光的能量分布')]):
    x=152+246*i
    label(x+8,34,name,26,ink,700);label(x+8,61,entry,15,muted)
    for y in [140,176,209,259,318]:
        dash=' stroke-dasharray="5 5"' if y in (140,209) else ''
        add(f'<path d="M{x+5} {y}h225" stroke="#a5b5bf" stroke-width="1.4"{dash}/>')
    label(x+7,293,'入射',14,orange);wave(x+8,302,x+61,315)
    if name in ('XPS','XAS'):
        target=101 if name=='XPS' else 176
        arrow(x+70,318,x+70,target);dot(x+70,318)
        label(x+82,110 if name=='XPS' else 166,'光電子飛出' if name=='XPS' else '進入空態',16,blue,600)
    else:
        arrow(x+72,259,x+72,311);dot(x+72,259);dot(x+72,318,True)
        label(x+86 if name=='AES' else x+16,278,'補位',15,blue)
        if name=='AES':
            arrow(x+148,259,x+148,101);dot(x+148,259)
            label(x+132,91,'另一電子飛出',15,blue,600)
        else:
            wave(x+77,298,x+201,236);label(x+126,233,'放出 X 光',15,orange,600)
    add(f'<rect x="{x+3}" y="351" width="232" height="40" rx="6" fill="#edf3f6"/>')
    label(x+119,376,readout,15,ink,700,'middle')
add('</svg>')
(out/'core-level-paths.svg').write_text(''.join(parts),encoding='utf-8')
