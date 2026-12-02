const uzun = new Intl.DateTimeFormat('tr-TR', { day: 'numeric', month: 'long', year: 'numeric', timeZone: 'Europe/Istanbul' });
const saatli = new Intl.DateTimeFormat('tr-TR', {
  day: 'numeric', month: 'long', year: 'numeric', hour: '2-digit', minute: '2-digit', timeZone: 'Europe/Istanbul',
});

export const tarihYaz = (d: Date) => uzun.format(d);
export const tarihSaatYaz = (d: Date) => saatli.format(d);
export const isoTarih = (d: Date) => d.toISOString();
