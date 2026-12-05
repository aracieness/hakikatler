// Arayüz metinleri (Türkçe). İngilizce eklenince aynı anahtarlarla en.ts oluşturulacak.
export const tr = {
  'site.ad': 'Tefekkür Lab',
  'site.slogan': 'Araştırma · Yayın · Arşiv',
  // Ana sayfanın arama motoru başlığı (≤ 60 karakter, "Risale-i Nur" geçmeli).
  'site.anaBaslik': 'Risale-i Nur, Dijital Projeler ve Yapay Zekâ',
  'site.aciklama':
    'Risale-i Nur etrafında üretilen çalışmaları ve gelişmeleri yayımlayan, duyuran ve arşivleyen dijital yayın ve araştırma platformu.',
  'menu.bolumler': 'Bölümler',
  'menu.atla': 'İçeriğe geç',
  'liste.bos': 'Bu bölümde henüz yayımlanmış içerik yok.',
  'yakinda.baslik': 'Bu bölüm için yeni içerikler hazırlanıyor. Yakında burada olacağız.',
  'yakinda.metin':
    'Bu bölümde yayımlanacak araştırma, çalışma ve kaynaklar üzerinde hazırlıklarımız devam ediyor.',
  'yakinda.anasayfa': 'Ana sayfaya dön',
  'liste.tumu': 'Tümünü gör',
  'yazi.kaynaklar': 'Kaynaklar',
  'yazi.etiketler': 'Etiketler',
  'yazi.yazar': 'Yazar',
  'yazi.guncellendi': 'Güncellendi',
  'yazi.izin': 'Yayın hakkı',
  'demo.rozet': 'DEMO',
  'demo.uyari':
    'Geliştirme sürümü: Bu site henüz yayında değildir; yerel önizlemedir ve arama motorlarına kapalıdır.',
  'altbilgi.ilkeler': 'Yayın İlkeleri',
  'altbilgi.hakkimizda': 'Hakkımızda',
  'altbilgi.rss': 'RSS',
} as const;

export type CeviriAnahtari = keyof typeof tr;
export const t = (anahtar: CeviriAnahtari): string => tr[anahtar];

export const IZIN_ETIKETLERI: Record<string, string> = {
  'kendi-uretimimiz': 'Platformun kendi üretimi',
  izinli: 'Hak sahibinin izniyle yayımlanmıştır',
  'kamu-mali': 'Kamu malı / telif süresi dolmuş',
  'alinti-kisa': 'Kaynak gösterilerek yapılmış kısa alıntı',
  belirsiz: 'İzin durumu netleşmedi',
};
