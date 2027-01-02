// A qualitative transmission geometry. All dimensions and materials are illustrative.
const root = document.querySelector('.cell-demo');
if(root) import('./vendor/three/three.module.js').then(init).catch(()=>{});

function init(T){
  const stage=root.querySelector('.cell-stage');
  let renderer;
  try {renderer=new T.WebGLRenderer({antialias:true,alpha:true,powerPreference:'low-power'});}
  catch {return;}
  const scene=new T.Scene(), model=new T.Group();
  scene.add(model,new T.HemisphereLight(0xffffff,0x41616d,2.25));
  const light=new T.DirectionalLight(0xffffff,2.7);light.position.set(4,7,4);scene.add(light);
  const camera=new T.OrthographicCamera(-4,4,2.5,-2.5,.1,60);
  function solid(geometry,color,x,y,z,extra={}){
    const mesh=new T.Mesh(geometry,new T.MeshStandardMaterial({color,roughness:.5,...extra}));
    mesh.position.set(x,y,z);model.add(mesh);return mesh;
  }
  const box=(x,y,z)=>new T.BoxGeometry(x,y,z);
  solid(box(7.4,.13,2.85),0xb2c6ce,0,-1.45,0);
  solid(box(2.65,1.15,1.78),0x67bfd0,0,-.65,0,{transparent:true,opacity:.34,depthWrite:false});
  const walls=new T.LineSegments(new T.EdgesGeometry(box(2.65,2.12,1.78)),new T.LineBasicMaterial({color:0x54788b}));
  walls.position.y=-.24;model.add(walls);
  solid(box(.15,2.36,.47),0x304e63,0,.15,0);
  const sample=solid(box(.24,.63,.55),0x16867e,0,-.27,0);
  solid(box(.15,1.82,.34),0x415971,.55,.42,.55);
  solid(box(.15,1.56,.2),0x576e78,-.62,.52,-.55);
  const detector=solid(box(.62,.98,1.12),0x294758,3,-.27,0);
  const aperture=solid(new T.CylinderGeometry(.28,.28,.09,40),0x93b8c6,2.65,-.27,0);aperture.rotation.z=Math.PI/2;
  solid(box(.47,.6,.64),0x294758,-3.4,-.27,0);
  function beam(x0,x1,color){
    const m=solid(new T.CylinderGeometry(.055,.055,x1-x0,12),color,(x0+x1)/2,-.27,0,{emissive:color,emissiveIntensity:.35});
    m.rotation.z=-Math.PI/2;return m;
  }
  const incoming=beam(-3.16,-.14,0xd27433), outgoing=beam(.13,2.59,0xb66437);
  const head=solid(new T.ConeGeometry(.115,.27,18),0xb66437,2.48,-.27,0);head.rotation.z=-Math.PI/2;
  const canvas=renderer.domElement;canvas.tabIndex=0;canvas.setAttribute('aria-label','Operando cell model; use arrow keys to rotate.');
  renderer.setPixelRatio(Math.min(devicePixelRatio,1.75));
  const home=[-.22,-.62];let pitch=home[0],yaw=home[1],drag,nextFrame=0,ready=false;
  function paint(){
    nextFrame=0;const w=stage.clientWidth,h=stage.clientHeight;if(!w||!h)return;
    const halfY=Math.max(2,4.25*h/w);camera.left=-halfY*w/h;camera.right=-camera.left;camera.top=halfY;camera.bottom=-halfY;camera.position.set(0,2.8,9);camera.lookAt(0,0,0);camera.updateProjectionMatrix();
    renderer.setSize(w,h,false);
    model.rotation.set(pitch,yaw,0,'YXZ');renderer.render(scene,camera);
    if(!ready){ready=true;stage.append(canvas);stage.querySelector('svg').setAttribute('hidden','');stage.dataset.rendered='true';root.querySelector('.cell-controls').hidden=false;}
  }
  function request(){if(!nextFrame)nextFrame=requestAnimationFrame(paint);}
  function rotate(dx,dy){yaw+=dx;pitch=Math.max(-.75,Math.min(.7,pitch+dy));request();}
  canvas.addEventListener('pointerdown',e=>{if(e.button!==0)return;drag={id:e.pointerId,x:e.clientX,y:e.clientY};canvas.setPointerCapture(e.pointerId);});
  canvas.addEventListener('pointermove',e=>{if(drag?.id!==e.pointerId)return;rotate((e.clientX-drag.x)*.009,(e.clientY-drag.y)*.009);drag.x=e.clientX;drag.y=e.clientY;});
  for(const event of ['pointerup','pointercancel','lostpointercapture'])canvas.addEventListener(event,()=>{drag=null;});
  canvas.addEventListener('keydown',e=>{const d={ArrowLeft:[-.18,0],ArrowRight:[.18,0],ArrowUp:[0,-.16],ArrowDown:[0,.16]}[e.key];if(d){e.preventDefault();rotate(...d);}});
  canvas.addEventListener('webglcontextlost',e=>{e.preventDefault();canvas.remove();stage.querySelector('svg').removeAttribute('hidden');root.querySelector('.cell-controls').hidden=true;delete stage.dataset.rendered;});
  root.querySelector('.cell-reset').addEventListener('click',()=>{[pitch,yaw]=home;request();});
  const groups={electrode:[sample],beam:[incoming,outgoing,head],detector:[detector,aperture]};
  root.querySelectorAll('[data-part]').forEach(button=>button.addEventListener('click',()=>select(button.dataset.part)));
  function select(part){
    root.querySelectorAll('[data-part]').forEach(el=>el.setAttribute('aria-pressed',String(el.dataset.part===part)));
    root.querySelectorAll('[data-note]').forEach(el=>{el.hidden=el.dataset.note!==part;});
    Object.entries(groups).forEach(([key,meshes])=>meshes.forEach(mesh=>{
      mesh.material.emissive.set(key==='beam'?0xd27433:0x15736d);mesh.material.emissiveIntensity=key===part?.65:.04;
    }));request();
  }
  if('ResizeObserver' in window)new ResizeObserver(request).observe(stage);else addEventListener('resize',request);
  select('electrode');
}
