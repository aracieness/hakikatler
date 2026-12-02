// Sitenin içerik bölümleri. Yeni bir bölüm eklemek için:
// 1) buraya ekleyin, 2) src/content.config.ts içinde koleksiyonunu tanımlayın.

export const BOLUM_ANAHTARLARI = [
  'haberler',
  'duyurular',
  'arastirmalar',
  'akademik',
  'teknoloji',
  'projeler',
  'etkinlikler',
  'vecizeler',
  'medya',
  'belgeler',
  'arsiv',
] as const;

export type BolumAnahtari = (typeof BOLUM_ANAHTARLARI)[number];

export interface Bolum {
  anahtar: BolumAnahtari;
  ad: string; // menü ve başlıklarda
  tekil: string; // rozetlerde ("Haber", "Duyuru"…)
  aciklama: string;
  anaMenude: boolean;
}

export const BOLUMLER: Record<BolumAnahtari, Bolum> = {
  haberler: {
    anahtar: 'haberler',
    ad: 'Haberler',
    tekil: 'Haber',
    aciklama: 'Risale-i Nur etrafındaki çalışmalara dair kaynağı belirtilmiş güncel haberler.',
    anaMenude: true,
  },
  duyurular: {
    anahtar: 'duyurular',
    ad: 'Duyurular',
    tekil: 'Duyuru',
    aciklama: 'Yayın, proje ve etkinliklerle ilgili duyurular.',
    anaMenude: false,
  },
  arastirmalar: {
    anahtar: 'arastirmalar',
    ad: 'Araştırmalar',
    tekil: 'Araştırma',
    aciklama: 'Araştırmalar, incelemeler ve değerlendirme yazıları.',
    anaMenude: true,
  },
  akademik: {
    anahtar: 'akademik',
    ad: 'Akademik',
    tekil: 'Akademik Çalışma',
    aciklama: 'Tezler, makaleler, bildiriler ve diğer akademik çalışmalar.',
    anaMenude: true,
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
    aciklama: 'Görseller, infografikler ve video içerikleri.',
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
