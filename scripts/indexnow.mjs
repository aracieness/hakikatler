// Yeni veya değişen sayfaları Bing, Yandex ve IndexNow kullanan diğer arama motorlarına haber verir (ücretsiz, hesapsız).
// Google bu sisteme katılmıyor; Google için site haritası + Search Console kullanılır.
// Kullanım: node scripts/indexnow.mjs [--hepsi] [--dene]     (--dene: göndermez, yalnız listeler)
// Anahtar gizli değildir: sitenin sahibinin biz olduğunu kanıtlamak için zaten herkese açık dosyada durur.
const SITE = 'https://tefekkurlab.com';
const ANAHTAR = '3965b78501a70910c6b49e741f6e9bb0';
const GUN = 3; // son kaç günde değişen sayfalar

const hepsi = process.argv.includes('--hepsi');
const harita = await (await fetch(`${SITE}/sitemap-0.xml`, { cache: 'no-store' })).text();
const sinir = Date.now() - GUN * 86400000;
const adresler = [...harita.matchAll(/<url>(.*?)<\/url>/gs)]
  .map((m) => ({ adres: /<loc>(.*?)<\/loc>/.exec(m[1])[1], tarih: /<lastmod>(.*?)<\/lastmod>/.exec(m[1])?.[1] }))
  .filter((s) => hepsi || (s.tarih && Date.parse(s.tarih) >= sinir))
  .map((s) => s.adres);

console.log(`${adresler.length} sayfa:\n${adresler.join('\n')}`);
if (!adresler.length || process.argv.includes('--dene')) process.exit(0);

const yanit = await fetch('https://api.indexnow.org/indexnow', {
  method: 'POST',
  headers: { 'Content-Type': 'application/json; charset=utf-8' },
  body: JSON.stringify({ host: new URL(SITE).host, key: ANAHTAR, keyLocation: `${SITE}/${ANAHTAR}.txt`, urlList: adresler }),
});
console.log(`IndexNow cevabı: ${yanit.status}`);
if (![200, 202].includes(yanit.status)) { console.error(await yanit.text()); process.exit(1); }
