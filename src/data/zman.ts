import type { ZmanPackageConfig } from '@/types/zman';

export const ZMAN_PACKAGES: ZmanPackageConfig[] = [
  {
    id: 'monthly',
    name: 'Monthly',
    hebrewName: 'חודשי',
    durationMonths: 1,
    price: 79,
    description: 'A personalized monthly forecast delivered each Rosh Chodesh cycle, tailored to your natal chart.',
    highlights: [
      'Personalized natal chart analysis',
      'Monthly transit forecast',
      'Key dates and windows for the month',
      'Delivered by email (PDF) or WhatsApp',
    ],
  },
  {
    id: 'quarterly',
    name: '3-Month',
    hebrewName: 'רבעון',
    durationMonths: 3,
    price: 210,
    description: 'Three months of consistent, soul-centered forecasts — a deeper look at your seasonal rhythms.',
    highlights: [
      'Everything in Monthly',
      'Seasonal overview included',
      'Save $27 vs monthly billing',
      'Invoiced once every 3 months',
    ],
    badge: 'Most Popular',
  },
  {
    id: 'annual',
    name: 'Annual',
    hebrewName: 'שנתי',
    durationMonths: 12,
    price: 699,
    description: 'A full year of monthly wisdom — the most committed and transformative ZMAN experience.',
    highlights: [
      'Everything in Monthly',
      'Year-ahead overview included',
      'Save $249 vs monthly billing',
      'Single annual invoice',
    ],
    badge: 'Best Value',
  },
];

export const ZMAN_FAQS = [
  {
    q: 'What is ZMAN | זמן?',
    a: 'ZMAN (meaning "time" in Hebrew) is Sara\'s personalized monthly forecast subscription. Each month, Sara prepares a hand-crafted forecast tailored to your natal chart, drawing on Jewish astrological wisdom, Kabbalistic insight, and depth psychology.',
  },
  {
    q: 'How is ZMAN different from a regular reading?',
    a: 'A reading is a one-time session. ZMAN is an ongoing relationship — every month, Sara looks at the current transits through the lens of your unique chart and delivers a written forecast with key dates, themes, and guidance for the month ahead.',
  },
  {
    q: 'What information do I need to provide?',
    a: 'Your birth date, birth time (as exact as possible), and birth location. This is the foundation of your natal chart and allows Sara to personalize every forecast.',
  },
  {
    q: 'How is the forecast delivered?',
    a: 'You choose during enrollment: by email as a PDF, or via WhatsApp message. Each forecast arrives in the days leading up to the new month.',
  },
  {
    q: 'How does payment work?',
    a: 'ZMAN uses Zelle for simple, direct payment. After enrolling, you\'ll send your payment to Sara\'s Zelle and upload a screenshot to confirm. Sara manually reviews and activates each subscription.',
  },
  {
    q: 'Can I pause or cancel my subscription?',
    a: 'Yes. You can pause or cancel any time by emailing Sara. There are no long-term contracts.',
  },
  {
    q: 'Is ZMAN connected to Sara\'s one-on-one readings?',
    a: 'ZMAN is a separate service. Active ZMAN subscribers receive a 10% discount on one-on-one readings — a benefit of the ongoing relationship.',
  },
  {
    q: 'Can I gift a ZMAN subscription?',
    a: 'Yes. Visit the Gift section below to purchase a ZMAN subscription for someone you love. A digital gift certificate is sent to your recipient by email.',
  },
];
