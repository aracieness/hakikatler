// Yapay zekâ asistanları için sitenin kısa ve sade özeti (llmstxt.org düzeni).
// Google bunu şart koşmuyor; okuyan araçlar için sitenin ne olduğunu ve neyin nerede durduğunu doğru anlatır.
import type { APIContext } from 'astro';
import { bolumListesi, MEDRESE_BUL, OKUMA_TAKIP } from '../lib/bolumler';
import { doluBolumler, tumYazilar, yaziAdresi } from '../lib/icerik';
import { KONULAR, KONU_ANAHTARLARI, konuAdresi } from '../lib/vecize-konulari';
import { E_POSTA } from '../lib/sosyal';
import { t } from '../i18n/tr';

export async function GET({ site }: APIContext) {
  const adres = (yol: string) => new URL(yol, site).toString();
  const satir = (ad: string, yol: string, aciklama?: string) => `- [${ad}](${adres(yol)})${aciklama ? `: ${aciklama}` : ''}`;
  const dolu = await doluBolumler();
  const yazilar = await tumYazilar();
  const metin = [
    `# ${t('site.ad')}`,
    '',
    `> ${t('site.aciklama')}`,
    '',
    'Dil: Türkçe. Bütün içerik ücretsizdir ve üyelik istemez. Risale-i Nur alıntıları kısadır ve eser, bölüm adıyla kaynak gösterilir.',
    "Hutbeler Tefekkür Lab tarafından hazırlanır; Diyanet İşleri Başkanlığı'nın resmî hutbeleri değildir.",
    'Risale-i Nur eserlerinin tam metni bu sitede yayımlanmaz; Kütüphane sayfası okuma sitelerine yönlendirir.',
    '',
    '## Bölümler ve araçlar',
    ...bolumListesi().filter((b) => dolu.has(b.anahtar)).map((b) => satir(b.ad, `/${b.anahtar}/`, b.aciklama)),
    satir('Kütüphane', '/kutuphane/', 'Risale-i Nur eserlerinin listesi, tanıtımları ve okuma siteleri.'),
    satir(OKUMA_TAKIP.ad, OKUMA_TAKIP.yol, OKUMA_TAKIP.aciklama),
    satir(MEDRESE_BUL.ad, MEDRESE_BUL.yol, MEDRESE_BUL.aciklama),
    '',
    '## Konularına göre vecizeler',
    ...KONU_ANAHTARLARI.map((k) => satir(KONULAR[k].ad, konuAdresi(k), KONULAR[k].aciklama)),
    '',
    '## İçerikler',
    ...yazilar.map((y) => satir(y.data.baslik, yaziAdresi(y), y.data.ozet)),
    '',
    '## Hakkında',
    satir('Hakkımızda', '/hakkimizda/'),
    satir('Yayın İlkeleri', '/yayin-ilkeleri/'),
    `- İletişim: ${E_POSTA}`,
  ];
  return new Response(metin.join('\n') + '\n', { headers: { 'Content-Type': 'text/plain; charset=utf-8' } });
}
