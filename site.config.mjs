export const siteConfig = {
  name: 'Data Sketch',
  author: 'Mario Caesar',
  version: '1.0.2',
  buildVersion: 'v2026.11.08',
  baseUrl: 'https://datasketch.caesarmar.io',
  portfolioUrl: 'https://caesarmar.io',
  title: 'Data Sketch | Data Engineering Lessons by Mario Caesar',
  description: 'Practical data engineering diagrams by Mario Caesar, with short lessons on SQL joins, backfills, data quality checks, and warehouse workflows.',
  intro: 'I draw the checks and workflows behind SQL, data pipelines, and data warehouses, with short explanations for each sketch.',
  locale: 'en',
  themeColor: '#0a0a0a',
  contentUpdated: '2026-12-01',
  ogImagePath: '/og-image.png',
  ogImageAlt: 'Data Sketch: data engineering visual notes. One diagram. One practical lesson.',
  twitterHandle: '@caesarmario_',
  fontPreloads: [
    '/fonts/ibm-plex-sans-v23-latin-400-600.woff2',
    '/fonts/space-grotesk-v22-latin-700.woff2',
  ],
  // Public IDs owned by Data Sketch. Portfolio analytics uses separate IDs.
  analytics: {
    hostname: 'datasketch.caesarmar.io',
    umamiWebsiteId: 'daf49df6-d97c-46a5-adc4-596b58be9260',
    cloudflareToken: 'bcab4397f11c4bb69df934e6a7c39b9c',
    lessonCampaigns: [
      { path: '/sketches/full-refresh-vs-incremental-load/', source: 'linkedin', medium: 'social', content: 'post-body' },
      { path: '/sketches/join-duplication-debugging/', source: 'newsletter', medium: 'email', content: 'newsletter-body' },
    ],
  },
};
