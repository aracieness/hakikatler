# Tefekkür Lab — Yönetim Paneli Kılavuzu

> Bu kılavuz, siteye kod bilmeden içerik eklemek ve düzenlemek için hazırlandı.
> Panel adresi: **https://tefekkurlab.com/admin/**

---

## 1. Panel nasıl çalışır?

- Panelde bir içeriği kaydettiğinizde değişiklik GitHub'daki site deposuna kaydedilir.
- GitHub siteyi otomatik olarak yeniden derler ve **1–2 dakika içinde** yayına alır.
- Her değişiklik saklanır; yanlış bir şey olursa önceki hâline döndürülebilir.
- Site derlenirken yayın kuralları kontrol edilir. Kurala uymayan bir içerik varsa site
  **güncellenmez**, eski hâli yayında kalır (bkz. bölüm 6).

## 2. İlk giriş: erişim anahtarı oluşturma (bir kez yapılır)

Panel, GitHub hesabınızla çalışır. Giriş için GitHub'dan yalnızca bu siteye yetkili, süreli
bir **erişim anahtarı** (token) alınır. Şifreniz panele hiç girilmez.

1. GitHub'a girin → sağ üstte profil resminiz → **Settings**.
2. Sol menünün en altında **Developer settings** → **Personal access tokens** → **Fine-grained tokens**.
3. **Generate new token** düğmesine basın ve şunları doldurun:
   - **Token name:** `Tefekkür Lab panel`
   - **Expiration:** 90 gün (süresi dolunca aynı adımlarla yenisini alırsınız)
   - **Repository access:** *Only select repositories* → `aracieness/hakikatler`
   - **Permissions → Repository permissions → Contents:** *Read and write*
     (başka hiçbir izni açmayın)
4. **Generate token** → çıkan uzun kodu kopyalayın. Bu kod bir daha gösterilmez.
5. https://tefekkurlab.com/admin/ adresine gidin → **Sign In Using Access Token** →
   kodu yapıştırın.

**Güvenlik kuralları**
- Bu kodu kimseyle paylaşmayın; e-postaya, mesaja, dosyaya yazmayın. (Claude dahil.)
- Kod yalnızca kullandığınız tarayıcıda saklanır. Ortak/başkasının bilgisayarında panel
  kullandıysanız işiniz bitince sol üstteki menüden **Sign Out** yapın.
- Kodun ele geçtiğinden şüphelenirseniz GitHub'da aynı sayfadan **Delete** ile silin.
- "Sign In with GitHub" düğmesi şimdilik çalışmaz; **Access Token** ile girin.

## 3. Yeni içerik ekleme

1. Sol menüden bölümü seçin (ör. *Yapay Zekâ ve Teknoloji*).
2. **New** (Yeni) düğmesine basın.
3. Alanları doldurun. Kırmızı yıldızlı alanlar zorunludur.
4. **Yayın durumu:**
   - *Taslak* → kaydedilir ama sitede görünmez.
   - *Yayında* → sitede görünür.
5. **İzin / telif durumu**'nu mutlaka doğru seçin (bkz. bölüm 5).
6. **Save** (Kaydet) → 1–2 dakika sonra sitede.

**Önemli:** Depo herkese açıktır. *Taslak* olarak kaydedilen bir içerik sitede görünmez ama
GitHub'da herkes tarafından okunabilir. Gizli kalması gereken taslakları panelde değil,
kendi bilgisayarınızda tutun.

## 4. Görsel ve dosya yükleme

- **Kapak görseli:** her içerikte "Kapak görseli" alanından yüklenir. Görsel eklediyseniz
  **alt metin** yazmak zorunludur (görme engelli okurlar için görselin kısa açıklaması).
- **PDF / dosya:** *Belgeler* ve *Arşiv* bölümlerindeki "Dosya" alanından yüklenir.
- **Dosya başına en fazla 5 MB.** Daha büyük dosyalar için önce bana danışın.
- Görseller site tarafından otomatik küçültülür ve hızlandırılır.

## 5. Telif ve yayın ilkeleri (kesin kurallar)

- Risale-i Nur Külliyatı'na ait dosyalar veya başka eserler **izinsiz yüklenmez**.
- Alıntılar kısa tutulur ve her zaman kaynak gösterilir (eser, sayfa, baskı/yayınevi).
- **İzin / telif durumu** seçenekleri:
  | Seçenek | Ne zaman? |
  |---|---|
  | Kendi üretimimiz | Metni/çalışmayı biz hazırladık |
  | Hak sahibinden izinli | Yazılı izin alındı → *İzin notu*na kimden/ne zaman yazın |
  | Kamu malı | Telif süresi dolmuş eser |
  | Kaynaklı kısa alıntı | Kaynağı gösterilmiş kısa alıntı |
  | Belirsiz | Emin değilseniz → **yayımlanamaz** |
- Gerçek olmayan haber, araştırma, etkinlik veya kaynak eklenmez.

## 6. Kaydettim ama sitede görünmüyor

1. 2–3 dakika bekleyip sayfayı yenileyin.
2. *Yayın durumu* "Yayında" mı?
3. Hâlâ görünmüyorsa site derlemesi bir kural hatası vermiş olabilir. Sık nedenler:
   - Özet 10 karakterden kısa,
   - İzin durumu "Belirsiz" ama içerik "Yayında",
   - "İzinli" seçilmiş ama izin notu boş,
   - Kapak görseli var ama alt metni boş,
   - Bağlantı alanına `https://` ile başlamayan bir adres yazılmış.
   Hatanın ne olduğunu görmek için GitHub'da deponun **Actions** sekmesine bakın ya da bana yazın.

## 7. Bilinen sınırlamalar

- *Risale-i Nur kelime sıklığı* yazısı, grafik için özel HTML içerir. Bu yazıyı panelde
  düzenlerseniz metin editörünü **Markdown** (ham metin) moduna alın; görsel modda grafik bozulabilir.
- Başlıktan otomatik üretilen dosya adında Türkçe harfler sadeleştirilir
  (ör. "ş" → "s"). Adres (URL) bu dosya adından oluşur.
- Hakkımızda ve Yayın İlkeleri sayfaları panelden değil, bana yazarak değiştirilir.
