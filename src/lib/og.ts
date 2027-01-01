// Paylaşım görselleri (WhatsApp, Facebook, X, LinkedIn önizlemesi): public/og/<ad>.jpg (1200×630).
// Görselleri sosyal medya merkezindeki "duyuru-paketi" betiği üretir. Dosya yoksa genel site görseli kullanılır.
import { existsSync } from 'node:fs';
import { join } from 'node:path';

export function ogGorseli(ad: string): string | undefined {
  return existsSync(join(process.cwd(), 'public', 'og', `${ad}.jpg`)) ? `/og/${ad}.jpg` : undefined;
}
