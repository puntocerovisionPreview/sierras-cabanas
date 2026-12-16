const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const { chromium } = require('playwright-core');
const base = process.env.PREVIEW_URL || 'http://127.0.0.1:4173';
const chrome = process.env.CHROME_PATH || 'C:\\Program Files\\Google\\Chrome\\Application\\chrome.exe';

(async () => {
  fs.mkdirSync('.preview', { recursive: true });
  const browser = await chromium.launch({ executablePath: chrome, headless: true });
  const results = [];
  try {
    for (const width of [390, 768, 1440]) {
      const page = await browser.newPage({ viewport: { width, height: 1000 }, deviceScaleFactor: 1 });
      const errors = [], failures = [], mediaRequests = [];
      page.on('pageerror', (e) => errors.push(e.message));
      page.on('response', (r) => { if (r.status() >= 400) failures.push(r.url()); });
      page.on('request', (r) => { if (r.url().includes('.mp4')) mediaRequests.push(r.url()); });
      await page.goto(base, { waitUntil: 'networkidle' });
      await page.evaluate(() => document.fonts.ready);
      assert.equal(await page.evaluate(() => document.documentElement.scrollWidth), width, `Desborde a ${width}px`);
      assert.equal(await page.locator('.sc-hero').evaluate((el) => Math.round(el.getBoundingClientRect().width)), width, `Portada sin cubrir ${width}px`);
      assert.equal(mediaRequests.length, 0, 'Se descargaron videos sin interacción');
      assert.equal(await page.locator('h1').count(), 1);
      assert.equal(await page.locator('[data-slide].is-active').count(), 1);
      await page.screenshot({ path: `.preview/home-${width}.png` });
      await page.locator('[data-slide-to="2"]').click();
      assert.equal(await page.locator('#slide-current').innerText(), '03');
      await page.locator('#pause-slides').click();
      assert.equal(await page.locator('#pause-slides').getAttribute('aria-pressed'), 'true');
      if (width <= 800) {
        await page.locator('.sc-menu-toggle').click();
        assert.equal(await page.locator('.sc-menu-toggle').getAttribute('aria-expanded'), 'true');
        await page.locator('#navegacion a').first().click();
        assert.equal(await page.locator('.sc-menu-toggle').getAttribute('aria-expanded'), 'false');
      }
      await page.locator('[data-gallery]').first().click();
      assert.equal(await page.locator('#photo-dialog').evaluate((e) => e.open), true);
      await page.keyboard.press('ArrowRight');
      assert.equal(await page.locator('#lightbox-count').innerText(), '2 / 6');
      await page.keyboard.press('Escape');
      assert.equal(await page.locator('#photo-dialog').evaluate((e) => e.open), false);
      const firstCard=page.locator('[data-unit="unidad-1"]');
      assert.equal(await firstCard.locator('.sc-inline-stay').isVisible(),false);
      await firstCard.locator('[data-open-stay]').click();
      assert.equal(await firstCard.locator('[data-open-stay]').getAttribute('aria-expanded'),'true');
      if(width<=760){assert.equal(await page.locator('#unit-dialog').getAttribute('data-mobile-step'),'overview');await page.locator('#unit-mobile-action').click();assert.equal(await page.locator('#unit-modal-planner .sc-calendar').isVisible(),true);await page.locator('#unit-modal-planner [name=children]').evaluate(e=>{e.value='2';e.dispatchEvent(new Event('input',{bubbles:true}));});}else await page.locator('#unit-modal-planner [name=children]').fill('2');
      assert.equal(await page.locator('#unit-modal-planner [name=ages]').evaluate(e=>e.required),true);await page.locator('#close-unit').click();assert.equal(await firstCard.locator('.sc-inline-stay').isVisible(),false);
      assert.equal(await page.locator('.sc-calendar').count(),7);
      assert.equal(await page.locator('#stay-form').count(),0);
      assert.equal(await page.locator('.sc-unit-card').count(), 7);
      await page.locator('#unidad-1 [data-open-stay]').click();
      assert.equal(await page.locator('#unit-dialog').evaluate(e=>e.open),true);
      assert.equal(await page.locator('#unit-dialog-title').innerText(),'Cabaña 1');
      await page.locator('#close-unit').click();
      await page.evaluate(() => { for (const img of document.images) if (img.hasAttribute('src')) img.loading = 'eager'; });
      await page.waitForFunction(() => [...document.images].every((i) => !i.hasAttribute('src') || i.complete));
      assert.deepEqual(await page.evaluate(() => [...document.images].filter((i) => i.hasAttribute('src') && !i.naturalWidth).map((i) => i.src)), []);
      await page.evaluate(() => window.scrollTo({ top: 0, behavior: 'instant' }));
      await page.screenshot({ path: `.preview/full-home-${width}.png`, fullPage: true });
      if (width === 1440) {
        for (const name of ['sauce', 'molle', 'algarrobo', 'complejo', 'espacios']) {
          await page.locator(`[data-select-video="video-${name}"]`).click();
          await page.locator(`[data-play-video="video-${name}"]`).click();
          await page.waitForFunction((id) => { const v = document.getElementById(id); return v.readyState >= 2 && v.videoWidth > 0; }, `video-${name}`);
          const meta = await page.locator(`#video-${name}`).evaluate((v) => ({ width:v.videoWidth, height:v.videoHeight, duration:v.duration, muted:v.muted }));
          assert.equal(meta.width, 720); assert.equal(meta.height, 1280); assert.ok(meta.duration > 15); assert.equal(meta.muted, true);
          assert.ok(await page.locator('video').evaluateAll((vs) => vs.filter((v) => !v.paused).length) <= 1);
          results.push({ video:name, ...meta });
        }

      }
      assert.deepEqual(errors, []); assert.deepEqual(failures, []);
      results.push({ viewport:width, horizontalOverflow:false, menu:true, gallery:true, form:true, videoLazyLoading:true, consoleErrors:errors.length });
      await page.close();
    }
    for (const width of [320, 1920, 2720]) {
      const wide = await browser.newPage({ viewport:{ width, height:1000 } });
      await wide.goto(base);
      const dimensions = await wide.locator('.sc-hero').evaluate((el) => ({ width:Math.round(el.getBoundingClientRect().width), left:el.getBoundingClientRect().left, viewport:innerWidth, document:document.documentElement.scrollWidth }));
      assert.equal(dimensions.width, width); assert.equal(dimensions.left, 0); assert.equal(dimensions.document, width);
      if (width === 2720) await wide.screenshot({ path:'.preview/home-ancho-corregido.png' });
      results.push({ viewport:width, heroFullWidth:true, horizontalOverflow:false });
      await wide.close();
    }
    const reduced = await browser.newPage({ reducedMotion:'reduce', viewport:{ width:390, height:844 } });
    await reduced.goto(base);
    assert.equal(await reduced.locator('#pause-slides').getAttribute('aria-pressed'), 'true');
    assert.equal(await reduced.locator('[data-slide="0"]').evaluate((e) => getComputedStyle(e).transitionDuration), '0s');
    results.push({ reducedMotion:true });
    await reduced.close();
    const auto = await browser.newPage({ viewport:{ width:1440, height:900 } });
    await auto.goto(base);
    await auto.waitForFunction(() => document.querySelector('#slide-current').textContent === '02', { timeout:13000 });
    results.push({ automaticSlideshow:true });
    await auto.close();
    fs.writeFileSync('.preview/verification.json', JSON.stringify({ checkedAt:new Date().toISOString(), results }, null, 2));
    console.log(JSON.stringify(results, null, 2));
  } finally { await browser.close(); }
})().catch((error) => { console.error(error); process.exitCode = 1; });
