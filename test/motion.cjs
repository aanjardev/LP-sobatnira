// Check browser nyata. TEST_URL dan CHROME_PATH opsional; tanpa dependency runtime baru.
const assert = require('node:assert/strict');
const { homedir } = require('node:os');
const { join } = require('node:path');
const { pathToFileURL } = require('node:url');
(async () => {
  const { chromium } = await import('playwright').catch(() => import(pathToFileURL(join(homedir(), '.cache/codex-runtimes/codex-primary-runtime/dependencies/node/node_modules/playwright/index.mjs')).href));
  const browser = await chromium.launch({ executablePath: process.env.CHROME_PATH || '/opt/google/chrome/chrome', args: ['--disable-gpu', '--no-zygote'] });
  try {
    const context = await browser.newContext({ viewport: { width: 1440, height: 1000 }, reducedMotion: 'no-preference' });
    await context.addInitScript(() => {
      window.entranceRuns = [];
      const animate = Element.prototype.animate;
      Element.prototype.animate = function (...args) {
        window.entranceRuns.push(this);
        return animate.apply(this, args);
      };
    });
    const page = await context.newPage();
    const errors = [];
    page.on('pageerror', error => errors.push(error.message));
    await page.goto(process.env.TEST_URL || 'http://127.0.0.1:5173/');
    await page.waitForSelector('.is-scrubbing');
    await page.waitForFunction(() => window.entranceRuns.includes(document.querySelector('.hero-copy h1')));
    const headlineHeight = await page.locator('h1').evaluate(el => el.offsetHeight);
    await page.waitForFunction(() => [...document.querySelectorAll('.hero .reveal-line > span')].every(el => window.entranceRuns.includes(el) && el.getAnimations().length === 0));
    assert.equal(await page.locator('h1').evaluate(el => el.offsetHeight), headlineHeight, 'Reveal per baris mempertahankan tinggi headline');
    assert.equal(await page.locator('.faq-heading').evaluate(el => el.getAnimations().length), 0, 'Section bawah tidak ditahan dengan animasi paused');
    assert.equal(await page.locator('.product-tabs').evaluate(el => getComputedStyle(el).opacity), '1', 'Konten tetap terlihat sebelum pemicu animasi');
    await page.evaluate(() => document.getElementById('tab-nota').focus({ preventScroll: true }));
    assert.equal(await page.locator('.product-tabs').evaluate(el => getComputedStyle(el).opacity), '1', 'Fokus keyboard langsung menampilkan kontrol');
    for (const selector of ['.header-inner', '.hero-copy h1', '.ribbon-inner li', '.benefits .section-heading', '.workflow-heading', '.production-story > .section-heading', '.product-section .section-heading', '.team-section .section-heading', '.about-illustration', '.faq-heading', '.closing-copy h2', '.footer-top > div']) {
      await page.locator(selector).first().evaluate(el => el.scrollIntoView({ behavior: 'instant', block: 'center' }));
      await page.waitForFunction(selector => window.entranceRuns.includes(document.querySelector(selector)), selector);
    }
    await page.locator('.benefits .section-heading').evaluate(el => el.scrollIntoView({ behavior: 'instant', block: 'center' }));
    await page.waitForTimeout(150);
    assert.equal(await page.evaluate(() => window.entranceRuns.filter(el => el === document.querySelector('.benefits .section-heading')).length), 1, 'Animasi masuk tidak berulang saat kembali ke section');
    await page.emulateMedia({ reducedMotion: 'reduce' });
    await page.waitForFunction(() => document.getAnimations().length === 0);
    assert.equal(await page.locator('.faq-heading').evaluate(el => getComputedStyle(el).opacity), '1', 'Reduced motion menampilkan konten tanpa menunggu animasi');
    await page.emulateMedia({ reducedMotion: 'no-preference' });
    await page.goto(process.env.TEST_URL || 'http://127.0.0.1:5173/');
    await page.waitForSelector('.is-scrubbing');
    assert.match(await page.locator('h1').innerText(), /Dari nota produksi/);
    for (const selector of ['.hero-visual', '.dashboard', '.benefits', '.workflow', '.product-section', '.team-section', '.about-section', '.faq-section', '.closing-section']) assert.equal(await page.locator(selector).count(), 1, `Bagian lama tetap ada: ${selector}`);
    assert.equal(await page.getByRole('button', { name: 'Nilai produksi Rp500.000', exact: true }).count(), 1, 'Nama grafik mengikuti label dan angka yang tampil');
    const chartBar = page.locator('.dashboard .chart-column').nth(1);
    await chartBar.click();
    assert.equal(await chartBar.getAttribute('aria-pressed'), 'true');
    await chartBar.focus();
    await page.keyboard.press('Enter');
    assert.equal(await chartBar.getAttribute('aria-pressed'), 'false', 'Grafik merespons keyboard');
    const dashboard = page.locator('.dashboard-wrapper');
    const atRest = await dashboard.evaluate(el => getComputedStyle(el).transform);
    const surface = await page.locator('.hero-visual').boundingBox();
    await page.mouse.move(surface.x + surface.width * .8, surface.y + surface.height * .3);
    await page.waitForTimeout(450);
    assert.notEqual(await dashboard.evaluate(el => getComputedStyle(el).transform), atRest, 'Hero merespons pointer');
    const gear = page.locator('.production-gear');
    const restingGear = await gear.evaluate(el => getComputedStyle(el).transform);
    await page.locator('.about-illustration').scrollIntoViewIfNeeded();
    await page.waitForFunction(before => getComputedStyle(document.querySelector('.production-gear')).transform !== before, restingGear);
    assert.equal(await page.locator('.about-illustration img').count(), 0, 'Ilustrasi SVG menggantikan gambar lama');
    const featureTabs = page.getByRole('tablist', { name: 'Preview fitur SobatNira' }).getByRole('tab');
    for (const [title, index] of [['Satukan catatan produksi', 0], ['Telusuri asal setiap hasil', 1], ['Pahami kinerja pabrik', 2]]) {
      await page.getByRole('button', { name: title, exact: true }).click();
      assert.equal(await featureTabs.nth(index).getAttribute('aria-selected'), 'true', 'Manfaat membuka fitur terkait');
      assert.ok(await page.locator('#produk').evaluate(el => Math.abs(el.getBoundingClientRect().top - parseFloat(getComputedStyle(document.documentElement).scrollPaddingTop)) < 2), 'Klik manfaat langsung menuju fitur tanpa menggulir melewati animasi produksi');
      await page.waitForFunction(id => document.activeElement?.id === id, await featureTabs.nth(index).getAttribute('id'));
    }
    const waitForNavigation = async id => {
      await page.waitForFunction(id => {
        const root = document.documentElement;
        return !root.hasAttribute('data-section-navigation') && Math.abs(document.getElementById(id).getBoundingClientRect().top - parseFloat(getComputedStyle(root).scrollPaddingTop)) < 2;
      }, id);
    };
    await page.evaluate(() => {
      scrollTo({ top: 0, behavior: 'instant' });
      window.navigationSamples = [];
      addEventListener('scroll', () => {
        if (document.documentElement.hasAttribute('data-section-navigation')) window.navigationSamples.push({ y: scrollY, progress: document.querySelector('.story-scene').style.getPropertyValue('--p') });
      });
    });
    await page.waitForFunction(() => document.querySelector('.story-scene').style.getPropertyValue('--p') === '0');
    for (const [label, id] of [['Produk', 'produk'], ['Untuk Tim', 'untuk-tim'], ['Tentang Project', 'tentang'], ['Cara Kerja', 'cara-kerja']]) {
      await page.getByRole('navigation', { name: 'Navigasi utama' }).getByRole('link', { name: label, exact: true }).click();
      assert.equal(new URL(page.url()).hash, `#${id}`);
      await waitForNavigation(id);
      if (id === 'produk') {
        const samples = await page.evaluate(() => window.navigationSamples);
        assert.ok(new Set(samples.map(sample => sample.y)).size > 3, 'Navigasi bergerak halus melalui beberapa posisi scroll');
        assert.deepEqual([...new Set(samples.map(sample => sample.progress))], ['0'], 'Alur produksi tetap diam saat navigasi melewatinya');
      }
    }
    await page.getByRole('navigation', { name: 'Navigasi utama' }).getByRole('link', { name: 'Cara Kerja', exact: true }).click();
    await waitForNavigation('cara-kerja');
    await page.getByRole('navigation', { name: 'Navigasi utama' }).getByRole('link', { name: 'Produk', exact: true }).click();
    await page.mouse.wheel(0, 120);
    await page.waitForFunction(() => !document.documentElement.hasAttribute('data-section-navigation'));
    const roleTabs = page.getByRole('tablist', { name: 'Peran tim produksi' }).getByRole('tab');
    await roleTabs.first().click();
    assert.equal(await page.locator('.team-intake img').isVisible(), true);
    const workspaceHeight = await page.locator('.team-workspace').evaluate(el => el.getBoundingClientRect().height);
    await roleTabs.nth(1).click();
    assert.equal(await roleTabs.nth(1).getAttribute('aria-selected'), 'true');
    assert.equal(await page.locator('.team-review .status-badge').innerText(), 'Menunggu tinjauan');
    await roleTabs.first().focus();
    await page.keyboard.press('End');
    assert.equal(await roleTabs.last().getAttribute('aria-selected'), 'true');
    assert.match(await page.locator('.team-owner table').innerText(), /Rp375.000/);
    assert.equal(await page.locator('.team-workspace').evaluate(el => el.getBoundingClientRect().height), workspaceHeight, 'Panel tetap stabil saat ganti peran');
    await page.keyboard.press('Home');
    assert.equal(await page.locator('.team-intake img').isVisible(), true);
    for (const [label, heading] of [['Coba Demo', 'Demo segera hadir'], ['Buka Aplikasi', 'Aplikasi segera hadir']]) {
      const cta = page.getByRole('button', { name: label, exact: true }).first();
      await cta.click();
      assert.equal(await page.locator('.cta-dialog h2').innerText(), heading);
      await page.keyboard.press('Escape');
      await page.waitForFunction(() => !document.querySelector('.cta-dialog').open);
      assert.equal(await cta.evaluate(el => el === document.activeElement), true);
    }
    assert.equal(await page.getByText('Data simulasi. Kontak demo belum diaktifkan.', { exact: true }).count(), 0);
    assert.equal(await page.getByRole('button', { name: 'Minta Demo', exact: true }).count(), 0);
    const faq = page.locator('.faq-list details').first();
    await faq.locator('summary').click();
    assert.equal(await faq.evaluate(el => el.open), true);
    await page.keyboard.press('Enter');
    assert.equal(await faq.evaluate(el => el.open), false);
    for (const [index, stage] of [[0, '0'], [1, '1'], [2, '1'], [3, '3']]) {
      await page.locator('.workflow-step').nth(index).click();
      await page.waitForFunction(value => document.querySelector('.story-scene').dataset.stage === value, stage);
      await page.waitForTimeout(600);
    }
    assert.ok(await page.evaluate(() => +getComputedStyle(document.documentElement).getPropertyValue('--page-progress')) > 0);
    assert.equal(await page.getByText('Ilustrasi antarmuka', { exact: true }).count(), 0);
    assert.equal(await page.getByText('Satu kloter · Satu batch contoh', { exact: true }).count(), 0);
    const scene = page.locator('.story-scene');
    const scrubTo = async fraction => {
      await page.evaluate(f => {
        const section = document.querySelector('.story-section'), sticky = document.querySelector('.story-sticky');
        scrollTo({top: scrollY + section.getBoundingClientRect().top - 88 + (section.offsetHeight - sticky.offsetHeight) * f, behavior: 'instant'});
      }, fraction);
      await page.waitForFunction(f => Math.abs(Number(document.querySelector('.story-scene').style.getPropertyValue('--p')) - f * 3) < .015, fraction);
    };
    for (const [fraction, stage] of [[0, '0'], [1/3, '1'], [2/3, '2'], [1, '3'], [1/3, '1'], [0, '0']]) {
      await scrubTo(fraction);
      assert.equal(await scene.getAttribute('data-stage'), stage, 'Tahap mengikuti scroll maju dan mundur');
    }
    await scrubTo(0);
    const note = page.getByRole('button', { name: 'Perbesar foto nota', exact: true });
    await note.click();
    assert.equal(await page.getByRole('dialog', { name: 'Foto nota kedatangan tebu' }).isVisible(), true);
    await page.keyboard.press('Escape');
    await page.waitForFunction(() => !document.querySelector('.story-note-dialog').open);
    assert.equal(await note.evaluate(el => document.activeElement === el), true, 'Fokus kembali ke nota setelah zoom');
    await scrubTo(2/3);
    await page.locator('.trace-remainder').click();
    assert.equal(await page.locator('.trace-remainder').getAttribute('aria-pressed'), 'true');
    assert.match(await page.locator('.trace-detail').innerText(), /50 L.*belum digunakan/);
    await page.locator('.trace-batch').click();
    assert.match(await page.locator('.trace-detail').innerText(), /40 L.*BATCH-A01/);
    await scrubTo(1);
    await page.getByRole('button', { name: 'Telusuri sumber laporan' }).click();
    await page.waitForFunction(() => document.querySelector('.story-scene').dataset.stage === '2');
    const timeline = page.getByRole('slider', { name: 'Jelajahi alur produksi' });
    await timeline.focus();
    await page.keyboard.press('Home');
    await page.waitForFunction(() => document.querySelector('.story-scene').dataset.stage === '0');
    await page.keyboard.press('End');
    await page.waitForFunction(() => document.querySelector('.story-scene').dataset.stage === '3');
    const box = await timeline.boundingBox();
    await page.mouse.move(box.x + box.width * .2, box.y + box.height / 2);
    await page.mouse.down();
    await page.mouse.move(box.x + box.width * .65, box.y + box.height / 2, { steps: 8 });
    await page.mouse.up();
    assert.ok(await timeline.evaluate(el => el.valueAsNumber) > 1.7 && await timeline.evaluate(el => el.valueAsNumber) < 2.2, 'Slider merespons drag');
    await scrubTo(.16);
    assert.ok(await page.locator('.extraction-flow').evaluate(el => +getComputedStyle(el).opacity) > .8, 'Ekstraksi data terlihat di tengah perpindahan');
    const transform = await page.locator('.shared-paper').evaluate(el => getComputedStyle(el).transform);
    await scrubTo(1/3);
    assert.notEqual(await page.locator('.shared-paper').evaluate(el => getComputedStyle(el).transform), transform, 'Dokumen yang sama berpindah posisi');
    const stages = page.getByRole('tablist', { name: 'Tahap pencatatan' }).getByRole('tab');
    await stages.first().focus();
    await page.keyboard.press('End');
    await page.waitForFunction(() => document.querySelector('.story-scene').dataset.stage === '3');
    assert.equal(await page.locator('.story-motion-toggle').count(), 0);
    await page.emulateMedia({ reducedMotion: 'reduce' });
    await page.waitForSelector('.motion-off');
    await page.waitForFunction(() => !document.querySelector('.is-scrubbing'));
    await stages.nth(1).click();
    assert.equal(await scene.getAttribute('data-stage'), '1');
    assert.equal(await scene.evaluate(el => el.style.getPropertyValue('--p')), '1', 'Reduced motion memilih tahap tanpa tween');
    await stages.first().focus();
    await page.keyboard.press('End');
    assert.equal(await scene.getAttribute('data-stage'), '3');
    await page.waitForFunction(() => document.getAnimations().length === 0);
    assert.equal(await gear.evaluate(el => getComputedStyle(el).transform), 'none', 'Reduced motion menghentikan gerak mesin');
    await page.getByRole('navigation', { name: 'Navigasi utama' }).getByRole('link', { name: 'Produk', exact: true }).click();
    assert.ok(await page.locator('#produk').evaluate(el => Math.abs(el.getBoundingClientRect().top - parseFloat(getComputedStyle(document.documentElement).scrollPaddingTop)) < 2), 'Reduced motion tetap langsung menuju tujuan');
    await page.setViewportSize({ width: 360, height: 800 });
    await page.emulateMedia({ reducedMotion: 'no-preference' });
    await stages.first().click();
    await page.waitForTimeout(700);
    assert.equal(await scene.getAttribute('data-stage'), '0');
    assert.equal(await page.locator('.is-scrubbing').count(), 0, 'Mobile memakai kontrol manual, tanpa pinning');
    await stages.nth(2).click();
    await page.waitForTimeout(700);
    assert.equal(await scene.getAttribute('data-stage'), '2');
    assert.equal(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth), true);
    await roleTabs.last().click();
    assert.equal(await page.locator('.team-owner table').isVisible(), true);
    assert.equal(await page.locator('.team-workspace').evaluate(el => el.scrollHeight <= el.clientHeight + 2), true, 'Panel peran mobile tidak memotong isinya');
    await page.getByRole('button', { name: 'Buka menu', exact: true }).click();
    await page.getByRole('navigation', { name: 'Navigasi utama' }).getByRole('link', { name: 'Produk', exact: true }).click();
    assert.equal(await page.getByRole('button', { name: 'Buka menu', exact: true }).getAttribute('aria-expanded'), 'false');
    await waitForNavigation('produk');
    await featureTabs.first().focus();
    await page.keyboard.press('End');
    assert.equal(await featureTabs.last().getAttribute('aria-selected'), 'true', 'Tab fitur tetap mendukung keyboard');
    await page.locator('.brand').first().click();
    assert.equal(await page.locator('.dashboard-sidebar').isVisible(), false, 'Dashboard HP memprioritaskan data');
    assert.equal(await page.locator('.dashboard-metrics>div').nth(2).isVisible(), false);
    assert.ok(await page.locator('.dashboard-metrics strong').first().evaluate(el => parseFloat(getComputedStyle(el).fontSize)) >= 18, 'Angka produksi HP terbaca');
    assert.equal(await page.locator('.dashboard .bar-amount').last().evaluate(el => getComputedStyle(el).opacity), '1', 'Nilai grafik HP terlihat tanpa hover');

    const recovery = await context.newPage();
    recovery.on('pageerror', error => errors.push(error.message));
    const entranceContent = '.hero-copy h1, .hero .reveal-line > span, .hero-visual, .benefit-card, .workflow-heading, .workflow-icon, .story-scene, .product-tabs, .product-copy, .product-visual, .team-roles, .team-workspace, .about-illustration, .art-part, .faq-heading, .faq-list details, .closing-copy h2, .closing-mascot';
    const hiddenContent = () => recovery.locator(entranceContent).evaluateAll(nodes => nodes.filter(node => {
      const style = getComputedStyle(node);
      return Number(style.opacity) < .99 || style.clipPath !== 'none' || node.getAnimations().some(animation => animation.playState === 'paused');
    }).map(node => node.className));
    for (const width of [360, 1440]) {
      await recovery.setViewportSize({ width, height: 1000 });
      await recovery.goto(process.env.TEST_URL || 'http://127.0.0.1:5173/');
      await recovery.evaluate(async () => {
        const sections = [...document.querySelectorAll('main > section > .container, .story-sticky, .footer-top')];
        for (const section of [...sections, ...sections.toReversed(), ...sections]) {
          section.scrollIntoView({ behavior: 'instant', block: 'center' });
          await new Promise(resolve => requestAnimationFrame(() => requestAnimationFrame(resolve)));
        }
      });
      await recovery.waitForTimeout(2200);
      assert.deepEqual(await hiddenContent(), [], `Scroll cepat bolak-balik tidak meninggalkan konten tersembunyi (${width}px)`);
    }
    // A delayed or missed observer callback must leave readable content.
    await recovery.addInitScript(() => {
      const Observer = window.IntersectionObserver;
      window.IntersectionObserver = class extends Observer {
        constructor(_callback, options) { super(() => {}, options); }
      };
    });
    await recovery.reload();
    assert.deepEqual(await hiddenContent(), [], 'Konten tetap tampil ketika pemicu IntersectionObserver tidak datang');
    await recovery.close();
    assert.deepEqual(errors, []);
    console.log('PASS: animasi masuk seluruh section, scroll cepat bolak-balik, konten terlihat saat observer tidak memicu, fokus tanpa menunggu animasi, grafik/pointer hero, ilustrasi mesin mengikuti scroll, navigasi manfaat dan langkah kerja, serah-terima catatan antarperan, CTA segera hadir, FAQ, scroll, timeline, zoom nota/fokus, alokasi nira, sumber laporan, keyboard, reduced motion, mobile.');
  } finally { await browser.close(); }
})().catch(error => { console.error(error); process.exitCode = 1; });
