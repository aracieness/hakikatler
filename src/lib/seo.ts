// Arama motorları için yapılandırılmış veri (Schema.org JSON-LD) yardımcıları.
// Tüm sayfalar aynı kuruluş kimliğine (@id) bağlanır; böylece Google siteyi tek bir yayıncı olarak tanır.

import { E_POSTA, SOSYAL } from './sosyal';

const SITE = 'https://tefekkurlab.com/';
export const KURULUS_ID = `${SITE}#kurulus`;
export const SITE_ID = `${SITE}#site`;

/** Sosyal medya hesap adresleri (Google "sameAs" ile eşleştirir). Liste `lib/sosyal.ts` içinde. */
export const SOSYAL_HESAPLAR: string[] = SOSYAL.map((h) => h.adres);

/** Yayıncı kuruluş: ana sayfada ve her yazıda aynı kimlikle (@id) geçer. */
export const kurulusLd = () => ({
  '@type': 'Organization',
  '@id': KURULUS_ID,
  name: 'Tefekkür Lab',
  url: SITE,
  logo: { '@type': 'ImageObject', url: `${SITE}simgeler/simge-512.png`, width: 512, height: 512 },
  email: E_POSTA,
  ...(SOSYAL_HESAPLAR.length ? { sameAs: SOSYAL_HESAPLAR } : {}),
});

export const tamAdres = (yol: string) => new URL(yol, SITE).toString();

/** Konum zinciri ("Ana sayfa › Bölüm › Sayfa"). Son öğenin adresi verilmeyebilir. */
export function kirintiLd(ogeler: { ad: string; yol?: string }[]) {
  return {
    '@type': 'BreadcrumbList',
    itemListElement: [{ ad: 'Ana sayfa', yol: '/' }, ...ogeler].map((o, i) => ({
      '@type': 'ListItem',
      position: i + 1,
      name: o.ad,
      ...(o.yol ? { item: tamAdres(o.yol) } : {}),
    })),
  };
}

/** Liste sayfası: CollectionPage + içindeki öğelerin sıralı listesi. */
export function listeSayfasiLd(o: {
  ad: string;
  aciklama: string;
  yol: string;
  ust?: { ad: string; yol: string }[]; // konum zincirinde üstteki sayfalar
  ogeler: { ad: string; yol?: string; ek?: Record<string, unknown> }[];
}) {
  return {
    '@context': 'https://schema.org',
    '@graph': [
      {
        '@type': 'CollectionPage',
        '@id': tamAdres(o.yol),
        name: o.ad,
        description: o.aciklama,
        url: tamAdres(o.yol),
        inLanguage: 'tr',
        isPartOf: { '@id': SITE_ID },
        publisher: { '@id': KURULUS_ID },
        mainEntity: {
          '@type': 'ItemList',
          numberOfItems: o.ogeler.length,
          itemListElement: o.ogeler.map((g, i) => ({
            '@type': 'ListItem',
            position: i + 1,
            ...(g.ek ? { item: { name: g.ad, ...(g.yol ? { url: tamAdres(g.yol) } : {}), ...g.ek } } : {}),
            ...(!g.ek ? { name: g.ad, ...(g.yol ? { url: tamAdres(g.yol) } : {}) } : {}),
          })),
        },
      },
      kirintiLd([...(o.ust ?? []), { ad: o.ad }]),
    ],
  };
}

/** Sabit sayfalar (Hakkımızda, Yayın İlkeleri, iletişim formları) için sayfa türü + konum zinciri. */
export function sabitSayfaLd(o: {
  tur: 'AboutPage' | 'ContactPage' | 'WebPage';
  ad: string;
  aciklama: string;
  yol: string;
}) {
  return {
    '@context': 'https://schema.org',
    '@graph': [
      {
        '@type': o.tur,
        '@id': tamAdres(o.yol),
        name: o.ad,
        description: o.aciklama,
        url: tamAdres(o.yol),
        inLanguage: 'tr',
        isPartOf: { '@id': SITE_ID },
        ...(o.tur === 'AboutPage' ? { about: { '@id': KURULUS_ID } } : { publisher: { '@id': KURULUS_ID } }),
      },
      kirintiLd([{ ad: o.ad }]),
    ],
  };
}
