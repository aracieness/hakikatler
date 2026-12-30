"""Hutbe araçlarının ortak parçaları: yollar ve yerel kaynak metinler (hepsi git dışı)."""
import json, os, re, sys

KOK = os.path.abspath(os.path.join(os.path.dirname(__file__), '..', '..'))
KAYNAK = os.path.join(KOK, 'kaynak-referans', 'hutbe-kaynak')
RISALE = os.path.join(KOK, 'kaynak-referans', 'diyanet', 'txt')
TASLAK = os.path.join(KOK, 'taslaklar', 'hutbeler')
SITE = os.path.join(KOK, 'src', 'content', 'hutbeler')
WORD = os.path.join(KOK, 'public', 'uploads', 'hutbeler')
HADIS_KITAPLARI = ('bukhari', 'muslim', 'tirmidhi', 'abudawud', 'nasai', 'ibnmajah', 'malik')
SURELER = ('Fâtiha|Bakara|Âl-i İmrân|Nisâ|Mâide|En’âm|A’râf|Enfâl|Tevbe|Yûnus|Hûd|Yûsuf|Ra’d|İbrâhîm|Hicr|Nahl|İsrâ|Kehf|Meryem|Tâhâ|'
           'Enbiyâ|Hac|Mü’minûn|Nûr|Furkân|Şuarâ|Neml|Kasas|Ankebût|Rûm|Lokmân|Secde|Ahzâb|Sebe’|Fâtır|Yâsîn|Sâffât|Sâd|Zümer|Mü’min|'
           'Fussilet|Şûrâ|Zuhruf|Duhân|Câsiye|Ahkâf|Muhammed|Fetih|Hucurât|Kâf|Zâriyât|Tûr|Necm|Kamer|Rahmân|Vâkıa|Hadîd|Mücâdele|Haşr|'
           'Mümtehine|Saf|Cuma|Münâfikûn|Tegâbün|Talâk|Tahrîm|Mülk|Kalem|Hâkka|Meâric|Nûh|Cin|Müzzemmil|Müddessir|Kıyâme|İnsân|Mürselât|'
           'Nebe’|Nâziât|Abese|Tekvîr|İnfitâr|Mutaffifîn|İnşikâk|Bürûc|Târık|A’lâ|Gâşiye|Fecr|Beled|Şems|Leyl|Duhâ|İnşirâh|Tîn|Alak|Kadir|'
           'Beyyine|Zilzâl|Âdiyât|Kâria|Tekâsür|Asr|Hümeze|Fîl|Kureyş|Mâûn|Kevser|Kâfirûn|Nasr|Tebbet|İhlâs|Felak|Nâs').split('|')
assert len(SURELER) == 114
sys.stdout.reconfigure(encoding='utf-8')


def oku(ad):
    with open(os.path.join(KAYNAK, ad + '.json'), encoding='utf-8') as f:
        return json.load(f)


def kuran(ad):
    """'ar' (Arapça) veya 'tr' (Diyanet meali) → {(sûre, âyet): metin}"""
    return {(s['number'], a['numberInSurah']): a['text'] for s in oku(ad)['data']['surahs'] for a in s['ayahs']}


def hadisler(kitap):
    assert kitap in HADIS_KITAPLARI, 'Bilinmeyen hadis kitabı: ' + kitap
    return {h['hadithnumber']: h for h in oku(kitap)['hadiths']}


def risale():
    """{dosya adı: metin}. Satır sonu '~' olur. Asâ-yı Musa başka eserlerden derlendiği için dışarıda."""
    r = {}
    for kok, _, dosyalar in os.walk(RISALE):
        for f in dosyalar:
            if f.endswith('.txt') and '13 As' not in kok:
                with open(os.path.join(kok, f), encoding='utf-8-sig', errors='replace') as d:
                    r[f[:-4]] = re.sub(r'\s*\n\s*', '~', d.read())
    return r


def arapca(t):
    """Vakıf işaretlerini ve görünmez karakterleri temizler; harfe ve harekeye dokunmaz."""
    return re.sub(r'\s+', ' ', re.sub('[\u06D6-\u06ED\u200e\u200f"]', '', t)).strip()


def harekesiz(t):
    return re.sub('[\u0610-\u061A\u064B-\u065F\u0670\u06D6-\u06ED\u0640\u200e\u200f]', '', t).translate(str.maketrans('أإآٱ', 'اااا'))
