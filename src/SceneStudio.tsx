import React, { useEffect, useMemo, useRef, useState } from 'react';
import { ArrowRight, ImagePlus, Maximize2, RotateCcw, Smartphone, Sparkles, Trash2, ZoomIn, ZoomOut } from 'lucide-react';
import './scene-studio.css';

type SceneImage = { id: string; url: string; name: string };
const vsSource = 'attribute vec3 aPosition; attribute vec2 aUv; uniform float uRotX; uniform float uRotY; uniform float uScale; uniform float uAspect; varying vec2 vUv; varying float vShade; void main(){ vec3 p=aPosition; float cy=cos(uRotY), sy=sin(uRotY); float cx=cos(uRotX), sx=sin(uRotX); p=vec3(p.x*cy-p.z*sy,p.y,p.x*sy+p.z*cy); p=vec3(p.x,p.y*cx-p.z*sx,p.y*sx+p.z*cx); float d=3.25-p.z; float k=2.05/d; gl_Position=vec4(p.x*uAspect*k*uScale,p.y*k*uScale,p.z*0.12,1.0); vUv=aUv; vShade=0.78+clamp(p.z*0.42,-0.25,0.22); }';
const fsSource = 'precision mediump float; uniform sampler2D uImage; varying vec2 vUv; varying float vShade; void main(){ vec4 c=texture2D(uImage,vUv); gl_FragColor=vec4(c.rgb*vShade,c.a); }';

function shader(gl: WebGLRenderingContext, type: number, source: string) {
  const value = gl.createShader(type);
  if (!value) throw new Error('تعذر إنشاء أداة الرسم');
  gl.shaderSource(value, source); gl.compileShader(value);
  if (!gl.getShaderParameter(value, gl.COMPILE_STATUS)) throw new Error(gl.getShaderInfoLog(value) || 'تعذر تجهيز الرسم');
  return value;
}

function makeMesh(gl: WebGLRenderingContext, image: HTMLImageElement, strength: number) {
  const size = 76, sample = document.createElement('canvas');
  sample.width = size; sample.height = size;
  const ctx = sample.getContext('2d', { willReadFrequently: true });
  if (!ctx) throw new Error('تعذر تحليل الصورة');
  ctx.drawImage(image, 0, 0, size, size);
  const pixels = ctx.getImageData(0, 0, size, size).data;
  const vertices: number[] = [], indices: number[] = [];
  for (let y=0; y<=size; y++) for (let x=0; x<=size; x++) {
    const offset=(Math.min(size-1,y)*size+Math.min(size-1,x))*4;
    const lum=(pixels[offset]*.2126+pixels[offset+1]*.7152+pixels[offset+2]*.0722)/255;
    vertices.push((x/size-.5)*2,(.5-y/size)*2,(lum-.5)*strength,x/size,1-y/size);
  }
  for (let y=0; y<size; y++) for (let x=0; x<size; x++) {
    const n=y*(size+1)+x; indices.push(n,n+1,n+size+1,n+1,n+size+2,n+size+1);
  }
  const vb=gl.createBuffer(), ib=gl.createBuffer();
  if (!vb || !ib) throw new Error('تعذر تجهيز المجسم');
  gl.bindBuffer(gl.ARRAY_BUFFER,vb); gl.bufferData(gl.ARRAY_BUFFER,new Float32Array(vertices),gl.STATIC_DRAW);
  gl.bindBuffer(gl.ELEMENT_ARRAY_BUFFER,ib); gl.bufferData(gl.ELEMENT_ARRAY_BUFFER,new Uint16Array(indices),gl.STATIC_DRAW);
  return { vb, ib, count: indices.length, aspect: image.naturalWidth/image.naturalHeight };
}

export function SceneStudio({ onExit }: { onExit: () => void }) {
  const [images,setImages]=useState<SceneImage[]>([]);
  const [selectedId,setSelectedId]=useState<string|null>(null);
  const [depth,setDepth]=useState(.72);
  const [zoom,setZoom]=useState(1);
  const [motionEnabled,setMotionEnabled]=useState(false);
  const [rotation,setRotation]=useState({x:-.16,y:.22});
  const [status,setStatus]=useState('أضف صورة لإنشاء سطح ثلاثي الأبعاد تلقائياً');
  const [error,setError]=useState('');
  const inputRef=useRef<HTMLInputElement>(null);
  const stageRef=useRef<HTMLElement>(null);
  const canvasRef=useRef<HTMLCanvasElement>(null);
  const dragRef=useRef<{x:number;y:number}|null>(null);
  const urlsRef=useRef<string[]>([]);
  const viewRef=useRef({rotation,zoom});
  useEffect(()=>{viewRef.current={rotation,zoom};},[rotation,zoom]);
  const selected=useMemo(()=>images.find(item=>item.id===selectedId)||null,[images,selectedId]);

  useEffect(()=>()=>urlsRef.current.forEach(url=>URL.revokeObjectURL(url)),[]);
  useEffect(()=>{ if(!motionEnabled)return; const handle=(event:DeviceOrientationEvent)=>{ if(event.beta===null||event.gamma===null)return; setRotation({x:Math.max(-1.1,Math.min(1.1,-.16+(event.beta/90)*.55)),y:Math.max(-1.4,Math.min(1.4,(event.gamma/90)*1.1))}); }; window.addEventListener('deviceorientation',handle); return()=>window.removeEventListener('deviceorientation',handle); },[motionEnabled]);
  const enableMotion=async()=>{ if(motionEnabled){setMotionEnabled(false);return;} try { const SensorEvent=DeviceOrientationEvent as typeof DeviceOrientationEvent & {requestPermission?:()=>Promise<string>}; if(SensorEvent.requestPermission){const permission=await SensorEvent.requestPermission(); if(permission!=='granted'){setError('لم تسمح بإذن مستشعر الحركة');return;}} setMotionEnabled(true); setError(''); } catch { setError('تعذر تفعيل مستشعر الحركة في هذا المتصفح'); } };
  const addImages=(files:FileList|null)=>{
    if(!files)return;
    const added=Array.from(files).filter(file=>file.type.startsWith('image/')).map(file=>({id:file.name+'-'+file.size+'-'+Date.now()+'-'+Math.random(),url:URL.createObjectURL(file),name:file.name}));
    urlsRef.current.push(...added.map(item=>item.url));
    setImages(current=>[...current,...added]);
    if(added.length){setSelectedId(added[0].id);setStatus('يتم بناء سطح العمق على جهازك…');setError('');setRotation({x:-.16,y:.22});}
  };

  useEffect(()=>{
    const canvas=canvasRef.current;
    if(!canvas||!selected)return;
    let raf=0,gl:WebGLRenderingContext|null=null,program:WebGLProgram|null=null,texture:WebGLTexture|null=null;
    let mesh:ReturnType<typeof makeMesh>|null=null,disposed=false;
    const image=new Image();
    image.onload=()=>{
      if(disposed)return;
      try{
        gl=canvas.getContext('webgl',{antialias:true,alpha:false,powerPreference:'low-power'});
        if(!gl)throw new Error('المتصفح لا يدعم WebGL');
        const programValue=gl.createProgram(); if(!programValue)throw new Error('تعذر بدء المشهد');
        gl.attachShader(programValue,shader(gl,gl.VERTEX_SHADER,vsSource));
        gl.attachShader(programValue,shader(gl,gl.FRAGMENT_SHADER,fsSource));
        gl.linkProgram(programValue);
        if(!gl.getProgramParameter(programValue,gl.LINK_STATUS))throw new Error(gl.getProgramInfoLog(programValue)||'تعذر ربط المشهد');
        program=programValue; gl.useProgram(program);
        mesh=makeMesh(gl,image,depth);
        texture=gl.createTexture(); if(!texture)throw new Error('تعذر تحميل الصورة');
        gl.bindTexture(gl.TEXTURE_2D,texture); gl.pixelStorei(gl.UNPACK_FLIP_Y_WEBGL,1);
        const maxSide=1600,ratio=Math.min(1,maxSide/Math.max(image.naturalWidth,image.naturalHeight));
        const textureCanvas=document.createElement('canvas');
        textureCanvas.width=Math.max(1,Math.round(image.naturalWidth*ratio));
        textureCanvas.height=Math.max(1,Math.round(image.naturalHeight*ratio));
        const textureContext=textureCanvas.getContext('2d');
        if(!textureContext)throw new Error('تعذر تجهيز الصورة للعرض');
        textureContext.drawImage(image,0,0,textureCanvas.width,textureCanvas.height);
        gl.texImage2D(gl.TEXTURE_2D,0,gl.RGBA,gl.RGBA,gl.UNSIGNED_BYTE,textureCanvas);
        gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_MIN_FILTER,gl.LINEAR); gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_MAG_FILTER,gl.LINEAR);
        gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_WRAP_S,gl.CLAMP_TO_EDGE); gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_WRAP_T,gl.CLAMP_TO_EDGE);
        const stride=5*Float32Array.BYTES_PER_ELEMENT;
        gl.bindBuffer(gl.ARRAY_BUFFER,mesh.vb);
        const pos=gl.getAttribLocation(program,'aPosition'),uv=gl.getAttribLocation(program,'aUv');
        gl.enableVertexAttribArray(pos);gl.vertexAttribPointer(pos,3,gl.FLOAT,false,stride,0);
        gl.enableVertexAttribArray(uv);gl.vertexAttribPointer(uv,2,gl.FLOAT,false,stride,3*Float32Array.BYTES_PER_ELEMENT);
        gl.bindBuffer(gl.ELEMENT_ARRAY_BUFFER,mesh.ib);gl.enable(gl.DEPTH_TEST);gl.clearColor(.025,.045,.09,1);
        setStatus('تم إنشاء سطح ثلاثي الأبعاد من الصورة');
        const draw=()=>{
          if(!gl||!program||!mesh||disposed)return;
          const rect=canvas.getBoundingClientRect(),dpr=Math.min(window.devicePixelRatio||1,1.5);
          const w=Math.max(1,Math.floor(rect.width*dpr)),h=Math.max(1,Math.floor(rect.height*dpr));
          if(canvas.width!==w||canvas.height!==h){canvas.width=w;canvas.height=h;gl.viewport(0,0,w,h);}
          gl.clear(gl.COLOR_BUFFER_BIT|gl.DEPTH_BUFFER_BIT);gl.useProgram(program);
          gl.uniform1f(gl.getUniformLocation(program,'uRotX'),viewRef.current.rotation.x);gl.uniform1f(gl.getUniformLocation(program,'uRotY'),viewRef.current.rotation.y);
          gl.uniform1f(gl.getUniformLocation(program,'uScale'),viewRef.current.zoom);
          gl.uniform1f(gl.getUniformLocation(program,'uAspect'),Math.min(1.3,Math.max(.65,mesh.aspect)));
          gl.uniform1i(gl.getUniformLocation(program,'uImage'),0);gl.activeTexture(gl.TEXTURE0);gl.bindTexture(gl.TEXTURE_2D,texture);
          gl.drawElements(gl.TRIANGLES,mesh.count,gl.UNSIGNED_SHORT,0);raf=requestAnimationFrame(draw);
        };draw();
      }catch(reason){setError(reason instanceof Error?reason.message:'تعذر تشغيل المجسم');setStatus('تعذر إنشاء المشهد');}
    };
    image.onerror=()=>setError('تعذرت قراءة الصورة');
    image.src=selected.url;
    return()=>{disposed=true;cancelAnimationFrame(raf);if(gl){if(texture)gl.deleteTexture(texture);if(mesh){gl.deleteBuffer(mesh.vb);gl.deleteBuffer(mesh.ib);}if(program)gl.deleteProgram(program);}};
  },[selected,depth]);

  const removeImage=(item:SceneImage)=>{
    URL.revokeObjectURL(item.url);urlsRef.current=urlsRef.current.filter(url=>url!==item.url);
    setImages(current=>current.filter(image=>image.id!==item.id));
    if(selectedId===item.id)setSelectedId(images.find(image=>image.id!==item.id)?.id||null);
  };
  const fullscreen=async()=>{try{if(!document.fullscreenElement)await stageRef.current?.requestFullscreen();else await document.exitFullscreen();}catch{setError('ملء الشاشة غير متاح في هذا المتصفح');}};

  return <main dir="rtl" lang="ar" className="world-studio min-h-screen text-white">
    <header className="world-header">
      <button className="world-back" onClick={onExit}><ArrowRight size={17}/> العودة إلى الكتب</button>
      <div className="world-brand"><span className="world-brand-icon"><Sparkles size={18}/></span><span>BOOKS<span className="world-brand-accent">·</span>AI <small>استوديو الصور ثلاثي الأبعاد</small></span></div>
      <button className="world-upload" onClick={()=>inputRef.current?.click()}><ImagePlus size={16}/> إضافة صور</button>
      <input ref={inputRef} type="file" accept="image/*" multiple hidden onChange={event=>{addImages(event.target.files);event.target.value='';}}/>
    </header>
    <section className="world-intro"><div className="world-kicker"><Sparkles size={13}/> تحويل تلقائي على الهاتف</div><h1>حوّل صور كتابك إلى <span>مشاهد ثلاثية الأبعاد</span></h1><p>اختر رسماً أو صورة، وسيُنشأ لها سطح WebGL بعمق بصري يمكن تدويره باللمس.</p></section>
    <section className="world-workspace">
      <aside className="world-tools">
        <div className="world-panel-title">صور الكتاب</div>
        <button className="world-add-large" onClick={()=>inputRef.current?.click()}><ImagePlus size={19}/> اختر صوراً من الجهاز</button>
        <p className="world-hint">تُعالج الصورة محلياً على الجهاز ولا يتم رفعها إلى خادم.</p>
        <div className="world-label">قوة العمق</div>
        <label className="world-range"><span>عمق المجسم</span><input type="range" min=".15" max="1.35" step=".05" value={depth} onChange={event=>setDepth(Number(event.target.value))}/></label>
        <div className="world-label">التكبير</div>
        <div className="world-zoom-row"><button onClick={enableMotion}><Smartphone size={16}/>{motionEnabled?'إيقاف الحركة':'حركة الهاتف'}</button><button onClick={()=>setZoom(v=>Math.max(.65,v-.1))}><ZoomOut size={17}/></button><button onClick={()=>setZoom(v=>Math.min(1.6,v+.1))}><ZoomIn size={17}/></button><button onClick={()=>{setRotation({x:-.16,y:.22});setZoom(1);}}><RotateCcw size={16}/> إعادة ضبط</button></div>
        <div className="world-label">مكتبة الصور</div>
        <div className="world-image-list">{images.map(item=><div key={item.id} className={selectedId===item.id?'chosen':''}><button onClick={()=>setSelectedId(item.id)}><img src={item.url} alt=""/><span>{item.name}</span></button><button aria-label="حذف الصورة" onClick={()=>removeImage(item)}><Trash2 size={14}/></button></div>)}{!images.length&&<p className="world-empty">لم تضف صوراً بعد.</p>}</div>
      </aside>
      <section ref={stageRef} className="world-stage world-webgl-stage" onPointerDown={event=>{if((event.target as HTMLElement).closest('button'))return;dragRef.current={x:event.clientX,y:event.clientY};event.currentTarget.setPointerCapture(event.pointerId);}} onPointerMove={event=>{if(!dragRef.current)return;const dx=event.clientX-dragRef.current.x,dy=event.clientY-dragRef.current.y;dragRef.current={x:event.clientX,y:event.clientY};setRotation(v=>({x:Math.max(-1.1,Math.min(1.1,v.x-dy*.006)),y:v.y+dx*.006}));}} onPointerUp={()=>{dragRef.current=null;}} onPointerCancel={()=>{dragRef.current=null;}}>
        <div className="world-stage-top"><span><i/> معاينة WebGL ثلاثية الأبعاد</span><button onClick={fullscreen}><Maximize2 size={15}/> ملء الشاشة</button></div>
        <canvas ref={canvasRef} className="world-webgl-canvas" aria-label="صورة الكتاب كمشهد ثلاثي الأبعاد"/>
        {!selected&&<div className="world-gallery-empty world-webgl-empty"><ImagePlus size={36}/><strong>ابدأ بتحويل صور كتابك</strong><span>أضف صورة لتظهر هنا بعمق ثلاثي الأبعاد</span><button onClick={()=>inputRef.current?.click()}>اختيار صورة</button></div>}
        {selected&&<div className="world-object-caption">{selected.name}</div>}
        {error&&<div className="world-webgl-error">{error}</div>}
        <div className="world-stage-bottom"><span>{status}</span><span>اسحب للتدوير · تحكم بالعمق والتكبير</span></div>
      </section>
    </section>
    <footer className="world-footer"><span>BOOKS·AI</span><span>مشهد WebGL تفاعلي للأجهزة المحمولة</span></footer>
  </main>;
}
