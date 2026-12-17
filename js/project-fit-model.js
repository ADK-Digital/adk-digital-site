const dimensions = 100;
const stopWords = new Set(('a an and are as at be been but by can could did do does for from had has have how i if in into is it its me more my need of on or our please should so some than that the their them there these they this to up us want was we were what when where which who will with would you your help looking something business company').split(' '));

export const services = [
  {
    id: 'design',
    title: 'Business website design',
    advice: 'Start with a mobile-friendly business website that explains what you offer and makes it easy for customers to get in touch.',
    link: 'case-studies/keystone-beam.html',
    linkText: 'See the Keystone & Beam website example',
    examples: [
      'design a new website responsive pages services portfolio contact',
      'redesign an outdated homepage modern layout readable mobile phones tablets',
      'public website showcase products attract customers promote services display menu hours',
      'online presence storefront information brochures credibility visitors inquiries',
      'restaurant visitors dining find opening hours food dishes location',
    ],
  },
  {
    id: 'care',
    title: 'Managed website care',
    advice: 'Explore ADK Digital’s managed website plan for hosting, domain setup, HTTPS, content updates, and ongoing support.',
    link: 'index.html#services',
    linkText: 'Explore the managed website plan',
    examples: [
      'managed hosting domain registration DNS SSL HTTPS security website infrastructure',
      'maintain an existing site backups uptime monitoring slow server software updates support',
      'ongoing maintenance edit page content change text and images keep site online',
      'local search visibility SEO search engines google listings improve ranking',
      'site outages unavailable offline domain renewals browser certificate warnings',
      'keep an existing site running reliably fix downtime renew web address security certificate',
    ],
  },
  {
    id: 'applications',
    title: 'Custom workflow applications',
    advice: 'Explore a custom web application for organizing requests, tracking project status, and coordinating internal work.',
    link: 'index.html#custom-applications',
    linkText: 'Explore the Work Tracking Platform demo',
    examples: [
      'custom web application internal workflows automate operations manage tasks projects',
      'track work orders requests assignments deadlines approvals statuses and comments',
      'replace spreadsheets with a shared dashboard for employees to coordinate work',
      'internal tool teammates organize jobs upload attachments monitor progress procurement',
      'share a queue allocate responsibility handoffs ownership jobs team',
    ],
  },
];

const outsideExamples = [
  'build a public website and also develop a separate internal workflow app',
  'personal advice health cooking travel entertainment sports recipes fitness shopping',
  'write essays homework translation tutoring copywriting illustrate logo branding',
  'fix computers printers hardware repair wifi networks phone installation',
  'mobile game chess multiplayer native gaming video editing wedding film promotional animation',
  'online store shopping cart payment checkout selling merchandise shipping fulfillment',
];

function tokens(text) {
  return [...new Set((text.toLowerCase().match(/[a-z]+/g) || [])
    .filter(word => word.length > 1 && !stopWords.has(word)))];
}

function normalize(vector) {
  const norm = Math.hypot(...vector);
  return norm ? vector.map(value => value / norm) : vector;
}

function cosine(a, b) {
  return a.reduce((sum, value, index) => sum + value * b[index], 0);
}

export function createMatcher(words, weights) {
  if (!words.length || weights.length !== words.length * dimensions) {
    throw new Error('Invalid embedding model');
  }
  const vocabulary = new Map(words.map((word, index) => [word, index]));
  const mean = new Float32Array(dimensions);
  for (let i = 0; i < weights.length; i++) mean[i % dimensions] += weights[i] / words.length;
  function embed(terms) {
    const vector = new Float32Array(dimensions);
    let known = 0;
    for (const word of terms) {
      const row = vocabulary.get(word);
      if (row === undefined) continue;
      known++;
      for (let col = 0; col < dimensions; col++) {
        vector[col] += weights[row * dimensions + col] - mean[col];
      }
    }
    return { vector: normalize(vector), known };
  }
  const profiles = [...services, { id: 'outside', examples: outsideExamples }]
    .map(({ id, examples }) => ({ id, vectors: examples.map(example => embed(tokens(example)).vector) }));

  return function match(text) {
    const terms = tokens(text);
    const { vector, known } = embed(terms);
    const scores = profiles.map(({ id, vectors }) => ({
      id, score: Math.max(...vectors.map(reference => cosine(reference, vector))),
    })).sort((a, b) => b.score - a.score);
    const [best, next] = scores;
    const accepted = known >= 2 && known / terms.length >= 0.45 &&
      best.id !== 'outside' && best.score >= 0.43 && best.score - next.score >= 0.045;
    return { service: accepted ? services.find(service => service.id === best.id) : null, scores };
  };
}

export async function loadMatcher() {
  const directory = new URL('../models/project-fit/', import.meta.url);
  async function download(name) {
    const response = await fetch(new URL(name, directory), { signal: AbortSignal.timeout(20000) });
    if (!response.ok) throw new Error('Model download failed');
    return response;
  }
  const [words, bytes] = await Promise.all([
    download('words.json').then(response => response.json()),
    download('vectors.bin').then(response => response.arrayBuffer()),
  ]);
  return createMatcher(words, new Int8Array(bytes));
}
