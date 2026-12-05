const uzun = new Intl.DateTimeFormat('tr-TR', { day: 'numeric', month: 'long', year: 'numeric', timeZone: 'Europe/Istanbul' });
const saatli = new Intl.DateTimeFormat('tr-TR', {
  day: 'numeric', month: 'long', year: 'numeric', hour: '2-digit', minute: '2-digit', timeZone: 'Europe/Istanbul',
});

export const tarihYaz = (d: Date) => uzun.format(d);
// İçerikte saat yazılmadan girilen tarihler (ör. `baslangic: 2026-10-04`) UTC gece yarısı olarak okunur.
// Bunlarda saat gösterilmez; yoksa İstanbul saat dilimi farkıyla yanlış bir "03:00" çıkar.
export const saatGirilmis = (d: Date) => d.getUTCHours() !== 0 || d.getUTCMinutes() !== 0;
export const tarihSaatYaz = (d: Date) => (saatGirilmis(d) ? saatli.format(d) : uzun.format(d));
/** Yapılandırılmış veri için: saatsiz tarihte yalnız gün (2026-10-04), saatlide tam zaman. */
export const isoEtkinlik = (d: Date) => (saatGirilmis(d) ? d.toISOString() : d.toISOString().slice(0, 10));
export const isoTarih = (d: Date) => d.toISOString();
