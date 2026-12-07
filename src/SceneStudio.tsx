import React, { useEffect, useMemo, useRef, useState } from 'react';
import { ArrowLeft, Box, Circle, Cone, Expand, ImagePlus, Layers3, Rotate3D, Sparkles, X, ZoomIn, ZoomOut } from 'lucide-react';
import './scene-studio.css';

type Shape = 'cube' | 'sphere' | 'pyramid';
type SceneImage = { id: string; url: string; name: string };

export function SceneStudio({ onExit }: { onExit: () => void }) {
  const [shape, setShape] = useState<Shape>('cube');
  const [view, setView] = useState<'geometry' | 'gallery'>('geometry');
  const [rotation, setRotation] = useState({ x: -22, y: -32 });
  const [scale, setScale] = useState(1);
  const [images, setImages] = useState<SceneImage[]>([]);
  const [selectedImage, setSelectedImage] = useState<string | null>(null);
  const inputRef = useRef<HTMLInputElement>(null);
  const stageRef = useRef<HTMLElement>(null);
  const dragRef = useRef<{ x: number; y: number } | null>(null);
  const objectUrlsRef = useRef<string[]>([]);

  useEffect(() => () => objectUrlsRef.current.forEach(url => URL.revokeObjectURL(url)), []);
  const selected = useMemo(() => images.find(item => item.id === selectedImage), [images, selectedImage]);

  const addImages = (files: FileList | null) => {
    if (!files) return;
    const additions = Array.from(files).filter(file => file.type.startsWith('image/')).map(file => ({
      id: `${file.name}-${file.size}-${Date.now()}-${Math.random()}`,
      url: URL.createObjectURL(file),
      name: file.name
    }));
    objectUrlsRef.current.push(...additions.map(item => item.url));
    setImages(current => [...current, ...additions]);
    if (additions.length) setView('gallery');
  };

  const handlePointerDown = (event: React.PointerEvent<HTMLElement>) => {
    if ((event.target as HTMLElement).closest('button, input')) return;
    dragRef.current = { x: event.clientX, y: event.clientY };
    event.currentTarget.setPointerCapture(event.pointerId);
  };
  const handlePointerMove = (event: React.PointerEvent<HTMLElement>) => {
    if (!dragRef.current) return;
    const dx = event.clientX - dragRef.current.x;
    const dy = event.clientY - dragRef.current.y;
    dragRef.current = { x: event.clientX, y: event.clientY };
    setRotation(current => ({ x: Math.max(-80, Math.min(80, current.x - dy * 0.45)), y: current.y + dx * 0.55 }));
  };

  const toggleFullscreen = async () => {
    try {
      if (!document.fullscreenElement) await stageRef.current?.requestFullscreen();
      else await document.exitFullscreen();
    } catch {
      // Fullscreen can be unavailable in embedded or restricted browsers.
    }
  };

  return (
    <main dir="rtl" lang="ar" className="world-studio min-h-screen text-white">
      <header className="world-header">
        <button className="world-back" onClick={onExit}><ArrowLeft size={17} /> العودة إلى قارئ الكتب</button>
        <div className="world-brand"><span className="world-brand-icon"><Layers3 size={18} /></span><span>BOOKS<span className="world-brand-accent">·</span>AI <small>استوديو العالم ثلاثي الأبعاد</small></span></div>
        <button className="world-upload" onClick={() => inputRef.current?.click()}><ImagePlus size={16} /> إضافة صور</button>
        <input ref={inputRef} type="file" accept="image/*" multiple hidden onChange={event => { addImages(event.target.files); event.target.value = ''; }} />
      </header>

      <section className="world-intro">
        <div className="world-kicker"><Sparkles size={13} /> مساحة إبداع غامرة</div>
        <h1>حوّل أفكارك إلى <span>عالم ثلاثي الأبعاد</span></h1>
        <p>استكشف الأشكال الهندسية، اعرض صورك في فضاء ذي عمق ومنظور، وتحكّم بالمشهد باللمس أو الماوس.</p>
      </section>

      <section className="world-workspace">
        <aside className="world-tools">
          <div className="world-panel-title">مساحة العمل</div>
          <div className="world-tab-row">
            <button className={view === 'geometry' ? 'active' : ''} onClick={() => setView('geometry')}><Box size={16} /> الأشكال الهندسية</button>
            <button className={view === 'gallery' ? 'active' : ''} onClick={() => setView('gallery')}><ImagePlus size={16} /> معرض الصور ثلاثي الأبعاد</button>
          </div>

          {view === 'geometry' ? <>
            <div className="world-label">اختر مجسماً</div>
            <div className="world-shape-grid">
              <button className={shape === 'cube' ? 'selected' : ''} onClick={() => setShape('cube')}><Box size={21} /><span>مكعب</span></button>
              <button className={shape === 'sphere' ? 'selected' : ''} onClick={() => setShape('sphere')}><Circle size={21} /><span>كرة</span></button>
              <button className={shape === 'pyramid' ? 'selected' : ''} onClick={() => setShape('pyramid')}><Cone size={21} /><span>هرم</span></button>
            </div>
            <div className="world-label">الدوران</div>
            <label className="world-range"><span>دوران أفقي</span><input type="range" min="-180" max="180" value={rotation.y % 360} onChange={e => setRotation(v => ({ ...v, y: Number(e.target.value) }))} /></label>
            <label className="world-range"><span>دوران رأسي</span><input type="range" min="-80" max="80" value={rotation.x} onChange={e => setRotation(v => ({ ...v, x: Number(e.target.value) }))} /></label>
            <div className="world-label">حجم المجسم</div>
            <label className="world-range"><span>الحجم</span><input type="range" min="0.55" max="1.45" step="0.05" value={scale} onChange={e => setScale(Number(e.target.value))} /></label>
            <button className="world-reset" onClick={() => { setRotation({ x: -22, y: -32 }); setScale(1); }}>إعادة ضبط</button>
          </> : <>
            <div className="world-label">صورك داخل العالم</div>
            <button className="world-add-large" onClick={() => inputRef.current?.click()}><ImagePlus size={19} /> اختر صوراً من جهازك</button>
            <p className="world-hint">تُعرض الصور كلوحات ثلاثية الأبعاد مع منظور وعمق. لا يتم رفع الملفات إلى خادم.</p>
            <div className="world-image-list">
              {images.map(image => <button key={image.id} className={selectedImage === image.id ? 'chosen' : ''} onClick={() => setSelectedImage(image.id)}><img src={image.url} alt="" /><span>{image.name}</span><span onClick={event => { event.stopPropagation(); URL.revokeObjectURL(image.url); objectUrlsRef.current = objectUrlsRef.current.filter(url => url !== image.url); setImages(items => items.filter(item => item.id !== image.id)); if (selectedImage === image.id) setSelectedImage(null); }}><X size={14} /></span></button>)}
              {!images.length && <p className="world-empty">لم تضف صوراً بعد.</p>}
            </div>
          </>}
        </aside>

        <section ref={stageRef} className="world-stage" onPointerDown={handlePointerDown} onPointerMove={handlePointerMove} onPointerUp={() => { dragRef.current = null; }} onPointerCancel={() => { dragRef.current = null; }}>
          <div className="world-stage-top"><span><i /> معاينة ثلاثية الأبعاد مباشرة</span><button onClick={toggleFullscreen}><Expand size={15} /> ملء الشاشة</button></div>
          <div className="world-stars" />
          <div className="world-horizon" />
          <div className="world-floor" />
          {view === 'geometry' ? (
            <div className="world-object-anchor" style={{ transform: `translate(-50%, -50%) scale(${scale}) rotateX(${rotation.x}deg) rotateY(${rotation.y}deg)` }}>
              {shape === 'cube' && <div className="world-cube"><span className="face front" /><span className="face back" /><span className="face right" /><span className="face left" /><span className="face top" /><span className="face bottom" /></div>}
              {shape === 'sphere' && <div className="world-sphere" />}
              {shape === 'pyramid' && <div className="world-pyramid"><span className="pyramid-face one" /><span className="pyramid-face two" /><span className="pyramid-face three" /><span className="pyramid-face four" /></div>}
            </div>
          ) : (
            <div className="world-gallery-space">
              {images.length ? images.map((image, index) => <button key={image.id} className={`world-photo-card photo-${index % 5} ${selectedImage === image.id ? 'photo-selected' : ''}`} onClick={() => setSelectedImage(image.id)}><img src={image.url} alt={image.name} /><span>{image.name}</span></button>) : <div className="world-gallery-empty"><ImagePlus size={34} /><strong>ابدأ معرضك ثلاثي الأبعاد</strong><span>أضف صوراً لتظهر كلوحات معلّقة في الفضاء</span><button onClick={() => inputRef.current?.click()}>اختيار الصور</button></div>}
            </div>
          )}
          {view === 'geometry' && <div className="world-object-caption">{shape === 'cube' ? 'مكعب · 6 أوجه' : shape === 'sphere' ? 'كرة · سطح ثلاثي الأبعاد' : 'هرم · 4 أوجه'}</div>}
          {selected && view === 'gallery' && <div className="world-selection-note">تم تحديد: {selected.name}</div>}
          <div className="world-stage-bottom"><span><Rotate3D size={14} /> اسحب لتدوير المجسم</span><span><ZoomOut size={13} /> استخدم أدوات التحكم <ZoomIn size={13} /></span></div>
        </section>
      </section>
      <footer className="world-footer"><span>BOOKS·AI WORLD STUDIO</span><span>تجربة ثلاثية الأبعاد تفاعلية · تعمل محلياً داخل المتصفح</span></footer>
    </main>
  );
}
