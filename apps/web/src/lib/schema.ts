/**
 * Datos estructurados (JSON-LD) para Google y otros buscadores. No se ven en la
 * página: le dicen al buscador qué es el estudio, dónde trabaja y qué es cada artículo.
 */
import { ADDRESS, EMAIL, FIRM_LONG_NAME, FIRM_NAME, LOGO_ABSOLUTE_URL, PHONE, PHONE_E164, REVIEWER, SOCIAL_LINKS } from '@/constants/brand';

const CONTEXT = 'https://schema.org';

export const firmId = (origin: string) => `${origin}/#estudio`;

/** Zonas donde atiende el estudio: tránsito en CABA y GBA; laboral y ART en todo el país. */
const CABA = { '@type': 'City', name: 'Ciudad Autónoma de Buenos Aires' };
const GBA = { '@type': 'AdministrativeArea', name: 'Gran Buenos Aires' };
const PBA = { '@type': 'AdministrativeArea', name: 'Provincia de Buenos Aires' };
const ARGENTINA = { '@type': 'Country', name: 'Argentina' };

/** Servicios con página propia en el sitio (no se suma nada que el sitio no muestre). */
const SERVICIOS = [
  {
    name: 'Abogados de accidentes de tránsito en CABA y GBA',
    path: '/accidentes-de-transito',
    description: 'Reclamos por choques, accidentes de moto, peatones, bicicletas y colectivos en CABA y el conurbano.',
    areaServed: [CABA, GBA],
  },
  {
    name: 'Abogados de accidentes laborales y reclamos a la ART',
    path: '/accidentes-laborales',
    description: 'Accidentes de trabajo, accidentes in itinere, enfermedades profesionales y reclamos a la ART en todo el país.',
    areaServed: [ARGENTINA],
  },
];

export function legalServiceSchema(origin: string) {
  const hasAddress = Boolean(ADDRESS.street && ADDRESS.locality);
  return {
    '@context': CONTEXT,
    '@type': 'LegalService',
    '@id': firmId(origin),
    name: FIRM_NAME,
    url: `${origin}/`,
    logo: LOGO_ABSOLUTE_URL,
    image: LOGO_ABSOLUTE_URL,
    alternateName: FIRM_LONG_NAME,
    telephone: PHONE_E164 || PHONE || undefined,
    email: EMAIL || undefined,
    priceRange: '$$',
    knowsLanguage: 'es-AR',
    contactPoint: {
      '@type': 'ContactPoint',
      contactType: 'customer service',
      telephone: PHONE_E164 || PHONE || undefined,
      email: EMAIL || undefined,
      availableLanguage: 'es-AR',
      areaServed: 'AR',
    },
    address: hasAddress
      ? {
          '@type': 'PostalAddress',
          streetAddress: ADDRESS.street,
          addressLocality: ADDRESS.locality,
          addressRegion: ADDRESS.region,
          postalCode: ADDRESS.postalCode || undefined,
          addressCountry: ADDRESS.country,
        }
      : undefined,
    areaServed: [CABA, GBA, PBA, ARGENTINA],
    knowsAbout: [
      'Accidentes de tránsito',
      'Accidentes laborales',
      'Reclamos a ART',
      'Accidentes in itinere',
      'Enfermedades profesionales',
      'Indemnizaciones por lesiones',
      'Derecho civil',
      'Derecho laboral',
      'Derecho penal',
    ],
    hasOfferCatalog: {
      '@type': 'OfferCatalog',
      name: `Servicios de ${FIRM_NAME}`,
      itemListElement: SERVICIOS.map(servicio => ({
        '@type': 'Offer',
        itemOffered: {
          '@type': 'Service',
          name: servicio.name,
          description: servicio.description,
          url: `${origin}${servicio.path}`,
          areaServed: servicio.areaServed,
          provider: { '@id': firmId(origin) },
        },
      })),
    },
    sameAs: SOCIAL_LINKS.length ? SOCIAL_LINKS : undefined,
  };
}

export function websiteSchema(origin: string) {
  return {
    '@context': CONTEXT,
    '@type': 'WebSite',
    '@id': `${origin}/#sitio`,
    url: `${origin}/`,
    name: FIRM_NAME,
    alternateName: [FIRM_LONG_NAME, 'Estudio Jurídico VITA'],
    inLanguage: 'es-AR',
    publisher: { '@id': firmId(origin) },
  };
}

export function breadcrumbSchema(origin: string, items: { name: string; path: string }[]) {
  return {
    '@context': CONTEXT,
    '@type': 'BreadcrumbList',
    itemListElement: items.map((item, index) => ({
      '@type': 'ListItem',
      position: index + 1,
      name: item.name,
      item: `${origin}${item.path}`,
    })),
  };
}

export function articleSchema(
  origin: string,
  article: { path: string; title: string; description: string; updated: string; published: string },
) {
  const url = `${origin}${article.path}`;
  return {
    '@context': CONTEXT,
    '@type': 'Article',
    '@id': `${url}#articulo`,
    mainEntityOfPage: url,
    headline: article.title.slice(0, 110),
    description: article.description,
    inLanguage: 'es-AR',
    datePublished: article.published,
    dateModified: article.updated,
    image: LOGO_ABSOLUTE_URL,
    author: REVIEWER.name
      ? { '@type': 'Person', name: REVIEWER.name, worksFor: { '@id': firmId(origin) } }
      : { '@id': firmId(origin) },
    publisher: { '@id': firmId(origin) },
    about: { '@id': firmId(origin) },
  };
}

export function faqSchema(faqs: { q: string; a: string }[]) {
  return {
    '@context': CONTEXT,
    '@type': 'FAQPage',
    mainEntity: faqs.map(faq => ({
      '@type': 'Question',
      name: faq.q,
      acceptedAnswer: { '@type': 'Answer', text: faq.a.replace(/\[([^\]]+)\]\([^)]+\)/g, '$1') },
    })),
  };
}
