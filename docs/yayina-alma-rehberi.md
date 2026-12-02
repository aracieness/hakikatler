# Hakikatler.com — Canlıya Alma Rehberi

> Hazırlanma: 2 Aralık 2026. Bu rehber, sitenin https://hakikatler.com adresinde yayına
> alınması için yapılacakları sade bir dille, adım adım anlatır.
> **Toplam maliyet: 0 TL.** Hiçbir ücretli hizmet gerekmez.
>
> ⚠️ **Güncelleme (2 Aralık 2026):** hakikatler.com Türkiye'de erişime engelli çıktığı için site
> **tefekkurlab.com** adresine taşındı (alan adı Turhost'ta). Aşağıdaki hakikatler.com/Namecheap
> anlatımı tarihî kayıttır; yeni adres için gereken DNS kayıtları aynıdır: 4 A kaydı
> (185.199.108.153, .109.153, .110.153, .111.153) ve `www` için CNAME → `aracieness.github.io`.

---

## 1. Bugünkü durum (kontrol edildi)

| Konu | Durum |
|---|---|
| Site derlemesi | ✅ Hatasız (0 hata, 0 uyarı). Canlı derleme DEMO içerik bulunmadığını doğruladı. |
| Güvenlik taraması (`npm audit`) | ✅ 0 açık |
| Gizli anahtar / şifre | ✅ Projede yok. `.env` dosyaları zaten `.gitignore`'da. |
| Telifli kaynak klasörü | ✅ `kaynak-referans/` `.gitignore`'da, depoya girmez. |
| Büyük dosya | ✅ 1 MB'tan büyük dosya yok (tüm site ~775 KB). |
| SEO | ✅ Site haritası, robots.txt, kanonik adres, Open Graph, JSON-LD, RSS. Boş bölümler haritaya girmez ve `noindex` taşır. |
| Mobil | ✅ Test edildi (375 px telefon genişliği). |
| Canlı önizleme testi | ✅ Canlı derleme yerelde çalıştırıldı; sayfalar, yazı tipleri, grafik, 404 sayfası, güvenlik politikası sorunsuz. |
| Yönetim paneli (`/admin`) | ⏳ **Henüz yapılmadı** (planın Aşama 3'ü). Bkz. bölüm 6. |
| Dosya yükleme | ⏳ Panel olmadığı için henüz yok. Site bugün yükleme kabul etmez (güvenlik açısından da risk yok). |
| Sunucu / veritabanı | Gerekmez. Site tamamen **statik**: her sayfa önceden HTML olarak üretilir. |

### Alan adının (domain) bugünkü ayarları — DOKUNULMAYACAK

Herkese açık DNS sorgusuyla okundu:

| Kayıt | Değer | Ne işe yarar |
|---|---|---|
| Ad sunucuları (NS) | `dns1/dns2.registrar-servers.com` | Namecheap'in kendi DNS'i |
| A (4 adet) | `185.199.108.153`, `.109.153`, `.110.153`, `.111.153` | **Zaten GitHub Pages'i gösteriyor** |
| CNAME `www` | `hakikatler.com` | www → ana adres |
| MX (5 adet) | `eforward1…5.registrar-servers.com` | Namecheap **e-posta yönlendirme** |
| TXT (SPF) | `v=spf1 include:spf.efwd.registrar-servers.com ~all` | E-posta yönlendirme için SPF |
| DKIM / DMARC | Bulunamadı | Yönlendirme hizmetinde zorunlu değil |

**Sonuç:** Alan adı zaten GitHub Pages'e bağlı. Şu anda orada, GitHub hesabınızdaki
`kullanıcı-adınız.github.io` deposundan gelen boş bir karşılama sayfası yayında.
Bu yüzden **DNS'te hiçbir kaydı değiştirmeye gerek yok**; e-posta kayıtları (MX, SPF) olduğu gibi kalır.

---

## 2. Neden GitHub Pages? (Cloudflare Pages yerine)

| | GitHub Pages ✅ önerilen | Cloudflare Pages |
|---|---|---|
| Maliyet | Ücretsiz | Ücretsiz |
| DNS değişikliği | **Gerekmez** (zaten bağlı) | Ad sunucularını Cloudflare'e taşımak gerekir |
| E-posta riski | **Yok** | Namecheap e-posta yönlendirmesi yalnızca Namecheap DNS ile çalışır; taşınırsa yönlendirme bozulabilir ve Cloudflare Email Routing'e geçmek gerekir |
| Yeni hesap | Gerekmez (GitHub hesabınız var) | Cloudflare hesabı gerekir |
| HTTPS sertifikası | Ücretsiz, otomatik | Ücretsiz, otomatik |
| Güvenlik başlıkları | Sınırlı → içerik güvenlik politikası `<meta>` etiketiyle eklendi | Tam (`_headers` dosyası) |
| Önizleme (staging) adresleri | Yok → yerelde canlı derleme önizlemesi kullanılır | Var |
| Yönetim paneli (Sveltia CMS) | Çalışır | Çalışır |

Cloudflare'e ileride, istenirse geçilebilir (`public/_headers` dosyası bunun için hazır bekliyor).

---

## 3. Hazırlanan dosyalar (yerelde, geri alınabilir)

- `.github/workflows/yayin.yml`: GitHub'a her kod gönderiminde siteyi otomatik **kontrol eder**,
  **derler** ve **yayınlar**. Kontrol veya derleme hata verirse eski site yayında kalır.
  İçinde gizli anahtar yoktur.
- `.node-version`: GitHub'ın kullanacağı Node.js sürümü (24).
- `src/components/Seo.astro`: canlı derlemede içerik güvenlik politikası (CSP) ve yönlendiren bilgisi (referrer) kuralı.
- `astro.config.mjs`: boş ("Yakında") bölümleri site haritasından çıkarır.
- `.claude/launch.json`: `hakikatler-canli-onizleme`, yani canlı derlemenin yerel önizlemesi (port 4322).

---

## 4. Canlıya alma adımları (her biri ONAYINIZLA yapılır)

### Adım 0 — İçerik onayı (sizin yapacağınız)
- [ ] `/hakkimizda/` ve `/yayin-ilkeleri/` metinleri **ilk taslaktır**; okuyup onaylayın veya düzeltin.
- [ ] Yayımlanacak 6 içeriği okuyun (sitede "Son yayınlar").

### Adım 1 — Git kimliği ve ilk kayıt (yerel, geri alınabilir)
Git, her kaydın kimin tarafından yapıldığını yazar. Bir **ad** ve bir **e-posta** gerekir.
E-posta herkese açık görünebileceği için GitHub'ın gizli adresi önerilir
(`…@users.noreply.github.com`; GitHub → Settings → Emails'te görünür).

### Adım 2 — GitHub'da depo oluşturma (ONAY GEREKİR)
Depo adı: `hakikatler`. **Karar (2 Aralık 2026): açık (public) depo.**
- Depodaki her dosya herkese açıktır. Bu yüzden yayına hazır olmayan içerikler `taslaklar/`
  klasöründe tutulur; bu klasör `.gitignore`'dadır ve GitHub'a gönderilmez.
- `kaynak-referans/` (telifli kaynaklar) ve `.env*` (gizli bilgiler) de gönderilmez.

### Adım 3 — Kodu GitHub'a gönderme (`git push`) (ONAY GEREKİR)
İlk gönderimde site henüz alan adınızda değil, sadece derleme denenir.

### Adım 4 — GitHub Pages ayarı (ONAY GEREKİR)
Yeni depo → Settings → Pages → Source: **GitHub Actions**.

### Adım 5 — Alan adını yeni depoya taşıma (ONAY GEREKİR, birkaç dakikalık kesinti)
1. Eski depo `kullanıcı-adınız.github.io` → Settings → Pages → Custom domain → **Remove**
   (aynı alan adı iki depoda birden kullanılamaz).
2. Yeni `hakikatler` deposu → Settings → Pages → Custom domain: `hakikatler.com` → Save.
3. GitHub DNS kontrolünü yapar (DNS zaten doğru). Sertifika birkaç dakika–1 saat içinde hazır olur.
4. **Enforce HTTPS** kutusu işaretlenir (şu an eski depoda kapalı).

**Geri alma:** Sorun olursa alan adı tekrar eski depoya yazılır; DNS'e hiç dokunulmadığı için
eski hâline birkaç dakikada döner. E-posta bu süreçte hiç etkilenmez.

### Adım 6 — (Önerilir) Alan adı doğrulama (ONAY GEREKİR, DNS'e 1 kayıt EKLEME)
GitHub → Settings (hesap) → Pages → **Add a domain**. GitHub bir TXT kaydı verir
(`_github-pages-challenge-…`). Bu kayıt Namecheap'e **eklenir**; mevcut hiçbir kayıt değişmez veya silinmez.
Faydası: başka birinin alan adınızı kendi GitHub sayfasına bağlamasını engeller.

### Adım 7 — Yayın sonrası kontroller
- [ ] https://hakikatler.com ve https://www.hakikatler.com açılıyor, kilit simgesi var.
- [ ] http:// adresi https://'ye yönleniyor.
- [ ] Tüm bölüm sayfaları ve 6 içerik açılıyor; telefonda düzgün.
- [ ] `https://hakikatler.com/robots.txt` ve `/sitemap-index.xml` açılıyor.
- [ ] Kendinize hakikatler.com adresine bir test e-postası gönderin; yönlendirme hâlâ çalışmalı.

### Adım 8 — Sonra (ayrı onaylarla)
- Google Search Console: hesap + doğrulama kaydı gerekir.
- Ziyaretçi istatistiği: GitHub Pages'te yerleşik yok; çerezsiz bir çözüm ayrıca değerlendirilir.

---

## 5. Gizlilik ve güvenlik kuralları
- Depoya **hiçbir** şifre, token veya API anahtarı girmez. Yayın iş akışı GitHub'ın kendi geçici
  izinleriyle çalışır; kalıcı anahtar gerekmez.
- `kaynak-referans/`, `.env*`, `.claude/settings.local.json` depoya girmez.
- Her değişiklik geri alınabilir: GitHub'da önceki kayda dönmek siteyi önceki hâline getirir.

---

## 6. Yönetim paneli hakkında önemli not
Yönetim paneli (Sveltia CMS, `/admin`) **henüz kurulmadı**; planın Aşama 3'ü.
Site, paneli beklemeden yayına alınabilir. Panel geldiğinde:
- Giriş GitHub hesabıyla yapılır. İlk aşamada **ek sunucu gerektirmeyen** "kişisel erişim anahtarı"
  yöntemi kullanılabilir; anahtar yalnızca sizin tarayıcınızda durur, siteye veya depoya yazılmaz.
- Görsel ve PDF yükleme panel üzerinden depoya yapılır (dosya başına ≤ 5 MB kuralı).

Panel gelene kadar yeni içerik eklemek için bana yazmanız yeterli.
