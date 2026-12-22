// Okuma Takip — veri modeli ve saf hesaplar.
//
// Bu dosya tarayıcıya ve sayfaya bağlı DEĞİLDİR (DOM, localStorage yok); bu yüzden
// `node --test` ile doğrudan sınanır (tests/okuma-takip.test.mjs). Başka dosya içe aktarmaz.
//
// Eşitlemeye hazırlık: her kayıt bir `id` ve `guncelleme` (Date.now()) taşır; silinen kayıt
// listeden atılmaz, `silindi: true` olur. Böylece ileride hesap/bulut deposu geldiğinde iki
// cihazın verisi `birlestir()` ile "en yeni kayıt kazanır" kuralıyla birleştirilir.

// ---------------------------------------------------------------- tipler
export type Tarih = string; // 'YYYY-AA-GG' (yerel gün)

export interface SayfaAraligi {
  ilk: number; // eserin ilk metin sayfası
  son: number; // son sayfa
}

export interface KitapTanimi extends SayfaAraligi {
  id: string;
  ad: string;
}

export interface Profil {
  yas: number | null; // girildiği yıldaki yaş
  yasYili: number | null; // yaşın girildiği yıl (mevcut yaş her yıl kendiliğinden artar)
  hedefYas: number | null; // varsayım; yaşam tahmini değildir
  yillikHedef: number | null; // yılda kaç külliyat turu
  baslangic: Tarih | null; // ömürlük hedefin başladığı gün
  guncelleme: number;
}

export interface OkumaKaydi {
  id: string;
  tarih: Tarih;
  kitap: string;
  bolum?: string;
  baslangicSayfa?: number | null;
  bitisSayfa?: number | null;
  sayfa: number; // toplam okunan sayfa
  sure?: number | null; // dakika
  not?: string;
  guncelleme: number;
  silindi?: boolean;
}

export interface KitapDurumu {
  baslama?: Tarih | null;
  kaldigi?: number | null; // kaldığı sayfa numarası
  tamamlandi?: Tarih | null;
  guncelleme: number;
}

export interface Tur {
  id: string;
  tarih: Tarih; // turun tamamlandığı gün
  not?: string;
  guncelleme: number;
  silindi?: boolean;
}

export interface TakipVerisi {
  surum: 1;
  profil: Profil;
  sayfaSayilari: Record<string, SayfaAraligi & { guncelleme: number }>; // kullanıcının kendi baskısı
  kayitlar: OkumaKaydi[];
  kitaplar: Record<string, KitapDurumu>; // içinde bulunulan turdaki durum
  turlar: Tur[];
}

export const bosVeri = (): TakipVerisi => ({
  surum: 1,
  profil: { yas: null, yasYili: null, hedefYas: null, yillikHedef: null, baslangic: null, guncelleme: 0 },
  sayfaSayilari: {},
  kayitlar: [],
  kitaplar: {},
  turlar: [],
});

// ---------------------------------------------------------------- tarih yardımcıları
const iki = (n: number) => String(n).padStart(2, '0');
export const gunMetni = (d: Date): Tarih => `${d.getFullYear()}-${iki(d.getMonth() + 1)}-${iki(d.getDate())}`;
export const metindenGun = (t: Tarih): Date => {
  const [y, a, g] = t.split('-').map(Number);
  return new Date(y, a - 1, g);
};
export const gunEkle = (t: Tarih, n: number): Tarih => {
  const d = metindenGun(t);
  d.setDate(d.getDate() + n);
  return gunMetni(d);
};
/** Haftanın başı: pazartesi. */
export const haftaBasi = (t: Tarih): Tarih => {
  const gun = metindenGun(t).getDay(); // 0 = pazar
  return gunEkle(t, -((gun + 6) % 7));
};
export const gecerliTarih = (t: unknown): t is Tarih =>
  typeof t === 'string' && /^\d{4}-\d{2}-\d{2}$/.test(t) && gunMetni(metindenGun(t)) === t;

// ---------------------------------------------------------------- kitaplar ve sayfalar
export const sayfaSayisi = (a: SayfaAraligi): number => Math.max(0, a.son - a.ilk + 1);

/** Varsayılan sayfa aralıklarına kullanıcının kendi baskısındaki değerleri uygular. */
export function kitapListesi(varsayilan: KitapTanimi[], v: TakipVerisi): KitapTanimi[] {
  return varsayilan.map((k) => {
    const o = v.sayfaSayilari[k.id];
    return o ? { ...k, ilk: o.ilk, son: o.son } : k;
  });
}

export const kulliyatSayfasi = (kitaplar: KitapTanimi[]): number =>
  kitaplar.reduce((t, k) => t + sayfaSayisi(k), 0);

/** Başlangıç/bitiş sayfasından okunan sayfa (ikisi de dahil). Geçersizse null. */
export function araliktanSayfa(baslangic: number | null | undefined, bitis: number | null | undefined): number | null {
  if (!Number.isFinite(baslangic) || !Number.isFinite(bitis)) return null;
  const s = (bitis as number) - (baslangic as number) + 1;
  return s > 0 ? s : null;
}

/** Bir kitapta içinde bulunulan turda okunan sayfa ve oran (kaldığı yere göre). */
export function kitapIlerlemesi(k: KitapTanimi, d: KitapDurumu | undefined) {
  const toplam = sayfaSayisi(k);
  if (d?.tamamlandi) return { okunan: toplam, toplam, oran: toplam ? 1 : 0 };
  const kaldigi = d?.kaldigi;
  const okunan = Number.isFinite(kaldigi) ? Math.min(toplam, Math.max(0, (kaldigi as number) - k.ilk + 1)) : 0;
  return { okunan, toplam, oran: toplam ? okunan / toplam : 0 };
}

/** İçinde bulunulan külliyat turunun ilerlemesi (sayfa bazında). */
export function turIlerlemesi(kitaplar: KitapTanimi[], v: TakipVerisi) {
  let okunan = 0;
  let toplam = 0;
  let biten = 0;
  for (const k of kitaplar) {
    const i = kitapIlerlemesi(k, v.kitaplar[k.id]);
    okunan += i.okunan;
    toplam += i.toplam;
    if (v.kitaplar[k.id]?.tamamlandi) biten++;
  }
  return { okunan, toplam, oran: toplam ? okunan / toplam : 0, bitenKitap: biten, kitapSayisi: kitaplar.length };
}

export const turTamamlanabilir = (kitaplar: KitapTanimi[], v: TakipVerisi) =>
  kitaplar.length > 0 && kitaplar.every((k) => Boolean(v.kitaplar[k.id]?.tamamlandi));

// ---------------------------------------------------------------- ömürlük hedef
export function mevcutYas(p: Profil, bugun: Tarih): number | null {
  if (p.yas == null || p.yasYili == null) return null;
  return p.yas + (metindenGun(bugun).getFullYear() - p.yasYili);
}

export interface OmurlukHedef {
  mevcutYas: number;
  hedefYas: number;
  kalanYil: number;
  yillikHedef: number;
  omurlukToplam: number; // (hedef yaş − başlangıçtaki yaş) × yıllık hedef
  tamamlanan: number; // hedefin başlangıcından bu yana tamamlanan turlar
  kalan: number;
  yuzde: number; // 0–100
}

/**
 * Ömürlük hedef. Toplam, hedefin konduğu yıldaki yaşa göre hesaplanır ve yıllar geçtikçe
 * değişmez; "kalan yıl" ise mevcut yaşa göre azalır. Girdiler eksik/tutarsızsa null.
 */
export function omurlukHedef(v: TakipVerisi, bugun: Tarih): OmurlukHedef | null {
  const p = v.profil;
  const yas = mevcutYas(p, bugun);
  if (yas == null || p.hedefYas == null || p.yillikHedef == null || p.yasYili == null || p.yas == null) return null;
  if (p.yillikHedef <= 0) return null;
  const baslangicYili = p.baslangic ? metindenGun(p.baslangic).getFullYear() : p.yasYili;
  const baslangicYasi = p.yas + (baslangicYili - p.yasYili);
  const yilSayisi = Math.max(0, p.hedefYas - baslangicYasi);
  const omurlukToplam = Math.round(yilSayisi * p.yillikHedef * 100) / 100;
  const tamamlanan = canliTurlar(v).filter((t) => !p.baslangic || t.tarih >= p.baslangic).length;
  return {
    mevcutYas: yas,
    hedefYas: p.hedefYas,
    kalanYil: Math.max(0, p.hedefYas - yas),
    yillikHedef: p.yillikHedef,
    omurlukToplam,
    tamamlanan,
    kalan: Math.max(0, Math.round((omurlukToplam - tamamlanan) * 100) / 100),
    yuzde: omurlukToplam > 0 ? Math.min(100, (tamamlanan / omurlukToplam) * 100) : 0,
  };
}

// ---------------------------------------------------------------- istatistikler
export const canliKayitlar = (v: TakipVerisi) => v.kayitlar.filter((k) => !k.silindi);
export const canliTurlar = (v: TakipVerisi) =>
  v.turlar.filter((t) => !t.silindi).sort((a, b) => a.tarih.localeCompare(b.tarih));

/** Gün → okunan sayfa. */
export function gunlukToplamlar(v: TakipVerisi): Map<Tarih, number> {
  const m = new Map<Tarih, number>();
  for (const k of canliKayitlar(v)) m.set(k.tarih, (m.get(k.tarih) ?? 0) + (k.sayfa || 0));
  return m;
}

/**
 * Günlük seri: art arda okunan gün sayısı. Bugün henüz okunmadıysa seri dünden sayılır
 * (gün bitmeden seri "kırılmış" görünmez).
 */
export function gunlukSeri(v: TakipVerisi, bugun: Tarih): number {
  const g = gunlukToplamlar(v);
  let gun = (g.get(bugun) ?? 0) > 0 ? bugun : gunEkle(bugun, -1);
  let seri = 0;
  while ((g.get(gun) ?? 0) > 0) {
    seri++;
    gun = gunEkle(gun, -1);
  }
  return seri;
}

/** En uzun seri (tüm zamanlar). */
export function enUzunSeri(v: TakipVerisi): number {
  const gunler = [...gunlukToplamlar(v).entries()].filter(([, s]) => s > 0).map(([t]) => t).sort();
  let enUzun = 0;
  let simdiki = 0;
  let onceki: Tarih | null = null;
  for (const t of gunler) {
    simdiki = onceki && gunEkle(onceki, 1) === t ? simdiki + 1 : 1;
    enUzun = Math.max(enUzun, simdiki);
    onceki = t;
  }
  return enUzun;
}

export interface BuYilkiHedef {
  tamHedef: number; // tam yılın hedefi (sayfa)
  hedef: number; // bu yıl için hedef: hedef yıl içinde başladıysa kalan günlere oranlı
  oranli: boolean; // hedef yıl içinde başladığı için küçültüldü mü
  okunan: number; // bu yıl, hedefin başlangıcından bu yana okunan sayfa
  kalan: number;
  gunluk: number; // yıl sonuna kadar günde kaç sayfa
  oran: number; // okunan / hedef
}

/**
 * Bu yılın sayfa hedefi. Hedef yıl içinde başladıysa bütün yılın yükü kalan günlere bindirilmez:
 * hedef, başlangıçtan yıl sonuna kalan gün oranında küçülür. Yıllık hedef yoksa null.
 */
export function buYilkiHedef(v: TakipVerisi, kitaplar: KitapTanimi[], bugun: Tarih): BuYilkiHedef | null {
  const yh = v.profil.yillikHedef;
  const kSayfa = kulliyatSayfasi(kitaplar);
  if (!yh || yh <= 0 || kSayfa <= 0) return null;
  const yil = bugun.slice(0, 4);
  // iki gün dahil gün sayısı (yaz saati farkına karşı UTC)
  const gunSayisi = (a: Tarih, b: Tarih) => Math.round((Date.parse(b) - Date.parse(a)) / 864e5) + 1;
  const yilBasi = `${yil}-01-01`;
  const yilSonu = `${yil}-12-31`;
  const b = v.profil.baslangic;
  const oranli = Boolean(b && b > yilBasi && b <= yilSonu);
  const ilkGun = oranli ? (b as Tarih) : yilBasi;
  const tamHedef = Math.round(yh * kSayfa);
  const hedef = Math.max(1, Math.round((yh * kSayfa * gunSayisi(ilkGun, yilSonu)) / gunSayisi(yilBasi, yilSonu)));
  const okunan = canliKayitlar(v)
    .filter((k) => k.tarih >= ilkGun && k.tarih <= bugun)
    .reduce((t, k) => t + (k.sayfa || 0), 0);
  const kalan = Math.max(0, hedef - okunan);
  return {
    tamHedef,
    hedef,
    oranli,
    okunan,
    kalan,
    gunluk: Math.ceil(kalan / gunSayisi(bugun > ilkGun ? bugun : ilkGun, yilSonu)),
    oran: okunan / hedef,
  };
}

export interface Istatistik {
  bugun: number;
  hafta: number;
  ay: number;
  yil: number;
  toplam: number;
  toplamSure: number; // dakika
  okunanGun: number;
  tamamlananKitap: number; // tüm turlar dahil: biten turlar × kitap sayısı + bu turda bitenler
  tamamlananKulliyat: number;
  seri: number;
  enUzunSeri: number;
  yillikOran: number | null; // bu yılki hedefe göre (bkz. buYilkiHedef)
  omurlukOran: number | null; // tamamlanan / ömürlük toplam
}

export function istatistik(v: TakipVerisi, kitaplar: KitapTanimi[], bugun: Tarih): Istatistik {
  const hb = haftaBasi(bugun);
  const ay = bugun.slice(0, 7);
  const yil = bugun.slice(0, 4);
  const s = { bugun: 0, hafta: 0, ay: 0, yil: 0, toplam: 0, toplamSure: 0 };
  for (const k of canliKayitlar(v)) {
    const n = k.sayfa || 0;
    s.toplam += n;
    s.toplamSure += k.sure || 0;
    if (k.tarih > bugun) continue; // ileri tarihli kayıt dönem toplamlarına girmez
    if (k.tarih === bugun) s.bugun += n;
    if (k.tarih >= hb) s.hafta += n;
    if (k.tarih.startsWith(ay)) s.ay += n;
    if (k.tarih.startsWith(yil)) s.yil += n;
  }
  const turlar = canliTurlar(v).length;
  const buTurBiten = kitaplar.filter((k) => v.kitaplar[k.id]?.tamamlandi).length;
  const oh = omurlukHedef(v, bugun);
  return {
    ...s,
    okunanGun: [...gunlukToplamlar(v).values()].filter((n) => n > 0).length,
    tamamlananKitap: turlar * kitaplar.length + buTurBiten,
    tamamlananKulliyat: turlar,
    seri: gunlukSeri(v, bugun),
    enUzunSeri: enUzunSeri(v),
    yillikOran: buYilkiHedef(v, kitaplar, bugun)?.oran ?? null,
    omurlukOran: oh && oh.omurlukToplam > 0 ? oh.tamamlanan / oh.omurlukToplam : null,
  };
}

/** Son `adet` ayın sayfa toplamları (eskiden yeniye). Anahtar 'YYYY-AA'. */
export function aylikGrafik(v: TakipVerisi, bugun: Tarih, adet = 12): { ay: string; sayfa: number }[] {
  const d = metindenGun(bugun);
  const aylar: string[] = [];
  for (let i = adet - 1; i >= 0; i--) {
    const x = new Date(d.getFullYear(), d.getMonth() - i, 1);
    aylar.push(`${x.getFullYear()}-${iki(x.getMonth() + 1)}`);
  }
  const m = new Map(aylar.map((a) => [a, 0]));
  for (const k of canliKayitlar(v)) {
    const a = k.tarih.slice(0, 7);
    if (m.has(a)) m.set(a, (m.get(a) ?? 0) + (k.sayfa || 0));
  }
  return aylar.map((ay) => ({ ay, sayfa: m.get(ay) ?? 0 }));
}

/** Kayıt bulunan ilk yıldan bu yıla kadar her yılın sayfa toplamı. */
export function yillikGrafik(v: TakipVerisi, bugun: Tarih): { yil: number; sayfa: number }[] {
  const buYil = metindenGun(bugun).getFullYear();
  const m = new Map<number, number>();
  for (const k of canliKayitlar(v)) {
    const y = Number(k.tarih.slice(0, 4));
    m.set(y, (m.get(y) ?? 0) + (k.sayfa || 0));
  }
  if (!m.size) return [{ yil: buYil, sayfa: 0 }];
  const ilk = Math.min(...m.keys(), buYil);
  const son = Math.max(...m.keys(), buYil);
  const sonuc = [];
  for (let y = ilk; y <= son; y++) sonuc.push({ yil: y, sayfa: m.get(y) ?? 0 });
  return sonuc;
}

// ---------------------------------------------------------------- kayıt işlemleri
/** Günlük kayıttan sonra kitabın kaldığı yeri ileri taşır (geri götürmez). */
export function kaldigiYeriGuncelle(v: TakipVerisi, k: OkumaKaydi, simdi: number): void {
  if (!Number.isFinite(k.bitisSayfa)) return;
  const d = v.kitaplar[k.kitap] ?? { guncelleme: simdi };
  if (d.tamamlandi) return;
  if (!d.baslama) d.baslama = k.tarih;
  if (!Number.isFinite(d.kaldigi) || (k.bitisSayfa as number) > (d.kaldigi as number)) d.kaldigi = k.bitisSayfa;
  d.guncelleme = simdi;
  v.kitaplar[k.kitap] = d;
}

/** Bütün kitaplar bitince turu kaydeder ve kitapları yeni tur için sıfırlar. */
export function turuTamamla(v: TakipVerisi, kitaplar: KitapTanimi[], id: string, simdi: number): Tur | null {
  if (!turTamamlanabilir(kitaplar, v)) return null;
  const tarih = kitaplar.map((k) => v.kitaplar[k.id]!.tamamlandi as Tarih).sort().at(-1)!;
  const tur: Tur = { id, tarih, guncelleme: simdi };
  v.turlar.push(tur);
  for (const k of kitaplar) v.kitaplar[k.id] = { baslama: null, kaldigi: null, tamamlandi: null, guncelleme: simdi };
  return tur;
}

// ---------------------------------------------------------------- birleştirme (eşitleme için)
function kayitBirlestir<T extends { id: string; guncelleme: number }>(a: T[], b: T[]): T[] {
  const m = new Map<string, T>();
  for (const x of [...a, ...b]) {
    const v = m.get(x.id);
    if (!v || x.guncelleme > v.guncelleme) m.set(x.id, x);
  }
  return [...m.values()];
}
function sozlukBirlestir<T extends { guncelleme: number }>(a: Record<string, T>, b: Record<string, T>) {
  const s: Record<string, T> = { ...a };
  for (const [k, x] of Object.entries(b)) if (!s[k] || x.guncelleme > s[k].guncelleme) s[k] = x;
  return s;
}

/** İki cihazın verisini birleştirir: her kayıtta en yeni `guncelleme` kazanır. */
export function birlestir(a: TakipVerisi, b: TakipVerisi): TakipVerisi {
  return {
    surum: 1,
    profil: b.profil.guncelleme > a.profil.guncelleme ? b.profil : a.profil,
    sayfaSayilari: sozlukBirlestir(a.sayfaSayilari, b.sayfaSayilari),
    kayitlar: kayitBirlestir(a.kayitlar, b.kayitlar),
    kitaplar: sozlukBirlestir(a.kitaplar, b.kitaplar),
    turlar: kayitBirlestir(a.turlar, b.turlar),
  };
}

/** Yedek dosyasından/depodan gelen veriyi doğrular; bozuk alanları atar. */
export function veriDogrula(ham: unknown): TakipVerisi | null {
  if (!ham || typeof ham !== 'object') return null;
  const h = ham as Partial<TakipVerisi>;
  if (h.surum !== 1) return null;
  const v = bosVeri();
  if (h.profil && typeof h.profil === 'object') v.profil = { ...v.profil, ...h.profil };
  const sayi = (n: unknown) => typeof n === 'number' && Number.isFinite(n);
  if (h.sayfaSayilari && typeof h.sayfaSayilari === 'object')
    for (const [k, x] of Object.entries(h.sayfaSayilari))
      if (x && sayi(x.ilk) && sayi(x.son) && x.son >= x.ilk) v.sayfaSayilari[k] = { ilk: x.ilk, son: x.son, guncelleme: sayi(x.guncelleme) ? x.guncelleme : 0 };
  if (Array.isArray(h.kayitlar))
    v.kayitlar = h.kayitlar.filter(
      (k) => k && typeof k.id === 'string' && gecerliTarih(k.tarih) && typeof k.kitap === 'string' && sayi(k.sayfa) && k.sayfa >= 0,
    );
  if (h.kitaplar && typeof h.kitaplar === 'object')
    for (const [k, x] of Object.entries(h.kitaplar)) if (x && typeof x === 'object') v.kitaplar[k] = { ...x, guncelleme: typeof x.guncelleme === 'number' ? x.guncelleme : 0 };
  if (Array.isArray(h.turlar)) v.turlar = h.turlar.filter((t) => t && typeof t.id === 'string' && gecerliTarih(t.tarih));
  return v;
}
