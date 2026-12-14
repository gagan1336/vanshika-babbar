export interface JournalArticle {
  slug: string
  category:
    | 'Suit Styling Tips'
    | 'Business Dressing'
    | 'Fabric Education'
    | 'Italian Fabric Stories'
    | 'Bespoke Process'
    | 'Wardrobe Recommendations'
    | 'Craftsmanship'
  title: string
  excerpt: string
  readingTime: string
  image: string
  publishedLabel: string
  keywords: string[]
  body: string[]
}

export const JOURNAL_ARTICLES: JournalArticle[] = [
  {
    slug: 'quiet-proportions-executive-silhouette',
    category: 'Suit Styling Tips',
    title: 'The Quiet Proportions of an Executive Silhouette',
    excerpt:
      'Why sleeve pitch, collar hug, and trouser rise matter far more than seasonal trends when commissioning bespoke suits.',
    readingTime: '4 min read',
    image: '/images/hd-4.jpg',
    publishedLabel: 'Atelier Note 01',
    keywords: ['Bespoke suits', 'Business styling', 'Formalwear'],
    body: [
      'True authority in tailoring is rarely loud. When a gentleman walks into a boardroom in Dubai or a private dinner in New Delhi, the impression is formed before a word is spoken—governed by clean shoulder balance, a collar that rests effortlessly against the shirt, and a jacket length calibrated to his height.',
      'In ready-to-wear garments, compromises are hidden behind excess padding or rigid fusing. In a bespoke commission, the pattern is drafted from posture and movement: how you carry your shoulders, how your arms hang at rest, and how you sit during long meetings.',
      'When styling bespoke suits for daily business leadership, begin with proportion before pattern. A disciplined neutral cloth cut with exact geometry outlasts every fleeting silhouette.',
    ],
  },
  {
    slug: 'dressing-across-borders-dubai-and-delhi',
    category: 'Business Dressing',
    title: 'Dressing Across Borders: Business Wardrobes for Dubai and Delhi',
    excerpt:
      'Calibrating cloth weight, lining architecture, and breathable Italian weaves for high-stakes schedules in warm climates.',
    readingTime: '5 min read',
    image: '/images/hd-1.jpg',
    publishedLabel: 'Atelier Note 02',
    keywords: ['Business suits', 'Italian suits', 'Dubai', 'Delhi'],
    body: [
      'Executives dividing their calendar between Dubai and Delhi face a distinct sartorial challenge: warm outdoor humidity paired with crisp air-conditioned interiors, often punctuated by red-eye travel.',
      'A heavy winter flannel looks out of place, while overly flimsy cloth loses its line before afternoon meetings. High-twist Italian wools, open-weave frescoes, and thoughtfully unlined or half-lined backs allow airflow without sacrificing structure.',
      'Through personal styling sessions, we map a client’s actual weekly rhythm—separating travel-resilient business suits from formal eveningwear so every piece earns its place in the wardrobe.',
    ],
  },
  {
    slug: 'understanding-twist-drape-climate-weight',
    category: 'Fabric Education',
    title: 'Understanding Twist, Drape, and Climate Weight in Fine Cloth',
    excerpt:
      'Moving beyond fabric numbers to understand how yarn twist, weave density, and drape shape longevity and comfort.',
    readingTime: '4 min read',
    image: '/images/process-fabric.png',
    publishedLabel: 'Atelier Note 03',
    keywords: ['Italian suits', 'Bespoke suits', 'Fabric education'],
    body: [
      'Super numbers are often misunderstood as a simple hierarchy of quality. In reality, a Super 180s cloth is extraordinarily fine but less forgiving for frequent travel than a tightly twisted Super 120s or 130s worsted.',
      'Yarn twist determines recovery—how quickly creases fall out after a flight—while weave structure dictates breathability and surface character. Barathea, cavalry twill, sharkskin, and hopsack each behave differently under light and movement.',
      'During a private consultation, touching and draping raw cloth lengths against natural light reveals far more than any specification card.',
    ],
  },
  {
    slug: 'italian-looms-to-indian-hands',
    category: 'Italian Fabric Stories',
    title: 'From Italian Mills to Indian Hands: Why Provenance Shapes Longevity',
    excerpt:
      'How five decades of family tailoring heritage meet generations of Italian textile mastery.',
    readingTime: '5 min read',
    image: '/images/hd-2.jpg',
    publishedLabel: 'Atelier Note 04',
    keywords: ['Italian suits', 'Bespoke tailoring', 'Heritage'],
    body: [
      'Italian weaving houses perfected the balance between supple hand-feel and disciplined recovery—spinning wools, silks, and linens that respond gracefully to steam and hand-shaping.',
      'Yet even the finest Italian bolt remains inert until shaped by skilled tailors. India’s master craftsmen bring an extraordinary sensitivity to hand-stitching, pad-stitching, and quiet finishing passed down over generations.',
      'Established over 50 years ago by Vanshika’s great-grandfather, the house bridges these two worlds: Italian textile provenance brought to life through patient Indian craftsmanship.',
    ],
  },
  {
    slug: 'inside-the-private-fitting-process',
    category: 'Bespoke Process',
    title: 'Inside the Private Fitting: From Paper Pattern to Final Press',
    excerpt:
      'A closer look at why multiple private fittings transform a suit from tailored clothing into a second skin.',
    readingTime: '4 min read',
    image: '/images/craft-fitting.png',
    publishedLabel: 'Atelier Note 05',
    keywords: ['Bespoke suits', 'Tailoring process'],
    body: [
      'A bespoke suit is never finished in a single measurement session. After drafting an individual pattern and basting the initial canvas, the first fitting allows us to read how gravity interacts with your natural stance.',
      'Subtle refinements—a millimetre lifted at the back neck, a gentler waist suppression, a cleaner sleeve pitch—are chalked directly onto the garment.',
      'By the final press, the suit neither pulls nor restricts; it accompanies your movement quietly.',
    ],
  },
  {
    slug: 'building-capsule-formalwear-wardrobe',
    category: 'Wardrobe Recommendations',
    title: 'Building a Capsule Formalwear Wardrobe Around Your Calendar',
    excerpt:
      'Why five deliberate commissions outperform twenty impulse purchases for modern leaders and entrepreneurs.',
    readingTime: '4 min read',
    image: '/images/hd-6.jpg',
    publishedLabel: 'Atelier Note 06',
    keywords: ['Personal styling', 'Business styling', 'Formalwear'],
    body: [
      'Personal styling begins with editing. Before recommending a single new cloth, we examine what a client already wears, what remains unworn, and which occasions anchor their year.',
      'A disciplined capsule—anchored by two foundational business suits, one versatile blazer, two pairs of tailored trousers, and a dedicated evening commission—creates dozens of effortless combinations.',
      'Every subsequent piece is chosen to deepen that system rather than compete with it.',
    ],
  },
  {
    slug: 'pad-stitching-and-hand-tailoring',
    category: 'Craftsmanship',
    title: 'Pad-Stitching, Canvas, and the Unhurried Rhythm of Hand Tailoring',
    excerpt:
      'Behind the scenes in the workshop where internal horsehair canvas and hand-sewn lapels give a jacket life.',
    readingTime: '4 min read',
    image: '/images/craft-handstitch.png',
    publishedLabel: 'Atelier Note 07',
    keywords: ['Bespoke tailoring', 'Craftsmanship'],
    body: [
      'What distinguishes true bespoke tailoring lies largely unseen beneath the outer cloth. Hundreds of tiny pad-stitches anchor the lapel to a natural canvas interlining, giving the chest three-dimensional roll rather than a flat glued fold.',
      'Hand-attached sleeves ease fullness gently around the armhole, allowing full reach without lifting the entire jacket hem.',
      'These quiet internal hours are why a well-cared-for bespoke suit improves with age, moulding subtly to its owner year after year.',
    ],
  },
]

export interface SocialReelTemplate {
  id: string
  format: string
  pillar: string
  hook: string
  visualDirection: string
  ctaDestination: string
}

export const REEL_TEMPLATES: SocialReelTemplate[] = [
  {
    id: 'REEL-01',
    format: '9:16 Vertical Editorial · 15–25s',
    pillar: '50-Year Family Legacy & Craft',
    hook: '“Three generations of tailoring. Italian cloth. Indian hands.”',
    visualDirection:
      'Slow close-up of chalk marking dark chocolate wool, transition to Vanshika reviewing lapel roll in warm natural light.',
    ctaDestination: '/about?utm_source=instagram&utm_medium=reels&utm_campaign=heritage_story',
  },
  {
    id: 'REEL-02',
    format: '9:16 Vertical Editorial · 20–30s',
    pillar: 'Business Styling for Dubai & Delhi',
    hook: '“Three rules for choosing a suit that survives Dubai heat and Delhi boardrooms.”',
    visualDirection:
      'Side-by-side drape test of high-twist Italian wool vs. lightweight weave with clean Cormorant Garamond lower-third titles.',
    ctaDestination: '/appointments?utm_source=instagram&utm_medium=reels&utm_campaign=business_styling',
  },
  {
    id: 'REEL-03',
    format: '9:16 Vertical Lookbook · 15s',
    pillar: 'Personal Styling & Wardrobe Edit',
    hook: '“One bespoke jacket. Four ways to style it across your week.”',
    visualDirection:
      'Editorial transitions from tailored trouser pairing to formal evening look in quiet ivory and chocolate tones.',
    ctaDestination: '/services?utm_source=instagram&utm_medium=reels&utm_campaign=personal_styling',
  },
]
