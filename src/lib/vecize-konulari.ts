// Vecize konuları. Her konunun kendi sayfası vardır: /vecizeler/konu/<anahtar>/
// Yeni konu eklemek için: 1) buraya, 2) public/admin/config.yml → Vecizeler → Konular listesine ekleyin.
// Yayında vecizesi olmayan konunun sayfası üretilmez.

export const KONU_ANAHTARLARI = [
  'iman',
  'allahi-tanimak',
  'olum-ve-ahiret',
  'dunya-ve-omur',
  'ibadet-ve-dua',
  'kuran-ve-sunnet',
  'ahlak-ve-nefis',
  'islamiyet-ve-hizmet',
] as const;

export type KonuAnahtari = (typeof KONU_ANAHTARLARI)[number];

export const KONULAR: Record<KonuAnahtari, { ad: string; aciklama: string }> = {
  iman: { ad: 'İman', aciklama: 'İman hakkında Risale-i Nur vecizeleri.' },
  'allahi-tanimak': {
    ad: "Allah'ı Tanımak",
    aciklama: "Kâinattaki eserlerden Allah'ı tanımak ve tevhid hakkında Risale-i Nur vecizeleri.",
  },
  'olum-ve-ahiret': { ad: 'Ölüm ve Âhiret', aciklama: 'Ölüm, kabir, haşir ve âhiret hakkında Risale-i Nur vecizeleri.' },
  'dunya-ve-omur': { ad: 'Dünya ve Ömür', aciklama: 'Dünya hayatı, zaman ve ömür hakkında Risale-i Nur vecizeleri.' },
  'ibadet-ve-dua': { ad: 'İbadet ve Dua', aciklama: 'Namaz, dua, zekât ve ibadet hakkında Risale-i Nur vecizeleri.' },
  'kuran-ve-sunnet': { ad: "Kur'an ve Sünnet", aciklama: "Kur'an-ı Kerîm ve Sünnet-i Seniye hakkında Risale-i Nur vecizeleri." },
  'ahlak-ve-nefis': { ad: 'Ahlâk ve Nefis', aciklama: 'Güzel ahlâk, edep, kanaat ve nefis hakkında Risale-i Nur vecizeleri.' },
  'islamiyet-ve-hizmet': { ad: 'İslâmiyet ve Hizmet', aciklama: 'İslâmiyet ve iman hizmeti hakkında Risale-i Nur vecizeleri.' },
};

export const konuAdresi = (k: KonuAnahtari) => `/vecizeler/konu/${k}/`;
