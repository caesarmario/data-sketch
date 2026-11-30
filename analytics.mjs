/** One production-only loader. Both IDs are public site identifiers. */
export function initializeAnalytics(policy, view = globalThis.window, doc = globalThis.document) {
  if (view.location.hostname !== policy.hostname || view.__dataSketchAnalytics) return;
  view.__dataSketchAnalytics = true;
  const origin = view.location.origin;
  const paths = new Set(policy.paths);
  const isLesson = path => paths.has(path) && path.startsWith('/sketches/');
  const parseUrl = value => {
    if (!value || typeof value !== 'string') return null;
    try {
      const url = new URL(value, origin);
      return /^https?:$/.test(url.protocol) && !url.username && !url.password ? url : null;
    } catch { return null; }
  };
  const cleanReferrer = value => {
    const url = parseUrl(value);
    if (!url) return '';
    if (url.origin !== origin) return url.origin;
    return paths.has(url.pathname) ? url.pathname : '';
  };
  const campaignSearch = url => {
    const preset = policy.lessonCampaigns.find(campaign => campaign.path === url.pathname);
    if (!preset) return '';
    const allowed = new URLSearchParams({
      utm_source: preset.source, utm_medium: preset.medium,
      utm_campaign: 'lesson-discovery', utm_content: preset.content,
    });
    for (const [key, value] of allowed) {
      if (url.searchParams.getAll(key).length !== 1 || url.searchParams.get(key) !== value) return '';
    }
    for (const key of url.searchParams.keys()) {
      if (/^utm_/i.test(key) && !allowed.has(key)) return '';
    }
    return `?${allowed}`;
  };
  const lessonEvent = (from, to, placement) => isLesson(to) && (
    (placement === 'gallery' && from === '/') ||
    (placement === 'related' && isLesson(from) && from !== to)
  );
  const landing = parseUrl(view.location.href);
  let firstPageview = true;
  // Umami Cloud sends (type, payload); accept payload-only callbacks as well.
  view.dataSketchBeforeSend = (first, second) => {
    const payload = second ?? first;
    if (!payload || typeof payload !== 'object') return null;
    if (second !== undefined && first !== 'event') return null;
    const url = parseUrl(payload.url || view.location.href);
    if (!url || url.origin !== origin || !paths.has(url.pathname)) return null;
    const result = { url: url.pathname, referrer: cleanReferrer(payload.referrer) };
    for (const key of ['website', 'hostname', 'language', 'screen', 'title', 'eventId', 'timestamp']) {
      if (Object.hasOwn(payload, key)) result[key] = payload[key];
    }
    if (payload.name !== undefined) {
      const { slug, placement } = payload.data ?? {};
      if (payload.name !== 'lesson_link_click' || typeof slug !== 'string' ||
        !lessonEvent(url.pathname, `/sketches/${slug}/`, placement)) return null;
      result.name = 'lesson_link_click';
      result.data = { slug, placement };
    } else if (firstPageview) {
      firstPageview = false;
      if (url.pathname === landing?.pathname && url.search === landing.search) result.url += campaignSearch(url);
    }
    return result;
  };
  const trackLessonClick = event => {
    if (event.defaultPrevented || (event.type === 'auxclick' && event.button !== 1)) return;
    const link = event.target?.closest?.('a[data-lesson-placement]');
    const url = parseUrl(link?.href);
    const placement = link?.dataset.lessonPlacement;
    const from = parseUrl(view.location.href)?.pathname;
    if (!url || url.origin !== origin || !lessonEvent(from, url.pathname, placement)) return;
    const slug = url.pathname.slice('/sketches/'.length, -1);
    try {
      void Promise.resolve(view.umami?.track('lesson_link_click', { slug, placement })).catch(() => {});
    } catch { /* Navigation does not depend on analytics. */ }
  };
  doc.addEventListener('click', trackLessonClick);
  doc.addEventListener('auxclick', trackLessonClick);
  const append = (src, attributes) => {
    if (doc.querySelector(`script[src="${src}"]`)) return;
    const script = doc.createElement('script');
    script.defer = true; script.src = src;
    for (const [key, value] of Object.entries(attributes)) script.setAttribute(key, value);
    doc.head.appendChild(script);
  };
  append('https://cloud.umami.is/script.js', {
    'data-website-id': policy.umamiWebsiteId,
    'data-domains': policy.hostname,
    'data-exclude-hash': 'true',
    'data-before-send': 'dataSketchBeforeSend',
  });
  append('https://static.cloudflareinsights.com/beacon.min.js', {
    'data-cf-beacon': JSON.stringify({ token: policy.cloudflareToken }),
  });
}

export function renderAnalytics(policy) {
  if (!/^[a-f\d]{8}(?:-[a-f\d]{4}){3}-[a-f\d]{12}$/i.test(policy.umamiWebsiteId)) throw new Error('Invalid Data Sketch Umami website ID');
  if (!/^[a-f\d]{32}$/i.test(policy.cloudflareToken)) throw new Error('Invalid dedicated Cloudflare Web Analytics token');
  return `<script data-datasketch-analytics>(${initializeAnalytics.toString()})(${JSON.stringify(policy).replaceAll('<', '\\u003c')});</script>`;
}
