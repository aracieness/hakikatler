// Okuma ekranı davranışları: görünüm ayarları, içindekiler çekmecesi, ilerleme/kaldığın yer,
// okundu işaretleri, aktif başlık vurgusu, paylaşma ve arama sonucundan gelince vurgulama.
import {
  ayarOku,
  ayarYaz,
  BOYUT_SINIR,
  SATIR_SINIR,
  VARSAYILAN_AYAR,
  bolumIlerlemesi,
  ilerlemeKaydet,
  ilerlemeOku,
  type Ayarlar,
  type Tema,
} from './okuma-deposu';

const SATIR_ADLARI: Record<number, string> = { [-1]: 'Sık', 0: 'Normal', 1: 'Geniş', 2: 'Daha geniş', 3: 'En geniş' };

export function okuyucuyuBaslat() {
  const kok = document.querySelector<HTMLElement>('[data-okuyucu]');
  if (!kok) return;
  const { kitap = '', kitapAdi = '', bolum = '', bolumAdi = '', adres = location.pathname } = kok.dataset;
  const metin = kok.querySelector<HTMLElement>('.okuma')!;

  // ---------- görünüm ayarları ----------
  let ayar = ayarOku();
  const uygula = (a: Ayarlar) => {
    kok.style.setProperty('--okuma-boyut-adim', String(a.boyut));
    kok.style.setProperty('--okuma-satir-adim', String(a.satir));
    if (a.tema === 'sistem') delete kok.dataset.tema;
    else kok.dataset.tema = a.tema;
    const boyut = kok.querySelector('[data-goster="boyut"]');
    if (boyut) boyut.textContent = `${Math.round(((17 + a.boyut) / 17) * 100)}%`;
    const satir = kok.querySelector('[data-goster="satir"]');
    if (satir) satir.textContent = SATIR_ADLARI[a.satir] ?? String(a.satir);
    kok.querySelectorAll<HTMLInputElement>('input[name="okuma-tema"]').forEach((r) => (r.checked = r.value === a.tema));
  };
  const degistir = (yeni: Partial<Ayarlar>) => {
    ayar = { ...ayar, ...yeni };
    ayarYaz(ayar);
    uygula(ayar);
  };
  uygula(ayar);
  kok.querySelectorAll<HTMLButtonElement>('[data-ayar]').forEach((d) =>
    d.addEventListener('click', () => {
      const yon = Number(d.dataset.yon);
      if (d.dataset.ayar === 'boyut') degistir({ boyut: Math.min(BOYUT_SINIR.max, Math.max(BOYUT_SINIR.min, ayar.boyut + yon)) });
      else degistir({ satir: Math.min(SATIR_SINIR.max, Math.max(SATIR_SINIR.min, ayar.satir + yon)) });
    }),
  );
  kok.querySelectorAll<HTMLInputElement>('input[name="okuma-tema"]').forEach((r) =>
    r.addEventListener('change', () => degistir({ tema: r.value as Tema })),
  );
  kok.querySelector('[data-ayar-sifirla]')?.addEventListener('click', () => degistir({ ...VARSAYILAN_AYAR }));

  // Görünüm kutusu: dışarı tıklayınca veya Esc ile kapanır.
  const gorunum = kok.querySelector<HTMLDetailsElement>('.gorunum');
  document.addEventListener('click', (e) => {
    if (gorunum?.open && !gorunum.contains(e.target as Node)) gorunum.open = false;
  });

  // ---------- içindekiler çekmecesi (dar ekran) ----------
  const panel = kok.querySelector<HTMLElement>('#okuma-paneli');
  const perde = kok.querySelector<HTMLElement>('.okuma-paneli__perde');
  const acDugme = kok.querySelector<HTMLButtonElement>('[data-panel-ac]');
  const panelAc = () => {
    panel?.setAttribute('data-acik', '');
    perde?.removeAttribute('hidden');
    acDugme?.setAttribute('aria-expanded', 'true');
    panel?.querySelector<HTMLElement>('[aria-current="page"], a')?.focus();
    panel?.querySelector('.ic-bolum--aktif')?.scrollIntoView({ block: 'center' });
  };
  const panelKapat = () => {
    if (!panel?.hasAttribute('data-acik')) return;
    panel.removeAttribute('data-acik');
    perde?.setAttribute('hidden', '');
    acDugme?.setAttribute('aria-expanded', 'false');
    acDugme?.focus();
  };
  acDugme?.addEventListener('click', panelAc);
  kok.querySelectorAll('[data-panel-kapat]').forEach((d) => d.addEventListener('click', panelKapat));
  panel?.addEventListener('click', (e) => {
    if ((e.target as HTMLElement).closest('a[href^="#"]') && matchMedia('(max-width: 63.99rem)').matches) panelKapat();
  });
  document.addEventListener('keydown', (e) => {
    if (e.key !== 'Escape') return;
    panelKapat();
    if (gorunum?.open) gorunum.open = false;
  });
  // Geniş ekranda aktif bölüm panelde görünür olsun.
  panel?.querySelector('.ic-bolum--aktif')?.scrollIntoView({ block: 'nearest' });

  // ---------- okundu işaretleri ----------
  const ilerleme = ilerlemeOku();
  kok.querySelectorAll<HTMLElement>('[data-ic-bolum]').forEach((li) => {
    const b = ilerleme.bolumler[`${kitap}/${li.dataset.icBolum}`];
    if (b?.okundu) li.setAttribute('data-okundu', '');
    else if (b && b.oran > 0.02) li.setAttribute('data-yarim', '');
  });

  // ---------- ilerleme ve kaldığın yer ----------
  const cubuk = kok.querySelector<HTMLElement>('[data-okuma-cubugu]');
  const oranHesapla = () => {
    const r = metin.getBoundingClientRect();
    const toplam = r.height - innerHeight * 0.6;
    return toplam <= 0 ? 1 : Math.min(1, Math.max(0, -r.top / toplam));
  };
  const gorunenParagraf = () => {
    const x = metin.getBoundingClientRect().left + Math.min(metin.clientWidth / 2, 200);
    for (const y of [90, 140, 200, 280]) {
      const p = document.elementFromPoint(x, y)?.closest<HTMLElement>('.okuma [id^="p-"], .okuma [id^="dn-"]');
      if (p) return p.id;
    }
    return undefined;
  };
  let sonKayit = 0;
  let enCokOran = bolumIlerlemesi(kitap, bolum)?.oran ?? 0;
  const kaydet = (zorla = false) => {
    const oran = oranHesapla();
    if (!zorla && Date.now() - sonKayit < 1500) return;
    sonKayit = Date.now();
    if (oran < 0.01 && !zorla) return;
    enCokOran = Math.max(enCokOran, oran);
    ilerlemeKaydet({ kitap, kitapAdi, bolum, bolumAdi, adres, oran, paragraf: gorunenParagraf(), okundu: oran > 0.92 });
  };
  let bekleyen = false;
  addEventListener(
    'scroll',
    () => {
      if (bekleyen) return;
      bekleyen = true;
      requestAnimationFrame(() => {
        bekleyen = false;
        if (cubuk) cubuk.style.width = `${oranHesapla() * 100}%`;
        kaydet();
      });
    },
    { passive: true },
  );
  addEventListener('pagehide', () => kaydet(true));
  document.addEventListener('visibilitychange', () => document.visibilityState === 'hidden' && kaydet(true));

  const arama = new URLSearchParams(location.search).get('pagefind-highlight');
  const onceki = bolumIlerlemesi(kitap, bolum);
  const kutu = kok.querySelector<HTMLElement>('[data-kaldigin-yer]');
  if (!location.hash && !arama && onceki && onceki.oran > 0.03 && onceki.oran < 0.97 && kutu) {
    kutu.hidden = false;
    kok.querySelector('[data-kaldigin-git]')?.addEventListener('click', () => {
      kutu.hidden = true;
      const hedef = onceki.paragraf ? document.getElementById(onceki.paragraf) : null;
      if (hedef) hedef.scrollIntoView({ block: 'start' });
      else scrollTo({ top: metin.offsetTop + (metin.offsetHeight - innerHeight * 0.6) * onceki.oran });
    });
    kok.querySelector('[data-kaldigin-kapat]')?.addEventListener('click', () => (kutu.hidden = true));
  }
  // Bölüm açıldığında "son okunanlar"a girsin (henüz kaydırılmamış olsa da).
  if (!onceki) ilerlemeKaydet({ kitap, kitapAdi, bolum, bolumAdi, adres, oran: 0 });

  // ---------- aktif başlık vurgusu ----------
  const icBasliklar = new Map<string, HTMLElement>();
  kok.querySelectorAll<HTMLElement>('[data-ic-baslik]').forEach((a) => icBasliklar.set(a.dataset.icBaslik!, a));
  if (icBasliklar.size && 'IntersectionObserver' in window) {
    let aktif: HTMLElement | undefined;
    const gozlemci = new IntersectionObserver(
      (girdiler) => {
        for (const g of girdiler) {
          if (!g.isIntersecting) continue;
          const a = icBasliklar.get(g.target.id);
          if (!a || a === aktif) continue;
          aktif?.classList.remove('ic-baslik--gorunen');
          a.classList.add('ic-baslik--gorunen');
          aktif = a;
          let d = a.closest('details');
          while (d) {
            d.open = true;
            d = d.parentElement?.closest('details') ?? null;
          }
        }
      },
      { rootMargin: '0px 0px -70% 0px' },
    );
    metin.querySelectorAll('.okuma__baslik[id]').forEach((h) => gozlemci.observe(h));
  }

  // ---------- paylaş ----------
  const bildirim = kok.querySelector<HTMLElement>('[data-paylas-bildirim]');
  const bildir = (s: string) => {
    if (!bildirim) return;
    bildirim.textContent = s;
    setTimeout(() => (bildirim.textContent = ''), 2500);
  };
  kok.querySelector('[data-paylas]')?.addEventListener('click', async () => {
    const p = gorunenParagraf();
    const url = `${location.origin}${location.pathname}${p ? `#${p}` : ''}`;
    const baslik = `${bolumAdi} — ${kitapAdi}`;
    try {
      if (navigator.share && matchMedia('(pointer: coarse)').matches) {
        await navigator.share({ title: baslik, url });
        return;
      }
      await navigator.clipboard.writeText(url);
      bildir('Bağlantı kopyalandı');
    } catch {
      prompt('Bağlantıyı kopyalayın:', url);
    }
  });

  // ---------- arama sonucundan gelince: terimleri vurgula ve ilk eşleşmeye git ----------
  if (arama) {
    const yol = '/pagefind/pagefind-highlight.js';
    import(/* @vite-ignore */ yol)
      .then(() => {
        // @ts-expect-error Pagefind betiği global sınıf tanımlar
        new window.PagefindHighlight({ highlightParam: 'pagefind-highlight', markOptions: { className: 'arama-isareti' } });
        setTimeout(() => {
          const hedefId = location.hash.slice(1);
          const kapsam = hedefId ? document.getElementById(hedefId)?.closest('.kesim') ?? metin : metin;
          const ilk = kapsam.querySelector('mark') ?? metin.querySelector('mark');
          ilk?.scrollIntoView({ block: 'center' });
        }, 150);
      })
      .catch(() => {});
  }
}
