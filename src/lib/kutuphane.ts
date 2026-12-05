// Kütüphane (Risale-i Nur Külliyatı çevrim içi okuma) ortak yardımcıları.
//
// YAYIN KURALI: Külliyat metinleri yayın izni alınana kadar YALNIZCA yerelde kullanılır.
//   - Tam metin `kaynak-referans/kutuphane-veri/` içindedir (git'e girmez, GitHub'a gitmez).
//   - Okuma sayfaları yalnızca bu veri varsa VE canlı derleme değilse üretilir. GitHub'daki
//     yayın derlemesinde veri bulunmadığı için bu sayfalar hiç oluşmaz.
//   - İzin alındığında: veri kaynağı ayrıca planlanır ve `OKUMA_ACIK` koşulu güncellenir.
import { existsSync, readFileSync } from 'node:fs';
import { join } from 'node:path';
import kitapListesi from '../data/kutuphane/kitaplar.json';
import icindekiler from '../data/kutuphane/icindekiler.json';

export interface Kitap {
  id: string;
  ad: string;
  klasor: string;
  grup: 'ana' | 'diger';
  aciklama: string;
}

export interface Satir {
  satir: number;
  metin: string;
  arapca?: boolean;
}

/** Bölüm içindeki bir kayıt: bölümün kendisi (seviye 0) veya bir alt başlık. */
export interface Kayit {
  chapter_id: string;
  chapter_name: string;
  parent_chapter_id: string | null;
  seviye: number;
  sequence_number: number;
  source_line: number;
  content: Satir[];
}

export interface Bolum {
  book_id: string;
  book_name: string;
  chapter_id: string;
  chapter_name: string;
  parent_chapter_id: null;
  sequence_number: number;
  source_file: string;
  source_sha256: string;
  source_page: null;
  heading_source: string | null;
  dogrulandi: boolean;
  kayitlar: Kayit[];
}

export interface KitapVerisi extends Kitap {
  bolumler: Bolum[];
}

export const KITAPLAR = kitapListesi as Kitap[];
export const ICINDEKILER = icindekiler as Record<string, { bolum_sayisi: number; bolumler: { id: string; ad: string }[] }>;

export const KITAP_GRUPLARI = [
  { anahtar: 'ana', ad: 'Ana eserler' },
  { anahtar: 'diger', ad: 'Diğer eserler' },
] as const;

const VERI_KLASORU = join(process.cwd(), 'kaynak-referans', 'kutuphane-veri');

/** Tam metin verisi bu bilgisayarda var mı? (GitHub'daki yayın derlemesinde yoktur.) */
export const VERI_VAR = existsSync(join(VERI_KLASORU, 'sozler.json'));

/** Okuma ekranı açık mı? Yalnızca yerel/önizleme derlemelerinde ve veri varken. */
export const OKUMA_ACIK = VERI_VAR && !import.meta.env.HAKIKATLER_URETIM;

const onbellek = new Map<string, KitapVerisi>();
export function kitapVerisi(id: string): KitapVerisi | null {
  if (!OKUMA_ACIK) return null;
  if (!onbellek.has(id)) {
    const yol = join(VERI_KLASORU, `${id}.json`);
    if (!existsSync(yol)) return null;
    onbellek.set(id, JSON.parse(readFileSync(yol, 'utf8')) as KitapVerisi);
  }
  return onbellek.get(id)!;
}

/** Okuma ekranında var olan kitaplar (veri dosyası bulunanlar). */
export const okunabilirKitaplar = (): KitapVerisi[] =>
  KITAPLAR.map((k) => kitapVerisi(k.id)).filter((k): k is KitapVerisi => k !== null);

export const kitapAdresi = (kitap: string) => `/kutuphane/${kitap}/`;
export const bolumAdresi = (kitap: string, bolum: string) => `/kutuphane/${kitap}/${bolum}/`;

/** Alt başlıkları ağaç yapısına çevirir (içindekiler menüsü için). */
export interface BaslikDugumu {
  id: string;
  ad: string;
  alt: BaslikDugumu[];
}
export function baslikAgaci(bolum: Bolum): BaslikDugumu[] {
  const dugumler = new Map<string, BaslikDugumu>();
  const kok: BaslikDugumu[] = [];
  for (const k of bolum.kayitlar.slice(1)) {
    const d = { id: k.chapter_id, ad: k.chapter_name, alt: [] };
    dugumler.set(k.chapter_id, d);
    const ust = k.parent_chapter_id ? dugumler.get(k.parent_chapter_id) : undefined;
    (ust ? ust.alt : kok).push(d);
  }
  return kok;
}

const kacis = (s: string) => s.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;');

/** Bir kaynak satırın görünümü. Metin AYNEN korunur; yalnızca haşiye numaraları bağlantıya
 *  çevrilir ve "***" ayraçları işaretlenir. */
export interface SatirGorunumu {
  tur: 'paragraf' | 'arapca' | 'dipnot' | 'ayrac';
  id: string;
  html: string;
}
export function satirGorunumu(s: Satir, gorulenRef: Set<string>): SatirGorunumu {
  const id = `p-${s.satir}`;
  if (/^\*{1,3}$/.test(s.metin.trim())) return { tur: 'ayrac', id, html: kacis(s.metin.trim()) };
  if (s.arapca) return { tur: 'arapca', id, html: kacis(s.metin) };
  const dipnot = s.metin.match(/^\[(\d+)\]/);
  if (dipnot) {
    const n = dipnot[1];
    const govde = kacis(s.metin.slice(dipnot[0].length));
    return {
      tur: 'dipnot',
      id: `dn-${n}`,
      html: `<a class="dn-geri" href="#dr-${n}" aria-label="Metne dön (haşiye ${n})">[${n}]</a>${govde}`,
    };
  }
  const html = kacis(s.metin).replace(/\[(\d+)\]/g, (_, n: string) => {
    const ilk = !gorulenRef.has(n);
    gorulenRef.add(n);
    return `<a class="dn-ref" href="#dn-${n}"${ilk ? ` id="dr-${n}"` : ''}>[${n}]</a>`;
  });
  return { tur: 'paragraf', id, html };
}

/** Bölümün ilk düz metin satırlarından kısa açıklama (meta description) üretir. */
export function bolumOzeti(bolum: Bolum, uzunluk = 155): string {
  const metin = bolum.kayitlar
    .flatMap((k) => k.content)
    .filter((s) => !s.arapca && s.metin.length > 40)
    .map((s) => s.metin)
    .join(' ');
  if (!metin) return `${bolum.book_name} — ${bolum.chapter_name}`;
  return metin.length > uzunluk ? `${metin.slice(0, uzunluk).replace(/\s+\S*$/, '')}…` : metin;
}
