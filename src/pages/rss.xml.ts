import rss from '@astrojs/rss';
import type { APIContext } from 'astro';
import { tumYazilar, yaziAdresi } from '../lib/icerik';
import { t } from '../i18n/tr';

// Genel RSS akışı: tüm bölümlerdeki son 50 içerik.
// TODO (Aşama 2): bölüm bazlı akışlar (/haberler/rss.xml vb.)
export async function GET(context: APIContext) {
  const yazilar = (await tumYazilar()).slice(0, 50);
  return rss({
    title: t('site.ad'),
    description: t('site.aciklama'),
    site: context.site!,
    items: yazilar.map((y) => ({
      title: y.data.baslik,
      description: y.data.ozet,
      pubDate: y.data.tarih,
      link: yaziAdresi(y),
      categories: y.data.etiketler,
    })),
    customData: '<language>tr</language>',
  });
}
