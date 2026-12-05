// Risale-i Nur Külliyatı içe aktarma betiği (Tefekkür Lab — Kütüphane)
//
// Kaynak: kaynak-referans/diyanet/txt/   (Diyanet asıl nüsha metni, YEREL — git'e girmez)
// Başlık seviyeleri: kaynak-referans/diyanet/html/ (aynı metnin HTML kopyası; yalnızca h2–h6
//   başlıklarının hangi TXT satırına denk geldiğini bulmak için kullanılır).
//
// Çıktı:
//   kaynak-referans/kutuphane-veri/<kitap>.json   → tam metin (YEREL, git'e girmez)
//   kaynak-referans/kutuphane-veri/rapor.json     → aktarma ve doğrulama raporu (YEREL)
//   src/data/kutuphane/icindekiler.json           → yalnızca kitap/bölüm adları ve sayılar (depoya girer)
//
// İlkeler:
//   - Metin TXT dosyalarından AYNEN alınır: hiçbir satır değiştirilmez, kısaltılmaz, eklenmez.
//     Yalnızca boş satırlar atlanır.
//   - Betik tekrar çalıştırıldığında çıktılar baştan ve aynı biçimde yazılır (çoğaltma olmaz).
//   - Her bölüm, kaynak dosyayla satır satır karşılaştırılır; fark varsa rapora yazılır ve
//     betik hata koduyla biter.
//
// Kullanım: node scripts/kutuphane-aktar.mjs [kitap-id ...]   (boşsa tüm kitaplar)

import { readFileSync, writeFileSync, readdirSync, existsSync, mkdirSync } from 'node:fs';
import { join } from 'node:path';
import { createHash } from 'node:crypto';

const KOK = new URL('..', import.meta.url).pathname.replace(/^\/([A-Za-z]:)/, '$1');
const KAYNAK = join(KOK, 'kaynak-referans', 'diyanet');
const TXT = join(KAYNAK, 'txt');
const HTML = join(KAYNAK, 'html');
const CIKTI = join(KOK, 'kaynak-referans', 'kutuphane-veri');
const ICINDEKILER = join(KOK, 'src', 'data', 'kutuphane', 'icindekiler.json');
const KITAPLAR = JSON.parse(readFileSync(join(KOK, 'src', 'data', 'kutuphane', 'kitaplar.json'), 'utf8'));

if (!existsSync(TXT)) {
  console.error(`Kaynak klasör bulunamadı: ${TXT}`);
  process.exit(1);
}

// ---------- yardımcılar ----------
const temizAd = (s) => s.normalize('NFC').replace(/i̇/g, 'i').replace(/İ/g, 'İ');
const karsilastir = (s) =>
  temizAd(s)
    .replace(/[’‘`]/g, "'")
    .replace(/İ/g, 'i')
    .replace(/I/g, 'ı')
    .toLocaleLowerCase('tr')
    .replace(/\s+/g, ' ')
    .trim();
const HARF = { ç: 'c', ğ: 'g', ı: 'i', ö: 'o', ş: 's', ü: 'u', â: 'a', î: 'i', û: 'u', ê: 'e', ô: 'o' };
export const slug = (s) =>
  temizAd(s)
    .replace(/İ/g, 'i')
    .replace(/I/g, 'ı')
    .toLocaleLowerCase('tr')
    .replace(/[’‘'`]/g, '')
    .replace(/[çğıöşüâîûêô]/g, (h) => HARF[h])
    .normalize('NFD')
    .replace(/[̀-ͯ]/g, '')
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-+|-+$/g, '')
    .slice(0, 80)
    .replace(/-+$/, '') || 'bolum';
const sha = (s) => createHash('sha256').update(s).digest('hex');
const htmlCoz = (s) =>
  s
    .replace(/<[^>]+>/g, '')
    .replace(/&nbsp;/g, ' ')
    .replace(/&amp;/g, '&')
    .replace(/&#8217;|&rsquo;/g, '’')
    .replace(/&#8216;|&lsquo;/g, '‘')
    .replace(/&quot;/g, '"')
    .replace(/&#(\d+);/g, (_, n) => String.fromCodePoint(Number(n)))
    .trim();

// Küçük Kitaplar klasöründeki dosyaların adı numarasızdır ve bazılarında yazım bozuk
// (ör. "Hanimlar"). Görünen ad ve sıra, eserin HTML kopyasındaki sıraya göre verilir.
const KUCUK_KITAPLAR = [
  ['divan i harb i orfi', 'Divan-ı Harb-i Örfî'],
  ['hutbe i samiye', 'Hutbe-i Şamiye'],
  ['munazarat', 'Münazarat'],
  ['sunuhat', 'Sünuhat'],
  ['tuluat', 'Tulûat'],
  ['isarat', 'İşarat'],
  ['genclik rehberi', 'Gençlik Rehberi'],
  ['hanimlar rehberi', 'Hanımlar Rehberi'],
  ['konferans', 'Konferans'],
  ['nur cesmesi', 'Nur Çeşmesi'],
  ['nurun ilk kapisi', "Nur'un İlk Kapısı"],
];
const sade = (s) => slug(s).replace(/-/g, ' ');

// HTML kopyalarındaki başlıklar (tüm klasörler; Muhakemat HTML'de Küçük Kitaplar altında).
const htmlDosyalari = readdirSync(HTML, { recursive: true })
  .filter((f) => String(f).endsWith('.html'))
  .map((f) => join(HTML, String(f)));
const baslikOnbellek = new Map();
const htmlBasliklari = (yol) => {
  if (!baslikOnbellek.has(yol)) {
    const x = readFileSync(yol, 'utf8');
    const liste = [...x.matchAll(/<h([1-6])[^>]*>([\s\S]*?)<\/h\1>/g)].map((m) => ({
      seviye: Number(m[1]),
      metin: htmlCoz(m[2]),
    }));
    baslikOnbellek.set(yol, liste.filter((b) => b.metin));
  }
  return baslikOnbellek.get(yol);
};

// Bir TXT dosyasının satırlarına en çok başlığı oturan HTML dosyasını bulur.
function baslikEslestir(satirlar, adaylar) {
  const norm = satirlar.map(karsilastir);
  let enIyi = { yol: null, eslesen: [], skor: 0, toplam: 0 };
  for (const yol of adaylar) {
    const hs = htmlBasliklari(yol);
    if (!hs.length) continue;
    let i = 0;
    const eslesen = [];
    for (const h of hs) {
      const nh = karsilastir(h.metin);
      for (let j = i; j < norm.length; j++) {
        if (norm[j] === nh) {
          eslesen.push({ satir: j, seviye: h.seviye, metin: satirlar[j] });
          i = j + 1;
          break;
        }
      }
    }
    // Skor: eşleşen başlık sayısı; eşitlikte eşleşme oranı yüksek olan.
    const skor = eslesen.length + eslesen.length / hs.length;
    if (skor > enIyi.skor) enIyi = { yol, eslesen, skor, toplam: hs.length };
  }
  return enIyi;
}

const arapcaMi = (s) => {
  const harf = s.replace(/[\s\d\p{P}]/gu, '');
  if (!harf) return false;
  const ar = (harf.match(/[؀-ۿݐ-ݿﭐ-﷿ﹰ-﻿]/g) || []).length;
  return ar / harf.length > 0.6;
};

// ---------- aktarma ----------
const secilen = process.argv.slice(2);
const kitaplar = secilen.length ? KITAPLAR.filter((k) => secilen.includes(k.id)) : KITAPLAR;
mkdirSync(CIKTI, { recursive: true });

const eskiIcindekiler = existsSync(ICINDEKILER) ? JSON.parse(readFileSync(ICINDEKILER, 'utf8')) : {};
const icindekiler = { ...eskiIcindekiler };
const eskiRapor = existsSync(join(CIKTI, 'rapor.json')) ? JSON.parse(readFileSync(join(CIKTI, 'rapor.json'), 'utf8')) : {};
const rapor = { ...eskiRapor.kitaplar };
let hataVar = false;

for (const kitap of kitaplar) {
  const klasor = join(TXT, kitap.klasor);
  const dosyalar = readdirSync(klasor).filter((f) => f.endsWith('.txt'));
  // Muhakemat'ın HTML kopyası "14 Küçük Kitaplar" klasöründe (14.01 ...).
  const htmlAday = htmlDosyalari.filter((y) =>
    kitap.id === 'muhakemat' ? y.includes('14.01') : y.startsWith(join(HTML, kitap.klasor)),
  );

  const ogeler = dosyalar.map((dosya) => {
    const ad = dosya.replace(/\.txt$/, '');
    const m = ad.match(/^.+?-(\d+)-(.+)$/);
    let sira, bolumAdi;
    if (m) {
      sira = Number(m[1]);
      bolumAdi = temizAd(m[2]);
    } else {
      const s = sade(ad);
      const k = KUCUK_KITAPLAR.findIndex(([anahtar]) => anahtar === s);
      if (k < 0) throw new Error(`Sırası bilinmeyen dosya: ${kitap.klasor}/${dosya}`);
      sira = k + 1;
      bolumAdi = KUCUK_KITAPLAR[k][1];
    }
    return { dosya, sira, bolumAdi };
  });
  ogeler.sort((a, b) => a.sira - b.sira);

  // Emirdağ Lâhikası II'nin ilk dosyasının adı kaynakta yanlışlıkla "- I" yazılmış; içerik
  // II. cildin baş kısmıdır (takdim). Ad, cildin kendi adıyla gösterilir.
  if (kitap.id === 'emirdag-lahikasi-2' && ogeler[0]?.bolumAdi === 'Emirdağ Lâhikası - I') ogeler[0].bolumAdi = 'Emirdağ Lâhikası - II';

  const kullanilan = new Set();
  const bolumler = [];
  const kitapRapor = { bolum: 0, baslik: 0, satir: 0, karakter: 0, kelime: 0, uyarilar: [] };

  for (const [sira, oge] of ogeler.entries()) {
    const ham = readFileSync(join(klasor, oge.dosya), 'utf8');
    const tumSatirlar = ham.replace(/^﻿/, '').split(/\r?\n/);
    // Satır numaraları (1'den) kaynak dosyadakiyle aynı kalır; boş satırlar atlanır.
    const satirlar = [];
    tumSatirlar.forEach((s, i) => {
      if (s.trim()) satirlar.push({ no: i + 1, metin: s });
    });

    let id = slug(oge.bolumAdi);
    while (kullanilan.has(id)) id += '-2';
    kullanilan.add(id);

    const eslesme = baslikEslestir(
      satirlar.map((s) => s.metin),
      htmlAday,
    );
    if (!eslesme.yol) kitapRapor.uyarilar.push(`${oge.dosya}: HTML başlık kaynağı bulunamadı (yalnızca bölüm başlığı)`);
    else if (eslesme.toplam - eslesme.eslesen.length > 0)
      kitapRapor.uyarilar.push(`${oge.dosya}: ${eslesme.toplam - eslesme.eslesen.length}/${eslesme.toplam} HTML başlığı TXT'de ayrı satır olarak bulunamadı`);

    // Başlık satırları → kayıtlar (bölümler/alt bölümler). İlk satır bölüm adıyla aynıysa
    // ve en üst seviyedeyse bölümün kendi başlığı sayılır.
    const baslikSatirlari = new Map(eslesme.eslesen.map((e) => [e.satir, e.seviye]));
    const enUst = Math.min(...eslesme.eslesen.map((e) => e.seviye), 9);
    const kayitlar = [];
    const idler = new Set();
    let kok = { tur: 'bolum', id, ad: oge.bolumAdi, seviye: 0, ust: null, satirlar: [], ilkSatir: satirlar[0]?.no ?? 1 };
    kayitlar.push(kok);
    const yigin = [kok];
    satirlar.forEach((s, i) => {
      const sev = baslikSatirlari.get(i);
      if (sev !== undefined && !(i === 0 && sev === enUst)) {
        let altId = slug(s.metin);
        let n = 2;
        const temel = altId;
        while (idler.has(altId) || altId === id) altId = `${temel}-${n++}`;
        idler.add(altId);
        const seviye = sev - enUst + 1;
        while (yigin.length > 1 && yigin[yigin.length - 1].seviye >= seviye) yigin.pop();
        const kayit = { tur: 'baslik', id: altId, ad: s.metin.trim(), seviye, ust: yigin[yigin.length - 1].id, satirlar: [], ilkSatir: s.no, baslikSatiri: s };
        kayitlar.push(kayit);
        yigin.push(kayit);
      } else {
        yigin[yigin.length - 1].satirlar.push(s);
      }
    });

    // Doğrulama: kayıtlardaki satırlar sırayla birleştirildiğinde kaynakla birebir aynı olmalı.
    const yeniden = [];
    for (const k of kayitlar) {
      if (k.baslikSatiri) yeniden.push(k.baslikSatiri.metin);
      for (const s of k.satirlar) yeniden.push(s.metin);
    }
    const kaynakSatirlari = satirlar.map((s) => s.metin);
    const ayni = yeniden.length === kaynakSatirlari.length && yeniden.every((s, i) => s === kaynakSatirlari[i]);
    if (!ayni) {
      hataVar = true;
      kitapRapor.uyarilar.push(`HATA ${oge.dosya}: yeniden birleştirilen metin kaynakla aynı değil`);
    }

    const metin = kaynakSatirlari.join('\n');
    kitapRapor.bolum++;
    kitapRapor.baslik += kayitlar.length - 1;
    kitapRapor.satir += kaynakSatirlari.length;
    kitapRapor.karakter += metin.length;
    kitapRapor.kelime += metin.split(/\s+/).filter(Boolean).length;

    bolumler.push({
      book_id: kitap.id,
      book_name: kitap.ad,
      chapter_id: id,
      chapter_name: oge.bolumAdi,
      parent_chapter_id: null,
      sequence_number: sira + 1,
      source_file: `${kitap.klasor}/${oge.dosya}`,
      source_sha256: sha(ham),
      source_page: null, // kaynak TXT dosyalarında baskı sayfa numarası bulunmuyor
      heading_source: eslesme.yol ? eslesme.yol.slice(KAYNAK.length + 1).replace(/\\/g, '/') : null,
      dogrulandi: ayni,
      kayitlar: kayitlar.map((k, sira2) => ({
        chapter_id: k.id,
        chapter_name: k.ad,
        parent_chapter_id: k.ust,
        seviye: k.seviye,
        sequence_number: sira2 + 1,
        source_line: k.ilkSatir,
        content: k.satirlar.map((s) => ({ satir: s.no, metin: s.metin, arapca: arapcaMi(s.metin) || undefined })),
      })),
    });
  }

  writeFileSync(join(CIKTI, `${kitap.id}.json`), JSON.stringify({ ...kitap, bolumler }));
  icindekiler[kitap.id] = {
    bolum_sayisi: bolumler.length,
    bolumler: bolumler.map((b) => ({ id: b.chapter_id, ad: b.chapter_name })),
  };
  rapor[kitap.id] = kitapRapor;
  console.log(
    `${kitap.ad.padEnd(24)} ${String(kitapRapor.bolum).padStart(3)} bölüm  ${String(kitapRapor.baslik).padStart(5)} alt başlık  ${String(kitapRapor.kelime).padStart(7)} kelime  ${kitapRapor.uyarilar.length} uyarı`,
  );
}

// Kitap sırasını kitaplar.json'a göre düzenle.
const sirali = Object.fromEntries(KITAPLAR.filter((k) => icindekiler[k.id]).map((k) => [k.id, icindekiler[k.id]]));
writeFileSync(ICINDEKILER, JSON.stringify(sirali, null, 2) + '\n');
writeFileSync(join(CIKTI, 'rapor.json'), JSON.stringify({ tarih: new Date().toISOString(), kitaplar: rapor }, null, 2));
if (hataVar) {
  console.error('Doğrulama hatası var — rapor.json dosyasına bakın.');
  process.exit(1);
}
console.log('Tamam. Tüm bölümler kaynak dosyalarla satır satır doğrulandı.');
