// @ts-check
import { defineConfig } from 'astro/config';
import sitemap from '@astrojs/sitemap';
import { readdirSync, readFileSync } from 'node:fs';
import { join } from 'node:path';

// HAKIKATLER_ENV=production yalnızca gerçek canlı yayın derlemesinde verilir.
// Diğer tüm derlemeler (yerel, önizleme) arama motorlarına kapalıdır.
const uretim = process.env.HAKIKATLER_ENV === 'production';

// Henüz yayımlanmış içeriği olmayan ("Yakında" gösteren) bölümler site haritasına girmez;
// bu sayfalar ayrıca noindex taşır. İçerik eklenince otomatik olarak haritaya girer.
const bosBolumler = readdirSync('./src/content', { withFileTypes: true })
  .filter((k) => k.isDirectory() && !['yazarlar', 'siteler', 'teknoloji-rehberi'].includes(k.name))
  // Medya bölümü, site rehberinde yayında site varsa dolu sayılır.
  .filter((k) => !(k.name === 'medya' && readdirSync('./src/content/siteler').some((d) => /^durum:\s*yayinda\s*$/m.test(readFileSync(join('./src/content/siteler', d), 'utf8')))))
  .filter((k) => {
    const klasor = join('./src/content', k.name);
    return !readdirSync(klasor).some(
      (d) => d.endsWith('.md') && /^durum:\s*yayinda\s*$/m.test(readFileSync(join(klasor, d), 'utf8')),
    );
  })
  .map((k) => `/${k.name}/`);

export default defineConfig({
  site: 'https://tefekkurlab.com',
  trailingSlash: 'always',
  // "Dijital Projeler" bölümü "Tüm Dijital Projeler"e (teknoloji) katıldı (2026-12-05).
  redirects: {
    '/projeler/': '/teknoloji/',
    // Arşiv bölümü kaldırıldı (2026-12-05).
    '/arsiv/': '/',
    '/projeler/uskudar-rinap-arastirma-platformu/': '/teknoloji/uskudar-rinap-arastirma-platformu/',
  },
  i18n: {
    defaultLocale: 'tr',
    locales: ['tr'], // ileride: ['tr', 'en']
    routing: { prefixDefaultLocale: false },
  },
  integrations: [
    sitemap({
      // Önizleme derlemelerinde sitemap üretilse de robots/noindex ile kapalıdır.
      filter: (sayfa) => !sayfa.includes('/404') && !sayfa.includes('/kutuphane/ara/') && !bosBolumler.some((b) => new URL(sayfa).pathname === b),
    }),
  ],
  vite: {
    define: {
      'import.meta.env.HAKIKATLER_URETIM': JSON.stringify(uretim),
    },
  },
});
