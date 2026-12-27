// Typeset scientific labels only, never program identifiers or model inputs.
(() => {
  const digits='₀₁₂₃₄₅₆₇₈₉';
  const tokens=/(?:\d[spdf](?:_\d\/\d|[₀-₉]+\/[₀-₉]+)|(?:hν_(?:in|out)|Δ?E_(?:SO|vac|final|initial|ground|B|K|r)|d_(?:X|probe)|α_c|λ_e|R_(?:KO|eff)|B_orb|μ_s|ω_p|m_j|U_dd|S_final|J_2p,3d))/g;
  const parse=text=>{
    const runs=[]; let start=0;
    for(const m of text.matchAll(tokens)){
      if(m.index>start) runs.push({text:text.slice(start,m.index)});
      const norm=m[0].replace(/([spdf])(?=[₀-₉])/,'$1_').replace(/[₀-₉]/g,c=>digits.indexOf(c));
      const [base,sub]=norm.split('_');
      const tex=base.replace('Δ','\\Delta ').replace('ν','\\nu ').replace('μ','\\mu ').replace('ω','\\omega ').replace('λ','\\lambda ').replace('α','\\alpha ')+'_{'+(/^[A-Za-z]{2,}$/.test(sub)?'\\mathrm{'+sub+'}':sub)+'}';
      runs.push({base,sub,tex}); start=m.index+m[0].length;
    }
    if(start<text.length)runs.push({text:text.slice(start)});
    return runs;
  };
  const templates=new Map();
  function render(node){
    const str=node.data;
    if(!node.parentElement||node.parentElement.closest('script,style,math,.katex,textarea,option,title')||str.includes('$')||!(/_|[₀-₉]\/[₀-₉]/.test(str)))return;
    const runs=parse(str);if(!runs.some(r=>r.tex))return;
    const f=document.createDocumentFragment();
    for(const r of runs){if(!r.tex){f.append(r.text);continue;}
      if(!templates.has(r.tex)){
        const tmp=document.createElement('span');
        if(window.katex){tmp.innerHTML=katex.renderToString(r.tex,{output:'mathml'});templates.set(r.tex,tmp.querySelector('math'));}
        else{tmp.append(r.base);tmp.appendChild(document.createElement('sub')).textContent=r.sub;templates.set(r.tex,tmp);}
      }
      f.append(templates.get(r.tex).cloneNode(true));
    }
    node.replaceWith(f);
  }
  function scan(n){if(n.nodeType===3){render(n);return;}if(n.nodeType!==1||n.matches('math,script,style'))return;
    const walker=document.createTreeWalker(n,NodeFilter.SHOW_TEXT);const nodes=[];while(walker.nextNode())nodes.push(walker.currentNode);nodes.forEach(render);
  }
  scan(document.body);
  new MutationObserver(records=>{for(const r of records){if(r.type==='characterData')render(r.target);else for(const n of r.addedNodes)if(n.isConnected)scan(n);}}).observe(document.body,{subtree:true,childList:true,characterData:true});
  // Plot canvases use a locally bundled atlas of typeset LaTeX glyphs.
  const atlas=new Image(), glyphs={"E_B":[0,44,33],"E_K":[80,45,33],"E_r":[160,37,33],"E_SO":[240,62,33],"ΔE_SO":[320,92,34],"ΔE_B":[400,73,34],"E_vac":[480,65,33],"E_final":[560,78,33],"E_initial":[640,92,33],"E_ground":[720,106,40],"U_dd":[800,60,33],"S_final":[880,73,34],"J_2p,3d":[960,89,38],"hν_in":[1040,62,34],"hν_out":[1120,77,34],"d_probe":[1200,86,41],"d_X":[1280,40,34],"R_KO":[1360,68,33],"R_eff":[1440,57,33],"α_c":[1520,37,25],"λ_e":[1600,33,34],"B_orb":[1680,64,33],"μ_s":[1760,34,26],"ω_p":[1840,44,30],"m_j":[1920,38,30],"2p_1/2":[2000,78,37],"2p_3/2":[2080,78,37],"3d_3/2":[2160,78,34],"3d_5/2":[2240,78,34],"4f_5/2":[2320,69,37],"4f_7/2":[2400,69,37]}, tinted=new Map();
  atlas.src=new URL('spectroscopy-glyphs.png',document.currentScript.src).href;
  function glyph(key,color){
    if(!glyphs[key]||!atlas.naturalWidth)return null;
    const id=key+color;if(tinted.has(id))return tinted.get(id);
    const [top,w,h]=glyphs[key],c=document.createElement('canvas');c.width=w;c.height=h;
    const g=c.getContext('2d');g.drawImage(atlas,0,top,w,h,0,0,w,h);
    g.globalCompositeOperation='source-in';g.fillStyle=color;g.fillRect(0,0,w,h);tinted.set(id,c);return c;
  }
  window.spectraText=(ctx,value,x,y,...rest)=>{
    const str=String(value);if(!/_|[₀-₉]\/[₀-₉]/.test(str))return ctx.fillText(str,x,y,...rest);
    const runs=parse(str);if(!runs.some(r=>r.tex))return ctx.fillText(str,x,y,...rest);
    ctx.save();const normal=ctx.font,size=Number(normal.match(/([\d.]+)px/)?.[1]||12),small=normal.replace(/[\d.]+px/,size*.74+'px');
    const pieces=runs.flatMap(r=>{if(!r.tex)return [[r.text,false]];const img=glyph(r.base+'_'+r.sub,ctx.fillStyle);return img?[[img,false]]:[[r.base,false],[r.sub,true]];});
    let width=0;for(const p of pieces){ctx.font=p[1]?small:normal;p[2]=typeof p[0]==='string'?ctx.measureText(p[0]).width:p[0].width*size/40;width+=p[2];}
    if(ctx.textAlign==='center')x-=width/2;else if(['right','end'].includes(ctx.textAlign))x-=width;
    ctx.textAlign='left';for(const [s,sub,w] of pieces){ctx.font=sub?small:normal;
      if(typeof s==='string')ctx.fillText(s,x,y+(sub?size*.26:0));
      else{const h=s.height*size/40;const offset=({middle:-h/2,top:0,hanging:0,bottom:-h})[ctx.textBaseline]??(-h+size*.18);ctx.drawImage(s,x,y+offset,w,h);}
      x+=w;}ctx.restore();
  };
})();
