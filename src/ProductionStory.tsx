import { useEffect, useRef, useState } from 'react';
import type { KeyboardEvent } from 'react';
import { example as data, number, rupiah } from './content';
import './production-story.css';

const clamp = (value: number) => Math.max(0, Math.min(1, value));
const storySteps = [
  { label: 'Nota masuk', title: 'Mulai dari foto nota.', text: 'Foto nota dikirim lewat WhatsApp dan disimpan sebagai bukti.', screen: 'Penerimaan tebu' },
  { label: 'Draf ditinjau', title: 'Periksa sebelum disahkan.', text: 'OCR menyusun draf; admin atau owner meninjau dan mengesahkannya.', screen: 'Peninjauan nota' },
  { label: 'Produksi terhubung', title: 'Ikuti bahan baku sampai hasilnya.', text: 'Pilih batch atau sisa nira untuk melihat alokasinya dari kloter asal.', screen: 'Jejak produksi' },
  { label: 'Laporan produksi', title: 'Baca hasil, biaya, dan margin.', text: 'Laporan memakai data sah. Buka sumber untuk menelusuri kloter dan batch.', screen: 'Laporan produksi' },
] as const;

function Fields() {
  return <dl className="fields">{[['Pemasok', data.supplier], ['Jenis tebu', data.caneType], ['Berat bersih', `${number(data.caneKg)} kg`], ['Kloter', data.lot]].map(([label, value]) => <div key={label}><dt>{label}</dt><dd>{value}</dd></div>)}</dl>;
}
function Receipt({ onOpen, motionOff }: { onOpen: (image: HTMLImageElement) => void; motionOff: boolean }) {
  const card = useRef<HTMLDivElement>(null);
  function reset() { card.current?.style.removeProperty('--tilt-x'); card.current?.style.removeProperty('--tilt-y'); }
  useEffect(reset, [motionOff]);
  return <div className="receipt" ref={card} onPointerMove={event => {
    if (motionOff || event.pointerType !== 'mouse') return;
    const rect = event.currentTarget.getBoundingClientRect();
    event.currentTarget.style.setProperty('--tilt-x', `${(event.clientY - rect.top - rect.height / 2) / rect.height * -7}deg`);
    event.currentTarget.style.setProperty('--tilt-y', `${(event.clientX - rect.left - rect.width / 2) / rect.width * 7}deg`);
  }} onPointerLeave={reset}><div className="receipt-label"><span>NOTA KEDATANGAN TEBU</span><span>16 / 11 / 2026</span></div><img src="/assets/nota.webp" alt="Nota sintetis: pemasok demo, tebu BL, berat bersih 1.250 kg" width="600" height="336" loading="lazy" /><div className="receipt-total"><span>Berat bersih</span><strong>{number(data.caneKg)} <small>kg</small></strong></div><button className="receipt-open" aria-label="Perbesar foto nota" onClick={() => { const image = card.current?.querySelector('img'); if (image) onOpen(image); }} /></div>;
}
function Trace() {
  const [branch, setBranch] = useState<'batch' | 'remaining'>('batch');
  return <div className="trace-interactive" data-branch={branch}><div className="trace"><div className="trace-origin"><span>KLOTER {data.lot}</span><strong>{number(data.caneKg)} <small>kg tebu</small></strong><span>Hasil giling: {data.juiceLiters} L nira</span></div><div className="trace-connection" aria-hidden="true"><svg viewBox="0 0 80 180" preserveAspectRatio="none"><path pathLength="1" d="M0 90H30Q40 90 40 80V20Q40 10 50 10H80M40 80V160Q40 170 50 170H80" /><path key={branch} className="trace-pulse" pathLength="1" d={branch === 'batch' ? 'M0 90H30Q40 90 40 80V20Q40 10 50 10H80' : 'M0 90H30Q40 90 40 100V160Q40 170 50 170H80'} /></svg></div><div className="trace-branches"><button className="trace-batch" aria-pressed={branch === 'batch'} onClick={() => setBranch('batch')}><span>{data.batch}</span><strong>{data.usedLiters} <small>L nira dipakai</small></strong><span className="batch-result"><span>Hasil gula</span><b>{data.sugarKg} kg · Grade {data.grade}</b></span></button><button className="trace-remainder" aria-pressed={branch === 'remaining'} onClick={() => setBranch('remaining')}><span>Sisa nira kloter</span><strong>{data.juiceLiters - data.usedLiters} L</strong></button></div></div><output className="trace-detail" aria-live="polite">{branch === 'batch' ? `${data.usedLiters} L dari ${data.lot} digunakan dalam ${data.batch}.` : `${data.juiceLiters - data.usedLiters} L dari ${data.lot} belum digunakan dalam batch.`}</output></div>;
}
function Report({ onSource }: { onSource: () => void }) {
  return <div className="report"><div className="report-heading"><h4>{data.receivedAt}</h4></div><div className="report-metrics"><div><span>Hasil gula</span><strong>{data.sugarKg} <small>kg</small></strong><span>Grade {data.grade}</span></div><div><span>Nilai produksi</span><strong>{rupiah(data.value)}</strong></div><div className="margin-metric"><span>Margin produksi</span><strong>{rupiah(data.margin)}</strong></div></div><div className="report-distribution"><div className="value-track" role="img" aria-label={`Biaya ${rupiah(data.cost)}, margin produksi ${rupiah(data.margin)}`}><span className="cost-segment" /><span className="margin-segment" /></div><div className="value-legend"><span><i />Biaya <b>{rupiah(data.cost)}</b></span><span><i />Margin produksi <b>{rupiah(data.margin)}</b></span></div></div><div className="report-source"><span>Sumber</span><button onClick={onSource} aria-label="Telusuri sumber laporan">{data.lot} / {data.batch}</button></div><p className="fine-print">Margin produksi bukan laba bersih usaha.</p></div>;
}

function Story({ motionOff }: { motionOff: boolean }) {
  const [active, setActive] = useState(0);
  const [scrub, setScrub] = useState(false);
  const section = useRef<HTMLElement>(null);
  const scene = useRef<HTMLDivElement>(null);
  const sticky = useRef<HTMLDivElement>(null);
  const controls = useRef<(HTMLButtonElement | null)[]>([]);
  const current = useRef(0);
  const scrubMode = useRef(false);
  const manualFrame = useRef(0);
  const timeline = useRef<HTMLInputElement>(null);
  const noteDialog = useRef<HTMLDialogElement>(null);
  const noteTrigger = useRef<HTMLElement | null>(null);
  const paint = (progress: number) => {
    const node = scene.current;
    if (!node) return;
    current.current = progress;
    const a = clamp(progress), b = clamp(progress - 1), c = clamp(progress - 2);
    const draftIn = clamp((progress - .15) / .6), draftOut = clamp((progress - 1.05) / .28);
    const traceIn = clamp((progress - 1.25) / .55), traceOut = clamp((progress - 2.05) / .3);
    const reportIn = clamp((progress - 2.28) / .55);
    const values = {
      '--p': progress, '--a': a, '--b': b, '--c': c,
      '--intro': 1 - clamp(a / .18), '--draft': draftIn * (1 - draftOut),
      '--trace': traceIn * (1 - traceOut), '--report': reportIn,
      '--paper-x': `${-a * 75 - b * 105 - c * 100}px`,
      '--paper-y': `${a * 8 + b * 40}px`,
      '--paper-rotate': `${-5 + a * 5}deg`, '--paper-scale': 1 - a * .18 - b * .34,
      '--extract': clamp((progress - .12) / .72),
      '--extract-visible': progress > 0 && progress < 1 ? Math.sin(progress * Math.PI) : 0,
    };
    Object.entries(values).forEach(([name, value]) => node.style.setProperty(name, String(value)));
    const next = Math.round(progress);
    if (timeline.current) {
      timeline.current.value = String(progress);
      timeline.current.style.setProperty('--progress', `${progress / 3 * 100}%`);
      timeline.current.setAttribute('aria-valuetext', `${storySteps[next].label}, ${Math.round(progress / 3 * 100)}%`);
    }
    setActive(previous => previous === next ? previous : next);
  };
  useEffect(() => {
    let frame = 0;
    cancelAnimationFrame(manualFrame.current);
    if (motionOff) paint(Math.round(current.current));
    const update = () => {
      frame = 0;
      if (!section.current) return;
      const fits = !motionOff && window.innerWidth >= 960 && (sticky.current?.offsetHeight ?? Infinity) + 104 <= window.innerHeight && parseFloat(getComputedStyle(document.documentElement).fontSize) <= 20;
      if (scrubMode.current && !fits) {
        const box = section.current.getBoundingClientRect();
        const wasPinned = box.top < 88 && box.bottom > (sticky.current?.offsetHeight ?? 0);
        paint(Math.round(current.current));
        if (wasPinned) requestAnimationFrame(() => section.current?.scrollIntoView({ block: 'start', behavior: 'instant' }));
      }
      scrubMode.current = fits;
      setScrub(fits);
      if (fits && !document.documentElement.hasAttribute('data-section-navigation')) {
        const box = section.current.getBoundingClientRect();
        const travel = section.current.offsetHeight - (sticky.current?.offsetHeight ?? 0);
        paint(clamp((88 - box.top) / Math.max(1, travel)) * 3);
      }
    };
    const schedule = () => { if (!frame) frame = requestAnimationFrame(update); };
    const observer = new ResizeObserver(schedule);
    if (sticky.current) observer.observe(sticky.current);
    window.addEventListener('scroll', schedule, { passive: true });
    window.addEventListener('resize', schedule);
    schedule();
    return () => { cancelAnimationFrame(frame); observer.disconnect(); window.removeEventListener('scroll', schedule); window.removeEventListener('resize', schedule); };
  }, [motionOff]);
  useEffect(() => () => cancelAnimationFrame(manualFrame.current), []);
  function select(index: number) {
    cancelAnimationFrame(manualFrame.current);
    if (scrub && section.current && sticky.current) {
      const travel = section.current.offsetHeight - sticky.current.offsetHeight;
      window.scrollTo({ top: window.scrollY + section.current.getBoundingClientRect().top - 88 + travel * index / 3, behavior: 'smooth' });
    } else if (motionOff) paint(index);
    else {
      const from = current.current, start = performance.now();
      const tick = (now: number) => {
        const t = clamp((now - start) / 650);
        paint(from + (index - from) * (1 - Math.pow(1 - t, 3)));
        if (t < 1) manualFrame.current = requestAnimationFrame(tick);
      };
      manualFrame.current = requestAnimationFrame(tick);
    }
  }
  function seek(value: number) {
    cancelAnimationFrame(manualFrame.current);
    const progress = motionOff ? Math.round(value) : value;
    paint(progress);
    if (scrub && section.current && sticky.current) {
      const travel = section.current.offsetHeight - sticky.current.offsetHeight;
      window.scrollTo({ top: window.scrollY + section.current.getBoundingClientRect().top - 88 + travel * progress / 3, behavior: 'instant' });
    }
  }
  function openNote(image: HTMLImageElement) {
    const from = image.getBoundingClientRect();
    noteTrigger.current = document.activeElement as HTMLElement;
    noteDialog.current?.showModal();
    const target = noteDialog.current?.querySelector('img');
    if (target && !motionOff) {
      const to = target.getBoundingClientRect();
      target.animate([{ transform: `translate(${from.left - to.left}px, ${from.top - to.top}px) scale(${from.width / to.width}, ${from.height / to.height})` }, { transform: 'none' }], { duration: 420, easing: 'cubic-bezier(.18,.75,.25,1)' });
    }
  }
  function keys(event: KeyboardEvent<HTMLButtonElement>, index: number) {
    const next = event.key === 'ArrowRight' ? (index + 1) % 4 : event.key === 'ArrowLeft' ? (index + 3) % 4 : event.key === 'Home' ? 0 : event.key === 'End' ? 3 : -1;
    if (next < 0) return;
    event.preventDefault(); select(next); controls.current[next]?.focus();
  }
  return <section ref={section} id="catatan-produksi" className={`story-section ${scrub ? 'is-scrubbing' : ''}`} aria-label="Dari nota ke laporan"><div ref={sticky} className="story-sticky container">
    <div className="story-tabs" role="tablist" aria-label="Tahap pencatatan">{storySteps.map((step, index) => <button ref={el => { controls.current[index] = el; }} key={step.label} id={`story-tab-${index}`} role="tab" aria-controls="story-panel" aria-selected={active === index} tabIndex={active === index ? 0 : -1} onClick={() => select(index)} onKeyDown={event => keys(event, index)}>{step.label}</button>)}</div>
    <div ref={scene} className="story-scene" data-stage={active} role="group" aria-label={storySteps[active].title}>
      <span className="simulation">Data simulasi</span>
      <div className="scene-workspace"><div className="scene-grid" aria-hidden="true" />
        <div className="shared-paper" aria-hidden={active === 3} inert={active === 3}><Receipt onOpen={openNote} motionOff={motionOff} /></div>
        <div className="extraction-flow" aria-hidden="true"><svg viewBox="0 0 1200 448" preserveAspectRatio="none"><path pathLength="1" d="M370 160C560 90 630 190 900 190M370 210C560 140 630 240 900 240M370 270C560 200 630 290 900 290" /></svg><span className="extract-token token-supplier">{data.supplier}</span><span className="extract-token token-type">BL</span><span className="extract-token token-weight">{number(data.caneKg)} kg</span></div>
        <div className="intake-layer story-layer" aria-hidden={active !== 0} inert={active !== 0}><strong className="intake-weight">{number(data.caneKg)}<small>kg</small></strong><h3>Tebu masuk</h3><span className="intake-supplier">{data.supplier} / BL</span></div>
        <div className="draft-layer story-layer" aria-hidden={active !== 1} inert={active !== 1}><div className="draft-header"><h3>Draf penerimaan tebu</h3><span className="status">Menunggu tinjauan</span></div><Fields /><p className="review-note">Draf perlu ditinjau sebelum disahkan.</p></div>
        <div className="lineage-layer story-layer" aria-hidden={active !== 2} inert={active !== 2}><div className="lineage-heading"><h3>Alokasi nira</h3></div><Trace /></div>
        <div className="report-layer story-layer" aria-hidden={active !== 3} inert={active !== 3}><Report onSource={() => { controls.current[2]?.focus({ preventScroll: true }); select(2); }} /></div>
      </div>
    </div>
    <div className="story-playback"><input ref={timeline} className="story-timeline" type="range" min="0" max="3" step={motionOff ? 1 : .01} defaultValue="0" aria-label="Jelajahi alur produksi" aria-valuetext="Nota masuk, 0%" onChange={event => seek(event.currentTarget.valueAsNumber)} /></div>
    <div id="story-panel" role="tabpanel" aria-labelledby={`story-tab-${active}`} className="story-caption" tabIndex={0}><p>{storySteps[active].text}</p></div>
    <dialog ref={noteDialog} className="story-note-dialog" aria-label="Foto nota kedatangan tebu" onClose={() => noteTrigger.current?.focus({ preventScroll: true })} onClick={event => { if (event.target === event.currentTarget) noteDialog.current?.close(); }}><div className="note-dialog-controls"><span>Data simulasi</span><button autoFocus onClick={() => noteDialog.current?.close()}>Tutup nota</button></div><img src="/assets/nota.webp" alt="Nota sintetis kedatangan tebu, pemasok demo, berat bersih 1.250 kg" width="600" height="336" /></dialog>
  </div></section>;
}

export default function ProductionStory() {
  const [reducedMotion, setReducedMotion] = useState(() => matchMedia('(prefers-reduced-motion: reduce)').matches);
  useEffect(() => {
    const preference = matchMedia('(prefers-reduced-motion: reduce)');
    const update = () => setReducedMotion(preference.matches);
    preference.addEventListener('change', update);
    return () => preference.removeEventListener('change', update);
  }, []);
  return <section className={`production-story ${reducedMotion ? 'motion-off' : ''}`} aria-labelledby="production-story-title">
    <div className="container section-heading centered"><h2 id="production-story-title">Alur catatan produksi.</h2></div>
    <Story motionOff={reducedMotion} />
  </section>;
}
