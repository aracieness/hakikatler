// Sitenin içerik bölümleri. Yeni bir bölüm eklemek için:
// 1) buraya ekleyin, 2) src/content.config.ts içinde koleksiyonunu tanımlayın.

// Sıra = menü, ana sayfa ve altbilgideki sıra.
export const BOLUM_ANAHTARLARI = [
  'hutbeler',
  'belgeler',
  'vecizeler',
  'teknoloji',
  // (Tüm Dijital Projeler'den sonra üst menüde "Medrese Bul" sayfası durur — bkz. MEDRESE_BUL.)
  'medya',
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
  /** Arama sonuçlarında görünen başlık (≤ 45 karakter; sayfadaki başlık değişmez). */
  seoBaslik?: string;
  /** Arama sonuçlarında görünen açıklama; yoksa `aciklama`. */
  seoAciklama?: string;
  anaMenude: boolean;
  /** Doluysa üst menüde ayrı başlık olarak değil, bu gruptaki açılır düğmenin içinde görünür. */
  grup?: 'haber-arastirma';
}

/** İçerik bölümü olmayan, üst menüde bir bölümden hemen sonra duran sayfa. */
export const MEDRESE_BUL = {
  yol: '/medrese-bul/',
  ad: 'Medrese Bul',
  aciklama: 'Adresinize yakın Risale-i Nur medresesi ve ders halkalarıyla iletişim kurmak için başvuru formu.',
  sonra: 'teknoloji',
} as const;

/** Üst menüde "Medrese Bul"dan hemen sonra duran kişisel okuma takip sayfası (içerik bölümü değil). */
export const OKUMA_TAKIP = {
  yol: '/okuma-takip/',
  ad: 'Okuma Takip',
  aciklama: 'Risale-i Nur okumalarınızı kaydedin; ömürlük ve yıllık külliyat hedefinizi, çetelenizi ve istatistiklerinizi takip edin.',
} as const;

/** Üst menünün sonundaki açılır düğme. */
export const MENU_GRUBU = { anahtar: 'haber-arastirma', ad: 'Haber ve Araştırma' } as const;

export const BOLUMLER: Record<BolumAnahtari, Bolum> = {
  hutbeler: {
    anahtar: 'hutbeler',
    ad: 'Hutbeler',
    seoBaslik: 'Cuma Hutbeleri (Word İndir)',
    tekil: 'Hutbe',
    aciklama: 'Risale-i Nur iktibaslarıyla hazırlanmış Cuma hutbeleri; Word dosyası olarak indirilebilir.',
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
    seoBaslik: 'Risale-i Nur Üzerine Akademik Çalışmalar',
    seoAciklama: 'Risale-i Nur ve Bediüzzaman Said Nursî üzerine tez, makale ve kitap incelemeleri; künyeleri ve kaynak bağlantılarıyla.',
    tekil: 'Akademik Çalışma',
    aciklama: 'Tezler, makaleler, bildiriler ve diğer akademik çalışmalar.',
    anaMenude: true,
    grup: 'haber-arastirma',
  },
  teknoloji: {
    anahtar: 'teknoloji',
    ad: 'Tüm Dijital Projeler',
    seoBaslik: 'Risale-i Nur Uygulamaları ve Yapay Zekâ',
    tekil: 'Dijital Proje',
    aciklama: 'Risale-i Nur üzerine yapay zekâ, yazılım ve dijital projeler; uygulamalar, araçlar ve çalışmalar.',
    anaMenude: true,
  },
  etkinlikler: {
    anahtar: 'etkinlikler',
    ad: 'Etkinlikler',
    seoBaslik: 'Risale-i Nur Sempozyum ve Etkinlikleri',
    seoAciklama: 'Risale-i Nur ve Bediüzzaman Said Nursî üzerine düzenlenen sempozyum, konferans ve panellerin tarih, yer ve kaynak bilgileri.',
    tekil: 'Etkinlik',
    aciklama: 'Konferanslar, sempozyumlar, paneller ve diğer etkinlikler.',
    anaMenude: true,
    grup: 'haber-arastirma',
  },
  vecizeler: {
    anahtar: 'vecizeler',
    ad: 'Vecizeler',
    seoBaslik: 'Risale-i Nur Vecizeleri: Resimli Kartlar',
    tekil: 'Vecize',
    aciklama: "Risale-i Nur Külliyatı'ndan resimli vecize kartları; kaynağı gösterilmiş kısa alıntılar.",
    anaMenude: true,
  },
  medya: {
    anahtar: 'medya',
    ad: 'Medya',
    seoBaslik: 'Risale-i Nur Siteleri Rehberi',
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
};

export const bolumListesi = (): Bolum[] => BOLUM_ANAHTARLARI.map((a) => BOLUMLER[a]);
/** Üst menüde doğrudan görünen bölümler. */
export const anaMenuBolumleri = (): Bolum[] => bolumListesi().filter((b) => !b.grup);
/** Üst menünün sonundaki açılır düğmede toplanan bölümler. */
export const grupBolumleri = (): Bolum[] => bolumListesi().filter((b) => b.grup === MENU_GRUBU.anahtar);
