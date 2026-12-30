"""Yerel kaynaklarda arama. Hiçbir alıntı ezberden yazılmaz; hepsi buradan bulunur.
  python scripts/hutbe/ara.py risale "muhasebe|nefsini"      Risale-i Nur (düzenli ifade)
  python scripts/hutbe/ara.py meal "hesab"                   Diyanet meali
  python scripts/hutbe/ara.py ayet 59:18-19                  Âyetin Arapçası ve meali
  python scripts/hutbe/ara.py hadis "دان نفسه" [kitap]        Arapça metinde (harekesiz yazılabilir)
  python scripts/hutbe/ara.py hadis-no tirmidhi 2459"""
import re, sys
from ortak import HADIS_KITAPLARI, SURELER, arapca, hadisler, harekesiz, kuran, risale

EN_COK = 40
tur, aranan = sys.argv[1], sys.argv[2]
say = 0
if tur == 'risale':
    for ad, t in risale().items():
        for parca in t.split('~'):
            for m in re.finditer(aranan, parca, re.I):
                say += 1
                if say <= EN_COK: print(f'[{ad}] {parca[max(0, m.start() - 220):m.end() + 260].strip()}\n')
                break
elif tur == 'meal':
    for (s, a), t in kuran('tr').items():
        if re.search(aranan, t, re.I):
            say += 1
            if say <= EN_COK: print(f'{s}:{a} {SURELER[s - 1]} | {t}')
elif tur == 'ayet':
    s, a = aranan.split(':'); u = [int(x) for x in a.split('-')]
    ar, tr = kuran('ar'), kuran('tr')
    for i in range(u[0], u[-1] + 1): print(f'{s}:{i} {SURELER[int(s) - 1]}\n{arapca(ar[int(s), i])}\n{tr[int(s), i]}\n')
elif tur == 'hadis':
    for k in sys.argv[3:] or HADIS_KITAPLARI:
        for no, h in hadisler(k).items():
            if re.search(harekesiz(aranan), harekesiz(h['text'])):
                say += 1
                if say <= 15: print(f'{k} {no} (Arapça baskı no: {h.get("arabicnumber", "yok")}) {[g["grade"] for g in h["grades"]]}\n{arapca(h["text"])}\n')
elif tur == 'hadis-no':
    h = hadisler(aranan)[int(sys.argv[3])]; print(h['reference'], h.get('arabicnumber'), h['grades'], '\n' + arapca(h['text']))
if tur in ('risale', 'meal', 'hadis'): print(f'{say} sonuç' + (' (ilk bölümü gösterildi; aramayı daraltın)' if say > EN_COK else ''))
