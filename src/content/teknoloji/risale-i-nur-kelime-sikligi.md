---
baslik: "Risale-i Nur'da Kelime Sıklığı: 13 Kitapta En Sık Geçen 100 Anlamlı Kelime"
seo_baslik: "Risale-i Nur'da Kelime Sıklığı: En Sık 100 Kelime"
ozet: "Risale-i Nur Külliyatı'nın 13 kitabındaki 1,17 milyon kelime, yapay zekâ destekli biçimbilimsel çözümlemeyle sayıldı. Çalışmanın amacı, yöntemi, sınırları ve en sık geçen kelimeler."
tarih: 2026-12-02
yazarlar: [tefekkurlab-editorlugu]
etiketler: [kelime sıklığı, derlem analizi, dijital beşerî bilimler, yapay zekâ, Zemberek]
durum: yayinda
izin_durumu: kendi-uretimimiz
izin_notu: "Çalışma platform tarafından üretildi. Yalnızca sayısal sonuçlar yayımlanır; kitapların metni yayımlanmaz."
kaynaklar:
  - baslik: "Risale-i Nur Külliyatı (13 kitabın dijital metni, 2018 baskısı metin dosyaları)"
    yazar: Bediüzzaman Said Nursî
    yil: 2018
  - baslik: "Zemberek-NLP: Türkçe doğal dil işleme kütüphanesi"
    url: https://github.com/ahmetaa/zemberek-nlp
---

Bir metin külliyatında hangi kelimelerin ne sıklıkla geçtiği, o metnin neye odaklandığını gösteren en temel göstergelerden biridir. Bu çalışmada Risale-i Nur Külliyatı'nın 13 kitabı uçtan uca taranarak **en sık geçen 100 anlamlı kelime** çıkarıldı. Çalışma, yapay zekâ destekli bir iş akışıyla ve Türkçe biçimbilim çözümleyicisi Zemberek kullanılarak 2026 Ekim ayında hazırlandı.

## Kısaca sonuçlar

- **1.328.058** Türkçe (Latin harfli) kelime okundu; kitaplar arası tekrarlar ve yayıncı mealleri ayıklandıktan sonra **1.171.246** kelime sayıldı.
- Bu kelimeler **20.717** farklı kelime köküne (lemma) indirgendi.
- Kitaplar arasında tekrar eden **156.812** kelimelik metin yalnızca bir kez sayıldı.
- Baskıya sonradan eklenmiş **68.865** kelimelik yayıncı meali sayım dışında bırakıldı.
- En sık geçen anlamlı kelimeler: **nur, demek, vermek, risale, gelmek, var, görmek, Kur'ân, iki, hakikat**.

<figure>
<ol class="cubuk-grafik" aria-label="En sık geçen 20 anlamlı kelime ve geçiş sayıları">
  <li><span class="cubuk-grafik__ad">1. nur</span><span class="cubuk-grafik__iz"><span class="cubuk-grafik__cubuk" style="width:100.0%"></span></span><span class="cubuk-grafik__deger">6.379</span></li>
  <li><span class="cubuk-grafik__ad">2. demek</span><span class="cubuk-grafik__iz"><span class="cubuk-grafik__cubuk" style="width:86.2%"></span></span><span class="cubuk-grafik__deger">5.501</span></li>
  <li><span class="cubuk-grafik__ad">3. vermek</span><span class="cubuk-grafik__iz"><span class="cubuk-grafik__cubuk" style="width:80.6%"></span></span><span class="cubuk-grafik__deger">5.142</span></li>
  <li><span class="cubuk-grafik__ad">4. risale</span><span class="cubuk-grafik__iz"><span class="cubuk-grafik__cubuk" style="width:76.3%"></span></span><span class="cubuk-grafik__deger">4.867</span></li>
  <li><span class="cubuk-grafik__ad">5. gelmek</span><span class="cubuk-grafik__iz"><span class="cubuk-grafik__cubuk" style="width:75.7%"></span></span><span class="cubuk-grafik__deger">4.832</span></li>
  <li><span class="cubuk-grafik__ad">6. var</span><span class="cubuk-grafik__iz"><span class="cubuk-grafik__cubuk" style="width:61.9%"></span></span><span class="cubuk-grafik__deger">3.948</span></li>
  <li><span class="cubuk-grafik__ad">7. görmek</span><span class="cubuk-grafik__iz"><span class="cubuk-grafik__cubuk" style="width:59.2%"></span></span><span class="cubuk-grafik__deger">3.775</span></li>
  <li><span class="cubuk-grafik__ad">8. Kur'ân</span><span class="cubuk-grafik__iz"><span class="cubuk-grafik__cubuk" style="width:57.7%"></span></span><span class="cubuk-grafik__deger">3.679</span></li>
  <li><span class="cubuk-grafik__ad">9. iki</span><span class="cubuk-grafik__iz"><span class="cubuk-grafik__cubuk" style="width:55.5%"></span></span><span class="cubuk-grafik__deger">3.541</span></li>
  <li><span class="cubuk-grafik__ad">10. hakikat</span><span class="cubuk-grafik__iz"><span class="cubuk-grafik__cubuk" style="width:54.9%"></span></span><span class="cubuk-grafik__deger">3.499</span></li>
  <li><span class="cubuk-grafik__ad">11. göstermek</span><span class="cubuk-grafik__iz"><span class="cubuk-grafik__cubuk" style="width:53.0%"></span></span><span class="cubuk-grafik__deger">3.384</span></li>
  <li><span class="cubuk-grafik__ad">12. zaman</span><span class="cubuk-grafik__iz"><span class="cubuk-grafik__cubuk" style="width:49.7%"></span></span><span class="cubuk-grafik__deger">3.173</span></li>
  <li><span class="cubuk-grafik__ad">13. insan</span><span class="cubuk-grafik__iz"><span class="cubuk-grafik__cubuk" style="width:47.0%"></span></span><span class="cubuk-grafik__deger">3.000</span></li>
  <li><span class="cubuk-grafik__ad">14. hayat</span><span class="cubuk-grafik__iz"><span class="cubuk-grafik__cubuk" style="width:45.8%"></span></span><span class="cubuk-grafik__deger">2.923</span></li>
  <li><span class="cubuk-grafik__ad">15. bulunmak</span><span class="cubuk-grafik__iz"><span class="cubuk-grafik__cubuk" style="width:45.6%"></span></span><span class="cubuk-grafik__deger">2.910</span></li>
  <li><span class="cubuk-grafik__ad">16. Hak / hak</span><span class="cubuk-grafik__iz"><span class="cubuk-grafik__cubuk" style="width:41.0%"></span></span><span class="cubuk-grafik__deger">2.615</span></li>
  <li><span class="cubuk-grafik__ad">17. âlem</span><span class="cubuk-grafik__iz"><span class="cubuk-grafik__cubuk" style="width:39.9%"></span></span><span class="cubuk-grafik__deger">2.548</span></li>
  <li><span class="cubuk-grafik__ad">18. ehl</span><span class="cubuk-grafik__iz"><span class="cubuk-grafik__cubuk" style="width:39.6%"></span></span><span class="cubuk-grafik__deger">2.528</span></li>
  <li><span class="cubuk-grafik__ad">19. büyük</span><span class="cubuk-grafik__iz"><span class="cubuk-grafik__cubuk" style="width:39.4%"></span></span><span class="cubuk-grafik__deger">2.513</span></li>
  <li><span class="cubuk-grafik__ad">20. derece</span><span class="cubuk-grafik__iz"><span class="cubuk-grafik__cubuk" style="width:38.9%"></span></span><span class="cubuk-grafik__deger">2.482</span></li>
</ol>
<figcaption>En sık geçen 20 anlamlı kelime (çekimli biçimler birleştirilmiş toplam geçiş). Veri: Tefekkür Lab kelime sıklığı çalışması, 13 kitap, 2018 baskısı dijital metinleri.</figcaption>
</figure>

## Amaç

Çalışmanın amacı, Külliyat'ın söz varlığını sayısal olarak görünür kılmak ve sonraki araştırmalar için tekrarlanabilir bir başlangıç verisi oluşturmaktır. Sıklık listesi tek başına bir yorum değildir; hangi kavramların metinde ne kadar yer kapladığını gösteren bir haritadır.

## Kapsam

Sayıma Sözler, Mektubat, Lem'alar, Şuâlar, Mesnevî-i Nuriye, İşârâtü'l-İ'caz, Muhâkemat, Barla, Kastamonu ve Emirdağ (I–II) Lâhikaları, Sikke-i Tasdik-i Gaybî ve Âsâr-ı Bediiyye girdi. Her dosya satır satır işlendi; atlanan bölüm yoktur.

| Kitap | Türkçe metin (kelime) | Kitaplar arası tekrar | Yayıncı meali | Sayılan |
|---|---:|---:|---:|---:|
| Sözler | 218.618 | 0 | 15.823 | 218.618 |
| Mektubat | 140.985 | 9.551 | 11.123 | 131.434 |
| Lem'alar | 127.687 | 4.799 | 8.541 | 122.888 |
| Şuâlar | 163.184 | 22.113 | 11.489 | 141.071 |
| Mesnevî-i Nuriye | 66.498 | 9.816 | 2.613 | 56.682 |
| İşârâtü'l-İ'caz | 68.561 | 610 | 2.452 | 67.951 |
| Muhâkemat | 31.947 | 472 | 747 | 31.475 |
| Barla Lâhikası | 94.718 | 5.711 | 5.092 | 89.007 |
| Kastamonu Lâhikası | 64.265 | 7.155 | 2.591 | 57.110 |
| Emirdağ Lâhikası I | 78.364 | 3.830 | 1.419 | 74.534 |
| Emirdağ Lâhikası II | 63.901 | 398 | 1.605 | 63.503 |
| Sikke-i Tasdik-i Gaybî | 63.452 | 40.568 | 5.370 | 22.884 |
| Âsâr-ı Bediiyye | 145.878 | 51.789 | 0 | 94.089 |
| **Toplam** | **1.328.058** | **156.812** | **68.865** | **1.171.246** |

## Yöntem

1. **Ayıklama.** Arap harfli satırlar (yaklaşık 63 bin kelime) Türkçe sayıma alınmadı. Arapça satırların hemen ardından parantez içinde gelen Türkçe çeviriler baskının ekidir, müellif metni değildir; bunlar da sayım dışında tutuldu. Dönüştürücünün eklediği içindekiler listeleri ve sayfa işaretleri metin sayılmadı.
2. **Kitaplar arası tekrar.** Bazı kitaplar başka kitaplardan uzun bölümler aktarır (örneğin Âsâr-ı Bediiyye ve Sikke-i Tasdik-i Gaybî). Paragraflar dört kelimelik dizilerle karşılaştırıldı; dizilerinin en az yarısı daha önceki bir kitapta geçen paragraf yalnızca bir kez sayıldı.
3. **Çekimlerin birleştirilmesi.** Her kelime, cümlesi içinde Zemberek ile bağlamsal olarak çözümlendi ve köküne bağlandı (örneğin *verir, veriyor, verdiği* → *vermek*). Yapım ekiyle türeyen kelimeler (*iman, imanî, imanlı*) ayrı tutuldu.
4. **Osmanlıca biçimler.** Tamlama içindeki biçimler kendi kelimesine bağlandı (*ism-i* → *isim*, *sırr-ı* → *sır*); eski ve yeni imla farkları (*vücud/vücut*) ve düzeltme işareti farkları (*Kur'an/Kur'ân*) birleştirildi. Anlamı değiştiren çiftler (*âlem/alem*, *Hakîm/hâkim*) ayrı tutuldu.
5. **İşlevsel kelimeler.** Edat, bağlaç, zamir, belirleyici ve yardımcı fiiller listeden çıkarıldı. Bu yüzden *ve* (66.752), *bir* (39.262), *etmek* (32.055) ve *olmak* (27.137) gibi çok sık kelimeler sıralamada yer almaz.

## Doğrulama

- Sıklık ağırlıklı, rastgele seçilmiş 300 kelimelik bir örneklemde biçim–kök eşleşmeleri elle kontrol edildi; tamamı doğru çıktı.
- Sayım, bağımsız bir ön ek yöntemiyle yeniden yapıldı; iki yöntem arasındaki fark en fazla %1,3 çıktı.
- Duyarlılık analizi: Kitaplar arası tekrarlar ayıklanmadan sayıldığında ilk 100 kelimenin 98'i listede kaldı.

## En sık geçen 20 anlamlı kelime

| Sıra | Kelime | Geçiş | Tür | Kısa anlamı |
|---:|---|---:|---|---|
| 1 | nur | 6.379 | İsim | nur, ışık; Risale-i Nur |
| 2 | demek | 5.501 | Fiil | söylemek; “demek ki” |
| 3 | vermek | 5.142 | Fiil | vermek, bağışlamak |
| 4 | risale | 4.867 | İsim | risale, eser |
| 5 | gelmek | 4.832 | Fiil | gelmek; meydana gelmek |
| 6 | var | 3.948 | Varlık yüklemi | mevcut, bulunan |
| 7 | görmek | 3.775 | Fiil | görmek; idrak etmek |
| 8 | Kur'ân | 3.679 | Özel isim | Kur'ân-ı Kerîm |
| 9 | iki | 3.541 | Sayı | iki |
| 10 | hakikat | 3.499 | İsim | bir şeyin aslı, gerçeği |
| 11 | göstermek | 3.384 | Fiil | göstermek, delâlet etmek |
| 12 | zaman | 3.173 | İsim | zaman, vakit, devir |
| 13 | insan | 3.000 | İsim | insan |
| 14 | hayat | 2.923 | İsim | hayat, dirilik |
| 15 | bulunmak | 2.910 | Fiil | bulunmak, mevcut olmak |
| 16 | Hak / hak | 2.615 | İsim / özel isim | Allah'ın ismi; hak, doğru |
| 17 | âlem | 2.548 | İsim | dünya, kâinat; varlık alanı |
| 18 | ehl | 2.528 | İsim | ehil, mensup (“ehl-i iman”) |
| 19 | büyük | 2.513 | Sıfat | büyük |
| 20 | derece | 2.482 | İsim | derece, mertebe |

21–30. sıralar: bin (2.439), iman (2.425), dünya (2.424), suret (2.323), kardeş (2.275), almak (2.195), kâinat (2.191), bakmak (2.175), işaret (2.154), zat (2.012). Listenin 100. sırasında *gün* (1.053) yer alır.

## Sonuçları okurken dikkat

- **"nur" kelimesinin yaklaşık yarısı eserin adından gelir.** 6.379 geçişin 3.083'ü "Risale-i Nur" adının parçasıdır; "Nurlar" (eserler) ve "Nur talebeleri" kullanımları da bu kelimede toplanır. Işık anlamındaki kullanım bunun yalnızca bir bölümüdür.
- **"Allah" kelimesinin sırası yanıltıcı olabilir.** Türkçe metinde 894 geçişle 130. sıradadır; ancak Arap harfli metinde 2.394 kez geçer ve bu metin sayım dışında tutulmuştur.
- **Eş sesli kelimeler.** *Yüz* (sayı) ile *yüz* (çehre), *hak* (doğru) ile *Hak* (Allah'ın ismi) gibi kelimeler otomatik olarak her zaman ayrılamaz. Bu çalışmada bağlama göre ayrılmaya çalışıldı, kalan belirsizlikler not edildi.
- **Sayılar ve varlık yüklemleri.** *İki, bin, var, yok* gibi kelimeler anlam taşıdığı için listede tutuldu; dışarıda bırakılmaları sıralamayı değiştirir.
- **Sıklık yorum değildir.** Bir kelimenin çok geçmesi, onun metnin "en önemli" kavramı olduğu anlamına gelmez; üslup, tekrar eden kalıplar ve mektup türündeki metinler (Lâhikalar) sıklığı etkiler.

## Yayın notu

Bu sayfada yalnızca çalışmanın sayısal sonuçları ve yöntemi yer alır. Kitapların metni veya dosyaları yayımlanmaz. Kitap başına dağılım ve birleştirilen biçimleri içeren ayrıntılı tablolar, kaynak doğrulaması tamamlandıkça bu sayfaya eklenecektir.
