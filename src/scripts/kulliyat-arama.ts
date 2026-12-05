// Külliyat araması: Pagefind dizinini (/pagefind/) kullanır. Dizin parça parça yüklenir;
// tüm metin tarayıcıya indirilmez.

interface AltSonuc {
  title: string;
  url: string;
  excerpt: string;
}
interface SonucVerisi {
  url: string;
  excerpt: string;
  meta: Record<string, string>;
  filters: Record<string, string[]>;
  sub_results: AltSonuc[];
}
interface Pagefind {
  options(o: Record<string, unknown>): Promise<void>;
  init(): Promise<void>;
  search(
    q: string,
    o?: { filters?: Record<string, string> },
  ): Promise<{ results: { id: string; data(): Promise<SonucVerisi> }[] } | null>;
}

const SAYFA = 10;

export async function aramayiBaslat() {
  const kok = document.querySelector<HTMLElement>('[data-arama]');
  if (!kok) return;
  const form = kok.querySelector<HTMLFormElement>('form')!;
  const girdi = kok.querySelector<HTMLInputElement>('#arama-q')!;
  const kitapSec = kok.querySelector<HTMLSelectElement>('#arama-kitap')!;
  const durum = kok.querySelector<HTMLElement>('[data-durum]')!;
  const liste = kok.querySelector<HTMLOListElement>('[data-sonuclar]')!;
  const daha = kok.querySelector<HTMLButtonElement>('[data-daha]')!;

  let pagefind: Pagefind | null = null;
  try {
    const yol = '/pagefind/pagefind.js';
    pagefind = (await import(/* @vite-ignore */ yol)) as Pagefind;
    await pagefind.options({ excerptLength: 36, highlightParam: 'pagefind-highlight' });
    await pagefind.init();
  } catch {
    durum.textContent =
      'Arama dizini bulunamadı. Arama, "npm run kutuphane:onizleme" ile açılan önizleme sürümünde çalışır.';
    return;
  }

  const parametreler = new URLSearchParams(location.search);
  girdi.value = parametreler.get('q') ?? '';
  kitapSec.value = parametreler.get('kitap') ?? '';

  let bekleyen: { id: string; data(): Promise<SonucVerisi> }[] = [];
  let sorguNo = 0;

  const goster = async (adet: number) => {
    const parca = bekleyen.splice(0, adet);
    const veriler = await Promise.all(parca.map((r) => r.data()));
    for (const v of veriler) liste.append(sonucOgesi(v));
    daha.hidden = bekleyen.length === 0;
  };

  const ara = async () => {
    const q = girdi.value.trim();
    const no = ++sorguNo;
    liste.replaceChildren();
    daha.hidden = true;
    if (!q) {
      durum.textContent = '';
      return;
    }
    durum.textContent = 'Aranıyor…';
    const kitapAdi = kitapSec.selectedOptions[0]?.dataset.ad;
    const sonuc = await pagefind!.search(q, kitapAdi ? { filters: { kitap: kitapAdi } } : {});
    if (no !== sorguNo || !sonuc) return;
    bekleyen = [...sonuc.results];
    const kapsam = kitapAdi ? `${kitapAdi} içinde` : 'Tüm Külliyat’ta';
    durum.textContent = bekleyen.length
      ? `${kapsam} “${q}” için ${bekleyen.length} bölümde sonuç bulundu.`
      : `${kapsam} “${q}” için sonuç bulunamadı.`;
    await goster(SAYFA);
  };

  form.addEventListener('submit', (e) => {
    e.preventDefault();
    const p = new URLSearchParams();
    if (girdi.value.trim()) p.set('q', girdi.value.trim());
    if (kitapSec.value) p.set('kitap', kitapSec.value);
    history.replaceState(null, '', `?${p}`);
    ara();
  });
  kitapSec.addEventListener('change', () => girdi.value.trim() && form.requestSubmit());
  daha.addEventListener('click', () => goster(SAYFA));
  if (girdi.value) ara();
  else girdi.focus();
}

// Pagefind alıntıları yalnızca <mark> etiketi içerir; yine de diğer her şey metne çevrilir.
const guvenliAlinti = (html: string) => {
  const kap = document.createElement('span');
  kap.className = 'sonuc__alinti';
  html.split(/(<mark>|<\/mark>)/).reduce<HTMLElement>((hedef, parca) => {
    if (parca === '<mark>') {
      const m = document.createElement('mark');
      kap.append(m);
      return m;
    }
    if (parca === '</mark>') return kap;
    const gecici = document.createElement('textarea');
    gecici.innerHTML = parca; // HTML varlıklarını (&amp; vb.) çöz
    hedef.append(gecici.value);
    return hedef;
  }, kap);
  return kap;
};

function sonucOgesi(v: SonucVerisi): HTMLLIElement {
  const li = document.createElement('li');
  li.className = 'sonuc kart-yuzey';
  const yer = document.createElement('p');
  yer.className = 'sonuc__yer';
  yer.textContent = v.filters.kitap?.[0] ?? v.meta.kitap_id ?? '';
  const baslik = document.createElement('h2');
  baslik.className = 'sonuc__baslik';
  const ba = document.createElement('a');
  ba.href = v.url;
  ba.textContent = v.meta.bolum ?? v.meta.title;
  baslik.append(ba);

  const alt = document.createElement('ul');
  alt.className = 'sonuc__alt';
  const altlar = (v.sub_results ?? []).filter((s) => s.excerpt).slice(0, 3);
  const ogeler = altlar.length ? altlar : [{ title: '', url: v.url, excerpt: v.excerpt }];
  for (const s of ogeler) {
    const sli = document.createElement('li');
    const a = document.createElement('a');
    a.href = s.url;
    if (s.title && s.title !== (v.meta.bolum ?? v.meta.title)) {
      const t = document.createElement('strong');
      t.textContent = s.title;
      a.append(t);
    }
    a.append(guvenliAlinti(s.excerpt));
    sli.append(a);
    alt.append(sli);
  }
  li.append(yer, baslik, alt);
  return li;
}
