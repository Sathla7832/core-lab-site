/* LaTeX typography for interactive materials thermodynamics lessons. */
(() => {
  'use strict';
  const subs = '₀₁₂₃₄₅₆₇₈₉₊₋₌₍₎ₐₑₕᵢⱼₖₗₘₙₒₚᵣₛₜᵤᵥₓ';
  const sups = '⁰¹²³⁴⁵⁶⁷⁸⁹⁺⁻⁼⁽⁾';
  const subPlain = '0123456789+-=()aehijklmnoprstuvx';
  const supPlain = '0123456789+-=()';
  const escape = value => String(value).replace(/[&<>"']/g, ch => ({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[ch]));
  const symbols = { 'Δ':'Delta','δ':'delta','Ω':'Omega','μ':'mu','ε':'varepsilon','ϵ':'epsilon','σ':'sigma','η':'eta','β':'beta','α':'alpha','θ':'theta','γ':'gamma','φ':'phi','ϕ':'varphi','Φ':'Phi','ν':'nu','ρ':'rho','χ':'chi','λ':'lambda','κ':'kappa','τ':'tau','π':'pi','Σ':'sum','∑':'sum','∏':'prod','∂':'partial','∇':'nabla','∫':'int','∞':'infty','√':'surd','≈':'approx','≃':'simeq','≤':'leq','≥':'geq','≠':'ne','∝':'propto','×':'times','÷':'div','±':'pm','→':'to','⟶':'longrightarrow','⇒':'Rightarrow','↔':'leftrightarrow','·':'cdot','°':'circ','∈':'in','⊗':'otimes','ℏ':'hbar' };
  const operator = /[=≠≃≈≤≥∝+×÷±∂∇∫∑√^_]|[Α-Ωα-ωϕϵ]|[₀-₉⁰¹²³⁴⁵⁶⁷⁸⁹]/u;
  const academic = /[A-Za-zΑ-Ωα-ω∂∇]|[0-9]/u;
  const japanesePunctuation = /([\p{Script=Han}，、。；：？！「」『』【】〈〉《》（）〔〕]+)/gu;
  function normalize(raw) {
    let s = raw.replace(/−/g,'-').replace(/′/g,"'").replace(/″/g,"''");
    for (const [characters, plain, marker] of [[subs,subPlain,'_'],[sups,supPlain,'^']]) {
      const pattern = new RegExp('['+characters+']+','gu');
      s=s.replace(pattern,match=>marker+'{'+[...match].map(c=>plain[characters.indexOf(c)]).join('')+'}');
    }
    s=s.replace(/([_^])\(([^()]*)\)/g,'$1{$2}');
    s=s.replace(/([_^])(?!\{)(-?(?:[A-Za-z0-9Α-Ωα-ωϕϵ]+))/gu,'$1{$2}');
    s=s.replace(/\((∂[^()/]+)\s*\/\s*(∂[^()/]+)\)(?=_[{])/gu,(_,u,v)=>'\\left(\\frac{'+u+'}{'+v+'}\\right)');
    s=s.replace(/\b(d[A-Za-z](?:_\{[^{}]+\})?)\s*\/\s*(d[A-Za-z](?:_\{[^{}]+\})?)\b/g,(_,u,v)=>'\\frac{'+u+'}{'+v+'}');
    s=s.replace(/\b(ln|log|exp|sin|cos|tan|max|min|lim)(?=\b|_)/g,'\\$1 ');
    s=s.replace(/\b(Constant|const|total|mix|sys|sur|surr|eq|conf|vap|fus|rev|irr|ad|crit)\b/g,'\\mathrm{$1}');
    const unit='(?:kJ|J|GPa|MPa|kPa|Pa|atm|bar|mol|cm|mm|m|eV|K)(?:\\^\\{[+-]?\\d+\\})?';
    const unitChain=unit+'(?:\\s*(?:[·/]\\s*|\\s+)'+unit+')*';
    s=s.replace(new RegExp('(\\b\\d+(?:\\.\\d+)?\\s+)('+unitChain+')(?![\\w{])','g'),
      (_,value,units)=>value.trim()+'\\,\\mathrm{'+units.trim().replace(/\s+/g,'\\,')+'}');
    s=s.replace(new RegExp('\\(\\s*('+unitChain+')\\s*\\)','g'),(_,units)=>'(\\mathrm{'+units+'})');
    s=s.replace(/[ΔδΩμεϵσηβαθγφϕΦνρχλκτπΣ∑∏∂∇∫∞√≈≃≤≥≠∝×÷±→⟶⇒↔·°∈⊗ℏ]/gu,c=>c==='°'?'^{\\circ}':'\\'+symbols[c]+' ');
    return s.replace(/%/g,'\\%').replace(/&/g,'\\&').replace(/#/g,'\\#').replace(/~/g,'\\sim ').replace(/\s+/g,' ').trim();
  }
  const cache = new Map();
  function rendered(raw) {
    if (!window.katex) return '';
    if(cache.has(raw)) return cache.get(raw);
    let markup='';
    try { markup=window.katex.renderToString(normalize(raw),{output:'mathml',throwOnError:true,strict:'ignore',trust:false}); }
    catch { return ''; }
    if(cache.size>=650)cache.clear();
    cache.set(raw,markup);
    return markup;
  }
  function qualifies(s) {
    if(!s||s.length>200||!academic.test(s))return false;
    if(/^(?:Ch|Lec|Step|Version|Page)\.?\s*\d+\b/i.test(s)||/^[-−]?\d+(?:[.,]\d+)?(?:\s*%)?$/.test(s))return false;
    return operator.test(s)||/^(?:[A-Za-z]|[Α-Ωα-ω])(?:\([^()]*\))?$/u.test(s)||/[A-Za-z]\s*\/\s*[A-Za-z]/.test(s);
  }
  function rich(input) {
    let changed=false;
    const html=String(input).split(japanesePunctuation).map(segment=>{
      const parts=segment.match(/^(\s*)(.*?)(\s*)$/s);
      if(!parts)return escape(segment);
      const [,before,body,after]=parts;
      if(!qualifies(body)||/[\p{Script=Han}]/u.test(body))return escape(segment);
      const tex=rendered(body);
      if(!tex)return escape(segment);
      changed=true;
      return escape(before)+'<span class="thermo-tex">'+tex+'</span>'+escape(after);
    }).join('');
    return changed?html:null;
  }
  function nativeSvg(label,markup) {
    const doc=label.ownerDocument;
    const x=Number(label.getAttribute('x')),y=Number(label.getAttribute('y'));
    if(!Number.isFinite(x)||!Number.isFinite(y))return;
    const ns='http://www.w3.org/2000/svg';
    const size=Number.parseFloat(label.style.fontSize||label.getAttribute('font-size'))||11.5;
    const align=label.getAttribute('text-anchor')||'start';
    const labelWidth=align==='middle'?300:430;
    const obj=doc.createElementNS(ns,'foreignObject');
    obj.setAttribute('x',String(x-(align==='middle'?labelWidth/2:align==='end'?labelWidth:0)));
    obj.setAttribute('y',String(y-1.75*size));
    obj.setAttribute('width',String(labelWidth));
    obj.setAttribute('height',String(size*3.3));
    obj.setAttribute('pointer-events','none');
    obj.style.overflow='visible';
    if(label.hasAttribute('transform'))obj.setAttribute('transform',label.getAttribute('transform'));
    const span=doc.createElementNS('http://www.w3.org/1999/xhtml','div');
    Object.assign(span.style,{display:'flex',alignItems:'center',justifyContent:align==='middle'?'center':align==='end'?'flex-end':'flex-start',height:(size*2.9)+'px',whiteSpace:'nowrap',fontSize:size+'px',lineHeight:'1',color:label.style.fill||label.getAttribute('fill')||'#233747',fontWeight:label.style.fontWeight||label.getAttribute('font-weight')||'normal'});
    const inner=doc.createElementNS('http://www.w3.org/1999/xhtml','span');
    inner.innerHTML=markup;
    span.append(inner);obj.append(span);
    obj.setAttribute('aria-label',label.textContent);
    label.replaceWith(obj);
  }
  const processed=new WeakSet();
  const block='script,style,textarea,select,option,svg,math,.thermo-tex,.katex,.thermo-canvas-math,code';
  const inline='I,EM,SUB,SUP';
  function flattenInline(node) {
    if(node.nodeType===3)return node.data;
    const value=[...node.childNodes].map(flattenInline).join('');
    return node.tagName==='SUB'?'_{'+value+'}':node.tagName==='SUP'?'^{'+value+'}':value;
  }
  function scan(parent) {
    if(parent.nodeType!==1||parent.closest(block))return;
    for(const label of parent.querySelectorAll('svg.chart text')){
      if(processed.has(label))continue;
      processed.add(label);
      const raw=label.getAttribute('data-tex-source')||label.textContent;
      const markup=rich(raw);
      if(markup)nativeSvg(label,markup);
    }
    const visit=node=>{
      if(processed.has(node)||node.nodeType!==1||node.matches(block))return;
      const children=[...node.childNodes];
      for(let i=0;i<children.length;i++){
        const next=children[i];
        if(processed.has(next))continue;
        if(next.nodeType===3||(next.nodeType===1&&inline.split(',').includes(next.tagName))){
          const run=[next];
          while(i+1<children.length&&!processed.has(children[i+1])&&(children[i+1].nodeType===3||inline.split(',').includes(children[i+1].tagName))){run.push(children[++i]);}
          const raw=run.map(flattenInline).join('');
          const markup=rich(raw);
          run.forEach(child=>processed.add(child));
          if(markup){
            const fragment=document.createRange().createContextualFragment(markup);
            [...fragment.childNodes].forEach(child=>processed.add(child));
            run[0].before(fragment);
            run.forEach(child=>child.remove());
          }
        }else if(next.nodeType===1)visit(next);
      }
    };
    visit(parent);
  }
  function start() {
    if(!window.katex)return;
    scan(document.body);
    const queued=new Set();
    let request=0;
    const observer=new MutationObserver(records=>{
      for(const record of records){
        if(record.type==='characterData'){processed.delete(record.target);queued.add(record.target.parentElement);}
        else for(const node of record.addedNodes){
          if(node.nodeType===1&&!node.closest(block))queued.add(node.parentElement?.matches('output')?node.parentElement:node);
          else if(node.nodeType===3&&!processed.has(node))queued.add(node.parentElement);
          else if(node.nodeType===1&&node.matches('svg.chart'))queued.add(node.parentElement);
        }
      }
      if(queued.size&&!request)request=requestAnimationFrame(()=>{
        request=0;
        for(const node of queued)if(node?.isConnected)scan(node);
        queued.clear();
      });
    });
    observer.observe(document.body,{subtree:true,childList:true,characterData:true});
  }
  window.ThermoMath={rich,normalize};
  if(document.readyState==='loading')document.addEventListener('DOMContentLoaded',start,{once:true});
  else start();
})();

