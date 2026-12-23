import { chromium } from 'playwright-core';
import AxeBuilder from '@axe-core/playwright';
import assert from 'node:assert/strict';
import { createServer } from 'node:http';
import { readFile, mkdir } from 'node:fs/promises';
import sharp from 'sharp';

const output = '.qa';
await mkdir(output, { recursive: true });
const mime = { html:'text/html; charset=utf-8', css:'text/css', js:'text/javascript', woff2:'font/woff2', svg:'image/svg+xml', webp:'image/webp', jpg:'image/jpeg' };
const server = createServer(async (req, res) => {
  try {
    const file = req.url === '/' ? '/index.html' : req.url;
    if (!/^\/(?:_astro\/)?[\w.-]+$/.test(file)) throw new Error('invalid path');
    const body = await readFile('dist' + file);
    res.writeHead(200, {'Content-Type': mime[file.split('.').pop()]});
    res.end(body);
  } catch { res.writeHead(404).end() }
});
await new Promise(resolve => server.listen(0, '127.0.0.1', resolve));
const site = 'http://127.0.0.1:' + server.address().port;
const errors = [];
let browser;
try {
  browser = await chromium.launch(process.env.CHROME_PATH ? { executablePath: process.env.CHROME_PATH } : { channel: 'chrome' });
  for (const [width, height] of [[1440,900],[390,844],[320,640],[768,1024],[820,1180],[1024,768],[1280,720],[1920,1080],[740,900],[741,900],[360,800]]) {
    const context = await browser.newContext({ viewport: {width, height}, reducedMotion: 'reduce', locale: 'pt-BR', hasTouch: width < 900 });
    const page = await context.newPage();
    page.setDefaultTimeout(4500);
    page.on('pageerror', err => errors.push(err.message));
    page.on('response', response => { if (!response.ok()) errors.push(response.url()) });
    page.on('request', req => { if (req.method() !== 'GET' || !req.url().startsWith(site)) errors.push(req.url()) });
    await page.goto(site);
    await page.evaluate(async () => {
      await document.fonts.ready;
      await Promise.all([...document.images].map(img => { img.loading = 'eager'; return img.decode() }));
    });
    const report = await page.evaluate(() => ({
      overflow: document.documentElement.scrollWidth - innerWidth,
      links: [...document.links].filter(a => !a.hash || !document.getElementById(a.hash.slice(1))).map(a => a.href),
      title: document.querySelector('h1').innerText.replace(/\s+/g,' '),
      lines: [...document.querySelectorAll('h1 span')].map(el => Math.round(el.clientHeight / parseFloat(getComputedStyle(el).lineHeight))),
      images: [...document.querySelectorAll('main img')].every(i => !!i.alt && i.naturalWidth > 0 && i.clientWidth > 0),
      motion: document.getAnimations().length,
    }));
    console.log(width, report.overflow, report.lines);
    assert.equal(report.overflow, 0);
    assert.equal(report.images, true);
    assert.equal(report.motion, 0);
    assert.deepEqual(report.links, []);
    assert.equal(report.title, 'Cuidar do seu sorriso é cuidar de você.');
    assert.deepEqual(report.lines,[1,1,1]);
    // Force rasterization of offscreen, overflow-clipped photographs before full-page capture.
    await page.evaluate(async () => {
      for (const section of document.querySelectorAll('main > section')) {
        section.scrollIntoView({ behavior: 'instant' });
        await new Promise(resolve => requestAnimationFrame(() => requestAnimationFrame(resolve)));
      }
      scrollTo(0,0);
    });
    const shot = await page.screenshot({ fullPage: true, path: output+'/'+width+'.png' });
    await sharp(shot).resize({width: Math.min(width,750)}).jpeg({quality:85}).toFile(output+'/'+width+'.jpg');
    await page.screenshot({path: output+'/top-'+width+'.jpg',quality:90});
    if ([1440,390,320].includes(width)) {
      async function checkA11y(part) {
        const { violations } = await new AxeBuilder({page}).withTags(['wcag2a','wcag2aa','wcag21a','wcag21aa','wcag22aa']).analyze();
        for (const v of violations) errors.push([width,part,v.id,v.nodes.map(n => [n.target,n.failureSummary])]);
      }
      await checkA11y('home');
      await page.keyboard.press('Tab');
      assert.equal(await page.locator('.skip-link').evaluate(el => el === document.activeElement),true);
      if (width < 930) {
        await page.click('.menu');
        await page.screenshot({path:output+'/menu-'+width+'.png'});
        await checkA11y('menu');
        await page.keyboard.press('Escape');
        await page.click('.menu');
      }
      await page.click('#navigation [href="#tratamentos"]');
      assert.equal(new URL(page.url()).hash, '#tratamentos');
      for (const row of await page.locator('summary').all()) {
        await row.click();
        assert(await row.evaluate(el => el.parentElement.open));
        assert(await page.evaluate(() => document.documentElement.scrollWidth === innerWidth));
        await row.click();
      }
      await page.locator('[data-photo]').first().click();
      await page.waitForSelector('#viewer[open] img');
      await page.keyboard.press('ArrowLeft');
      assert.match(await page.getAttribute('#viewer img','alt'), /Corredor/);
      await page.click('[data-step="1"]');
      assert.match(await page.getAttribute('#viewer img','alt'), /Recepção/);
      await page.screenshot({path:output+'/gallery-'+width+'.png'});
      await checkA11y('gallery');
      await page.keyboard.press('Escape');
      await page.click('.intro [data-book]');
      await page.screenshot({path:output+'/booking-'+width+'.png'});
      await checkA11y('booking');
      await page.click('form button');
      assert(await page.locator('#booking form').isVisible());
      await page.check('input[value="Terça"]');
      await page.check('input[value="Tarde"]');
      await page.click('form button');
      assert.match(await page.innerText('blockquote'),/terça-feira à tarde/);
      await page.click('[data-edit]');
      assert(await page.locator('input[value="Terça"]').isChecked());
      await page.keyboard.press('Escape');
      await page.click('#contato [data-book]');
      assert.equal(await page.locator('input:checked').count(),0);
      await page.click('#booking [data-close]');
      await page.click('[data-privacy]');
      await page.click('#privacy [data-close]');
      await page.click('.footer-top > .circle');
      assert.equal(await page.evaluate(() => scrollY),0);
    }
    await context.close();
  }
  const page = await browser.newPage({viewport:{width:1366,height:768},reducedMotion:'no-preference'});
  page.on('pageerror', e => errors.push(e.message));
  await page.goto(site);
  await page.waitForFunction(() => document.querySelector('.portrait .parallax').style.transform);
  await page.waitForTimeout(1300);
  await page.screenshot({path:output+'/motion.jpg',quality:90});
  for (let i = 0; i < 16; i++) {
    await page.keyboard.press('Tab');
    await page.waitForTimeout(60);
    assert(await page.evaluate(() => {
      const rect = document.activeElement.getBoundingClientRect();
      return rect.bottom > 0 && rect.top < innerHeight && rect.width > 0;
    }), 'Offscreen keyboard focus at tab ' + (i + 1));
  }
  for (const id of ['clinica','tratamentos','ambientes','atendimento','duvidas','contato']) {
    await page.locator('#'+id).evaluate(el => el.scrollIntoView({behavior:'instant'}));
    await page.waitForTimeout(1150);
    assert(await page.locator('#'+id+' .photo').evaluateAll(photos => photos.every(p => getComputedStyle(p).opacity === '1')));
  }
  await page.emulateMedia({reducedMotion:'reduce'});
  await page.waitForFunction(() => !document.querySelector('.portrait .parallax').style.transform);
  assert.deepEqual(errors,[]);
  console.log('OK • 11 viewports, links, images, keyboard, dialogs, disclosures, motion and automated accessibility checks.');
} finally {
  await browser?.close();
  server.close();
}
