import { getCollection, type CollectionEntry } from 'astro:content';
import { BOLUM_ANAHTARLARI, BOLUMLER, type BolumAnahtari } from './bolumler';

export type YaziBolumu = Exclude<BolumAnahtari, 'vecizeler'>;
export type Yazi = CollectionEntry<YaziBolumu>;
export type Vecize = CollectionEntry<'vecizeler'>;

export const YAZI_BOLUMLERI = BOLUM_ANAHTARLARI.filter((b): b is YaziBolumu => b !== 'vecizeler');

/**
 * Yayında mı? Canlı yayın derlemesinde yayında DEMO içerik bulunursa derleme durdurulur
 * (şemadaki kurala ek ikinci güvenlik katmanı; içerik önbelleğinden etkilenmez).
 */
const yayinda = (e: { collection: string; id: string; data: { durum: string; demo: boolean } }) => {
  const yayindaMi = e.data.durum === 'yayinda';
  if (yayindaMi && e.data.demo && import.meta.env.HAKIKATLER_URETIM) {
    throw new Error(
      `Canlı yayın derlemesinde DEMO içerik bulundu: ${e.collection}/${e.id}. Canlıya geçmeden önce tüm DEMO içerikleri silin.`,
    );
  }
  return yayindaMi;
};

/** Bir bölümün yayındaki içerikleri, en yeniden eskiye. */
export async function yayindakiYazilar<B extends YaziBolumu>(bolum: B): Promise<CollectionEntry<B>[]> {
  const liste = (await getCollection(bolum, yayinda)) as CollectionEntry<B>[];
  return liste.sort((a, b) => b.data.tarih.valueOf() - a.data.tarih.valueOf());
}

export async function yayindakiVecizeler(): Promise<Vecize[]> {
  const liste = await getCollection('vecizeler', yayinda);
  // Önce elle verilen sıra (kart numarası), sonra en yeni.
  return liste.sort(
    (a, b) =>
      (a.data.sira ?? Infinity) - (b.data.sira ?? Infinity) || b.data.tarih.valueOf() - a.data.tarih.valueOf(),
  );
}

/** Tüm bölümlerdeki yayındaki yazılar (vecizeler hariç), en yeniden eskiye. */
export async function tumYazilar(): Promise<Yazi[]> {
  const parcalar = await Promise.all(YAZI_BOLUMLERI.map((b) => yayindakiYazilar(b)));
  return parcalar.flat().sort((a, b) => b.data.tarih.valueOf() - a.data.tarih.valueOf());
}

/**
 * İçinde yayında en az bir içerik olan bölümler. Menü, ana sayfa, altbilgi ve Hakkımızda yalnızca bunları
 * gösterir; boş bölüme ilk içerik eklenince bölüm kendiliğinden geri gelir (adresi hep çalışır).
 */
export function doluBolumler(): Promise<Set<BolumAnahtari>> {
  // Derlemede sonuç değişmez, bir kez hesaplanır; geliştirme sunucusunda içerik değişebildiği için her seferinde.
  return import.meta.env.PROD ? (doluOnbellek ??= doluHesapla()) : doluHesapla();
}
let doluOnbellek: Promise<Set<BolumAnahtari>> | undefined;

async function doluHesapla(): Promise<Set<BolumAnahtari>> {
  const dolu = new Set<BolumAnahtari>();
  for (const b of YAZI_BOLUMLERI) if ((await yayindakiYazilar(b)).length) dolu.add(b);
  if ((await yayindakiVecizeler()).length) dolu.add('vecizeler');
  // Bu iki bölüm, kendi yazısı olmasa da rehberiyle doludur.
  if ((await getCollection('siteler', (s) => s.data.durum === 'yayinda')).length) dolu.add('medya');
  if ((await getCollection('teknoloji-rehberi', (p) => p.data.durum === 'yayinda')).length) dolu.add('teknoloji');
  return dolu;
}

export const yaziAdresi = (e: { collection: string; id: string }) => `/${e.collection}/${e.id}/`;
export const bolumAdi = (anahtar: string) => BOLUMLER[anahtar as BolumAnahtari]?.tekil ?? anahtar;
