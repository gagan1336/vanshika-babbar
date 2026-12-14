import { BRAND } from './brand-config'

/**
 * Generates accurate JSON-LD structured data without fabricating
 * unverified street addresses, phone numbers, or ratings.
 */
export function buildBrandJsonLd() {
  const data: Record<string, unknown> = {
    '@context': 'https://schema.org',
    '@type': 'FashionBrand',
    name: BRAND.name,
    url: BRAND.siteUrl,
    description:
      'Luxury bespoke tailoring and personal styling house established over 50 years ago, bringing Italian fabrics and Indian craftsmanship to discerning clients in Dubai and Delhi.',
    areaServed: [
      { '@type': 'City', name: 'Dubai', addressCountry: 'AE' },
      { '@type': 'City', name: 'New Delhi', addressCountry: 'IN' },
    ],
    knowsAbout: [
      'Bespoke suits',
      'Italian suits',
      'Business styling',
      'Business suits',
      'Formalwear',
      'Personal styling',
    ],
  }

  if (BRAND.contactEmail) {
    data.email = BRAND.contactEmail
  }
  if (BRAND.contactPhone) {
    data.telephone = BRAND.contactPhone
  }

  return data
}
