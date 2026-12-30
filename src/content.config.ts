// İçerik şemaları ve yayın kuralları.
// Buradaki kurallar her derlemede otomatik denetlenir; kurala uymayan içerik
// siteye çıkamaz ve derleme anlaşılır bir hata mesajıyla durur.

import { defineCollection, reference, type SchemaContext } from 'astro:content';
import { glob } from 'astro/loaders';
import { z } from 'astro/zod';
import { KONU_ANAHTARLARI } from './lib/vecize-konulari';

const URETIM = process.env.HAKIKATLER_ENV === 'production';

// ---------------------------------------------------------------------------
// Ortak parçalar
// ---------------------------------------------------------------------------

export const DURUMLAR = ['taslak', 'yayinda', 'kaldirildi'] as const;

/** Bir içeriğin yayın hakkı / izin durumu. `belirsiz` olan içerik yayımlanamaz. */
export const IZIN_DURUMLARI = [
  'kendi-uretimimiz', // platform tarafından üretildi
  'izinli', // hak sahibinden yazılı izin alındı (izin_notu'na yazın)
  'kamu-mali', // telif süresi dolmuş / kamuya açık
  'alinti-kisa', // kaynak gösterilmiş kısa alıntı (FSEK md. 35)
  'belirsiz', // izin durumu henüz net değil → YAYIMLANAMAZ
] as const;

const kaynak = z.object({
  baslik: z.string().min(1, 'Kaynak başlığı boş olamaz'),
  yazar: z.string().optional(),
  yayinevi: z.string().optional(),
  yil: z.union([z.string(), z.number()]).optional(),
  sayfa: z.string().optional(),
  url: z.url('Geçerli bir bağlantı girin').optional(),
});

const ortakAlanlar = ({ image }: SchemaContext) =>
  z.object({
    baslik: z.string().min(3).max(200),
    // Google'da görünecek kısa başlık (isteğe bağlı; boşsa "baslik" kullanılır). Site adı otomatik eklenir.
    seo_baslik: z.string().max(60, 'Google başlığı en fazla 60 karakter olmalı').optional(),
    ozet: z.string().min(10, 'Özet en az 10 karakter olmalı').max(400),
    tarih: z.coerce.date(),
    guncelleme_tarihi: z.coerce.date().optional(),
    yazarlar: z.array(reference('yazarlar')).default([]),
    kapak_gorseli: image().optional(),
    kapak_alt_metin: z.string().optional(),
    etiketler: z.array(z.string()).default([]),
    durum: z.enum(DURUMLAR).default('taslak'),
    kaynaklar: z.array(kaynak).default([]),
    izin_durumu: z.enum(IZIN_DURUMLARI),
    izin_notu: z.string().optional(),
    demo: z.boolean().default(false),
    dil: z.enum(['tr', 'en']).default('tr'),
  });

type OrtakVeri = {
  baslik?: string;
  durum: (typeof DURUMLAR)[number];
  izin_durumu: (typeof IZIN_DURUMLARI)[number];
  izin_notu?: string;
  demo: boolean;
  kapak_gorseli?: unknown;
  kapak_alt_metin?: string;
};

/** Tüm koleksiyonlarda geçerli yayın kuralları. */
function yayinKurallari(veri: OrtakVeri, ctx: z.RefinementCtx) {
  const hata = (message: string, path: string) =>
    ctx.addIssue({ code: 'custom', message, path: [path] });

  if (veri.durum === 'yayinda' && veri.izin_durumu === 'belirsiz') {
    hata('İzin durumu "belirsiz" olan içerik yayımlanamaz. Önce izin durumunu netleştirin.', 'izin_durumu');
  }
  if (veri.izin_durumu === 'izinli' && !veri.izin_notu) {
    hata('"izinli" seçildiyse izin_notu alanına iznin kimden/ne zaman alındığını yazın.', 'izin_notu');
  }
  if (veri.kapak_gorseli && !veri.kapak_alt_metin) {
    hata('Kapak görseli için açıklayıcı alt metin zorunludur (erişilebilirlik).', 'kapak_alt_metin');
  }
  if (veri.demo && veri.baslik !== undefined && !veri.baslik.startsWith('[DEMO]')) {
    hata('DEMO içeriklerin başlığı "[DEMO]" ile başlamalıdır.', 'baslik');
  }
  if (veri.demo && URETIM && veri.durum === 'yayinda') {
    hata('Canlı yayın derlemesinde DEMO içerik bulunamaz. Bu içeriği silin veya taslağa alın.', 'demo');
  }
}

/** Bölümün klasöründeki Markdown dosyalarını, ortak alanlar + bölüme özel alanlarla tanımlar. */
function yaziKoleksiyonu<S extends z.ZodType>(klasor: string, schema: (ctx: SchemaContext) => S) {
  return defineCollection({
    loader: glob({ pattern: '**/*.md', base: `./src/content/${klasor}` }),
    schema,
  });
}

// ---------------------------------------------------------------------------
// Koleksiyonlar
// ---------------------------------------------------------------------------

const yazarlar = defineCollection({
  loader: glob({ pattern: '**/*.{yml,yaml}', base: './src/content/yazarlar' }),
  schema: ({ image }) =>
    z.object({
      ad: z.string(),
      unvan: z.string().optional(),
      biyografi: z.string().optional(),
      foto: image().optional(),
      baglanti: z.url().optional(),
      demo: z.boolean().default(false),
    }),
});

const haberler = yaziKoleksiyonu('haberler', (ctx) =>
  ortakAlanlar(ctx)
    .extend({
  kaynak_baglanti: z.url().optional(),
})
    .superRefine(yayinKurallari),
);

const duyurular = yaziKoleksiyonu('duyurular', (ctx) =>
  ortakAlanlar(ctx)
    .extend({
  gecerlilik_bitis: z.coerce.date().optional(),
})
    .superRefine(yayinKurallari),
);

const hutbeler = yaziKoleksiyonu('hutbeler', (ctx) =>
  ortakAlanlar(ctx)
    .extend({
      hutbe_tarihi: z.coerce.date().optional(), // hutbenin okunduğu / yayımlandığı tarih
      medya_baglantisi: z.url().optional(), // ses veya video kaydı
      // İndirilebilir dosyalar (Diyanet hutbe listesindeki gibi Word / PDF)
      word_dosyasi: z.string().startsWith('/uploads/', 'Dosya /uploads/ klasöründe olmalı').optional(),
      pdf_dosyasi: z.string().startsWith('/uploads/', 'Dosya /uploads/ klasöründe olmalı').optional(),
    })
    .superRefine(yayinKurallari),
);

const arastirmalar = yaziKoleksiyonu('arastirmalar', (ctx) => ortakAlanlar(ctx).superRefine(yayinKurallari));

const akademik = yaziKoleksiyonu('akademik', (ctx) =>
  ortakAlanlar(ctx)
    .extend({
  calisma_turu: z.enum([
    'yuksek-lisans-tezi',
    'doktora-tezi',
    'makale',
    'bildiri',
    'kitap',
    'kitap-bolumu',
    'diger',
  ]),
  yazar_adi: z.string().optional(), // çalışmanın sahibi (platform yazarı değilse)
  kurum: z.string().optional(),
  yayin_yili: z.number().int().optional(),
  doi: z.string().optional(),
  baglanti: z.url().optional(),
})
    .superRefine(yayinKurallari),
);

const teknoloji = yaziKoleksiyonu('teknoloji', (ctx) => ortakAlanlar(ctx).superRefine(yayinKurallari));

const etkinlikler = yaziKoleksiyonu('etkinlikler', (ctx) =>
  ortakAlanlar(ctx)
    .extend({
  etkinlik_turu: z.enum(['konferans', 'sempozyum', 'panel', 'seminer', 'calistay', 'diger']),
  baslangic: z.coerce.date(),
  bitis: z.coerce.date().optional(),
  yer: z.string().optional(),
  cevrim_ici_baglanti: z.url().optional(),
  duzenleyen: z.string().optional(),
})
    .superRefine(yayinKurallari),
);

const medya = yaziKoleksiyonu('medya', (ctx) =>
  ortakAlanlar(ctx)
    .extend({
  medya_turu: z.enum(['gorsel', 'infografik', 'video']),
  gorsel: ctx.image().optional(),
  video_baglantisi: z.url().optional(),
})
    .superRefine(yayinKurallari),
);

const belgeler = yaziKoleksiyonu('belgeler', (ctx) =>
  ortakAlanlar(ctx)
    .extend({
  dosya: z.string().startsWith('/uploads/', 'Dosya /uploads/ klasöründe olmalı').optional(),
  dosya_turu: z.enum(['pdf', 'rapor', 'diger']).default('pdf'),
  sayfa_sayisi: z.number().int().positive().optional(),
})
    .superRefine(yayinKurallari),
);

// Medya bölümündeki "Risale-i Nur siteleri" rehberi. Açıklamalar platformun kendi özetidir;
// sitelerin logo veya ekran görüntüsü izinsiz yüklenmez (yayın ilkeleri).
export const TEKNOLOJI_TURLERI = {
  'yz-asistan': 'Yapay zekâ asistanları',
  'yz-eklenti-model': 'Yapay zekâ eklentileri, modeller ve veri setleri',
  'arama-arastirma': 'Arama ve araştırma araçları',
  'okuma-uygulamasi': 'Okuma uygulamaları',
  'takip-egitim': 'Okuma takibi, ders ve eğitim',
  'acik-veri': 'Açık metin ve veri depoları',
  oyun: 'Oyunlar',
  platform: 'Proje platformları',
  'ibadet-araci': 'Namaz vakti ve ibadet araçları',
} as const;

// "Tüm Dijital Projeler" (teknoloji) bölümündeki proje rehberi (dış bağlantılar).
const teknolojiRehberi = defineCollection({
  loader: glob({ pattern: '**/*.{yml,yaml}', base: './src/content/teknoloji-rehberi' }),
  schema: z.object({
    ad: z.string().min(2),
    // Önce projenin kendi sitesi / uygulaması; GitHub adresi yalnızca başka adres yoksa (varsa kaynak_kod'a)
    adres: z.url('Projenin tam adresini https:// ile yazın'),
    aciklama: z.string().min(20, 'Kısa tanıtım en az 20 karakter olmalı').max(400),
    tur: z.enum(Object.keys(TEKNOLOJI_TURLERI) as [keyof typeof TEKNOLOJI_TURLERI, ...(keyof typeof TEKNOLOJI_TURLERI)[]]),
    android_adresi: z.url().optional(), // ana adres iPhone uygulamasıysa Google Play adresi
    kaynak_kod: z.url().optional(), // açık kaynaksa GitHub vb. adresi
    lisans: z.string().optional(), // ör. MIT, CC0-1.0
    platform: z.string().optional(), // ör. "Web", "Android", "Claude / ChatGPT eklentisi"
    diller: z.array(z.string()).default(['tr']),
    one_cikan: z.boolean().default(false), // grubunun başında gösterilir
    oncelik: z.number().int().positive().optional(), // grup içi sabit sıra (küçük sayı önce; boşlar sonra)
    kontrol_tarihi: z.coerce.date(), // bağlantının açık olduğunun son kontrol edildiği gün
    durum: z.enum(DURUMLAR).default('yayinda'),
  }),
});

export const SITE_KATEGORILERI = {
  'okuma-dinleme': 'Okuma ve dinleme',
  'soru-cevap': 'Soru-cevap',
  'haber-dergi': 'Haber ve dergi',
  yayinevi: 'Yayınevi',
  'kurum-vakif': 'Kurum ve vakıf',
  akademik: 'Akademik',
  video: 'Video',
  'yabanci-dil': 'Yabancı dilde',
  'yapay-zeka': 'Yapay zekâ',
} as const;

const siteler = defineCollection({
  loader: glob({ pattern: '**/*.{yml,yaml}', base: './src/content/siteler' }),
  schema: z.object({
    ad: z.string().min(2),
    adres: z.url('Sitenin tam adresini https:// ile yazın'),
    aciklama: z.string().min(20, 'Kısa tanıtım en az 20 karakter olmalı').max(300),
    kategori: z.enum(Object.keys(SITE_KATEGORILERI) as [keyof typeof SITE_KATEGORILERI, ...(keyof typeof SITE_KATEGORILERI)[]]),
    rozet: z.string().max(3).optional(), // küçük görseldeki harfler (boşsa addan üretilir)
    diller: z.array(z.string()).default(['tr']),
    // Tranco popülerlik sırası (küçük sayı = daha çok ziyaret). Veri yoksa boş bırakılır.
    tranco_sirasi: z.number().int().positive().optional(),
    // Editör tercihiyle elle yerleştirme: listenin başına veya sonuna sabitler.
    konum: z.enum(['basta', 'sonda']).optional(),
    // Aynı konumdaki sitelerin kendi arasındaki sırası (küçük sayı önce; boş olanlar sonra).
    oncelik: z.number().int().positive().optional(),
    kontrol_tarihi: z.coerce.date(), // sitenin açık olduğunun son kontrol edildiği gün
    durum: z.enum(DURUMLAR).default('yayinda'),
  }),
});

// Vecizeler farklı bir yapıdadır: metin + zorunlu ve eksiksiz kaynak.
const vecizeler = defineCollection({
  loader: glob({ pattern: '**/*.md', base: './src/content/vecizeler' }),
  schema: ({ image }) => z
    .object({
      metin: z.string().min(3).max(1200, 'Vecize kısa bir alıntı olmalı (en fazla 1200 karakter)'),
      kaynak: z.object({
        eser: z.string().min(1, 'Eser adı zorunlu'),
        bolum: z.string().optional(),
        sayfa: z.string().optional(),
        baski: z.string().optional(), // yayınevi / baskı yılı
      }),
      // Külliyat'ta geçen ama Bediüzzaman'ın kendi sözü olmayan metinler (talebe müdafaası, konferans, fihrist) için false.
      bediuzzamana_ait: z.boolean().default(true),
      aciklama: z.string().optional(),
      // Vecize kartı: ön yüz görseli (sitede gösterilir) + indirilebilir PDF
      kart_gorseli: image().optional(),
      kart_alt_metin: z.string().optional(),
      pdf_dosyasi: z.string().startsWith('/uploads/', 'Dosya /uploads/ klasöründe olmalı').optional(),
      sira: z.number().int().positive().optional(), // listede gösterim sırası (küçük önce)
      konular: z.array(z.enum(KONU_ANAHTARLARI)).default([]), // konu sayfaları (lib/vecize-konulari.ts)
      tarih: z.coerce.date(),
      etiketler: z.array(z.string()).default([]),
      durum: z.enum(DURUMLAR).default('taslak'),
      izin_durumu: z.enum(IZIN_DURUMLARI).default('alinti-kisa'),
      izin_notu: z.string().optional(),
      demo: z.boolean().default(false),
      dil: z.enum(['tr', 'en']).default('tr'),
    })
    .superRefine((veri, ctx) => {
      yayinKurallari(veri, ctx);
      if (veri.kart_gorseli && !veri.kart_alt_metin) {
        ctx.addIssue({ code: 'custom', message: 'Kart görseli için alt metin zorunlu.', path: ['kart_alt_metin'] });
      }
      if (veri.demo && !veri.metin.startsWith('[DEMO]')) {
        ctx.addIssue({ code: 'custom', message: 'DEMO vecize metni "[DEMO]" ile başlamalı.', path: ['metin'] });
      }
    }),
});

export const collections = {
  yazarlar,
  siteler,
  'teknoloji-rehberi': teknolojiRehberi,
  hutbeler,
  haberler,
  duyurular,
  arastirmalar,
  akademik,
  teknoloji,
  etkinlikler,
  vecizeler,
  medya,
  belgeler,
};
