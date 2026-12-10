import { useEffect, useRef, useState } from 'react';
import type { CSSProperties, KeyboardEvent, ReactNode } from 'react';
import { getCtaDestination, siteConfig } from './config';
import ProductionStory from './ProductionStory';
import ProductionIllustration from './ProductionIllustration';
import usePageMotion from './usePageMotion';
import { example as data, faqs, number, productTabs, repository, rupiah } from './content';

const iconNames = ['leaf', 'grid', 'receipt', 'chart', 'layers', 'scan', 'trend', 'check', 'shield', 'message', 'camera', 'truck', 'drop', 'pot', 'scale', 'settings', 'menu', 'close', 'chevron', 'plus', 'github', 'clock'] as const;
type IconName = typeof iconNames[number];

function Icon({ name, className = '' }: { name: IconName; className?: string }) {
  return <svg className={`icon ${className}`} width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.75" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true" focusable="false"><use href={`/assets/icons.svg#${name}`} /></svg>;
}

function Brand({ light = false }: { light?: boolean }) {
  return <a className={`brand ${light ? 'brand-light' : ''}`} href="#beranda" aria-label="SobatNira, kembali ke beranda"><span className="brand-mark"><Icon name="leaf" /></span><span>Sobat<span className="brand-nira">Nira</span><span className="brand-period">.</span></span></a>;
}

type CtaKind = 'demo' | 'app';
type OpenDialog = (kind: CtaKind) => void;

function Action({ kind = 'demo', onOpen, children, className = 'button button-primary' }: { kind?: CtaKind; onOpen: OpenDialog; children?: ReactNode; className?: string }) {
  const href = getCtaDestination(kind === 'demo' ? siteConfig.demoUrl : siteConfig.appUrl);
  const label = children ?? (kind === 'demo' ? 'Coba Demo' : 'Buka Aplikasi');
  return href ? <a className={className} href={href}>{label}</a> : <button className={className} onClick={() => onOpen(kind)}>{label}</button>;
}

function Header({ onOpen }: { onOpen: OpenDialog }) {
  const [menuOpen, setMenuOpen] = useState(false);
  const menuButton = useRef<HTMLButtonElement>(null);
  const close = () => setMenuOpen(false);
  useEffect(() => {
    if (!menuOpen) return;
    const listener = (event: globalThis.KeyboardEvent) => {
      if (event.key === 'Escape') { close(); menuButton.current?.focus(); }
    };
    document.addEventListener('keydown', listener);
    return () => document.removeEventListener('keydown', listener);
  }, [menuOpen]);
  return <header className="site-header"><div className="header-inner container">
    <Brand />
    <button ref={menuButton} className="menu-toggle icon-button" aria-label={menuOpen ? 'Tutup menu' : 'Buka menu'} aria-expanded={menuOpen} aria-controls="main-nav" onClick={() => setMenuOpen(!menuOpen)}><Icon name={menuOpen ? 'close' : 'menu'} /></button>
    <nav id="main-nav" className={`main-nav ${menuOpen ? 'is-open' : ''}`} aria-label="Navigasi utama" onClick={close}>
      <a href="#produk">Produk</a><a href="#cara-kerja">Cara Kerja</a><a href="#untuk-tim">Untuk Tim</a><a href="#tentang">Tentang Project</a>
      <div className="nav-actions"><Action kind="app" onOpen={onOpen} className="button button-text" /><Action onOpen={onOpen} /></div>
    </nav>
  </div></header>;
}

function SimulationLabel() { return <span className="simulation-label">Data simulasi</span>; }

function ValueChart() {
  const [selected, setSelected] = useState<number | null>(null);
  const chart = [{ label: 'Nilai produksi', value: data.value, color: 'var(--brand)' }, { label: 'Biaya', value: data.cost, color: 'var(--production-cost)' }, { label: 'Margin produksi', value: data.margin, color: 'var(--production-margin)' }];
  return <div className="value-chart" aria-label="Komposisi nilai produksi">
    <div className="chart-grid" aria-hidden="true"><span>Rp500 rb</span><span>Rp250 rb</span><span>Rp0</span></div>
    <div className="chart-bars">{chart.map((item, index) => <button type="button" className={`chart-column ${selected === index ? 'is-selected' : ''}`} key={item.label} aria-pressed={selected === index} onClick={() => setSelected(selected === index ? null : index)}><span className="bar-label">{item.label}{' '}</span><span className="bar-amount">{rupiah(item.value)}</span><span className="chart-bar" style={{ height: `${item.value / data.value * 100}%`, background: item.color, '--bar-share': `${item.value / data.value * 100}%` } as CSSProperties} /></button>)}</div>
  </div>;
}

function Dashboard() {
  return <div className="dashboard">
    <div className="dashboard-layout">
      <div className="dashboard-sidebar" aria-hidden="true"><span className="mini-brand"><Icon name="leaf" /></span>{(['grid', 'layers', 'receipt', 'chart', 'trend'] as const).map((name, i) => <span className={i === 0 ? 'sidebar-active' : ''} key={name}><Icon name={name} /></span>)}<span className="sidebar-bottom"><Icon name="settings" /></span></div>
      <div className="dashboard-body">
        <div className="dashboard-heading"><p className="dashboard-title">Ringkasan produksi</p></div>
        <div className="dashboard-period"><span>{data.receivedAt}</span><SimulationLabel /></div>
        <div className="dashboard-metrics"><div><span>Hasil gula</span><strong>{number(data.sugarKg)} <small>kg</small></strong><span className="metric-detail">Grade {data.grade}</span></div><div><span>Margin produksi</span><strong>{rupiah(data.margin)}</strong></div><div><span>Sisa nira</span><strong>{data.juiceLiters - data.usedLiters} <small>L</small></strong><span className="metric-detail">Kloter {data.lot}</span></div></div>
        <div className="dashboard-chart"><div className="chart-heading"><strong>Nilai dan biaya</strong></div><ValueChart /></div>
      </div>
    </div>
  </div>;
}

function Hero({ onOpen }: { onOpen: OpenDialog }) {
  return <section id="beranda" className="hero"><div className="hero-orbit" aria-hidden="true" /><div className="container hero-grid">
    <div className="hero-copy"><p className="eyebrow"><span className="eyebrow-line" /> UNTUK PABRIK GULA MERAH TEBU</p><h1><span className="reveal-line"><span>Dari nota produksi,</span></span><span className="reveal-line"><span>jadi keputusan</span></span><span className="reveal-line"><span>yang <span className="hero-highlight">lebih jelas.<svg viewBox="0 0 340 18" preserveAspectRatio="none" aria-hidden="true"><path d="M3 12C90 0 204 0 335 9M58 16c103-9 192-7 240-3" /></svg></span></span></span></h1><p className="hero-description">Catat bahan baku, telusuri hasil gula, dan pantau margin produksi dari data yang sudah disahkan.</p><div className="hero-actions"><Action onOpen={onOpen} /><a className="button button-secondary" href="#cara-kerja">Lihat Cara Kerja</a></div></div>
    <div className="hero-visual"><div className="dashboard-wrapper"><Dashboard /></div><div className="floating-note"><span className="floating-note-icon"><Icon name="receipt" /></span><div><strong>Nota ditinjau</strong><span>Kloter {data.lot}</span></div><span className="check-disc"><Icon name="check" /></span></div></div>
  </div></section>;
}

function ProductionRibbon() {
  const stages = [{ icon: 'truck', title: 'Tebu masuk' }, { icon: 'drop', title: 'Penggilingan' }, { icon: 'pot', title: 'Pemasakan' }, { icon: 'scale', title: 'Penimbangan' }, { icon: 'layers', title: 'Grading' }] as const;
  return <section className="production-ribbon" aria-label="Lima tahap produksi fisik"><div className="container ribbon-inner"><ol>{stages.map(stage => <li key={stage.title}><Icon name={stage.icon} /><span>{stage.title}</span></li>)}</ol></div></section>;
}

function Benefits({ onSelect }: { onSelect: (index: number) => void }) {
  return <section className="section benefits"><div className="container"><div className="section-heading centered"><h2><span className="reveal-line"><span>Hubungkan catatan</span></span><span className="reveal-line"><span className="text-brand">dan produksi.</span></span></h2></div><div className="benefit-grid">
    <article className="benefit-card"><span className="feature-icon blue"><Icon name="receipt" /></span><h3><button className="benefit-open" onClick={() => onSelect(0)}>Satukan catatan produksi<Icon name="chevron" /></button></h3><p>Foto nota menjadi draf yang bisa diperiksa dan direvisi.</p></article>
    <article className="benefit-card"><span className="feature-icon green"><Icon name="layers" /></span><h3><button className="benefit-open" onClick={() => onSelect(1)}>Telusuri asal setiap hasil<Icon name="chevron" /></button></h3><p>Telusuri hasil gula hingga batch, nira, dan tebu asalnya.</p></article>
    <article className="benefit-card"><span className="feature-icon yellow"><Icon name="chart" /></span><h3><button className="benefit-open" onClick={() => onSelect(2)}>Pahami kinerja pabrik<Icon name="chevron" /></button></h3><p>Pantau hasil, grade, biaya, dan margin produksi.</p></article>
  </div></div></section>;
}

function Workflow() {
  const steps = [
    { icon: 'camera', title: 'Kirim foto nota', text: 'Kirim lewat WhatsApp.' },
    { icon: 'scan', title: 'Baca drafnya', text: 'OCR menyusun draf untuk diperiksa.' },
    { icon: 'shield', title: 'Tinjau dan sahkan', text: 'Admin atau owner meninjau sesuai kewenangan.' },
    { icon: 'chart', title: 'Pahami produksinya', text: 'Baca laporan dari data yang disahkan.' },
  ] as const;
  function openStep(index: number) {
    const tab = document.getElementById(`story-tab-${[0, 1, 1, 3][index]}`);
    tab?.click();
    tab?.focus({ preventScroll: true });
    if (!document.querySelector('.story-section.is-scrubbing')) document.getElementById('catatan-produksi')?.scrollIntoView({ behavior: matchMedia('(prefers-reduced-motion: reduce)').matches ? 'instant' : 'smooth' });
  }
  return <section id="cara-kerja" className="section workflow"><div className="container"><div className="workflow-heading"><div><p className="eyebrow">CARA KERJA</p><h2><span className="reveal-line"><span>Dari foto nota</span></span><span className="reveal-line"><span>ke laporan produksi.</span></span></h2></div></div><div className="workflow-steps">{steps.map((step, index) => <article key={step.title}><span className="workflow-icon"><Icon name={step.icon} /></span><h3><button className="workflow-step" onClick={() => openStep(index)} aria-label={`Lihat tahap: ${step.title}`}>{step.title}<Icon name="chevron" /></button></h3><p>{step.text}</p></article>)}</div></div></section>;
}

function NotePreview() {
  return <div className="note-preview"><div className="note-photo"><img src="/assets/nota.webp" alt="Nota kedatangan truk sintetis dari fixture pengujian SobatNira" width="600" height="336" loading="lazy" /></div><div className="note-fields"><div className="preview-topline"><span className="status-badge">Menunggu tinjauan</span></div><h4>Draf penerimaan tebu</h4><p className="preview-date">{data.receivedAt}</p><dl>{[['Pemasok', data.supplier], ['Jenis tebu', data.caneType], ['Berat bersih', `${number(data.caneKg)} kg`], ['Kloter', data.lot]].map(([label, value]) => <div key={label}><dt>{label}</dt><dd>{value}</dd></div>)}</dl><p className="draft-notice"><Icon name="shield" /> Draf OCR perlu diperiksa sebelum disahkan.</p></div></div>;
}

function TracePreview() {
  return <div className="trace-preview"><h4>Jejak produksi</h4><div className="trace-chain">{[{ icon: 'truck', label: 'Tebu masuk', value: `${number(data.caneKg)} kg`, source: data.lot }, { icon: 'drop', label: 'Nira tersedia', value: `${data.juiceLiters} L`, source: `Dipakai ${data.usedLiters} L` }, { icon: 'pot', label: 'Batch masak', value: data.batch, source: 'Wajan 1' }, { icon: 'layers', label: 'Hasil gula', value: `${data.sugarKg} kg`, source: `Grade ${data.grade}` }].map(item => <div className="trace-node" key={item.label}><span className="feature-icon"><Icon name={item.icon as IconName} /></span><span>{item.label}</span><strong>{item.value}</strong><small>{item.source}</small></div>)}</div></div>;
}

function ReportPreview() {
  return <div className="report-preview"><div className="preview-topline"><span className="mini-eyebrow">LAPORAN PRODUKSI</span><span className="preview-date">{data.receivedAt}</span></div><div className="report-summary"><div><span>Gula final · Grade {data.grade}</span><strong>{data.sugarKg} <small>kg</small></strong></div><div><span>Margin produksi</span><strong>{rupiah(data.margin)}</strong></div></div><ValueChart /><p className="preview-disclaimer">Margin produksi bukan laba bersih usaha.</p></div>;
}

function InsightPreview() {
  return <div className="insight-preview"><div className="insight-reading"><strong>{data.juiceLiters - data.usedLiters}<small> L</small></strong><h4>Nira belum dipakai.</h4></div><p>Dari {data.juiceLiters} L hasil penggilingan, {data.usedLiters} L sudah digunakan dalam batch {data.batch}.</p><dl className="insight-sources"><div><dt>Kloter sumber</dt><dd>{data.lot}</dd></div><div><dt>Batch terkait</dt><dd>{data.batch}</dd></div></dl></div>;
}

function ProductPreview({ active, setActive }: { active: number; setActive: (index: number) => void }) {
  const tabRefs = useRef<(HTMLButtonElement | null)[]>([]);
  const tab = productTabs[active];
  function navigateTabs(event: KeyboardEvent<HTMLButtonElement>, index: number) {
    let next: number;
    if (event.key === 'ArrowRight') next = (index + 1) % productTabs.length;
    else if (event.key === 'ArrowLeft') next = (index + productTabs.length - 1) % productTabs.length;
    else if (event.key === 'Home') next = 0;
    else if (event.key === 'End') next = productTabs.length - 1;
    else return;
    event.preventDefault(); setActive(next); tabRefs.current[next]?.focus();
  }
  return <section id="produk" className="section product-section"><div className="container"><div className="section-heading centered"><h2>Fitur SobatNira.</h2></div><div className="product-tabs" role="tablist" aria-label="Preview fitur SobatNira">{productTabs.map((item, index) => <button key={item.id} id={`tab-${item.id}`} ref={el => { tabRefs.current[index] = el; }} role="tab" aria-selected={active === index} aria-controls="product-panel" tabIndex={active === index ? 0 : -1} onClick={() => setActive(index)} onKeyDown={event => navigateTabs(event, index)}><Icon name={(['receipt', 'layers', 'chart', 'trend'] as const)[index]} />{item.label}</button>)}</div>
    <div id="product-panel" className={`product-panel panel-${tab.id}`} role="tabpanel" aria-labelledby={`tab-${tab.id}`} tabIndex={0}><div className="product-copy"><h3 id="preview-title" tabIndex={-1}>{tab.title}</h3><p>{tab.description}</p><ul>{tab.points.map(point => <li key={point}>{point}</li>)}</ul></div><div className="product-visual"><div className="product-visual-heading"><SimulationLabel /></div><div key={tab.id} className="preview-content">{active === 0 ? <NotePreview /> : active === 1 ? <TracePreview /> : active === 2 ? <ReportPreview /> : <InsightPreview />}</div></div></div>
  </div></section>;
}

function Team() {
  const [active, setActive] = useState(0);
  const [compact, setCompact] = useState(() => matchMedia('(max-width: 767px)').matches);
  const tabs = useRef<(HTMLButtonElement | null)[]>([]);
  const roles = [
    { name: 'Operator', title: 'Nota dari lapangan.', text: 'Kirim foto nota lewat WhatsApp dan lengkapi informasi yang perlu diklarifikasi.' },
    { name: 'Admin', title: 'Draf penerimaan tebu.', text: 'Tinjau draf OCR, revisi informasi, lalu sahkan data sesuai kewenangan.' },
    { name: 'Owner', title: 'Ringkasan produksi.', text: 'Pantau hasil dan margin produksi dari catatan yang sudah disahkan.' },
  ];
  useEffect(() => {
    const query = matchMedia('(max-width: 767px)');
    const update = () => setCompact(query.matches);
    query.addEventListener('change', update);
    return () => query.removeEventListener('change', update);
  }, []);
  function navigate(event: KeyboardEvent<HTMLButtonElement>, index: number) {
    const next = ['ArrowRight', 'ArrowDown'].includes(event.key) ? (index + 1) % 3 : ['ArrowLeft', 'ArrowUp'].includes(event.key) ? (index + 2) % 3 : event.key === 'Home' ? 0 : event.key === 'End' ? 2 : -1;
    if (next < 0) return;
    event.preventDefault(); setActive(next); tabs.current[next]?.focus();
  }
  return <section id="untuk-tim" className="section team-section"><div className="container">
    <div className="section-heading"><h2>Untuk tim produksi.</h2></div>
    <div className="team-layout">
      <div className="team-roles"><div className="team-role-tabs" role="tablist" aria-label="Peran tim produksi" aria-orientation={compact ? 'horizontal' : 'vertical'}>{roles.map((role, index) => <button key={role.name} ref={el => { tabs.current[index] = el; }} id={`role-tab-${index}`} role="tab" aria-selected={active === index} aria-controls="team-workspace" tabIndex={active === index ? 0 : -1} onClick={() => setActive(index)} onKeyDown={event => navigate(event, index)}>{role.name}<Icon name="chevron" /></button>)}</div><p className="team-role-description" key={active}>{roles[active].text}</p></div>
      <div id="team-workspace" className="team-workspace" role="tabpanel" aria-labelledby={`role-tab-${active}`} tabIndex={0}>
        <div className="team-record-header"><span>Kloter {data.lot}</span><SimulationLabel /></div>
        <div className="team-record" key={active}><h3>{roles[active].title}</h3>
          {active === 0 ? <div className="team-intake"><img src="/assets/nota.webp" alt="Nota sintetis kedatangan tebu dari pemasok demo, berat bersih 1.250 kg" width="600" height="336" loading="lazy" /><div className="team-note-caption"><span>Nota kedatangan tebu</span><span>{data.receivedAt}</span></div><p>Menunggu peninjauan</p></div>
          : active === 1 ? <div className="team-review"><span className="status-badge">Menunggu tinjauan</span><dl>{[['Pemasok', data.supplier], ['Jenis tebu', data.caneType], ['Berat bersih', `${number(data.caneKg)} kg`], ['Kloter', data.lot]].map(([label, value]) => <div key={label}><dt>{label}</dt><dd>{value}</dd></div>)}</dl><p>Draf OCR perlu diperiksa sebelum disahkan.</p></div>
          : <div className="team-owner"><div className="team-output"><span>Hasil gula · Grade {data.grade}</span><strong>{data.sugarKg}<small> kg</small></strong></div><table aria-label="Nilai dan biaya produksi"><tbody>{[['Nilai produksi', data.value], ['Biaya', data.cost], ['Margin produksi', data.margin]].map(([label, value]) => <tr key={label}><th scope="row">{label}</th><td>{rupiah(Number(value))}</td></tr>)}</tbody></table><p>Margin produksi bukan laba bersih usaha.</p></div>}
        </div>
      </div>
    </div>
  </div></section>;
}

function About() {
  return <section id="tentang" className="section about-section"><div className="container about-grid"><div className="about-illustration"><ProductionIllustration /></div><div className="about-copy"><h2>Tentang SobatNira.</h2><p>SobatNira membantu pabrik gula merah tebu menghubungkan bahan baku, produksi, dan bukti pencatatan.</p><div className="tech-stack" aria-label="Arsitektur project"><span><strong>Flutter</strong>Aplikasi</span><span><strong>NestJS</strong>Aturan bisnis</span><span><strong>FastAPI</strong>AI & OCR</span><span><strong>PostgreSQL</strong>Data</span></div><a className="button button-secondary" href={repository} target="_blank" rel="noopener noreferrer"><Icon name="github" /> Jelajahi Project di GitHub</a></div></div></section>;
}

function Faq() {
  return <section className="section faq-section" id="faq"><div className="container faq-grid"><div className="faq-heading"><h2>Pertanyaan umum.</h2></div><div className="faq-list">{faqs.map(([question, answer]) => <details key={question}><summary>{question}<Icon name="plus" /></summary><p>{answer}</p></details>)}</div></div></section>;
}

function Closing({ onOpen }: { onOpen: OpenDialog }) {
  return <section className="closing-section"><div className="container closing-inner"><div className="closing-decoration" aria-hidden="true" /><div className="closing-copy"><h2><span className="reveal-line"><span>Kenali alur produksi</span></span><span className="reveal-line"><span>pabrikmu dengan</span></span><span className="reveal-line"><span>lebih jelas.</span></span></h2><Action onOpen={onOpen} className="button button-white" /></div><div className="closing-mascot"><img src="/assets/mascot.webp" alt="Maskot SobatNira menyambut pengunjung untuk mengenal produk" width="340" height="373" loading="lazy" decoding="async" /></div></div></section>;
}

function Footer() {
  return <footer className="site-footer"><div className="container"><div className="footer-top"><div><Brand /></div><nav aria-label="Navigasi footer"><a href="#produk">Produk</a><a href="#cara-kerja">Cara Kerja</a><a href="#untuk-tim">Untuk Tim</a><a href="#faq">FAQ</a><a href={repository} target="_blank" rel="noopener noreferrer">GitHub</a></nav></div><div className="footer-bottom"><span>© {new Date().getFullYear()} SobatNira</span><a href="#beranda">Kembali ke atas</a></div></div></footer>;
}

export default function App() {
  usePageMotion();
  const [activeProduct, setActiveProduct] = useState(0);
  function openProduct(index: number) {
    setActiveProduct(index);
    document.getElementById('produk')?.scrollIntoView({ behavior: 'instant' });
    requestAnimationFrame(() => document.getElementById(`tab-${productTabs[index].id}`)?.focus({ preventScroll: true }));
  }
  const [dialogKind, setDialogKind] = useState<CtaKind | null>(null);
  const dialog = useRef<HTMLDialogElement>(null);
  const trigger = useRef<HTMLElement | null>(null);
  const onOpen: OpenDialog = kind => { trigger.current = document.activeElement as HTMLElement; setDialogKind(kind); };
  useEffect(() => { if (dialogKind && !dialog.current?.open) dialog.current?.showModal(); }, [dialogKind]);
  function closeDialog() { dialog.current?.close(); }
  function keepDialogFocus(event: KeyboardEvent<HTMLDialogElement>) {
    if (event.key !== 'Tab') return;
    const buttons = event.currentTarget.querySelectorAll<HTMLButtonElement>('button');
    const first = buttons[0], last = buttons[buttons.length - 1];
    if (event.shiftKey && document.activeElement === first) { event.preventDefault(); last.focus(); }
    else if (!event.shiftKey && document.activeElement === last) { event.preventDefault(); first.focus(); }
  }
  function restoreFocus() {
    setDialogKind(null);
    const target = trigger.current?.getClientRects().length ? trigger.current : document.querySelector<HTMLButtonElement>('.menu-toggle');
    target?.focus({ preventScroll: true });
  }
  function showPreview() {
    closeDialog();
    requestAnimationFrame(() => {
      document.getElementById('produk')?.scrollIntoView({ behavior: 'instant' });
      document.getElementById('preview-title')?.focus({ preventScroll: true });
    });
  }
  return <><a className="skip-link" href="#main">Lewati ke konten utama</a><Header onOpen={onOpen} /><main id="main"><Hero onOpen={onOpen} /><ProductionRibbon /><Benefits onSelect={openProduct} /><Workflow /><ProductionStory /><ProductPreview active={activeProduct} setActive={setActiveProduct} /><Team /><About /><Faq /><Closing onOpen={onOpen} /></main><Footer />
    <dialog ref={dialog} className="cta-dialog" aria-labelledby="dialog-title" aria-describedby="dialog-description" onClose={restoreFocus} onKeyDown={keepDialogFocus} onClick={event => { if (event.target === event.currentTarget) closeDialog(); }}><div className="dialog-inner"><button className="icon-button dialog-close" aria-label="Tutup dialog" onClick={closeDialog} autoFocus><Icon name="close" /></button><span className="feature-icon blue"><Icon name="clock" /></span><h2 id="dialog-title">{dialogKind === 'app' ? 'Aplikasi segera hadir' : 'Demo segera hadir'}</h2><p id="dialog-description">{dialogKind === 'app' ? 'Aplikasi SobatNira sedang disiapkan. Sambil menunggu, kenali fiturnya lewat preview.' : 'Demo SobatNira sedang disiapkan. Sambil menunggu, jelajahi alur produksinya lewat preview.'}</p><button className="button button-primary" onClick={showPreview}>Lihat Preview</button></div></dialog>
  </>;
}
