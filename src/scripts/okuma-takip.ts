// Okuma Takip sayfa betiği (src/pages/okuma-takip.astro).
//
// Veri `depo` üzerinden okunur/yazılır (okuma-deposu.ts → bugün tarayıcı deposu). İleride
// ziyaretçi hesabı eklenince yalnızca depo değişir; bu dosya ve hesaplar aynı kalır.
// Kullanıcının yazdığı metin DOM'a yalnızca `textContent` ile konur (innerHTML yok).
import { depo } from './okuma-deposu';
import {
  araliktanSayfa,
  aylikGrafik,
  birlestir,
  bosVeri,
  canliKayitlar,
  canliTurlar,
  gecerliTarih,
  gunMetni,
  istatistik,
  kaldigiYeriGuncelle,
  kitapIlerlemesi,
  kitapListesi,
  kulliyatSayfasi,
  metindenGun,
  mevcutYas,
  omurlukHedef,
  sayfaSayisi,
  turIlerlemesi,
  turTamamlanabilir,
  turuTamamla,
  veriDogrula,
  yillikGrafik,
  type KitapTanimi,
  type OkumaKaydi,
  type TakipVerisi,
} from '../lib/okuma-takip/hesap';

const ANAHTAR = 'tl-okuma-takip-v1';
const LISTE_ADIM = 20;

type SayfaKitabi = KitapTanimi & { bolumler: string[] };

// ---------------------------------------------------------------- yardımcılar
const sayiBicim = new Intl.NumberFormat('tr-TR', { maximumFractionDigits: 1 });
const yuzdeBicim = new Intl.NumberFormat('tr-TR', { style: 'percent', maximumFractionDigits: 1 });
const sayi = (n: number) => sayiBicim.format(n);
const yuzde = (oran: number) => yuzdeBicim.format(oran);
const AYLAR = ['Oca', 'Şub', 'Mar', 'Nis', 'May', 'Haz', 'Tem', 'Ağu', 'Eyl', 'Eki', 'Kas', 'Ara'];
const tarihYaz = (t: string) =>
  metindenGun(t).toLocaleDateString('tr-TR', { day: 'numeric', month: 'long', year: 'numeric' });
const sureYaz = (dk: number) => {
  if (!dk) return '0 dk';
  const s = Math.floor(dk / 60);
  const d = Math.round(dk % 60);
  return s ? `${sayi(s)} sa${d ? ` ${d} dk` : ''}` : `${d} dk`;
};
const yeniId = () =>
  typeof crypto !== 'undefined' && 'randomUUID' in crypto
    ? crypto.randomUUID()
    : `${Date.now().toString(36)}-${Math.random().toString(36).slice(2, 10)}`;
const bugun = () => gunMetni(new Date());

type Cocuk = Node | string | null | undefined | false;
function el<K extends keyof HTMLElementTagNameMap>(
  etiket: K,
  ozellik: Record<string, string | number | boolean | undefined> = {},
  ...cocuklar: Cocuk[]
): HTMLElementTagNameMap[K] {
  const e = document.createElement(etiket);
  for (const [k, v] of Object.entries(ozellik)) {
    if (v === undefined || v === false) continue;
    if (k === 'class') e.className = String(v);
    else e.setAttribute(k, v === true ? '' : String(v));
  }
  for (const c of cocuklar) if (c) e.append(c);
  return e;
}
const p = (sinif: string, ...c: Cocuk[]) => el('p', { class: sinif }, ...c);
const ilerlemeCubugu = (oran: number, etiket: string) => {
  const iz = el('div', {
    class: 'ot-iz',
    role: 'progressbar',
    'aria-label': etiket,
    'aria-valuemin': 0,
    'aria-valuemax': 100,
    'aria-valuenow': Math.round(Math.min(1, oran) * 100),
  });
  const c = el('span');
  c.style.width = `${Math.min(100, Math.max(0, oran * 100))}%`;
  iz.append(c);
  return iz;
};
const sayiAl = (v: FormDataEntryValue | null): number | null => {
  const s = String(v ?? '').trim().replace(',', '.');
  if (!s) return null;
  const n = Number(s);
  return Number.isFinite(n) ? n : NaN;
};

// ---------------------------------------------------------------- başlat
export function baslat() {
  const kok = document.querySelector<HTMLElement>('[data-okuma-takip]');
  if (!kok) return;
  const VARSAYILAN: SayfaKitabi[] = JSON.parse(kok.dataset.kitaplar ?? '[]');
  const bolumAdlari = new Map(VARSAYILAN.map((k) => [k.id, k.bolumler]));
  const kitapAdi = (id: string) => VARSAYILAN.find((k) => k.id === id)?.ad ?? id;

  let veri: TakipVerisi = veriDogrula(depo.oku(ANAHTAR)) ?? bosVeri();
  let gosterilen = LISTE_ADIM;
  const kitaplar = () => kitapListesi(VARSAYILAN, veri);
  const kaydet = () => depo.yaz(ANAHTAR, veri);

  const $ = <T extends HTMLElement = HTMLElement>(s: string) => kok.querySelector<T>(s)!;

  // ------------------------------------------------ panel
  function panelCiz() {
    const g = bugun();
    const kl = kitaplar();
    const s = istatistik(veri, kl, g);
    const h = omurlukHedef(veri, g);
    const tur = turIlerlemesi(kl, veri);

    const omur = $('[data-panel="omur"]');
    omur.replaceChildren(
      ...(h
        ? [
            p('ot-buyuk', `${sayi(h.tamamlanan)} / ${sayi(h.omurlukToplam)}`),
            p('ot-kucuk', `külliyat · ${sayi(h.kalanYil)} yıl, yılda ${sayi(h.yillikHedef)} tur`),
            ilerlemeCubugu(h.omurlukToplam ? h.tamamlanan / h.omurlukToplam : 0, 'Ömürlük hedef ilerlemesi'),
            p('ot-kucuk', `%${sayi(h.yuzde)} · kalan ${sayi(h.kalan)} külliyat`),
          ]
        : [p('ot-kucuk', 'Henüz ömürlük hedef girilmedi.'), el('a', { href: '#hedef', class: 'ot-baglanti' }, 'Hedefimi belirle')]),
    );

    const yil = $('[data-panel="yil"]');
    const yh = veri.profil.yillikHedef;
    if (yh && yh > 0) {
      const hedefSayfa = Math.round(yh * kulliyatSayfasi(kl));
      const son = new Date(metindenGun(g).getFullYear(), 11, 31);
      const kalanGun = Math.round((son.getTime() - metindenGun(g).getTime()) / 864e5) + 1;
      const kalanSayfa = Math.max(0, hedefSayfa - s.yil);
      yil.replaceChildren(
        p('ot-buyuk', `${sayi(s.yil)} sayfa`),
        p('ot-kucuk', `hedef ${sayi(hedefSayfa)} sayfa (${sayi(yh)} külliyat)`),
        ilerlemeCubugu(s.yillikOran ?? 0, 'Bu yılki hedef ilerlemesi'),
        p(
          'ot-kucuk',
          kalanSayfa > 0
            ? `${yuzde(s.yillikOran ?? 0)} · yıl sonuna kadar günde ~${sayi(Math.ceil(kalanSayfa / kalanGun))} sayfa`
            : 'Bu yılki hedefinize ulaştınız. Elhamdülillah.',
        ),
      );
    } else {
      yil.replaceChildren(
        p('ot-buyuk', `${sayi(s.yil)} sayfa`),
        p('ot-kucuk', 'Bu yıl okunan. Yıllık hedef girilmedi.'),
        el('a', { href: '#hedef', class: 'ot-baglanti' }, 'Hedefimi belirle'),
      );
    }

    const bugunSure = canliKayitlar(veri)
      .filter((k) => k.tarih === g)
      .reduce((t, k) => t + (k.sure || 0), 0);
    $('[data-panel="bugun"]').replaceChildren(
      p('ot-buyuk', `${sayi(s.bugun)} sayfa`),
      p('ot-kucuk', s.bugun ? `${sureYaz(bugunSure)} · seri ${sayi(s.seri)} gün` : 'Bugün henüz kayıt yok.'),
      el('a', { href: '#gunluk', class: 'ot-baglanti' }, s.bugun ? 'Yeni kayıt ekle' : 'Bugünkü okumamı kaydet'),
    );

    $('[data-panel="cetele"]').replaceChildren(
      p('ot-buyuk', `${sayi(s.tamamlananKulliyat)} külliyat`),
      p('ot-kucuk', `Bu tur: ${tur.bitenKitap}/${tur.kitapSayisi} kitap · ${yuzde(tur.oran)}`),
      ilerlemeCubugu(tur.oran, 'İçinde bulunulan külliyat turu'),
      el('a', { href: '#cetele', class: 'ot-baglanti' }, 'Çetelemi gör'),
    );
  }

  // ------------------------------------------------ günlük kayıt formu
  const form = $<HTMLFormElement>('[data-kayit-formu]');
  const alan = <T extends HTMLInputElement | HTMLSelectElement | HTMLTextAreaElement>(ad: string) =>
    form.elements.namedItem(ad) as T;
  const hata = $('[data-kayit-hata]');
  const datalist = $<HTMLDataListElement>('#ot-bolumler');

  function bolumListesiDoldur() {
    const ad = bolumAdlari.get(alan<HTMLSelectElement>('kitap').value) ?? [];
    datalist.replaceChildren(...ad.map((b) => el('option', { value: b })));
  }
  function formSifirla() {
    form.reset();
    alan('id').value = '';
    alan('tarih').value = bugun();
    alan('tarih').setAttribute('max', bugun());
    const son = canliKayitlar(veri).sort((a, b) => b.guncelleme - a.guncelleme)[0];
    if (son) alan('kitap').value = son.kitap;
    bolumListesiDoldur();
    $('[data-kayit-kaydet]').textContent = 'Kaydı ekle';
    $('[data-kayit-vazgec]').hidden = true;
    hata.hidden = true;
  }
  function hataGoster(m: string) {
    hata.textContent = m;
    hata.hidden = false;
  }
  alan('kitap').addEventListener('change', bolumListesiDoldur);
  const aralikHesapla = () => {
    const s = araliktanSayfa(sayiAl(alan('baslangic').value), sayiAl(alan('bitis').value));
    if (s != null) alan('sayfa').value = String(s);
  };
  alan('baslangic').addEventListener('input', aralikHesapla);
  alan('bitis').addEventListener('input', aralikHesapla);
  $('[data-kayit-vazgec]').addEventListener('click', formSifirla);

  form.addEventListener('submit', (e) => {
    e.preventDefault();
    const f = new FormData(form);
    const tarih = String(f.get('tarih') ?? '');
    const kitap = String(f.get('kitap') ?? '');
    const bas = sayiAl(f.get('baslangic'));
    const bit = sayiAl(f.get('bitis'));
    let sayfa = sayiAl(f.get('sayfa'));
    const sure = sayiAl(f.get('sure'));
    if (!gecerliTarih(tarih)) return hataGoster('Geçerli bir tarih seçin.');
    if (tarih > bugun()) return hataGoster('İleri bir tarih için kayıt eklenemez.');
    if (!VARSAYILAN.some((k) => k.id === kitap)) return hataGoster('Bir eser seçin.');
    for (const [n, ad] of [
      [bas, 'Başlangıç sayfası'],
      [bit, 'Bitiş sayfası'],
      [sure, 'Süre'],
    ] as const)
      if (n != null && (Number.isNaN(n) || n < 0 || !Number.isInteger(n))) return hataGoster(`${ad} tam sayı olmalı.`);
    if (bas != null && bit != null && bit < bas) return hataGoster('Bitiş sayfası, başlangıç sayfasından küçük olamaz.');
    if (sayfa == null) sayfa = araliktanSayfa(bas, bit);
    if (sayfa == null || Number.isNaN(sayfa) || sayfa < 0 || !Number.isInteger(sayfa))
      return hataGoster('Toplam sayfayı tam sayı olarak yazın (veya başlangıç ve bitiş sayfasını girin).');
    if (sayfa === 0 && !sure) return hataGoster('Sayfa veya süre girin.');

    const simdi = Date.now();
    const id = String(f.get('id') ?? '') || yeniId();
    const k: OkumaKaydi = {
      id,
      tarih,
      kitap,
      bolum: String(f.get('bolum') ?? '').trim() || undefined,
      baslangicSayfa: bas,
      bitisSayfa: bit,
      sayfa,
      sure,
      not: String(f.get('not') ?? '').trim() || undefined,
      guncelleme: simdi,
    };
    const i = veri.kayitlar.findIndex((x) => x.id === id);
    if (i >= 0) veri.kayitlar[i] = k;
    else veri.kayitlar.push(k);
    kaldigiYeriGuncelle(veri, k, simdi);
    kaydet();
    formSifirla();
    ciz(true);
    durum(i >= 0 ? 'Kayıt güncellendi.' : 'Kayıt eklendi.');
  });

  function duzenle(k: OkumaKaydi) {
    alan('id').value = k.id;
    alan('tarih').value = k.tarih;
    alan('kitap').value = k.kitap;
    bolumListesiDoldur();
    alan('bolum').value = k.bolum ?? '';
    alan('baslangic').value = k.baslangicSayfa != null ? String(k.baslangicSayfa) : '';
    alan('bitis').value = k.bitisSayfa != null ? String(k.bitisSayfa) : '';
    alan('sayfa').value = String(k.sayfa);
    alan('sure').value = k.sure != null ? String(k.sure) : '';
    alan('not').value = k.not ?? '';
    $('[data-kayit-kaydet]').textContent = 'Değişikliği kaydet';
    $('[data-kayit-vazgec]').hidden = false;
    hata.hidden = true;
    form.scrollIntoView({ block: 'start' });
    alan('tarih').focus({ preventScroll: true });
  }

  // ------------------------------------------------ kayıt listesi
  function listeCiz() {
    const kutu = $('[data-kayit-listesi]');
    const hepsi = canliKayitlar(veri).sort((a, b) => b.tarih.localeCompare(a.tarih) || b.guncelleme - a.guncelleme);
    if (!hepsi.length) {
      kutu.replaceChildren(p('ot-bos', 'Henüz okuma kaydı yok. İlk kaydınızı yukarıdaki formdan ekleyebilirsiniz.'));
      return;
    }
    const liste = el('ul', { class: 'ot-kayitlar', role: 'list' });
    liste.style.listStyle = 'none';
    liste.style.padding = '0';
    liste.style.margin = '0';
    for (const k of hepsi.slice(0, gosterilen)) {
      const aralik = k.baslangicSayfa != null && k.bitisSayfa != null ? ` · s. ${k.baslangicSayfa}–${k.bitisSayfa}` : '';
      const duzenleDugme = el('button', { type: 'button', class: 'ot-kucuk-dugme' }, 'Düzenle');
      const silDugme = el('button', { type: 'button', class: 'ot-kucuk-dugme ot-kucuk-dugme--sil' }, 'Sil');
      const etiket = `${tarihYaz(k.tarih)} ${kitapAdi(k.kitap)} kaydı`;
      duzenleDugme.setAttribute('aria-label', `${etiket}: düzenle`);
      silDugme.setAttribute('aria-label', `${etiket}: sil`);
      duzenleDugme.addEventListener('click', () => duzenle(k));
      silDugme.addEventListener('click', () => {
        if (!confirm(`${tarihYaz(k.tarih)} tarihli ${kitapAdi(k.kitap)} kaydı silinsin mi?`)) return;
        k.silindi = true;
        k.guncelleme = Date.now();
        kaydet();
        ciz(false);
        durum('Kayıt silindi.');
      });
      liste.append(
        el(
          'li',
          { class: 'ot-kayit' },
          el(
            'div',
            {},
            el('div', { class: 'ot-kayit__ust' }, `${kitapAdi(k.kitap)}${k.bolum ? ` — ${k.bolum}` : ''}`),
            el(
              'div',
              { class: 'ot-kayit__alt' },
              `${tarihYaz(k.tarih)} · ${sayi(k.sayfa)} sayfa${aralik}${k.sure ? ` · ${sureYaz(k.sure)}` : ''}`,
            ),
          ),
          el('div', { class: 'ot-kayit__islem' }, duzenleDugme, silDugme),
          k.not ? el('p', { class: 'ot-kayit__not' }, k.not) : null,
        ),
      );
    }
    const parcalar: Node[] = [liste];
    if (hepsi.length > gosterilen) {
      const daha = el('button', { type: 'button', class: 'buton buton--ikincil' }, `Daha fazla göster (${hepsi.length - gosterilen})`);
      daha.style.marginTop = 'var(--bosluk-3)';
      daha.addEventListener('click', () => {
        gosterilen += LISTE_ADIM;
        listeCiz();
      });
      parcalar.push(daha);
    }
    kutu.replaceChildren(...parcalar);
  }

  // ------------------------------------------------ kitaplar
  function kitaplarCiz() {
    const kutu = $('[data-kitap-listesi]');
    kutu.replaceChildren(...kitaplar().map(kitapKarti));
  }
  function kitapKarti(k: KitapTanimi) {
    const d = () => (veri.kitaplar[k.id] ??= { guncelleme: 0 });
    const durumu = veri.kitaplar[k.id];
    const kart = el('article', { class: 'kart-yuzey ot-kitap', 'data-bitti': Boolean(durumu?.tamamlandi) });
    const cubukYeri = el('div');
    const bilgi = p('ot-kucuk', '');
    const yenile = () => {
      const x = kitapIlerlemesi(k, veri.kitaplar[k.id]);
      cubukYeri.replaceChildren(ilerlemeCubugu(x.oran, `${k.ad} ilerlemesi`));
      bilgi.textContent = `${sayi(x.okunan)} / ${sayi(x.toplam)} sayfa · ${yuzde(x.oran)}`;
      kart.toggleAttribute('data-bitti', Boolean(veri.kitaplar[k.id]?.tamamlandi));
    };
    const degisti = () => {
      d().guncelleme = Date.now();
      kaydet();
      yenile();
      ciz(false, false);
    };
    const kimlik = `ot-k-${k.id}`;
    const baslama = el('input', { type: 'date', id: `${kimlik}-b`, max: bugun(), value: durumu?.baslama ?? undefined });
    baslama.addEventListener('change', () => {
      d().baslama = gecerliTarih(baslama.value) ? baslama.value : null;
      degisti();
    });
    const kaldigi = el('input', {
      type: 'number',
      id: `${kimlik}-k`,
      min: k.ilk,
      max: k.son,
      inputmode: 'numeric',
      value: durumu?.kaldigi ?? undefined,
    });
    kaldigi.addEventListener('change', () => {
      const n = sayiAl(kaldigi.value);
      d().kaldigi = n != null && Number.isInteger(n) && n >= 0 ? n : null;
      if (d().kaldigi != null && !d().baslama) {
        d().baslama = bugun();
        baslama.value = bugun();
      }
      degisti();
    });
    const bitti = el('input', { type: 'checkbox', id: `${kimlik}-t`, checked: Boolean(durumu?.tamamlandi) });
    const bitisTarihi = el('input', {
      type: 'date',
      id: `${kimlik}-bt`,
      max: bugun(),
      value: durumu?.tamamlandi ?? undefined,
      'aria-label': `${k.ad} bitirme tarihi`,
    });
    const bitisAlani = el('label', { for: `${kimlik}-bt` }, 'Bitirme tarihi', bitisTarihi);
    bitisAlani.hidden = !durumu?.tamamlandi;
    bitti.addEventListener('change', () => {
      d().tamamlandi = bitti.checked ? bugun() : null;
      if (bitti.checked) {
        d().kaldigi = k.son;
        kaldigi.value = String(k.son);
        bitisTarihi.value = bugun();
      }
      bitisAlani.hidden = !bitti.checked;
      degisti();
    });
    bitisTarihi.addEventListener('change', () => {
      if (gecerliTarih(bitisTarihi.value)) {
        d().tamamlandi = bitisTarihi.value;
        degisti();
      }
    });

    // Sayfa aralığı (başka baskı okuyanlar için)
    const ilk = el('input', { type: 'number', min: 1, inputmode: 'numeric', value: k.ilk, 'aria-label': `${k.ad} ilk sayfa` });
    const son = el('input', { type: 'number', min: 1, inputmode: 'numeric', value: k.son, 'aria-label': `${k.ad} son sayfa` });
    const aralikHata = el('span', { role: 'alert' });
    const aralikKaydet = () => {
      const a = sayiAl(ilk.value);
      const b = sayiAl(son.value);
      if (a == null || b == null || !Number.isInteger(a) || !Number.isInteger(b) || a < 1 || b < a) {
        aralikHata.textContent = ' Geçersiz aralık.';
        return;
      }
      aralikHata.textContent = '';
      veri.sayfaSayilari[k.id] = { ilk: a, son: b, guncelleme: Date.now() };
      kaydet();
      ciz(true);
    };
    ilk.addEventListener('change', aralikKaydet);
    son.addEventListener('change', aralikKaydet);
    const ozel = Boolean(veri.sayfaSayilari[k.id]);
    const varsayilanaDon = el('button', { type: 'button', class: 'ot-kucuk-dugme' }, 'Varsayılana dön');
    varsayilanaDon.hidden = !ozel;
    varsayilanaDon.addEventListener('click', () => {
      delete veri.sayfaSayilari[k.id];
      kaydet();
      ciz(true);
    });

    kart.append(
      el('h3', {}, k.ad),
      cubukYeri,
      bilgi,
      el(
        'div',
        { class: 'ot-kitap__alanlar' },
        el('label', { for: `${kimlik}-b` }, 'Başlama tarihi', baslama),
        el('label', { for: `${kimlik}-k` }, 'Kaldığım sayfa', kaldigi),
        el('label', { class: 'ot-onay', for: `${kimlik}-t` }, bitti, 'Tamamlandı'),
        bitisAlani,
      ),
      el(
        'details',
        {},
        el('summary', {}, `Sayfa aralığı: ${k.ilk}–${k.son} (${sayi(sayfaSayisi(k))} sayfa${ozel ? ', size özel' : ''})`),
        el('div', { class: 'ot-kitap__alanlar' }, el('label', {}, 'İlk sayfa', ilk), el('label', {}, 'Son sayfa', son)),
        aralikHata,
        varsayilanaDon,
      ),
    );
    yenile();
    return kart;
  }

  // ------------------------------------------------ çetele
  function ceteleCiz() {
    const kutu = $('[data-cetele]');
    const kl = kitaplar();
    const turlar = canliTurlar(veri);
    const tur = turIlerlemesi(kl, veri);
    const kutular = el('ul', { class: 'ot-cetele__kutular', 'aria-label': `Tamamlanan külliyat turları: ${turlar.length}` });
    turlar.forEach((t, i) =>
      kutular.append(el('li', { 'data-dolu': true, title: `${i + 1}. tur · ${tarihYaz(t.tarih)}` }, String(i + 1))),
    );
    kutular.append(el('li', { title: 'İçinde bulunulan tur', 'aria-label': 'İçinde bulunulan tur' }));

    const parcalar: Node[] = [
      p('ot-buyuk', `${sayi(turlar.length)} külliyat tamamlandı`),
      kutular,
      p('', `İçinde bulunulan tur (${turlar.length + 1}.): ${tur.bitenKitap}/${tur.kitapSayisi} kitap, ${sayi(tur.okunan)} / ${sayi(tur.toplam)} sayfa`),
      ilerlemeCubugu(tur.oran, 'İçinde bulunulan tur'),
    ];
    if (turTamamlanabilir(kl, veri)) {
      const dugme = el('button', { type: 'button', class: 'buton' }, 'Turu çeteleye işle');
      dugme.addEventListener('click', () => {
        if (!confirm('Bütün kitaplar tamamlandı. Bu tur çeteleye işlensin ve kitaplar yeni tur için sıfırlansın mı?')) return;
        turuTamamla(veri, kl, yeniId(), Date.now());
        kaydet();
        ciz(true);
        durum('Tur çeteleye işlendi. Yeni tur hayırlı olsun.');
      });
      parcalar.push(
        el('div', { class: 'ot-tur-hazir' }, p('', 'Bu turdaki bütün kitaplar tamamlandı.'), dugme),
      );
    }
    if (turlar.length) {
      const liste = el('ol', { class: 'ot-tur-listesi' });
      [...turlar].reverse().forEach((t) => {
        const no = turlar.indexOf(t) + 1;
        const sil = el('button', { type: 'button', class: 'ot-kucuk-dugme ot-kucuk-dugme--sil', 'aria-label': `${no}. turu sil` }, 'Sil');
        sil.addEventListener('click', () => {
          if (!confirm(`${no}. tur (${tarihYaz(t.tarih)}) çeteleden silinsin mi?`)) return;
          t.silindi = true;
          t.guncelleme = Date.now();
          kaydet();
          ciz(false);
        });
        liste.append(el('li', {}, el('span', {}, `${no}. tur — ${tarihYaz(t.tarih)}${t.not ? ` · ${t.not}` : ''}`), sil));
      });
      parcalar.push(liste);
    }
    kutu.replaceChildren(...parcalar);
  }
  const turFormu = $<HTMLFormElement>('[data-tur-formu]');
  (turFormu.elements.namedItem('tarih') as HTMLInputElement).max = bugun();
  turFormu.addEventListener('submit', (e) => {
    e.preventDefault();
    const f = new FormData(turFormu);
    const tarih = String(f.get('tarih') ?? '');
    if (!gecerliTarih(tarih) || tarih > bugun()) return;
    veri.turlar.push({ id: yeniId(), tarih, not: String(f.get('not') ?? '').trim() || undefined, guncelleme: Date.now() });
    kaydet();
    turFormu.reset();
    ciz(false);
    durum('Geçmiş tur eklendi.');
  });

  // ------------------------------------------------ ömürlük hedef
  const hedefFormu = $<HTMLFormElement>('[data-hedef-formu]');
  const hAlan = (ad: string) => hedefFormu.elements.namedItem(ad) as HTMLInputElement;
  function hedefFormuDoldur() {
    const pr = veri.profil;
    hAlan('yas').value = String(mevcutYas(pr, bugun()) ?? '');
    hAlan('hedefYas').value = pr.hedefYas != null ? String(pr.hedefYas) : '';
    hAlan('yillikHedef').value = pr.yillikHedef != null ? String(pr.yillikHedef) : '';
    hAlan('baslangic').value = pr.baslangic ?? bugun();
  }
  hedefFormu.addEventListener('submit', (e) => {
    e.preventDefault();
    const h = $('[data-hedef-hata]');
    const yas = sayiAl(hAlan('yas').value);
    const hedefYas = sayiAl(hAlan('hedefYas').value);
    const yillik = sayiAl(hAlan('yillikHedef').value);
    const bas = hAlan('baslangic').value;
    const hataVer = (m: string) => {
      h.textContent = m;
      h.hidden = false;
    };
    if (yas == null || !Number.isInteger(yas) || yas < 5 || yas > 120) return hataVer('Yaşınızı 5–120 arasında bir tam sayı olarak yazın.');
    if (hedefYas == null || !Number.isInteger(hedefYas) || hedefYas <= yas || hedefYas > 150)
      return hataVer('Hedef yaş, yaşınızdan büyük bir tam sayı olmalı.');
    if (yillik == null || Number.isNaN(yillik) || yillik <= 0 || yillik > 12) return hataVer('Yıllık hedef 0,1 ile 12 arasında olmalı.');
    if (!gecerliTarih(bas)) return hataVer('Hedefe başlama tarihini seçin.');
    h.hidden = true;
    const yil = metindenGun(bugun()).getFullYear();
    veri.profil = { yas, yasYili: yil, hedefYas, yillikHedef: yillik, baslangic: bas, guncelleme: Date.now() };
    kaydet();
    ciz(false);
    durum('Hedef kaydedildi.');
  });
  function hedefSonucCiz() {
    const kutu = $('[data-hedef-sonuc]');
    const h = omurlukHedef(veri, bugun());
    if (!h) {
      kutu.replaceChildren();
      return;
    }
    const kalem = (ad: string, deger: string) => el('div', { class: 'ot-sayi' }, el('dt', {}, ad), el('dd', {}, deger));
    kutu.replaceChildren(
      el(
        'dl',
        { class: 'ot-hedef-sonuc' },
        kalem('Mevcut yaş', sayi(h.mevcutYas)),
        kalem('Hedef yaş', sayi(h.hedefYas)),
        kalem('Kalan yıl', sayi(h.kalanYil)),
        kalem('Yıllık hedef', `${sayi(h.yillikHedef)} külliyat`),
        kalem('Ömürlük toplam', `${sayi(h.omurlukToplam)} külliyat`),
        kalem('Tamamlanan', sayi(h.tamamlanan)),
        kalem('Kalan', sayi(h.kalan)),
        kalem('Yüzde', `%${sayi(h.yuzde)}`),
      ),
    );
  }

  // ------------------------------------------------ istatistikler ve grafikler
  function istatistikCiz() {
    const g = bugun();
    const s = istatistik(veri, kitaplar(), g);
    const kalem = (ad: string, deger: string) => el('div', { class: 'ot-sayi' }, el('dt', {}, ad), el('dd', {}, deger));
    $('[data-istatistik]').replaceChildren(
      kalem('Bugün', `${sayi(s.bugun)} sayfa`),
      kalem('Bu hafta', `${sayi(s.hafta)} sayfa`),
      kalem('Bu ay', `${sayi(s.ay)} sayfa`),
      kalem('Bu yıl', `${sayi(s.yil)} sayfa`),
      kalem('Toplam', `${sayi(s.toplam)} sayfa`),
      kalem('Toplam süre', sureYaz(s.toplamSure)),
      kalem('Okunan gün', sayi(s.okunanGun)),
      kalem('Günlük seri', `${sayi(s.seri)} gün`),
      kalem('En uzun seri', `${sayi(s.enUzunSeri)} gün`),
      kalem('Tamamlanan kitap', sayi(s.tamamlananKitap)),
      kalem('Tamamlanan külliyat', sayi(s.tamamlananKulliyat)),
      kalem('Yıllık hedef oranı', s.yillikOran == null ? '—' : yuzde(s.yillikOran)),
      kalem('Ömürlük hedef oranı', s.omurlukOran == null ? '—' : yuzde(s.omurlukOran)),
    );
    grafikCiz(
      $('[data-grafik="ay"]'),
      aylikGrafik(veri, g).map((x) => ({ ad: `${AYLAR[Number(x.ay.slice(5)) - 1]} ${x.ay.slice(2, 4)}`, deger: x.sayfa })),
    );
    grafikCiz($('[data-grafik="yil"]'), yillikGrafik(veri, g).map((x) => ({ ad: String(x.yil), deger: x.sayfa })));
  }
  function grafikCiz(kutu: HTMLElement, satirlar: { ad: string; deger: number }[]) {
    const enCok = Math.max(1, ...satirlar.map((s) => s.deger));
    const liste = el('ul', { class: 'cubuk-grafik' });
    for (const s of satirlar) {
      const cubuk = el('span', { class: 'cubuk-grafik__cubuk' });
      cubuk.style.width = `${(s.deger / enCok) * 100}%`;
      liste.append(
        el(
          'li',
          { 'aria-label': `${s.ad}: ${sayi(s.deger)} sayfa` },
          el('span', { class: 'cubuk-grafik__ad', 'aria-hidden': 'true' }, s.ad),
          el('span', { class: 'cubuk-grafik__iz', 'aria-hidden': 'true' }, cubuk),
          el('span', { class: 'cubuk-grafik__deger', 'aria-hidden': 'true' }, sayi(s.deger)),
        ),
      );
    }
    kutu.classList.add('ot-grafik');
    kutu.replaceChildren(liste);
  }

  // ------------------------------------------------ verilerim
  const durumKutusu = $('[data-veri-durum]');
  let durumZamani = 0;
  function durum(m: string) {
    durumKutusu.textContent = m;
    clearTimeout(durumZamani);
    durumZamani = window.setTimeout(() => (durumKutusu.textContent = ''), 6000);
  }
  $('[data-yedek-indir]').addEventListener('click', () => {
    const blob = new Blob([JSON.stringify(veri, null, 2)], { type: 'application/json' });
    const a = el('a', { href: URL.createObjectURL(blob), download: `okuma-takip-yedek-${bugun()}.json` });
    document.body.append(a);
    a.click();
    a.remove();
    setTimeout(() => URL.revokeObjectURL(a.href), 1000);
    durum('Yedek dosyası indirildi.');
  });
  const yukle = $<HTMLInputElement>('[data-yedek-yukle]');
  yukle.addEventListener('change', async () => {
    const dosya = yukle.files?.[0];
    yukle.value = '';
    if (!dosya) return;
    if (dosya.size > 5 * 1024 * 1024) return durum('Dosya çok büyük; bu bir Okuma Takip yedeği değil gibi görünüyor.');
    try {
      const gelen = veriDogrula(JSON.parse(await dosya.text()));
      if (!gelen) return durum('Bu dosya bir Okuma Takip yedeği değil.');
      veri = birlestir(veri, gelen);
      kaydet();
      hedefFormuDoldur();
      ciz(true);
      durum(`Yedek yüklendi ve mevcut kayıtlarla birleştirildi (${canliKayitlar(gelen).length} kayıt).`);
    } catch {
      durum('Dosya okunamadı. Okuma Takip’ten indirilen .json yedeğini seçin.');
    }
  });
  $('[data-hepsini-sil]').addEventListener('click', () => {
    if (!confirm('Bu tarayıcıdaki bütün Okuma Takip verileriniz silinecek. Yedek indirmediyseniz geri alınamaz. Devam edilsin mi?')) return;
    veri = bosVeri();
    kaydet();
    formSifirla();
    hedefFormuDoldur();
    ciz(true);
    durum('Bütün veriler silindi.');
  });

  // ------------------------------------------------ çiz
  function ciz(kitaplarDahil: boolean, listeDahil = true) {
    panelCiz();
    if (listeDahil) listeCiz();
    if (kitaplarDahil) kitaplarCiz();
    ceteleCiz();
    hedefSonucCiz();
    istatistikCiz();
  }

  // Başka sekmede değişiklik olursa bu sekmeyi de güncelle.
  window.addEventListener('storage', (e) => {
    if (e.key !== ANAHTAR) return;
    veri = veriDogrula(depo.oku(ANAHTAR)) ?? bosVeri();
    hedefFormuDoldur();
    ciz(true);
  });

  formSifirla();
  hedefFormuDoldur();
  ciz(true);
}
