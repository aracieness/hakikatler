// Okuma Takip hesap testleri. Çalıştırma: npm test
// Node, .ts dosyasını tip açıklamalarını atarak doğrudan çalıştırır (ek paket yok).
import { test } from 'node:test';
import assert from 'node:assert/strict';
import {
  bosVeri,
  omurlukHedef,
  istatistik,
  buYilkiHedef,
  gunlukSeri,
  enUzunSeri,
  aylikGrafik,
  yillikGrafik,
  haftaBasi,
  araliktanSayfa,
  kitapIlerlemesi,
  turIlerlemesi,
  turuTamamla,
  kaldigiYeriGuncelle,
  birlestir,
  veriDogrula,
  kitapListesi,
  kulliyatSayfasi,
} from '../src/lib/okuma-takip/hesap.ts';
import sayfalar from '../src/data/okuma-takip/sayfa-sayilari.json' with { type: 'json' };

const KITAPLAR = [
  { id: 'a', ad: 'A', ilk: 4, son: 103 }, // 100 sayfa
  { id: 'b', ad: 'B', ilk: 1, son: 50 }, // 50 sayfa
];
let sayac = 0;
const kayit = (tarih, sayfa, ek = {}) => ({ id: `k${++sayac}`, tarih, kitap: 'a', sayfa, guncelleme: 1, ...ek });
const profil = (p) => ({ yas: 30, yasYili: 2026, hedefYas: 70, yillikHedef: 1, baslangic: '2026-01-01', guncelleme: 1, ...p });

test('ömürlük hedef: (hedef yaş − yaş) × yıllık hedef', () => {
  const v = bosVeri();
  v.profil = profil({});
  const h = omurlukHedef(v, '2026-12-11');
  assert.equal(h.mevcutYas, 30);
  assert.equal(h.kalanYil, 40);
  assert.equal(h.omurlukToplam, 40);
  assert.equal(h.tamamlanan, 0);
  assert.equal(h.kalan, 40);
  assert.equal(h.yuzde, 0);
});

test('ömürlük hedef: yıllık 0,5 tur ve kesirli sonuç', () => {
  const v = bosVeri();
  v.profil = profil({ yas: 45, hedefYas: 80, yillikHedef: 0.5 });
  const h = omurlukHedef(v, '2026-06-01');
  assert.equal(h.omurlukToplam, 17.5);
  assert.equal(h.kalan, 17.5);
});

test('ömürlük hedef: tamamlanan turlar, yüzde; başlangıçtan önceki turlar sayılmaz', () => {
  const v = bosVeri();
  v.profil = profil({ yas: 60, hedefYas: 70, yillikHedef: 2 }); // toplam 20
  v.turlar = [
    { id: 't0', tarih: '2025-05-01', guncelleme: 1 }, // hedeften önce
    { id: 't1', tarih: '2026-03-01', guncelleme: 1 },
    { id: 't2', tarih: '2026-09-01', guncelleme: 1 },
    { id: 't3', tarih: '2026-10-01', guncelleme: 1, silindi: true },
  ];
  const h = omurlukHedef(v, '2026-12-11');
  assert.equal(h.omurlukToplam, 20);
  assert.equal(h.tamamlanan, 2);
  assert.equal(h.kalan, 18);
  assert.equal(h.yuzde, 10);
});

test('ömürlük hedef: yıllar geçince yaş artar, kalan yıl azalır, toplam sabit kalır', () => {
  const v = bosVeri();
  v.profil = profil({});
  const h = omurlukHedef(v, '2031-02-01');
  assert.equal(h.mevcutYas, 35);
  assert.equal(h.kalanYil, 35);
  assert.equal(h.omurlukToplam, 40);
});

test('ömürlük hedef: hedef yaş ≤ yaş → negatif olmaz; eksik girdi → null', () => {
  const v = bosVeri();
  v.profil = profil({ yas: 75, hedefYas: 70 });
  const h = omurlukHedef(v, '2026-12-11');
  assert.equal(h.kalanYil, 0);
  assert.equal(h.omurlukToplam, 0);
  assert.equal(h.yuzde, 0);
  v.profil = profil({ hedefYas: null });
  assert.equal(omurlukHedef(v, '2026-12-11'), null);
  v.profil = profil({ yillikHedef: 0 });
  assert.equal(omurlukHedef(v, '2026-12-11'), null);
});

test('hafta pazartesi başlar', () => {
  assert.equal(haftaBasi('2026-12-11'), '2026-12-07'); // cuma → pazartesi
  assert.equal(haftaBasi('2026-12-07'), '2026-12-07');
  assert.equal(haftaBasi('2026-12-13'), '2026-12-07'); // pazar
});

test('istatistikler: bugün / hafta / ay / yıl / toplam / süre', () => {
  const v = bosVeri();
  v.profil = profil({});
  v.kayitlar = [
    kayit('2026-12-11', 10, { sure: 20 }),
    kayit('2026-12-11', 5, { sure: 10 }),
    kayit('2026-12-08', 7), // bu hafta
    kayit('2026-12-01', 3), // bu ay, geçen hafta
    kayit('2026-02-10', 20), // bu yıl
    kayit('2025-12-31', 100, { sure: 60 }), // geçen yıl
    kayit('2026-12-10', 999, { silindi: true }),
  ];
  const s = istatistik(v, KITAPLAR, '2026-12-11');
  assert.equal(s.bugun, 15);
  assert.equal(s.hafta, 22);
  assert.equal(s.ay, 25);
  assert.equal(s.yil, 45);
  assert.equal(s.toplam, 145);
  assert.equal(s.toplamSure, 90);
  assert.equal(s.okunanGun, 5);
  // yıllık oran: 45 / (1 × 150 sayfa)
  assert.equal(s.yillikOran, 45 / 150);
  assert.equal(s.omurlukOran, 0);
});

test('bu yılki hedef: tam yıl, yıl içinde başlama ve kenar durumlar', () => {
  const v = bosVeri();
  assert.equal(buYilkiHedef(v, KITAPLAR, '2026-12-22'), null);
  // yıl başında/önceki yıl başlayan: tam hedef
  v.profil = profil({ yillikHedef: 4, baslangic: '2025-06-01' });
  assert.deepEqual([buYilkiHedef(v, KITAPLAR, '2026-12-22').hedef, buYilkiHedef(v, KITAPLAR, '2026-12-22').oranli], [600, false]);
  // 22 Aralık'ta başlayan: 10/365'i; önceki kayıtlar sayılmaz
  v.profil = profil({ yillikHedef: 4, baslangic: '2026-12-22' });
  v.kayitlar = [kayit('2026-12-20', 500), kayit('2026-12-22', 6)];
  const h = buYilkiHedef(v, KITAPLAR, '2026-12-22');
  assert.deepEqual(h, { tamHedef: 600, hedef: 16, oranli: true, okunan: 6, kalan: 10, gunluk: 1, oran: 6 / 16 });
  // gerçek külliyatta günlük yük ~65 sayfa
  v.kayitlar = [];
  assert.equal(buYilkiHedef(v, sayfalar.kitaplar, '2026-12-22').gunluk, 66);
  // ertesi yıl tam hedefe döner
  assert.equal(buYilkiHedef(v, KITAPLAR, '2027-01-01').hedef, 600);
  // yılın son gününde sıfıra bölme yok
  assert.equal(buYilkiHedef(v, KITAPLAR, '2026-12-31').gunluk, 16);
});

test('istatistikler: tamamlanan kitap ve külliyat', () => {
  const v = bosVeri();
  v.turlar = [{ id: 't1', tarih: '2025-01-01', guncelleme: 1 }];
  v.kitaplar = { a: { tamamlandi: '2026-05-01', guncelleme: 1 } };
  const s = istatistik(v, KITAPLAR, '2026-12-11');
  assert.equal(s.tamamlananKulliyat, 1);
  assert.equal(s.tamamlananKitap, 3);
  assert.equal(s.yillikOran, null); // hedef yok
});

test('günlük seri: bugün okunmadıysa dünden sayılır, boşlukta kırılır', () => {
  const v = bosVeri();
  v.kayitlar = [kayit('2026-12-10', 5), kayit('2026-12-09', 5), kayit('2026-12-08', 5), kayit('2026-12-06', 5)];
  assert.equal(gunlukSeri(v, '2026-12-11'), 3);
  v.kayitlar.push(kayit('2026-12-11', 1));
  assert.equal(gunlukSeri(v, '2026-12-11'), 4);
  assert.equal(gunlukSeri(v, '2026-12-13'), 0);
  assert.equal(enUzunSeri(v), 4);
});

test('seri ay ve yıl sınırını geçer', () => {
  const v = bosVeri();
  v.kayitlar = [kayit('2025-12-31', 1), kayit('2026-01-01', 1), kayit('2026-03-01', 1), kayit('2026-02-28', 1)];
  assert.equal(gunlukSeri(v, '2026-01-01'), 2);
  assert.equal(gunlukSeri(v, '2026-03-01'), 2);
});

test('grafikler: son 12 ay ve yıllar', () => {
  const v = bosVeri();
  v.kayitlar = [kayit('2026-12-01', 10), kayit('2026-01-15', 4), kayit('2025-12-31', 6), kayit('2024-03-03', 2)];
  const a = aylikGrafik(v, '2026-12-11');
  assert.equal(a.length, 12);
  assert.deepEqual(a[0], { ay: '2026-01', sayfa: 4 });
  assert.deepEqual(a[11], { ay: '2026-12', sayfa: 10 });
  assert.deepEqual(yillikGrafik(v, '2026-12-11'), [
    { yil: 2024, sayfa: 2 },
    { yil: 2025, sayfa: 6 },
    { yil: 2026, sayfa: 14 },
  ]);
  assert.deepEqual(yillikGrafik(bosVeri(), '2026-12-11'), [{ yil: 2026, sayfa: 0 }]);
});

test('sayfa aralığı ve kitap ilerlemesi', () => {
  assert.equal(araliktanSayfa(10, 19), 10);
  assert.equal(araliktanSayfa(20, 10), null);
  assert.equal(araliktanSayfa(null, 10), null);
  assert.deepEqual(kitapIlerlemesi(KITAPLAR[0], { kaldigi: 53, guncelleme: 1 }), { okunan: 50, toplam: 100, oran: 0.5 });
  assert.equal(kitapIlerlemesi(KITAPLAR[0], { kaldigi: 900, guncelleme: 1 }).okunan, 100);
  assert.equal(kitapIlerlemesi(KITAPLAR[0], { tamamlandi: '2026-01-01', guncelleme: 1 }).oran, 1);
});

test('kaldığı yer yalnız ileri gider; tur tamamlama kitapları sıfırlar', () => {
  const v = bosVeri();
  kaldigiYeriGuncelle(v, kayit('2026-12-01', 10, { bitisSayfa: 40 }), 5);
  kaldigiYeriGuncelle(v, kayit('2026-12-02', 10, { bitisSayfa: 20 }), 6);
  assert.equal(v.kitaplar.a.kaldigi, 40);
  assert.equal(v.kitaplar.a.baslama, '2026-12-01');
  assert.equal(turuTamamla(v, KITAPLAR, 't', 7), null);
  v.kitaplar.a = { tamamlandi: '2026-12-05', guncelleme: 7 };
  v.kitaplar.b = { tamamlandi: '2026-12-09', guncelleme: 7 };
  assert.deepEqual(turIlerlemesi(KITAPLAR, v).oran, 1);
  const t = turuTamamla(v, KITAPLAR, 't', 8);
  assert.equal(t.tarih, '2026-12-09');
  assert.equal(v.turlar.length, 1);
  assert.equal(v.kitaplar.a.tamamlandi, null);
});

test('birleştirme: en yeni kayıt kazanır, silme korunur', () => {
  const a = bosVeri();
  const b = bosVeri();
  a.kayitlar = [{ id: 'x', tarih: '2026-12-01', kitap: 'a', sayfa: 5, guncelleme: 1 }];
  b.kayitlar = [
    { id: 'x', tarih: '2026-12-01', kitap: 'a', sayfa: 5, guncelleme: 2, silindi: true },
    { id: 'y', tarih: '2026-12-02', kitap: 'a', sayfa: 3, guncelleme: 1 },
  ];
  a.profil = profil({ guncelleme: 9 });
  const m = birlestir(a, b);
  assert.equal(m.kayitlar.length, 2);
  assert.equal(m.kayitlar.find((k) => k.id === 'x').silindi, true);
  assert.equal(m.profil.guncelleme, 9);
});

test('yedek doğrulama bozuk kayıtları atar', () => {
  assert.equal(veriDogrula(null), null);
  assert.equal(veriDogrula({ surum: 2 }), null);
  const v = veriDogrula({
    surum: 1,
    kayitlar: [
      { id: '1', tarih: '2026-12-01', kitap: 'a', sayfa: 5 },
      { id: '2', tarih: '2026-13-01', kitap: 'a', sayfa: 5 },
      { id: '3', tarih: '2026-12-01', kitap: 'a', sayfa: -1 },
    ],
    sayfaSayilari: { a: { ilk: 1, son: 10 }, b: { ilk: 10, son: 1 } },
  });
  assert.equal(v.kayitlar.length, 1);
  assert.deepEqual(Object.keys(v.sayfaSayilari), ['a']);
});

test('RNK 2018 sayfa verisi: 15 kitap, toplam ve kullanıcı değişikliği', () => {
  const liste = sayfalar.kitaplar.map((k) => ({ id: k.id, ad: k.ad ?? k.id, ilk: k.ilk, son: k.son }));
  assert.equal(liste.length, 15);
  assert.equal(kulliyatSayfasi(liste), 5938);
  const v = bosVeri();
  v.sayfaSayilari.sozler = { ilk: 1, son: 100, guncelleme: 1 };
  assert.equal(kulliyatSayfasi(kitapListesi(liste, v)), 5938 - 859 + 100);
});
