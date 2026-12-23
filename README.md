# Tefekkür Lab (tefekkurlab.com)

Risale-i Nur etrafında üretilen çalışmaları yayımlayan dijital yayın ve araştırma platformu.
Proje kararları ve kurallar için önce [CLAUDE.md](CLAUDE.md) dosyasını okuyun.

## Bilgisayarda çalıştırma

```powershell
npm install
```

```powershell
npm run dev
```

Ardından tarayıcıda http://localhost:4321 adresini açın.

## Komutlar

| Komut | Ne yapar |
|---|---|
| `npm run dev` | Geliştirme sunucusu (değişiklikler anında görünür) |
| `npm run build` | Tür denetimi + site derlemesi (`dist/`) — arama motorlarına kapalı |
| `npm run build:prod` | Canlı yayın derlemesi — DEMO içerik varsa **durur** |
| `npm run preview` | Derlenen siteyi yerelde gösterir |

## İçerik kuralları (otomatik denetlenir)

- `izin_durumu: belirsiz` olan içerik yayımlanamaz.
- `izin_durumu: izinli` ise `izin_notu` zorunludur.
- Kapak görseli varsa `kapak_alt_metin` zorunludur.
- `demo: true` içeriklerin başlığı `[DEMO]` ile başlamalıdır; canlı derlemede DEMO içerik bulunamaz.
- Vecizelerde eser adı zorunludur.
- Yalnızca `durum: yayinda` olan içerikler siteye çıkar.
