"""Rasterize LaTeX labels once for canvas; plots use the same subscripts as the HTML."""
from io import BytesIO
from pathlib import Path
from PIL import Image
from matplotlib.mathtext import math_to_image
from matplotlib.font_manager import FontProperties
from matplotlib import rcParams
import json
rcParams['mathtext.fontset']='stix'
dest=Path(__file__).resolve().parents[1]/'assets'
names='E_B E_K E_r E_SO ΔE_SO ΔE_B E_vac E_final E_initial E_ground U_dd S_final J_2p,3d hν_in hν_out d_probe d_X R_KO R_eff α_c λ_e B_orb μ_s ω_p m_j 2p_1/2 2p_3/2 3d_3/2 3d_5/2 4f_5/2 4f_7/2'.split()
atlas=Image.new('RGBA',(512,len(names)*80))
meta={}
for i,name in enumerate(names):
    base,sub=name.split('_')
    for ch,cmd in [('Δ','Delta'),('ν','nu'),('ω','omega'),('λ','lambda'),('α','alpha'),('μ','mu')]:
        base=base.replace(ch,'\\'+cmd+' ')
    if len(sub)>1 and sub.isalpha():sub=r'\mathrm{'+sub+'}'
    b=BytesIO();math_to_image('$'+base+'_{'+sub+'}$',b,prop=FontProperties(size=30),dpi=96,format='png')
    tile=Image.open(b).convert('RGBA')
    mask=tile.convert('L').point(lambda v:255-v)
    tile=Image.new('RGBA',tile.size,'white');tile.putalpha(mask)
    atlas.paste(tile,(0,i*80));meta[name]=[i*80,*tile.size]
atlas.save(dest/'spectroscopy-glyphs.png',optimize=True)
print(json.dumps(meta,ensure_ascii=False))
