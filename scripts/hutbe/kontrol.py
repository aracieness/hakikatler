"""Diyanet'in hutbe listesini okur; sitede karşılığı olmayan hutbelerin PDF'ini indirir ve metnini çıkarır.
Diyanet'in dosyası yalnızca KONU analizi içindir: git dışında kalır, siteye konmaz.
Kullanım: python scripts/hutbe/kontrol.py      Son satır: DURUM: YENI | YOK | HATA"""
import datetime, glob, json, os, re, unicodedata, urllib.request
from ortak import SITE, TASLAK

LISTE = 'https://dinhizmetleri.diyanet.gov.tr/kategoriler/yayinlarimiz/hutbeler/t%C3%BCrk%C3%A7e'
KOK_ADRES = 'https://dinhizmetleri.diyanet.gov.tr/Documents/'
ILK_TARIH = datetime.date(2026, 12, 11)  # daha eskiler elle tamamlandı


def indir(adres, sinir=10_000_000):
    with urllib.request.urlopen(urllib.request.Request(adres, headers={'User-Agent': 'Mozilla/5.0'}), timeout=30) as y:
        assert y.geturl().startswith('https://dinhizmetleri.diyanet.gov.tr/'), 'Beklenmeyen adrese yönlendirildi'
        v = y.read(sinir + 1)
    assert len(v) <= sinir, 'Dosya beklenenden büyük'
    return v


def liste():
    html = indir(LISTE).decode('utf-8', 'replace')
    for satir in re.findall(r'\{\s*"ID":.*?\n\}', html, re.S):
        a = {}
        for ad in ('Tarih', 'Title', 'PDF'):
            m = re.search(r'"%s": ("(?:[^"\\]|\\.)*")' % ad, satir)
            a[ad] = json.loads(m[1]) if m else ''
        if re.fullmatch(r'\d{1,2}\.\d{1,2}\.\d{4}', a['Tarih']):
            g, ay, y = map(int, a['Tarih'].split('.'))
            yield datetime.date(y, ay, g), unicodedata.normalize('NFC', a['Title']).strip(), a['PDF']


def main():
    satirlar = list(liste())
    if len(satirlar) < 5:
        print('Diyanet listesi okunamadı; sayfanın düzeni değişmiş olabilir.\nDURUM: HATA')
        return
    sitede = set()
    for f in glob.glob(os.path.join(SITE, '*.md')):
        m = re.search(r'^tarih: (\d{4}-\d\d-\d\d)', open(f, encoding='utf-8').read(), re.M)
        if m: sitede.add(m[1])
    print(f'Diyanet listesindeki en yeni hutbe: {satirlar[0][0]} {satirlar[0][1]}')
    yeni = hata = 0
    for tarih, baslik, pdf in sorted(satirlar):
        if tarih < ILK_TARIH or str(tarih) in sitede: continue
        d = os.path.join(TASLAK, str(tarih))
        rapor = os.path.join(d, 'rapor.json')
        if os.path.exists(rapor) and not json.load(open(rapor, encoding='utf-8'))['hata']:
            print(f'ONAY BEKLİYOR  {tarih} | {baslik} | {d}')
            continue
        try:
            adres = 'https://dinhizmetleri.diyanet.gov.tr' + pdf
            assert adres.startswith(KOK_ADRES), 'Beklenmeyen dosya adresi'
            veri = indir(adres)
            assert veri[:5] == b'%PDF-', 'İnen dosya PDF değil'
            import pymupdf
            metin = '\n'.join(s.get_text() for s in pymupdf.open(stream=veri, filetype='pdf'))
            assert len(metin) > 800, 'PDF metni okunamadı'
        except Exception as e:
            hata += 1; print(f'HATA  {tarih} | {baslik} | {e}')
            continue
        os.makedirs(d, exist_ok=True)
        open(os.path.join(d, 'diyanet.pdf'), 'wb').write(veri)
        open(os.path.join(d, 'diyanet.txt'), 'w', encoding='utf-8').write(f'{tarih} | {baslik} | {adres}\n\n{metin}')
        yeni += 1; print(f'YAZILACAK  {tarih} | {baslik} | {d}')
    print('DURUM: ' + ('YENI' if yeni else 'HATA' if hata else 'YOK'))


if __name__ == '__main__':
    main()
