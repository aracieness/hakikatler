// Okuma ayarları ve ilerlemesi için depo.
//
// Bugün: veriler yalnızca tarayıcıda (localStorage) tutulur; hiçbir yere gönderilmez.
// İleride: ziyaretçi üyeliği eklenirse `Depo` arayüzünü uygulayan bir "hesap deposu"
// (ör. sunucuya eşitleyen) yazılıp `depo` değişkeni ona çevrilir. Tüm kayıtlar bir
// `guncelleme` zaman damgası taşır; cihazlar arası birleştirmede en yeni kayıt kazanır.

export interface Depo {
  oku<T>(anahtar: string): T | null;
  yaz<T>(anahtar: string, deger: T): void;
}

class TarayiciDeposu implements Depo {
  oku<T>(anahtar: string): T | null {
    try {
      const ham = localStorage.getItem(anahtar);
      return ham ? (JSON.parse(ham) as T) : null;
    } catch {
      return null;
    }
  }
  yaz<T>(anahtar: string, deger: T) {
    try {
      localStorage.setItem(anahtar, JSON.stringify(deger));
    } catch {
      /* gizli sekme / dolu depo: sessizce geç */
    }
  }
}

export const depo: Depo = new TarayiciDeposu();

const AYAR = 'tl-okuma-ayar-v1';
const ILERLEME = 'tl-okuma-ilerleme-v1';
const SON_SAYISI = 6;

// ---------- ayarlar ----------
export type Tema = 'acik' | 'sepya' | 'koyu' | 'sistem';
export interface Ayarlar {
  boyut: number; // yazı boyutu adımı (0 = varsayılan)
  satir: number; // satır aralığı adımı (0 = varsayılan)
  tema: Tema;
}
export const VARSAYILAN_AYAR: Ayarlar = { boyut: 0, satir: 0, tema: 'sistem' };
export const BOYUT_SINIR = { min: -2, max: 5 };
export const SATIR_SINIR = { min: -1, max: 3 };

export const ayarOku = (): Ayarlar => ({ ...VARSAYILAN_AYAR, ...(depo.oku<Ayarlar>(AYAR) ?? {}) });
export const ayarYaz = (a: Ayarlar) => depo.yaz(AYAR, a);

// ---------- ilerleme ----------
export interface BolumIlerlemesi {
  kitap: string;
  kitapAdi: string;
  bolum: string;
  bolumAdi: string;
  adres: string;
  oran: number; // 0–1 arası, okunan kısım
  paragraf?: string; // en son görünen paragrafın kimliği (ör. "p-42")
  okundu: boolean; // bölüm sonuna gelindi mi
  guncelleme: number; // Date.now()
}
export interface Ilerleme {
  bolumler: Record<string, BolumIlerlemesi>; // anahtar: "kitap/bolum"
  kitaplar: Record<string, { adres: string; guncelleme: number }>; // her kitapta en son okunan bölüm
}

export const ilerlemeOku = (): Ilerleme => {
  const i = depo.oku<Ilerleme>(ILERLEME);
  return { bolumler: i?.bolumler ?? {}, kitaplar: i?.kitaplar ?? {} };
};

export function ilerlemeKaydet(b: Omit<BolumIlerlemesi, 'guncelleme' | 'okundu'> & { okundu?: boolean }) {
  const i = ilerlemeOku();
  const anahtar = `${b.kitap}/${b.bolum}`;
  const onceki = i.bolumler[anahtar];
  const simdi = Date.now();
  i.bolumler[anahtar] = { ...b, okundu: Boolean(b.okundu || onceki?.okundu), guncelleme: simdi };
  i.kitaplar[b.kitap] = { adres: b.adres, guncelleme: simdi };
  depo.yaz(ILERLEME, i);
}

export const bolumIlerlemesi = (kitap: string, bolum: string) => ilerlemeOku().bolumler[`${kitap}/${bolum}`];

/** En son okunan bölümler (her kitaptan en yenisi), yeniden eskiye. */
export function sonOkunanlar(): BolumIlerlemesi[] {
  const i = ilerlemeOku();
  const enYeni = new Map<string, BolumIlerlemesi>();
  for (const b of Object.values(i.bolumler)) {
    const v = enYeni.get(b.kitap);
    if (!v || b.guncelleme > v.guncelleme) enYeni.set(b.kitap, b);
  }
  return [...enYeni.values()].sort((a, b) => b.guncelleme - a.guncelleme).slice(0, SON_SAYISI);
}
