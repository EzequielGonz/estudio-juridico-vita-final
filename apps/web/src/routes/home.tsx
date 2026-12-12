import type { Route } from './+types/home';
import { seo, siteOriginFrom } from '@/lib/seo';
import { FIRM_NAME, SHARE_IMAGE_URL } from '@/constants/brand';
import { legalServiceSchema, websiteSchema } from '@/lib/schema';
import { HOME_META } from '@/lib/paginas-meta';
import { Hero } from '@/components/home/hero';
import { Traffic } from '@/components/home/traffic';
import { Workplace } from '@/components/home/workplace';
import { AntesDeFirmar } from '@/components/home/antes-de-firmar';
import { Process } from '@/components/home/process';
import { Contact } from '@/components/home/contact';
import { FinalCta } from '@/components/home/final-cta';
import { Movimiento } from '@/components/home/movimiento';

export function meta({ matches, location }: Route.MetaArgs) {
  const origin = siteOriginFrom(matches);
  return seo({ matches, location }, {
    title: `${HOME_META.title} | ${FIRM_NAME}`,
    description: HOME_META.description,
    image: SHARE_IMAGE_URL,
    jsonLd: [legalServiceSchema(origin), websiteSchema(origin)],
  });
}

export default function HomePage() {
  return <main><Movimiento /><Hero /><Traffic /><Workplace /><AntesDeFirmar /><Process /><Contact /><FinalCta /></main>;
}
