import type { APIContext } from 'astro';

// Canlı yayında arama motorlarına açık; önizleme ve yerel derlemelerde tamamen kapalı.
export function GET({ site }: APIContext) {
  const icerik = import.meta.env.HAKIKATLER_URETIM
    ? ['User-agent: *', 'Allow: /', 'Disallow: /admin/', '', `Sitemap: ${new URL('sitemap-index.xml', site)}`]
    : ['User-agent: *', 'Disallow: /'];
  return new Response(icerik.join('\n') + '\n', { headers: { 'Content-Type': 'text/plain; charset=utf-8' } });
}
