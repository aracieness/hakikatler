"""Denetimden TEMİZ geçmiş hutbeyi site klasörlerine ekler (yerelde). Yayına GÖNDERMEZ.
Kullanım: python scripts/hutbe/ekle.py taslaklar/hutbeler/2026-12-25"""
import hashlib, json, os, re, shutil, sys
from ortak import SITE, WORD

D = os.path.abspath(sys.argv[1])
r = json.load(open(os.path.join(D, 'rapor.json'), encoding='utf-8'))
u = r['ust']; kaynak = os.path.join(D, u['SLUG'] + '.docx')
if r['hata']: sys.exit('Hutbede hata var; önce uret.py temiz sonuç vermeli.')
if hashlib.sha256(open(os.path.join(D, 'hutbe.txt'), encoding='utf-8').read().encode()).hexdigest() != r['ozet_kodu']: sys.exit('hutbe.txt denetimden sonra değişmiş; uret.py yeniden çalışmalı.')
if hashlib.sha256(open(kaynak, 'rb').read()).hexdigest() != r['word_kodu']: sys.exit('Word dosyası denetimden sonra değişmiş; elle yapılan düzeltme hutbe.txt içine de işlenmeli.')
md, word = os.path.join(SITE, u['SLUG'] + '.md'), os.path.join(WORD, u['SLUG'] + '.docx')
if os.path.exists(md) or os.path.exists(word): sys.exit('Bu hutbe sitede zaten var: ' + u['SLUG'])


def eser(k):
    m = re.match(r'(.*?)-\d+-(.*)', k)
    if not m: return {'Di': 'Divan-ı Harb-i Örfî', 'Hu': 'Hutbe-i Şamiye'}.get(k[:2], k)
    return m[1].replace("İşaratü'l-i'caz", "İşârâtü'l-İ'câz") + ', ' + re.sub(r' \([^)]*\)$', '', m[2]).replace('Suresi', 'Sûresi')


q = lambda s: json.dumps(s.replace('’', "'"), ensure_ascii=False)
ayet = '; '.join(dict.fromkeys(k.rstrip('.').replace(', ', ' ', 1) for k in r['dipnot'] if k != r['hadis']))
L = ['---', 'baslik: ' + q(u['SITE_BASLIK']), 'ozet: ' + q(u['OZET'].rstrip('.') + '. Cuma hutbesi.'), 'tarih: ' + r['tarih'], 'yazarlar: [tefekkurlab-editorlugu]',
     'etiketler: [' + ', '.join(q(e.strip()) for e in (u['ETIKET'] + ', Cuma hutbesi').split(',')) + ']', 'durum: yayinda', 'izin_durumu: kendi-uretimimiz',
     'izin_notu: "Hutbe Tefekkür Lab için hazırlandı; yalnızca Word dosyası yayımlanır (site sahibinin kararı, 05.12.2026). Dosyadaki Risale-i Nur iktibasları kaynaklarda gösterilmiştir."',
     f'word_dosyasi: /uploads/hutbeler/{u["SLUG"]}.docx', 'kaynaklar:', '  - baslik: ' + q("Kur'ân-ı Kerîm, " + ayet), '  - baslik: ' + q(r['hadis'].rstrip('.'))]
for e in dict.fromkeys(eser(k) for _, k in r['risaleler']):
    L += ['  - baslik: ' + q(e), '    yazar: "Bediüzzaman Said Nursî"', '    yayinevi: "Diyanet İşleri Başkanlığı (asıl nüsha metni)"']
shutil.copyfile(kaynak, word)
open(md, 'w', encoding='utf-8', newline='\n').write('\n'.join(L + ['---', '']))
print('Eklendi (yalnız yerelde):', os.path.relpath(md), '|', os.path.relpath(word))
