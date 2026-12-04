// Sitenin içerik bölümleri. Yeni bir bölüm eklemek için:
// 1) buraya ekleyin, 2) src/content.config.ts içinde koleksiyonunu tanımlayın.

// Sıra = menü, ana sayfa ve altbilgideki sıra.
export const BOLUM_ANAHTARLARI = [
  'hutbeler',
  'vecizeler',
  'teknoloji',
  'projeler',
  // (Dijital Projeler'den sonra üst menüde "Medrese Bul" sayfası durur — bkz. MEDRESE_BUL.)
  'medya',
  'belgeler',
  'arsiv',
  // Aşağıdakiler üst menüde tek bir açılır düğmede toplanır (bkz. MENU_GRUBU).
  'haberler',
  'duyurular',
  'arastirmalar',
  'akademik',
  'etkinlikler',
] as const;

export type BolumAnahtari = (typeof BOLUM_ANAHTARLARI)[number];

export interface Bolum {
  anahtar: BolumAnahtari;
  ad: string; // menü ve başlıklarda
  tekil: string; // rozetlerde ("Haber", "Duyuru"…)
  aciklama: string;
  anaMenude: boolean;
  /** Doluysa üst menüde ayrı başlık olarak değil, bu gruptaki açılır düğmenin içinde görünür. */
  grup?: 'haber-arastirma';
}

/** İçerik bölümü olmayan, üst menüde bir bölümden hemen sonra duran sayfa. */
export const MEDRESE_BUL = {
  yol: '/medrese-bul/',
  ad: 'Medrese Bul',
  aciklama: 'Adresinize yakın Risale-i Nur medresesi ve ders halkalarıyla iletişim kurmak için başvuru formu.',
  sonra: 'projeler',
} as const;

/** Üst menünün sonundaki açılır düğme. */
export const MENU_GRUBU = { anahtar: 'haber-arastirma', ad: 'Haber ve Araştırma' } as const;

export const BOLUMLER: Record<BolumAnahtari, Bolum> = {
  hutbeler: {
    anahtar: 'hutbeler',
    ad: 'Hutbeler',
    tekil: 'Hutbe',
    aciklama: 'Hutbe metinleri ve hutbeler üzerine çalışmalar.',
    anaMenude: true,
  },
  haberler: {
    anahtar: 'haberler',
    ad: 'Haberler',
    tekil: 'Haber',
    aciklama: 'Risale-i Nur etrafındaki çalışmalara dair kaynağı belirtilmiş güncel haberler.',
    anaMenude: true,
    grup: 'haber-arastirma',
  },
  duyurular: {
    anahtar: 'duyurular',
    ad: 'Duyurular',
    tekil: 'Duyuru',
    aciklama: 'Yayın, proje ve etkinliklerle ilgili duyurular.',
    anaMenude: false,
    grup: 'haber-arastirma',
  },
  arastirmalar: {
    anahtar: 'arastirmalar',
    ad: 'Araştırmalar',
    tekil: 'Araştırma',
    aciklama: 'Araştırmalar, incelemeler ve değerlendirme yazıları.',
    anaMenude: true,
    grup: 'haber-arastirma',
  },
  akademik: {
    anahtar: 'akademik',
    ad: 'Akademik',
    tekil: 'Akademik Çalışma',
    aciklama: 'Tezler, makaleler, bildiriler ve diğer akademik çalışmalar.',
    anaMenude: true,
    grup: 'haber-arastirma',
  },
  teknoloji: {
    anahtar: 'teknoloji',
    ad: 'Yapay Zekâ ve Teknoloji',
    tekil: 'Teknoloji',
    aciklama: 'Yapay zekâ ve teknoloji alanındaki çalışmalar ve deneyimler.',
    anaMenude: true,
  },
  projeler: {
    anahtar: 'projeler',
    ad: 'Dijital Projeler',
    tekil: 'Proje',
    aciklama: 'Dijital projeler, uygulamalar ve araçlar.',
    anaMenude: false,
  },
  etkinlikler: {
    anahtar: 'etkinlikler',
    ad: 'Etkinlikler',
    tekil: 'Etkinlik',
    aciklama: 'Konferanslar, sempozyumlar, paneller ve diğer etkinlikler.',
    anaMenude: true,
    grup: 'haber-arastirma',
  },
  vecizeler: {
    anahtar: 'vecizeler',
    ad: 'Vecizeler',
    tekil: 'Vecize',
    aciklama: 'Kaynağı eksiksiz gösterilmiş kısa alıntılar.',
    anaMenude: true,
  },
  medya: {
    anahtar: 'medya',
    ad: 'Medya',
    tekil: 'Medya',
    aciklama: 'Risale-i Nur ile ilgili internet siteleri rehberi; görseller, infografikler ve videolar.',
    anaMenude: false,
  },
  belgeler: {
    anahtar: 'belgeler',
    ad: 'Belgeler ve Raporlar',
    tekil: 'Belge',
    aciklama: 'PDF, rapor ve diğer dosyalar.',
    anaMenude: false,
  },
  arsiv: {
    anahtar: 'arsiv',
    ad: 'Arşiv',
    tekil: 'Arşiv Belgesi',
    aciklama: 'Kökeni ve yayın izni belgelenmiş tarihî belgeler ve arşiv içerikleri.',
    anaMenude: true,
  },
};

export const bolumListesi = (): Bolum[] => BOLUM_ANAHTARLARI.map((a) => BOLUMLER[a]);
/** Üst menüde doğrudan görünen bölümler. */
export const anaMenuBolumleri = (): Bolum[] => bolumListesi().filter((b) => !b.grup);
/** Üst menünün sonundaki açılır düğmede toplanan bölümler. */
export const grupBolumleri = (): Bolum[] => bolumListesi().filter((b) => b.grup === MENU_GRUBU.anahtar);
