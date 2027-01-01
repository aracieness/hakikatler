# hakikatler.com — Proje Hafızası

> Her oturumun başında bu dosyayı oku ve buradaki kararlara uy. Bir karar değişirse
> bu dosyayı güncelle ("Alınan kararlar" ve "Tamamlanan işler" bölümleri).

---

## 1. Projenin amacı

Hakikatler.com, Risale-i Nur etrafında üretilen çalışmaları ve gelişmeleri yayımlayan,
duyuran ve arşivleyen yaşayan bir **dijital yayın ve araştırma platformudur**.

- Risale-i Nur Külliyatı'nı baştan sona okutmak veya dijital kitaplık olmak **amaç değildir**.
- Yalnızca yayın ilkelerine uygun, kaynağı kontrol edilebilir ve güvenilir içerik yayımlanır.

## 2. Proje sahibi ile çalışma kuralları

- Proje sahibi profesyonel yazılımcı değildir. Teknik konuları **sade Türkçe** ile, adım adım anlat.
- Aşağıdaki işlemler **yalnızca açık onaydan sonra** yapılır; önce seçenekleri, riskleri ve maliyeti açıkla:
  - Domain / DNS kayıtlarını değiştirmek (domain Namecheap'te kayıtlı)
  - Hosting veya herhangi bir ücretli servis almak
  - Hesap açmak, dış servislere bağlanmak (GitHub deposu oluşturmak, Cloudflare'e bağlamak dahil)
  - Siteyi veya içerikleri herkese açık yayımlamak
  - `git push` yapmak
  - Büyük dosyaları (> 5 MB) depoya eklemek
- **Gizli anahtar, şifre, token asla dosyaya yazılmaz.** `.env` dosyaları `.gitignore`'dadır;
  sırlar yalnızca Cloudflare/GitHub'ın kendi "secret" alanlarında tutulur.

## 3. Yayın ve telif ilkeleri (kesin kurallar)

1. Risale-i Nur Külliyatı'na ait dosyalar veya başka eserler **izinsiz** olarak siteye,
   GitHub deposuna ya da herkese açık bir alana **yüklenmez**.
2. Kaynak dosyalar yalnızca alıntı ve kaynak doğrulaması için **yerel referans** olabilir;
   bunlar `kaynak-referans/` klasöründe tutulur ve bu klasör **`.gitignore`'dadır**.
3. Alıntılar kısa tutulur ve her zaman kaynak gösterilir (eser, bölüm/sayfa, baskı/yayınevi).
4. Yayın hakkı / izin durumu net olmayan içerik yayımlanmaz. Her içerikte `izin_durumu`
   alanı vardır; değeri `belirsiz` olan içerik **build sırasında otomatik olarak reddedilir**.
5. Gerçek olmayan haber, araştırma, etkinlik veya kaynak **üretilmez**.
6. Geliştirme sırasında kullanılan örnek içerikler `demo: true` ile işaretlenir, başlıkları
   `[DEMO]` ile başlar ve sitede görünür bir "DEMO" rozeti taşır. Canlıya geçmeden önce
   tüm demo içerikler silinir (build, üretim ortamında demo içerik bulursa hata verir).

## 4. Marka ve tasarım kararları

- **Domain:** tefekkurlab.com (2026-12-02'den beri; Turhost'tan alındı). Eski hakikatler.com Türkiye'de engelli olduğu için bırakıldı. **Site adı: "Tefekkür Lab"** (kullanıcı kararı, 2026-12-02; eski ad "Hakikatler"). Yazar kimliği: `tefekkurlab-editorlugu`. Favicon "T".
- **Kimlik:** Modern, güven veren, akademik-editoryal dijital dergi görünümü. Sade, kalabalık değil.
- **Atmosfer:** Ferah, aydınlık, huzurlu, tabii, akademik; "kaliteli kültür ve araştırma dergisi".
  Cami/kubbe/minare veya yoğun geometrik motif **kullanılmaz**; manevî derinlik renk, tipografi
  ve boşlukla verilir. Gereksiz gölge ve yoğun çerçeve yok.
- **Renk paleti (2026-12-02, kullanıcı tarafından verildi)** — tek kaynak: `src/styles/global.css`:
  | Değişken | Renk | Kullanım |
  |---|---|---|
  | `--renk-zemin` | #F7F8F1 Warm Ivory | sayfa zemini |
  | `--renk-zemin-adacayi` | #E8EEE5 Soft Sage | ikincil bölüm zemini (`.zemin-adacayi`), altbilgi |
  | `--renk-yuzey` | #FFFFFF | kartlar |
  | `--renk-yuzey-yesil` | #F0F4ED | bilgi kutuları, rozetler |
  | `--renk-marka` | #315747 Forest Green | menü, aktif öğe, bağlantı, buton |
  | `--renk-marka-ikincil` | #557765 Muted Green | hover, liste işaretleri |
  | `--renk-altin` | #D5BD83 Antique Gold | **yalnızca** ince çizgi/dekor — metinde asla (kontrast 1.7) |
  | `--renk-metin` | #29352F Ink Green | başlık ve gövde |
  | `--renk-soluk` | #66756B Muted Slate | ikincil metin — yalnızca fildişi/beyaz zeminde |
  | `--renk-cizgi` | #DDE4D9 | kenarlıklar |
  | `--renk-demo(-zemin)` | turuncu-kırmızı | yalnızca DEMO/uyarı/hata |
  Bileşenlerde sabit renk kodu yazılmaz. Koyu mod aynı yeşil aileden türetildi.
- **Kontrast (WCAG AA, hesaplandı):** metin 10.8–12.8, marka 6.9–8.1, soluk 4.55 (fildişi) /
  4.86 (beyaz). Soluk metin adaçayı ve #F0F4ED üzerinde AA'yı geçmez → `.zemin-adacayi` içinde
  `--renk-soluk` otomatik orman yeşiline döner; #F0F4ED kutularda soluk metin kullanılmaz.
- **Ortak sınıflar:** `.kart-yuzey` (beyaz kart, hafif kenarlık, hover'da yeşil kenar),
  `.bolum-etiketi` (büyük harf etiket + altın kısa çizgi), `.rozet`, `.buton`, `.buton--ikincil`,
  `.zemin-adacayi`, `.tam-genislik`. Form alanları global stilde.
- **Tipografi:** Başlıklar serif (*Source Serif 4*), gövde ve arayüz sans-serif (*Inter*);
  makale gövdesi de sans-serif. Alıntılar/vecizeler serif italik. Fontlar siteyle birlikte
  barındırılır (Google Fonts CDN yok → gizlilik/KVKK).
- **Hareket:** Gereksiz animasyon yok; `prefers-reduced-motion` desteklenir.
- **Erişilebilirlik:** WCAG 2.1 AA hedefi (kontrast, klavye ile gezinme, alt metinler).
- **Duyarlı tasarım:** Mobil öncelikli; tablet ve masaüstünde kusursuz.
- **Dil:** Varsayılan Türkçe (`tr`), URL'de dil öneki yok. İleride `/en/` ile İngilizce eklenebilir.

## 5. Teknik mimari (önerilen — onay bekliyor)

| Katman | Seçim | Neden |
|---|---|---|
| Site üreticisi | **Astro** (statik çıktı) | Hızlı, SEO dostu, içerik koleksiyonları + şema doğrulama, i18n, görsel optimizasyonu |
| İçerik deposu | **Git (GitHub, özel depo)** içinde Markdown/YAML | Sürüm kontrolü = otomatik yedek, satıcıya bağımlılık yok |
| Yönetim paneli | **Sveltia CMS** (`/admin`) — Decap CMS ile uyumlu yapılandırma | Kod yazmadan içerik ekleme, görsel/PDF yükleme, Türkçe arayüz uyumu |
| Panel girişi | GitHub hesabı (2FA zorunlu) + küçük OAuth Worker (Cloudflare) | Şifre sitede tutulmaz; yetki GitHub depo erişimiyle yönetilir |
| Barındırma | **Cloudflare** (Pages / Workers statik varlıklar) | Sınırsız trafik, özel depo desteği, önizleme adresleri, ücretsiz SSL |
| Büyük dosyalar | Başlangıçta depoda (dosya başı ≤ 5 MB); büyüyünce **Cloudflare R2** | R2: 10 GB'a kadar ücretsiz, çıkış trafiği ücretsiz |
| Arama | **Pagefind** (statik, sunucusuz) | Türkçe destekli, ücretsiz, hızlı |
| SEO | `@astrojs/sitemap`, `robots.txt`, Open Graph, JSON-LD, kanonik URL | |
| RSS | `@astrojs/rss` (genel + bölüm bazlı akışlar) | |
| Analitik | Cloudflare Web Analytics (çerezsiz) | KVKK dostu, çerez bandı gerektirmez |
| E-posta | Cloudflare Email Routing (yönlendirme, ücretsiz) — ileride | |

**İş akışı:** Editör `/admin`'de içerik kaydeder → GitHub'a commit gider → Cloudflare siteyi
otomatik yeniden üretir (~1–2 dk) → yayında. Her değişiklik geri alınabilir.

**Taslak / yayın:** Her içerikte `durum` alanı: `taslak` | `yayinda` | `kaldirildi`.
Yalnızca `yayinda` olanlar siteye çıkar.

## 6. İçerik kategorileri (koleksiyonlar)

| Klasör | Bölüm | Özel alanlar |
|---|---|---|
| `hutbeler` | Hutbeler (2026-12-04 eklendi) | hutbe tarihi, ses/video bağlantısı |
| `haberler` | Haberler | kaynak bağlantısı |
| `duyurular` | Duyurular | geçerlilik tarihi |
| `arastirmalar` | Araştırmalar ve İncelemeler | kaynakça |
| `akademik` | Akademik Çalışmalar | tür (tez/makale/bildiri), kurum, DOI/bağlantı |
| `teknoloji` | Yapay Zekâ ve Teknoloji | |
| `projeler` | Dijital Projeler | proje bağlantısı, durum |
| `etkinlikler` | Konferans, Sempozyum, Etkinlik | başlangıç/bitiş, yer, çevrim içi bağlantı |
| `vecizeler` | Vecizeler | metin, **zorunlu** kaynak (eser, sayfa, baskı) |
| `medya` | Görsel, İnfografik, Video | tür, video bağlantısı (YouTube vb. gömme) |
| `belgeler` | PDF, Rapor, Dosyalar | dosya, sayfa sayısı, izin |
| `arsiv` | Tarihî Belgeler ve Arşiv | belge tarihi, köken/provenans, izin |

**Ortak alanlar:** `baslik`, `slug`, `tarih`, `guncelleme_tarihi`, `yazarlar`, `ozet`,
`kapak_gorseli` + `alt_metin`, `etiketler`, `durum`, `kaynaklar[]`, `izin_durumu`
(`kendi-uretimimiz` | `izinli` | `kamu-mali` | `alinti-kisa` | `belirsiz`), `demo`, `dil`.

**Yardımcı veriler:** `yazarlar/` (ad, kısa biyografi, fotoğraf), `etiketler` (serbest),
`ayarlar/site.yml` (site adı, açıklama, sosyal hesaplar).

## 7. Dosya yapısı (planlanan)

```
hakikatler/
├─ CLAUDE.md                  # bu dosya
├─ README.md                  # kurulum/çalıştırma (teknik)
├─ docs/
│  └─ editor-kilavuzu.md      # panel kullanım kılavuzu (sade Türkçe) — Aşama 3
├─ astro.config.mjs
├─ package.json
├─ .gitignore                 # node_modules, dist, .env, kaynak-referans/
├─ public/
│  ├─ admin/                  # Sveltia CMS: index.html + config.yml
│  ├─ fonts/                  # kendi barındırdığımız fontlar
│  ├─ uploads/                # panelden yüklenen PDF/dosyalar (≤ 5 MB)
│  ├─ robots.txt
│  ├─ _headers                # güvenlik başlıkları (CSP vb.)
│  └─ favicon.svg
├─ src/
│  ├─ content.config.ts       # koleksiyon şemaları + izin/demo kuralları
│  ├─ content/                # TÜM içerik burada (Markdown/YAML)
│  │  ├─ haberler/ duyurular/ arastirmalar/ akademik/ teknoloji/
│  │  ├─ projeler/ etkinlikler/ vecizeler/ medya/ belgeler/ arsiv/
│  │  └─ yazarlar/
│  ├─ assets/images/          # panelden yüklenen görseller (otomatik optimize edilir)
│  ├─ components/             # Header, Footer, Kart, Rozet, Arama, Filtre…
│  ├─ layouts/                # Temel, Yazı, Liste
│  ├─ i18n/                   # tr.json (ileride en.json)
│  ├─ lib/                    # slug (Türkçe), tarih biçimleri, SEO yardımcıları
│  ├─ pages/                  # index, [bölüm]/index, [bölüm]/[slug], etiket/, ara, rss…
│  └─ styles/                 # tasarım değişkenleri (renk, tipografi, boşluk)
├─ workers/oauth/             # panel girişi için küçük OAuth Worker (sırsız kod)
└─ kaynak-referans/           # YEREL, git'e GİRMEZ — telifli kaynaklar
```

## 8. Tamamlanan işler

- **2026-12-02:** Ortam incelendi (Windows 11, Node 26.13, npm 11.20, git 2.55, GitHub CLI
  oturumu açık). Proje klasörü boş başladı. Teknoloji karşılaştırması yapıldı, mimari önerildi,
  bu CLAUDE.md oluşturuldu.
- **2026-12-02 — Aşama 1 tamamlandı (yerel iskelet):**
  - `git init` (dal: `main`), `.gitignore` (`kaynak-referans/`, `.env*` dahil). Henüz commit yok
    (git kimliği ayarlanmadı).
  - Astro 7.4 + `@astrojs/sitemap` + `@astrojs/rss` + kendi barındırılan fontlar
    (Source Serif 4, Inter — fontsource). Zod 4 (`astro/zod`).
  - `src/content.config.ts`: 11 bölüm + `yazarlar` şeması; yayın kuralları (belirsiz izin,
    izinli→izin_notu, kapak→alt metin, DEMO başlık öneki). DEMO-canlı engeli ayrıca
    `src/lib/icerik.ts` içindeki `yayinda` filtresinde (içerik önbelleği şema kuralını
    atlayabildiği için ikinci katman). Testlerle doğrulandı.
  - Sayfalar: ana sayfa, `/[bolum]/`, `/[bolum]/[slug]/`, `/vecizeler/` (+ detay),
    `/hakkimizda/`, `/yayin-ilkeleri/` (**ilk taslak metin — sahibi gözden geçirecek**),
    404, `/rss.xml`, `/robots.txt` (canlı dışı derlemede `Disallow: /`), sitemap.
  - SEO: kanonik, Open Graph, JSON-LD (NewsArticle / ScholarlyArticle / Event / Article),
    canlı dışında `noindex`. Varsayılan OG görseli `public/og-varsayilan.png`.
  - `public/_headers`: güvenlik başlıkları + CSP (Cloudflare'de etkinleşir).
  - Canlı olmayan derlemelerde üstte turuncu "Geliştirme sürümü" bandı.
  - Her bölümde DEMO içerik (+ görünmemesi gereken 1 taslak örneği). Telifli/gerçek alıntı yok.
  - `.claude/launch.json`: `hakikatler-dev` (npm run dev, port 4321).

- **2026-12-02 — İlk gerçek içerik turu:**
  - Tüm DEMO içerikler ve `demo-yazar` silindi. Yazar: `yazarlar/hakikatler-editorlugu.yml`.
  - Yayında (6): `teknoloji/risale-i-nur-kelime-sikligi` (kullanıcının kelime sıklığı çalışması,
    CSS çubuk grafik + tablolar), `teknoloji/birinci-soz-bes-istemle-analiz` (kullanıcının
    5 istemli YZ analizi), `akademik/gurbuz-2021-…` (Muhakemat 1/1), `akademik/mardin-1989-…`,
    `projeler/uskudar-rinap-…`, `etkinlikler/13-uluslararasi-bediuzzaman-sempozyumu-2026`.
  - Taslak (1): `arastirmalar/risale-i-nurda-hizmete-verilen-mal-ve-para` (baskı/sayfa doğrulaması,
    alıntı yoğunluğu, kitaba hitap eden ifadeler nedeniyle; `izin_durumu: belirsiz`).
  - Boş bölümler `components/Yakinda.astro` ile "Yakında" mesajı gösterir (metin `i18n/tr.ts`).
  - Yazı sayfasında okuma süresi (~200 kelime/dk). Gövdedeki dış bağlantılar `Temel.astro`
    içindeki küçük betikle yeni sekmede açılır (Astro 7'de rehype eklentisi ek paket istediği için).
  - Ulaşılamayan kaynaklar: Bediüzzaman siyasi görüşler çalışması, claude.ai sohbet geçmişi.

## 9. Alınan kararlar

- 2026-12-02: Kullanıcı kararları: telif kuralları, onay gerektiren işlemler listesi, demo
  içerik işaretleme (yukarıda).
- 2026-12-02: Mimari (Astro + Sveltia CMS + GitHub özel depo + Cloudflare) **kullanıcı tarafından onaylandı.**
- 2026-12-02: Renk kimliği kullanıcı tarafından belirlendi (bkz. bölüm 4) ve tüm siteye uygulandı;
  makale gövdesi serif'ten sans-serif'e alındı. Logo henüz yok (geçici: metin logo + "H" favicon).
- 2026-12-02: Canlı derleme yalnızca `HAKIKATLER_ENV=production` ile (`npm run build:prod`);
  diğer tüm derlemeler arama motorlarına kapalı.
- 2026-12-02: URL'ler ASCII (ör. `/arastirmalar/`), sonda `/` var (`trailingSlash: 'always'`).
- 2026-12-02: Üst menü: "Hakikatler" markasının hemen altında tüm bölüm başlıkları tıklanabilir
  satır olarak durur (açılır "Bölümler" menüsü kaldırıldı). Mobil öncelikli: dar ekranda yatay
  kaydırma + açık bölüm otomatik görünür alana kayar; ≥ 64rem'de satırlara sarılır.
- 2026-12-02: Kullanıcı sitenin ağırlıklı olarak **Risale-i Nur üzerine yapılan yapay zekâ
  içerikleri ve uygulamalarını** paylaşacağını belirtti. Yeniden odaklama (ör. "Uygulamalar"
  bölümü, YZ şeffaflık etiketi) henüz yapılmadı — kullanıcı onayı bekliyor.

- 2026-12-02: **Barındırma önerisi değişti → GitHub Pages** (onay bekliyor). Neden: DNS zaten GitHub
  Pages'i gösteriyor (4 A kaydı 185.199.108–111.153, www CNAME → apex). E-posta Namecheap e-posta
  yönlendirmesiyle çalışıyor (5 eforward MX + SPF `include:spf.efwd.registrar-servers.com`;
  DKIM/DMARC yok). Bu yönlendirme Namecheap DNS'e bağlı olduğundan Cloudflare'e NS taşımak e-postayı
  riske atar. Şu an alan adı kullanıcının `<kullanıcı>.github.io` deposunda (yalnız README + CNAME,
  HTTPS zorlaması kapalı). Yayın akışı: `.github/workflows/yayin.yml` (Actions → Pages).
  GitHub Pages başlık desteklemediği için CSP canlı derlemede `<meta>` ile verilir (`Seo.astro`).
  Ayrıntılı adımlar: `docs/yayina-alma-rehberi.md`.

- 2026-12-02: **Depo herkese açık (public) olacak** (kullanıcı kararı). Sonuç: yayına hazır olmayan
  içerik (`durum: taslak` veya `izin_durumu: belirsiz`) `src/content/` içine konmaz; **`taslaklar/`**
  klasöründe tutulur (`.gitignore`'da). "Mal ve Para" taslağı oraya taşındı. Boş bölüm klasörlerinde
  `.gitkeep` var.

- 2026-12-02: **Yayına alındı (GitHub Pages).** Depo: `github.com/aracieness/hakikatler` (açık).
  Alan adı eski `aracieness.github.io` deposundan kaldırılıp bu depoya bağlandı; HTTPS zorlaması açık,
  sertifika onaylı (bitiş 2027-03-02, GitHub otomatik yeniler). DNS ve e-posta kayıtlarına dokunulmadı.
  Git kimliği (depo düzeyi): "Hakikatler" + GitHub noreply e-postası.
- 2026-12-02: ⚠️ **hakikatler.com Türkiye'de ERİŞİME ENGELLİ.** Türk ISS DNS'i alan adını
  195.175.254.2 engel sayfasına yönlendiriyor; sayfa metni: 17/09/2008 tarihli, 2008/7-4 z.d. sayılı
  Genelkurmay Başkanlığı Askeri Savcılığı kararı. Ayrıca SNI/Host tabanlı filtre var (GitHub IP'sine
  doğrudan istek de düşüyor). Engel alan adının eski sahibi dönemine ait. Bu nedenle site Türkiye'deki
  ağlardan bu makineden test edilemiyor. Kullanıcı kararı (2026-12-02): **şimdilik böyle kalsın** (hukuki başvuru veya farklı alan adı yok).
  Engel aşma yöntemleri (VPN vb.) önerilmez.

- 2026-12-02: **Alan adı tefekkurlab.com olarak değişti.** hakikatler.com (Namecheap, öğrenci kampanyası)
  engel nedeniyle iptal/iade sürecinde. tefekkurlab.com Turhost'tan alındı (NS: dns1/dns2.turhost.com — Turhost DNS yönetimi etkin; ilk gelen cpns1/cpns2 hosting içindi).
  Sitede `site` ayarı, altbilgi ve dış bağlantı betiği yeni adrese çevrildi; GitHub Pages özel alan adı
  `tefekkurlab.com`. DNS (Turhost): 4 A kaydı 185.199.108–111.153 + `www` CNAME → `aracieness.github.io`.

- 2026-12-04: **Menü düzeni (kullanıcı kararı):** sıra Hutbeler → Vecizeler → Yapay Zekâ ve Teknoloji →
  Dijital Projeler → Etkinlikler → Medya → Belgeler ve Raporlar → Arşiv → sonda tek açılır düğme
  **"Haber ve Araştırma"** (Haberler, Duyurular, Araştırmalar, Akademik). Sıra `src/lib/bolumler.ts`
  içindeki `BOLUM_ANAHTARLARI`, gruplama `grup` alanı / `MENU_GRUBU` ile yönetilir. Renk ve tasarım
  sistemi aynen korunur (bölüm 4).
- 2026-12-04: tefekkurlab.com için GitHub sertifikası onaylandı, **HTTPS zorlaması açık**. Panel:
  https://tefekkurlab.com/admin/ (Sveltia yalnızca HTTPS/localhost'ta çalışır).

- 2026-12-04: **Medya → "Risale-i Nur ile ilgili internet siteleri" rehberi** (kullanıcı isteği). Veri:
  `src/content/siteler/*.yml` (panelde "Site Rehberi"). Sıra: Tranco popülerlik sırası (tranco-list.eu API),
  verisi olmayanlar sonda alfabetik. Her site curl ile açık olduğu doğrulandı (2026-12-04); tanıtımlar
  sitelerin kendi tanımlarından bizim cümlelerimizle. Küçük görsel: telif kuralı nedeniyle logo/ekran
  görüntüsü YOK; baş harfli rozet (`rozet` alanı). Erişilemeyen, boş veya park sayfası olan alan adları alınmadı.
  Kullanıcı kararı: Yeni Asya ile ilgili siteler (Yeni Asya, Yeni Asya Kitap, Köprü Dergisi) çıkarıldı; `konum`
  alanıyla Risale Oku en başta, Risale Haber en sonda sabit.
- 2026-12-06: **Kesin kural (kullanıcı): FETÖ iltisaklı siteler/projeler hiçbir yere eklenmez** (site rehberi, teknoloji
  rehberi, kütüphane bağlantıları, sosyal medya). risaleinur.com bu nedenle kullanıcı tarafından silindi — geri eklenmez.
  Bir kaynağın durumu şüpheliyse eklemeden önce kullanıcıya sorulur.
- 2026-12-04: **Hutbeler listesi Diyanet hutbe sayfası gibi tablo** (Tarih · Başlık · PDF · Word · Ses);
  dosyalar `public/uploads/hutbeler/` (`word_dosyasi`, `pdf_dosyasi` alanları). Birlikte hazırlanan Word hutbeler
  bu bilgisayarda ve Claude belgelerinde bulunamadı → kullanıcıdan dosyalar bekleniyor.
- 2026-12-04: **Vecizeler = kullanıcının Drive'daki "kartvizit rnk" kartları** (55 benzersiz vecize; 25/34/43/56
  yineleme olduğu için atlandı). Kullanıcı izni: kartların yalnızca **ön yüzü** yayımlanır (RNK logolu tasarım
  dahil); arka yüz (RNK Kitap / karekodlar) alınmaz. Görsel `src/assets/images/vecizeler/kart-NN.jpg`, PDF
  `public/uploads/vecizeler/vecize-karti-NN.pdf` (tek sayfa, ~200–400 KB), sıra `sira` alanı. Kaynak şimdilik
  yalnızca "Risale-i Nur Külliyatı" (kartta eser/sayfa yok) → eser/sayfa araştırması açık iş. Kartlardaki
  hatalar kullanıcıya bildirildi: 01 "Külliaytı", 30 "okunuyor" (doğrusu dokunuyor), 57 metin iki kez basılmış.
- 2026-12-04: **Yapay Zekâ ve Teknoloji → proje rehberi** (kullanıcı isteği): `src/content/teknoloji-rehberi/*.yml`
  (panelde "Teknoloji Rehberi"), türlerine göre gruplu, 22 proje (GitHub, Hugging Face, web araması; her bağlantı
  2026-12-04'te açık doğrulandı). Alınmayanlar: çalışmayan/404 projeler; YouTube'dan toplanmış ses veri setleri
  (telif belirsiz); "Hizmet" (Gülen) eserlerini tarayan projeler (hukuki risk); yazarı belirsiz GPT mağazası botları.

- 2026-12-04: **Medrese Bul** (kullanıcı isteği): `src/pages/medrese-bul.astro`, menüde Dijital Projeler'den sonra
  (`MEDRESE_BUL` in `bolumler.ts`); Etkinlikler "Haber ve Araştırma" açılır menüsüne taşındı. Form: ad soyad, cinsiyet,
  telefon, e-posta, il, açık adres + KVKK onayı/açık rıza. **Gönderim kapalı** (`FORM_ADRESI` boş) — form hizmeti seçimi
  ve KVKK iletişim adresi (`KVKK_ILETISIM`) kullanıcıdan bekleniyor; kişisel veri depoya asla yazılmaz. KVKK metni
  tıklayınca açılan kutuda. Harita: Natural Earth (kamu malı) il sınırları, `src/data/turkiye-iller.json`; noktalar il
  merkezidir, medrese yeri değildir (uydurma konum yok). 7 alıntı Diyanet asıl nüsha metninden birebir
  (`kaynak-referans/diyanet/`, git dışı).

- 2026-12-05: **Menü düzeni güncellendi (kullanıcı kararı):** Hutbeler → Belgeler ve Raporlar → Vecizeler →
  **Tüm Dijital Projeler** (eski "Yapay Zekâ ve Teknoloji", anahtar `teknoloji` aynı) → Medrese Bul → Medya → Arşiv →
  "Haber ve Araştırma" (Haberler, Duyurular, Araştırmalar, Akademik, Etkinlikler). **Dijital Projeler (`projeler`)
  bölümü kaldırıldı**; RİNAP yazısı `teknoloji/` altına taşındı, eski `/projeler/` adresleri yönlendirilir (astro.config).
- 2026-12-05: İlk hutbe yayında: `hutbeler/ibadet.md`. **Kullanıcı kararı: hutbelerin yalnızca Word dosyası
  eklenir; metin sayfaya yazılmaz, PDF üretilmez.** Dosyadaki Risale-i Nur iktibasları (Sözler 4. ve 9. Söz,
  Şuâlar 7. Şuâ) `kaynaklar` alanında gösterilir.

- 2026-12-05: **Arşiv bölümü kaldırıldı** (boştu; `/arsiv/` ana sayfaya yönlenir). **Sağ üstte "Bize Ulaşın" düğmesi**
  (mobilde de görünür) → `/bize-ulasin/`: Medrese Bul'daki formun aynısı, haritasız. Form ortak bileşen:
  `src/components/BasvuruFormu.astro` (Google Form ayarları burada; hangi sayfadan geldiği "KVKK onayı" cevabına eklenir).

- 2026-12-05: Sağ üstte **"Giriş yap"** düğmesi → `/admin/` (editör paneli). Ziyaretçi üyeliği ("Kaydol") YOK: site statik,
  üyelik için dış hizmet (Firebase/Supabase vb.) + KVKK gerekir — kullanıcı isterse ayrıca planlanacak.

- 2026-12-05: **Kütüphane (Risale-i Nur çevrim içi okuma) — kullanıcı kararı: "A + C".** Telif sürdüğü (Said Nursî
  ö. 1960 → 2030 sonu) ve yayın izni olmadığı için Külliyat metni **canlıda yayımlanmaz**:
  - **C (canlı):** `/kutuphane/` yalnızca eser listesi, kendi tanıtımlarımız, bölüm sayıları ve izinli okuma sitelerine
    bağlantılar (Medya site rehberinden). Veri: `src/data/kutuphane/kitaplar.json` (elle) + `icindekiler.json` (betik üretir;
    yalnızca bölüm adları).
  - **A (yalnız yerel):** okuma ekranı `/kutuphane/[kitap]/[bolum]/`, kitap sayfası, `/kutuphane/ara/` (Pagefind).
    Metin `kaynak-referans/kutuphane-veri/` (git dışı); sayfalar yalnızca veri varsa VE canlı derleme değilse üretilir
    (`OKUMA_ACIK`, `src/lib/kutuphane.ts`). Komutlar: `npm run kutuphane:aktar`, `npm run kutuphane:onizleme` (port 4323).
  - İçe aktarma: metin TXT'den **aynen** (satır satır doğrulanır); başlık seviyeleri aynı kaynağın HTML kopyasından
    (h2–h6) eşleştirilir. Paragraf kimliği = kaynak satır no (`#p-123`). Baskı sayfa no kaynakta yok → gösterilmez.
  - Okuma ilerlemesi/ayarlar yalnızca tarayıcıda (`src/scripts/okuma-deposu.ts`, `Depo` arayüzü ileride hesap eşitlemesi için).
  - İzin gelirse: metin depoya (açık depo!) KONMAZ; ayrı özel depo/R2 planlanıp onaya sunulur, `OKUMA_ACIK` güncellenir.

- 2026-12-05: **SEO düzeltmeleri** (kullanıcı onayı; plan: `docs/seo-ve-reklam-plani.md`). Ana sayfa başlığı
  `site.anaBaslik` ("Risale-i Nur, Dijital Projeler ve Yapay Zekâ"; üst bilgideki slogan aynı kaldı). Canlıda
  `max-image-preview:large`. Yapılandırılmış veri yardımcıları `src/lib/seo.ts` (Organization/WebSite kimliği,
  liste sayfaları için CollectionPage + ItemList, BreadcrumbList); sosyal hesaplar açılınca `SOSYAL_HESAPLAR`'a eklenir.
  Vecize sayfaları: gizli H1, ≤ ~64 karakter başlık, paylaşım görseli = kartın kendisi, `Quotation` verisi.
  Hutbe sayfalarında `genre` + Word dosyası (`associatedMedia`). Bekleyen: Search Console/Bing/Yandex doğrulama kodları
  ve Cloudflare Web Analytics (kullanıcı hesap açınca).

- 2026-12-05: **Durum analizi** `docs/durum-analizi.md` (11 adımlık sıra). 1. adım yapıldı: saatsiz etkinlik tarihlerinde saat
  gösterilmez (`lib/tarih.ts` → `saatGirilmis`); isteğe bağlı **`seo_baslik`** alanı (≤ 60 karakter, panelde "Google başlığı")
  uzun başlıklı yazılarda Google başlığı olur; 160 karakteri aşan açıklamalar `Seo.astro`'da kelime sınırında kısaltılır;
  sabit sayfalar `Sayfa.astro` üzerinden `AboutPage`/`WebPage`, formlar `ContactPage` verisi taşır.

- 2026-12-05: **Ana sayfa kayan tanıtım alanı** (kullanıcı isteği): `components/GirisKaydirici.astro`. Sıra: karşılama →
  üst menüdeki bölümler (Medrese Bul dahil) → Kütüphane → "Haber ve Araştırma" (alt bölüm rozetleriyle). Görseller
  `src/assets/images/giris/*.svg` — **bizim çizdiğimiz sade illüstrasyonlar** (fotoğraf değil; palet renkleri; cami/kubbe yok).
  Kaydırma: parmak/ok/nokta/klavye; 7 sn'de bir kendiliğinden ilerler, fare/odakta durur, Durdur düğmesi var,
  "hareketi azalt" açıkken kendiliğinden ilerlemez. `body { overflow-x: clip }` (tam genişlik bantların taşmasına karşı).

- 2026-12-11: **Üst bilgi sağı (kullanıcı kararı):** "Bize Ulaşın" ve "Giriş yap" düğmeleri kaldırıldı; yerine sosyal medya simgeleri
  (`src/lib/sosyal.ts` → `SOSYAL`) ve tıklanınca e-posta açan **tefekkurlab@gmail.com** (`E_POSTA`). Dar ekranda markanın altına iner.
  `/bize-ulasin/` sayfası ve altbilgideki bağlantısı duruyor; editör paneli `/admin/` adresinden açılır.

- 2026-12-22: **Okuma Takip** (`/okuma-takip/`, kullanıcı isteği): menüde Medrese Bul'dan hemen sonra (`OKUMA_TAKIP` in
  `bolumler.ts`; altbilgide de var). Panel (Ömürlük Hedefim, Bu Yılki Hedefim, Bugünkü Okumam, Okuma Çetelem), günlük kayıt
  (ekle/düzenle/sil), kitap bazlı takip, külliyat çetelesi (15 kitap bitince onaylı "turu çeteleye işle"; geçmiş tur elle),
  ömürlük hedef ((hedef yaş − başlangıç yaşı) × yıllık hedef; hedef yaş "varsayım"), istatistikler ve CSS çubuk grafikler.
  Yıllık hedef yıl içinde başladıysa kalan güne oranlanır (`buYilkiHedef`), ertesi yıl tam hedefe döner.
  **Rekabet/karşılaştırma/rozet yok.** Hesaplar `src/lib/okuma-takip/hesap.ts` (saf), testler `tests/okuma-takip.test.mjs`
  (`npm test`, Node'un kendi test aracı). Sayfa betiği `src/scripts/okuma-takip.ts`; veri `depo` üzerinden (`tl-okuma-takip-v1`),
  kayıtlar `id` + `guncelleme` + `silindi` taşır, `birlestir()` eşitlemeye hazır. Yedek indir / yükle (birleştirir) / sil.
  **Sayfa sayıları:** `src/data/okuma-takip/sayfa-sayilari.json` = RNK Neşriyat Büyük Boy (2018), risaleoku.com katalog
  verisindeki ilk/son sayfa (yalnız sayı, metin alınmadı; erişim 2026-12-11); toplam 5.938 sayfa; ziyaretçi kendi baskısına
  göre değiştirebilir. Takip listesi 14 eser + İman ve Küfür Muvazeneleri (Küçük Kitaplar tek cilt olmadığı için dışarıda).
  **Kullanıcı kararı: ziyaretçi üyeliği yapılacak** (önce Okuma Takip için). Öneri: Firebase Spark (ücretsiz, kartsız, AB
  konumu) — `docs/okuma-takip-uyelik-plani.md`. Hesap açma, firebaseConfig'in depoya yazılması, KVKK metninin son hâli ve
  push için kullanıcı onayı bekleniyor. Referans site okumatakip.com.tr yalnız bakılarak incelendi (`docs/okuma-takip-plan.md`).

- 2026-12-23: **Kullanıcı artırma turu** (kullanıcı onayı: "Evet, başla").
  - **Günün vecizesi** (ana sayfa): bütün kartlar `<template>` içinde; tarayıcı Türkiye saatine göre günün sırasındakini gösterir.
  - **WhatsApp'ta paylaş** (`components/WhatsappPaylas.astro`): yalın `wa.me` bağlantısı, dış betik yok. Vecize, hutbe/yazı, Okuma Takip.
  - **Boş bölümler gizli:** `doluBolumler()` (`lib/icerik.ts`) — menü, ana sayfa, kaydırıcı, altbilgi ve Hakkımızda yalnız dolu
    bölümleri gösterir; ilk içerik yayımlanınca bölüm kendiliğinden döner. "Yaklaşan etkinlikler" kutusu da etkinlik yoksa gizli.
  - **Vecize konuları:** `konular` alanı + `lib/vecize-konulari.ts` (8 konu) → `/vecizeler/konu/<konu>/`. Yeni konu eklenirse
    `public/admin/config.yml` listesi de güncellenir. Kartlarda sabır ve uhuvvet vecizesi olmadığı için bu konular açılmadı.
  - **Okuma Takip ana ekrana eklenebilir:** `public/okuma-takip.webmanifest`, `public/simgeler/`. Çevrim dışı çalışma (service worker) yok.
  - **Google Search Console:** doğrulama dosyası `public/google66587c86e7af6e1f.html` (silinirse doğrulama düşer).
  - **Ziyaretçi sayacı:** Cloudflare Web Analytics (`Temel.astro`, yalnız canlı derlemede; CSP izinleri `Seo.astro` + `_headers`).
    Alan adı Cloudflare'de "Domains" altında da duruyor ama **nameserver Turhost'ta kalır, değiştirilmez**.
- 2026-12-23: **Vecizelerin kaynakları işlendi:** 55 kartın hepsinde eser + bölüm yazılı (yerel Diyanet asıl nüsha metninde arandı; sayfa no
  kaynakta yok). Kısaltılmış/birleştirilmiş 7 kartta ve yazım farkı olan 55'te `aciklama` notu var. Bediüzzaman'ın kendi sözü olmayan
  veya doğrulanamayanlar (07, 09, 10) `bediuzzamana_ait: false` → yapılandırılmış veride ona atfedilmez. Yeni vecizede eser ve bölüm yazılır.
- 2026-12-23: Çalışan iletişim yolu: **tefekkurlab@gmail.com** Hakkımızda, Yayın İlkeleri ve (form kapalıyken) form uyarısında da yer alır.
  Ana sayfa ve Hakkımızda listelerine Kütüphane, Okuma Takip, Medrese Bul eklendi.
- 2026-12-23: Kullanıcı kararı: sitedeki slogan **"Araştırma · Yayın · Arşiv" kalır**; vecize kart görselleri (01, 55, 57) şimdilik düzeltilmez.
- 2026-12-23: **Başvuru formu açıldı** (kullanıcı onayı): Google Formu "Tefekkür Lab Başvuru", tefekkurlab@gmail.com hesabında; kimlik ve
  `entry` numaraları `BasvuruFormu.astro` içinde. Formdaki sorular silinip yeniden oluşturulursa numaralar değişir ve gönderim bozulur.
  Sitedeki "Başvurunuz alındı" mesajı Google'ın kabul ettiğini kanıtlamaz (no-cors); denemede formun Yanıtlar sekmesine bakılır.
  KVKK metninde veri sorumlusu adı "Risale" (kullanıcı kararı); dinî bilgi uyarısı ve yurt dışı saklama için ayrı rıza kutusu var.
  Başvurular en geç 6 ayda **elle** silinir.

- 2026-12-24: **13 hutbe eklendi** (3 Temmuz – 25 Eylül 2026 cumaları; kullanıcının verdiği hutbelerin konu ve tarihleriyle, bizim
  üslubumuzla yeniden yazıldı). Risale bölümleri yerel Diyanet nüshasıyla birebir denetlendi; hadislerin Türkçesi bizim, bab numaraları
  ayrıca doğrulanmadı. Yalnız Word; kaynak tablosu `taslaklar/hutbeler-13/` (git dışı).

- 2026-12-30: **Teknoloji rehberine 13 çalışma eklendi** (kullanıcı onayı): Seher (yeni tür `ibadet-araci`; panel listesine de eklendi) ve 12 Risale-i Nur
  çalışması. iPhone uygulamaları kurulup denenmedi, tanıtımları mağaza bilgisinden yazıldı. Yeni aday her zaman önce kullanıcı onayına sunulur.
  Karar bekleyen: ArşivNur (yayın izni belirsiz) ve yayınevi/dernek uygulamaları (RNK, SÖZ, Hayrat, Kütüphane, Kopgit).

- 2026-12-30: **Haftalık hutbe düzeni** (kullanıcı isteği): araçlar ve kurallar `scripts/hutbe/` (önce `KILAVUZ.md` okunur). Zamanlanmış görev
  `haftalik-hutbe` (bu bilgisayarda, perşembe ve cuma 09.00 ve 18.00): Diyanet listesine bakar, eksik hutbeyi aynı konuda Risale-i Nur'dan **hazırlar ve
  onay ister**; onaysız siteye eklemez, commit/push yapmaz. Diyanet dosyaları ve hazırlıklar `taslaklar/hutbeler/<tarih>/`, Kur'an-hadis verisi
  `kaynak-referans/hutbe-kaynak/` (ikisi de git dışı). Word'e hutbenin tarihi yazılır.

- 2026-12-30: **Teknoloji rehberinde bağlantı sırası (kullanıcı kararı):** projenin kendi sitesi veya uygulaması varsa `adres` odur, GitHub adresi
  `kaynak_kod` alanına yazılır ve ikinci sırada görünür. iPhone uygulamasının Android sürümü `android_adresi` alanındadır. Başka adresi yoksa GitHub kalır.

- 2027-01-01: **SEO/GEO ve duyuru turu.** Arama başlığı `bolumler.ts` → `seoBaslik`/`seoAciklama`; paylaşım görselleri `public/og/<bolum>-<ad>.jpg`
  (`lib/og.ts`, dosya yoksa genel görsel); `/llms.txt`; site haritasında lastmod; yayından sonra `scripts/indexnow.mjs` (Bing/Yandex; Google katılmaz).
  Duyuru ve reklam sistemi yerel `tefekkurlab-sosyal` klasöründe (`DUYURU-SISTEMI.md`): metin, görsel ve pano hazırlar, **paylaşmaz ve harcamaz**.
  Yeni hutbe/yazı eklenince orada `site-gorselleri` komutu çalıştırılır. Reklamda din hedeflemesi, Gazze konusu ve Medrese Bul formu kullanılmaz.

## 10. Sonraki geliştirme adımları (aşamalar)

- [x] **Aşama 0 — Plan:** mimari onaylandı. (Açık: tipografi/renk onayı, logo.)
- [x] **Aşama 1 — Yerel iskelet (dış hesap yok):** tamamlandı (2026-12-02).
      Açık: git kimliği (ad/e-posta) ayarlanıp ilk commit atılacak.
- [ ] **Aşama 2 — Özellikler (yerel):** sayfalama, etiket sayfaları (`/etiket/[etiket]/`) ve
      yıl/etiket filtreleri, Pagefind arama (`/ara/`), bölüm bazlı RSS, yazar sayfaları,
      medya bölümünde YouTube gömme (youtube-nocookie), erişilebilirlik ve hız (Lighthouse) testleri.
- [~] **Aşama 3 — Yönetim paneli:** 2026-12-02 kuruldu: `public/admin/` (Sveltia CMS 5.1.0, unpkg + SRI ile sabit sürüm;
      `config.yml` şemadan üretildi). Giriş: GitHub fine-grained token (yalnız bu depo, Contents R/W) —
      OAuth Worker yok. Kılavuz: `docs/editor-kilavuzu.md`. 2026-12-04: kullanıcı token ile panele giriş yaptı
      (giriş çalışıyor; panelden ilk içerik kaydı henüz denenmedi).
      Eski plan: Sveltia CMS yapılandırması, Türkçe alan adları,
      yerel modda deneme, editör kılavuzu.
- [ ] **Aşama 4 — Depo ve önizleme (ONAY GEREKLİ):** GitHub'da özel depo, Cloudflare hesabı/
      bağlantısı, `*.pages.dev` önizleme adresi (arama motorlarına kapalı).
- [ ] **Aşama 5 — Panel girişi (ONAY GEREKLİ):** GitHub OAuth uygulaması + OAuth Worker,
      editör hesabı yetkileri, 2FA.
- [ ] **Aşama 6 — Canlıya geçiş (ONAY GEREKLİ):** demo içeriklerin silinmesi, Namecheap'te
      nameserver'ların Cloudflare'e yönlendirilmesi, SSL, Search Console, analitik.
- [ ] **Aşama 7 — Büyüme:** R2 ile büyük dosyalar, İngilizce, bülten, gelişmiş arşiv.

## 11. Ortam notları

- Windows 11, PowerShell + Git Bash. Node 26.13, npm 11.20, git 2.55, GitHub CLI 2.97 (oturum açık).
- `git config user.name/user.email` henüz ayarlı değil → Aşama 1'de depo düzeyinde ayarlanacak
  (kullanıcıya sorularak).
