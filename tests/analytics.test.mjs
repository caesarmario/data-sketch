import assert from 'node:assert/strict';
import test from 'node:test';
import vm from 'node:vm';
import fs from 'node:fs';
import { initializeAnalytics, renderAnalytics } from '../analytics.mjs';
import { siteConfig } from '../site.config.mjs';
import { renderHead, renderNotFound } from '../scripts/seo.mjs';
import { routeManifest } from '../site.routes.mjs';

const policy = { ...siteConfig.analytics, paths: routeManifest.map(route => route.path) };
const production = `https://${policy.hostname}`;
const [linkedin, newsletter] = policy.lessonCampaigns;
const search = campaign => `?utm_source=${campaign.source}&utm_medium=${campaign.medium}&utm_campaign=lesson-discovery&utm_content=${campaign.content}`;
function harness(hostname = policy.hostname, pathname = '/newsletter?email=private@example.test#token') {
  const scripts = [];
  const listeners = new Map();
  const view = { location: { hostname, origin: `https://${hostname}`, href: `https://${hostname}${pathname}` } };
  const doc = {
    addEventListener(type, listener) { assert.ok(!listeners.has(type)); listeners.set(type, listener); },
    querySelector: query => scripts.find(script => query === `script[src="${script.src}"]`),
    createElement: () => ({ attributes: {}, setAttribute(key, value) { this.attributes[key] = value; } }),
    head: { appendChild: script => scripts.push(script) },
  };
  return { view, doc, scripts, listeners };
}

test('production loads each dedicated tracker once, using deferred classic scripts', () => {
  const h = harness(); initializeAnalytics(policy, h.view, h.doc); initializeAnalytics(policy, h.view, h.doc);
  assert.equal(h.scripts.length, 2);
  const [umami, cloudflare] = h.scripts;
  assert.equal(umami.src, 'https://cloud.umami.is/script.js');
  assert.equal(umami.attributes['data-website-id'], 'daf49df6-d97c-46a5-adc4-596b58be9260');
  assert.equal(umami.attributes['data-domains'], policy.hostname);
  assert.equal(umami.attributes['data-exclude-search'], undefined);
  assert.equal(umami.attributes['data-exclude-hash'], 'true');
  assert.equal(umami.attributes['data-before-send'], 'dataSketchBeforeSend');
  assert.equal(cloudflare.src, 'https://static.cloudflareinsights.com/beacon.min.js');
  assert.equal(JSON.parse(cloudflare.attributes['data-cf-beacon']).token, 'bcab4397f11c4bb69df934e6a7c39b9c');
  for (const script of h.scripts) { assert.equal(script.defer, true); assert.equal(script.type, undefined); }
});

test('localhost, previews and the portfolio never start these trackers', () => {
  for (const host of ['localhost','127.0.0.1','caesarmar.io','preview--data-sketch.netlify.app']) {
    const h = harness(host); initializeAnalytics(policy, h.view, h.doc);
    assert.equal(h.scripts.length, 0); assert.equal(h.view.dataSketchBeforeSend, undefined);
    assert.equal(h.listeners.size, 0);
  }
});

test('an existing injected tracker is not appended a second time', () => {
  const h = harness(); h.scripts.push({ src: 'https://static.cloudflareinsights.com/beacon.min.js' });
  initializeAnalytics(policy, h.view, h.doc); assert.equal(h.scripts.length, 2);
});

test('the callback strips query/hash, external referrer path, and unneeded fields', () => {
  const h = harness(); initializeAnalytics(policy, h.view, h.doc);
  const input = { website: policy.umamiWebsiteId, eventId: 'page-id', timestamp: 123,
    url: h.view.location.href, referrer: 'https://example.test/article?token=secret#mail',
    title: 'Data Sketch Newsletter', data: { email: 'private@example.test' }, properties: { token: 'secret' },
    id: 'unapproved-identity', privateField: 'private@example.test',
  };
  const clean = h.view.dataSketchBeforeSend(input);
  assert.equal(clean.url, '/newsletter'); assert.equal(clean.referrer, 'https://example.test');
  assert.equal(clean.eventId, 'page-id'); assert.equal(clean.timestamp, 123);
  assert.equal(clean.data, undefined); assert.equal(clean.properties, undefined);
  assert.equal(clean.id, undefined);
  assert.equal(JSON.stringify(clean).includes('private@'), false);
  assert.ok(input.data, 'Do not mutate the tracker payload in place');
});

test('the vendor two-argument callback accepts only event transport, including pageviews', () => {
  const h = harness(); initializeAnalytics(policy, h.view, h.doc);
  assert.deepEqual(h.view.dataSketchBeforeSend('event', { url: '/?email=private#secret' }), { url: '/', referrer: '' });
  assert.equal(h.view.dataSketchBeforeSend('identify', { url: '/', data: { email: 'private@example.test' } }), null);
});

test('invalid or cross-host payload URLs cannot become pageviews', () => {
  const h = harness(); initializeAnalytics(policy, h.view, h.doc);
  for (const url of ['javascript:alert(1)','https://other.test/newsletter','mailto:private@example.test','/missing','/sketches/episode-12/','/index.md']) {
    assert.equal(h.view.dataSketchBeforeSend({ url }), null);
  }
  assert.equal(h.view.dataSketchBeforeSend(null), null);
});

test('only the complete fixed campaign for each lesson survives on its landing pageview', () => {
  for (const campaign of [linkedin, newsletter]) {
    const allowed = campaign.path + search(campaign);
    const landing = allowed + '&email=private@example.test&tracking_id=123#token';
    const h = harness(policy.hostname, landing); initializeAnalytics(policy, h.view, h.doc);
    const payload = { url: production + landing, referrer: '/newsletter?private=secret#token' };
    assert.equal(h.view.dataSketchBeforeSend('event', payload).url, allowed);
    assert.equal(h.view.dataSketchBeforeSend('event', payload).url, campaign.path);
    assert.equal(h.view.dataSketchBeforeSend('event', payload).referrer, '/newsletter');
  }
});

test('incomplete, duplicate, extra UTM, misrouted and unapproved campaigns become plain paths', () => {
  for (const pathname of [
    linkedin.path + '?utm_source=linkedin',
    linkedin.path + search(linkedin) + '&utm_content=post-body',
    linkedin.path + search(linkedin) + '&utm_term=private@example.test',
    linkedin.path + search(linkedin) + '&UTM_source=linkedin',
    linkedin.path + search(newsletter),
    linkedin.path + search(linkedin).replace('post-body', 'private%40example.test'),
    '/' + search(linkedin),
  ]) {
    const h = harness(policy.hostname, pathname); initializeAnalytics(policy, h.view, h.doc);
    assert.equal(h.view.dataSketchBeforeSend('event', { url: pathname }).url, pathname.split('?')[0]);
  }
});

test('lesson events retain only a published slug and correct placement; never carry campaign tags', () => {
  const landing = linkedin.path + search(linkedin);
  const h = harness(policy.hostname, landing); initializeAnalytics(policy, h.view, h.doc);
  const data = { slug: 'late-arriving-data', placement: 'related', email: 'private@example.test' };
  const track = input => h.view.dataSketchBeforeSend('event', { url: landing, name: 'lesson_link_click', data, ...input });
  assert.deepEqual(track({}), { url: linkedin.path, referrer: '', name: 'lesson_link_click', data: { slug: data.slug, placement: data.placement } });
  assert.equal(h.view.dataSketchBeforeSend('event', { url: landing }).url, landing, 'An event cannot consume the landing campaign');
  assert.equal(track({ name: 'signup' }), null);
  assert.equal(track({ data: { ...data, placement: 'newsletter' } }), null);
  assert.equal(track({ data: { ...data, slug: 'episode-12' } }), null);
  assert.equal(track({ data: { ...data, slug: 'full-refresh-vs-incremental-load' } }), null);
  assert.equal(track({ data: { ...data, slug: 'late-arriving-data?email=private' } }), null);
});

test('delegated click tracking is best-effort and never waits for navigation', () => {
  const h = harness(policy.hostname, '/'); initializeAnalytics(policy, h.view, h.doc);
  const calls = [];
  const click = (href, placement) => h.listeners.get('click')({
    type: 'click', target: { closest: () => ({ href, dataset: { lessonPlacement: placement } }) },
    preventDefault() { assert.fail('Tracking must not take over navigation'); },
  });
  click(production + linkedin.path, 'gallery');
  h.view.umami = { track(...args) { calls.push(args); return Promise.reject(new Error('offline')); } };
  click('https://other.test' + linkedin.path, 'gallery');
  click(production + linkedin.path, 'related');
  click(production + '/newsletter', 'gallery');
  click(production + linkedin.path + '?email=private@example.test', 'gallery');
  assert.deepEqual(calls, [['lesson_link_click', { slug: 'full-refresh-vs-incremental-load', placement: 'gallery' }]]);
});

test('the serialized production loader runs without build-time closure variables', () => {
  const h = harness();
  const html = renderAnalytics(policy), source = html.match(/<script[^>]*>([\s\S]*)<\/script>/)[1];
  vm.runInNewContext(source, { window: h.view, document: h.doc, URL, URLSearchParams });
  assert.equal(h.scripts.length, 2);
  assert.equal(h.view.dataSketchBeforeSend({ url: '/newsletter?email=private' }).url, '/newsletter');
});

test('every public production route includes one loader; preview and 404 output omit it', () => {
  for (const route of routeManifest) {
    const production = renderHead({ route, preview: false });
    assert.equal((production.match(/data-datasketch-analytics/g) ?? []).length, 1);
    for (const url of ['cloud.umami.is/script.js','static.cloudflareinsights.com/beacon.min.js']) {
      assert.equal((production.split(url).length - 1), 1);
      assert.equal(renderHead({ route, preview: true }).includes(url), false);
      assert.equal(renderNotFound().includes(url), false);
    }
    const built = fs.readFileSync(`dist/${route.output}`, 'utf8');
    assert.equal((built.match(/data-datasketch-analytics/g) ?? []).length, 1);
  }
});

test('invalid analytics IDs fail before producing deployable HTML', () => {
  assert.throws(() => renderAnalytics({ ...policy, umamiWebsiteId: 'bad' }));
  assert.throws(() => renderAnalytics({ ...policy, cloudflareToken: 'bad' }));
});
