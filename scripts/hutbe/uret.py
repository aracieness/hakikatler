"""hutbe.txt dosyasından Word hutbeyi üretir ve bütün kaynakları yerel metinlerle harfi harfine karşılaştırır.
Kullanım: python scripts/hutbe/uret.py taslaklar/hutbeler/2026-12-25
Çıktı (aynı klasöre): <slug>.docx, kaynaklar.md, rapor.json. Tek bir hata varsa "HATA" yazar ve ekle.py siteye eklemez.

hutbe.txt düzeni (ayrıntı: KILAVUZ.md):
  BASLIK / SITE_BASLIK / SLUG / ETIKET / OZET
  AYET 59:18 [| Arapçanın kullanılacak kısmı]
  HADIS tirmidhi 2417 | Tirmizî, Sıfatü’l-kıyâme, 1 (2417). | Arapçanın kullanılacak kısmı
  P Muhterem Müslümanlar!        (hitap satırı; altına paragraflar)
  [[Risale-i Nur metni, aynen]]  ((59:18|âyet meali, aynen; atlanan yere …))  ((H|hadisin Türkçesi))"""
import hashlib, json, os, re, subprocess, sys, zipfile
from xml.sax.saxutils import escape
from ortak import SITE, SURELER, WORD, arapca, hadisler, harekesiz, kuran, risale

D = os.path.abspath(sys.argv[1])
TARIH = os.path.basename(D)
hata, uyari = [], []
ham = open(os.path.join(D, 'hutbe.txt'), encoding='utf-8').read()
satirlar = [s.strip() for s in ham.replace("'", '’').split('\n') if s.strip()]
ust = {}
while satirlar and not satirlar[0].startswith('P '):
    ad, _, deger = satirlar.pop(0).partition(' ')
    ust[ad] = deger.strip()
for ad in ('BASLIK', 'SITE_BASLIK', 'SLUG', 'ETIKET', 'OZET', 'AYET', 'HADIS'):
    if not ust.get(ad): sys.exit(f'HATA: {ad} satırı eksik')
if not re.fullmatch(r'\d{4}-\d\d-\d\d', TARIH): sys.exit('HATA: klasör adı tarih olmalı (2026-12-25)')
if not re.fullmatch(r'[a-z0-9-]+', ust['SLUG']): hata.append('SLUG yalnız küçük İngilizce harf, rakam ve - içermeli')
for y in (os.path.join(SITE, ust['SLUG'] + '.md'), os.path.join(WORD, ust['SLUG'] + '.docx')):
    if os.path.exists(y): hata.append('Bu SLUG sitede zaten var: ' + ust['SLUG'])

AR, TR, RIS = kuran('ar'), kuran('tr'), risale()
sade = lambda t: re.sub(r'\s+', ' ', re.sub('["“”‘’\']', '', t)).strip()


def ayetler(yer):  # "59:18", "99:7-8", "2:6+2:9"
    c = []
    for p in yer.split('+'):
        s, a = p.split(':'); u = [int(x) for x in a.split('-')]
        c += [(int(s), i) for i in range(u[0], u[-1] + 1)]
    return c


def ayet_adi(yer):
    a = ayetler(yer); no = [x[1] for x in a]
    ardisik = no == list(range(no[0], no[-1] + 1))
    return f'{SURELER[a[0][0] - 1]}, {a[0][0]}/' + (str(no[0]) if len(no) == 1 else f'{no[0]}-{no[-1]}' if ardisik else ', '.join(map(str, no))) + '.'


def arapca_kisim(tam, istenen, ne):
    """İstenen kısmı harekesiz bulur, ama metni DAİMA kaynağın kendisinden (kaynağın harekesiyle) keser."""
    if not istenen: return tam
    kelimeler = tam.split(' '); cip = [harekesiz(k).strip('.،:؛') for k in kelimeler]
    ist = [harekesiz(k).strip('.،:؛') for k in arapca(istenen).split(' ')]
    yer = [i for i in range(len(cip) - len(ist) + 1) if cip[i:i + len(ist)] == ist]
    if not yer:
        hata.append(f'{ne} Arapçası kaynakta aynen yok'); return istenen
    son = yer[-1] + len(ist)
    kalan = [k for k in cip[son:] if k]
    return ' '.join(kelimeler[yer[-1]:son]).rstrip('،') + ('...' if ne == 'Âyetin' and kalan else '')


BESMELE = arapca(AR[1, 1])
for s_no in range(2, 115):  # kaynakta ilk âyetlerin başında besmele de var; âyetin parçası değil
    m = arapca(AR[s_no, 1])
    if s_no != 9 and harekesiz(m).startswith(harekesiz(BESMELE)): AR[s_no, 1] = ' '.join(m.split(' ')[4:])


ayet_yeri, _, ayet_kisim = (x.strip() for x in ust['AYET'].partition('|'))
AYET = arapca_kisim(' '.join(arapca(AR[a]) for a in ayetler(ayet_yeri)), ayet_kisim, 'Âyetin')
hp = [x.strip() for x in ust['HADIS'].split('|')]
kitap, hno = hp[0].split(); h = hadisler(kitap)[int(hno)]
if len(hp) < 3 or not hp[2]: sys.exit('HATA: HADIS satırında kaynak yazımı ve Arapça metin olmalı')
HADIS_KAYNAK = hp[1].rstrip('.') + '.'
HADIS = arapca_kisim(arapca(h['text']), hp[2], 'Hadisin').rstrip()
no = str(h.get('arabicnumber', hno)).split('.')[0]
if f'({no})' not in HADIS_KAYNAK: hata.append(f'Hadis kaynağında numara ({no}) olmalı')
dereceler = [g['grade'] for g in h['grades']]
if kitap not in ('bukhari', 'muslim') and sum(bool(re.search("daif|da'if|mawdu|munkar", g, re.I)) for g in dereceler) * 2 >= len(dereceler):
    hata.append(f'Hadis sağlam görünmüyor {dereceler}; başka hadis seçin')

# ---- Word parçaları ----
F = '<w:rFonts w:ascii="Times New Roman" w:hAnsi="Times New Roman" w:eastAsia="Times New Roman" w:cs="Times New Roman"/>'
KALIN, UST, KUCUK = '<w:b/><w:bCs/>', '<w:vertAlign w:val="superscript"/>', '<w:sz w:val="20"/><w:szCs w:val="20"/>'
yazi = lambda t, x='': f'<w:r><w:rPr>{F}{x}</w:rPr><w:t xml:space="preserve">{escape(t)}</w:t></w:r>'


def arp(t, hiza, boy, kalin, alt):
    f = f'<w:rFonts w:ascii="Traditional Arabic" w:hAnsi="Traditional Arabic" w:cs="Traditional Arabic"/>{KALIN if kalin else ""}<w:color w:val="0000FF"/><w:sz w:val="{boy}"/><w:szCs w:val="{boy}"/><w:rtl/><w:lang w:bidi="ar-SA"/>'
    return f'<w:p><w:pPr><w:bidi/><w:spacing w:before="0" w:after="{alt}" w:line="264" w:lineRule="auto"/><w:jc w:val="{hiza}"/><w:rPr>{f}</w:rPr></w:pPr><w:r><w:rPr>{f}</w:rPr><w:t xml:space="preserve">{escape(t)}</w:t></w:r></w:p>'


hitap = lambda t: f'<w:p><w:pPr><w:keepNext/><w:spacing w:before="0" w:after="0" w:line="312" w:lineRule="auto"/><w:ind w:firstLine="567"/><w:jc w:val="both"/></w:pPr>{yazi(t, KALIN)}</w:p>'
y, a, g = TARIH.split('-')
govde = f'<w:p><w:pPr><w:spacing w:before="0" w:after="60"/><w:ind w:left="-113"/></w:pPr>{yazi(f"Tarih: {g}.{a}.{y}", KALIN)}</w:p>'
govde += arp('اَلْحَمْدُ لِلّٰهِ رَبِّ الْعَالَمِينَ، وَالصَّلَاةُ وَالسَّلَامُ عَلَى رَسُولِنَا مُحَمَّدٍ وَعَلَى آلِهِ وَصَحْبِهِ أَجْمَعِينَ.', 'both', 28, 0, 40)
govde += arp('أَعُوذُ بِاللّٰهِ مِنَ الشَّيْطَانِ الرَّجِيمِ.', 'center', 26, 0, 20) + arp('بِسْمِ اللّٰهِ الرَّحْمٰنِ الرَّحِيمِ', 'center', 34, 1, 40)
govde += arp(AYET, 'both', 30, 1, 60) + arp('وَقَالَ رَسُولُ اللّٰهِ صَلَّى اللّٰهُ عَلَيْهِ وَسَلَّمَ:', 'both', 28, 0, 60) + arp(HADIS, 'both', 30, 1, 160) + hitap(ust['BASLIK'])
kelime, dipnot, risaleler, hitaplar, yerler = len(ust['BASLIK'].split()), [], [], [], []

for s in satirlar:
    if s.startswith('P '):
        hitaplar.append(s[2:]); govde += hitap(s[2:]); kelime += len(s[2:].split()); continue
    p = ''
    for c in re.split(r'(\[\[.*?\]\]|\(\(.*?\)\))', s):
        if c.startswith('[['):
            c = c[2:-2]
            bulunan = [f for f, t in RIS.items() if c in t]
            if not bulunan: hata.append('Risale-i Nur metninde aynen yok: ' + c[:90])
            ana = [f for f in bulunan if re.match(r'Sözler|Mektubat|Lem|Şu|Mesnev|İşar|Barla|Kast|Emir|Muhak|Hutbe|Münaz|Tarih', f)] or bulunan
            c = c.replace('~', ' '); risaleler.append((c, ana[0] if ana else '?')); p += yazi(c)
        elif c.startswith('(('):
            yer, _, m = c[2:-2].partition('|')
            if yer == 'H': k = HADIS_KAYNAK
            else:
                tam = sade(' '.join(TR[x] for x in ayetler(yer))); k = ayet_adi(yer)
                for q in re.split(r'…|\.\.\.|~', m):
                    if sade(q).rstrip('.;,') not in tam: hata.append(f'Meal {yer} aynen değil: {q[:90]}')
            yerler.append(yer); dipnot.append(k)
            m = m.replace('~', ' ').replace('“', '‘').replace('”', '’')
            p += yazi('“' + m + '”', KALIN) + yazi(str(len(dipnot)), UST); c = m
        elif c: p += yazi(c)
        kelime += len(c.split())
    govde += f'<w:p><w:pPr><w:spacing w:before="0" w:after="120" w:line="312" w:lineRule="auto"/><w:ind w:firstLine="567"/><w:jc w:val="both"/></w:pPr>{p}</w:p>'

if len(hitaplar) != 4: hata.append(f'4 hitap bölümü olmalı, {len(hitaplar)} var')
if yerler.count('H') != 1: hata.append('Hadisin Türkçesi ((H|…)) tam bir kez geçmeli')
if ayet_yeri not in yerler: hata.append('Baştaki âyetin meali metinde yok')
if len(set(yerler) - {'H'}) < 2: hata.append('Kapanış âyetinin meali yok')
if not 2 <= len(risaleler) <= 6: hata.append(f'3-4 Risale-i Nur bölümü bekleniyor, {len(risaleler)} var')
if not 320 <= kelime <= 420: hata.append(f'Metin {kelime} kelime; 320-420 arasında olmalı')

govde += '<w:p><w:pPr><w:pBdr><w:top w:val="single" w:sz="4" w:space="1" w:color="auto"/></w:pBdr><w:spacing w:before="120" w:after="0"/><w:ind w:right="3200"/></w:pPr></w:p>'
for i, k in enumerate(dipnot, 1):
    govde += f'<w:p><w:pPr><w:spacing w:before="0" w:after="0" w:line="240" w:lineRule="auto"/><w:jc w:val="both"/></w:pPr>{yazi(str(i), KUCUK + UST)}{yazi(" " + k, KUCUK)}</w:p>'
sablon = zipfile.ZipFile(os.path.join(WORD, 'yetim.docx'))  # sayfa düzeni sitedeki hutbeden gelir
x = sablon.read('word/document.xml').decode()
docx = os.path.join(D, ust['SLUG'] + '.docx')
with zipfile.ZipFile(docx, 'w', zipfile.ZIP_DEFLATED) as z:
    for ad in sablon.namelist():
        v = sablon.read(ad)
        if ad == 'word/document.xml': v = (x[:x.index('<w:p>')] + govde + x[x.rindex('<w:sectPr'):]).encode()
        if ad == 'docProps/core.xml': v = re.sub(r'(<dc:title>)[^<]*', lambda m: m[1] + escape(ust['BASLIK']), v.decode()).encode()
        z.writestr(ad, v)


def sayfa_say():
    """Görünmez Word ile sayfa sayısı. Word takılırsa yalnız burada açılan Word kapatılır."""
    ps = ("$o=@(Get-Process WINWORD -EA 0|% Id);$w=New-Object -ComObject Word.Application;"
          "$n=@(Get-Process WINWORD -EA 0|% Id|?{$o -notcontains $_});\"PID $n\";$w.Visible=$false;$w.DisplayAlerts=0;"
          f"$d=$w.Documents.Open('{docx}',$false,$true);\"SAYFA $($d.ComputeStatistics(2))\";$d.Close($false);$w.Quit()")
    p = subprocess.Popen(['powershell', '-NoProfile', '-NonInteractive', '-Command', ps], stdout=subprocess.PIPE, stderr=subprocess.DEVNULL, text=True)
    try: c = p.communicate(timeout=50)[0]
    except subprocess.TimeoutExpired:
        p.kill(); c = p.communicate()[0] or ''
        m = re.search(r'PID (\d+)\s*$', c, re.M)
        if m: subprocess.run(['taskkill', '/F', '/PID', m[1]], capture_output=True)
    m = re.search(r'SAYFA (\d+)', c or '')
    return int(m[1]) if m else None


sayfa = sayfa_say()
if sayfa is None: uyari.append('Sayfa sayısı ölçülemedi (Word açılmadı); dosyayı açıp bakın')
elif sayfa != 1: hata.append(f'Hutbe {sayfa} sayfa; metni kısaltın')

tablo = ['| Metnin başı | Kaynak |', '|---|---|'] + [f'| {" ".join(c.split()[:9])}… | {k} |' for c, k in risaleler] + [f'| {"Hadis" if k == HADIS_KAYNAK else "Âyet meali"} | {k} |' for k in dipnot]
open(os.path.join(D, 'kaynaklar.md'), 'w', encoding='utf-8').write(f'# {ust["SITE_BASLIK"]} — kaynak tablosu\n\n{ust["OZET"]}\n\n' + '\n'.join(tablo) + '\n')
json.dump(dict(ozet_kodu=hashlib.sha256(ham.encode()).hexdigest(), word_kodu=hashlib.sha256(open(docx, 'rb').read()).hexdigest(), tarih=TARIH, ust=ust, dipnot=dipnot,
               hadis=HADIS_KAYNAK, risaleler=risaleler, kelime=kelime, sayfa=sayfa, hata=hata, uyari=uyari),
          open(os.path.join(D, 'rapor.json'), 'w', encoding='utf-8'), ensure_ascii=False, indent=1)
print(f'{kelime} kelime, {sayfa} sayfa\nÂyet: {AYET}\nHadis: {HADIS} {dereceler}\n' + '\n'.join(tablo))
for u in uyari: print('UYARI', u)
for e in hata: print('HATA', e)
print('SONUÇ: ' + (f'{len(hata)} HATA — düzeltip yeniden çalıştırın' if hata else 'TEMİZ'))
sys.exit(bool(hata))
