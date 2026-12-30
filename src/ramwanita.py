"""RAMADHAN FIT 30 for women (29 Dec 2026, Seth): app.hitfat.io/ramadhan/wanita, for ads shown to women.

Not a second page to look after: ramadhan/index.html with the parts below changed, written again at every build,
so the price, its dates, the paying sheet and LIVE are always the same. A line changed there that this file
changes too stops the build here, with its name.

What it says is true of the app: a woman's session has her own coach's clips, no jumps and no equipment
(ramcoach.js RC_SESS_W); the questions in chat are answered by Coach Seth. Pictures: ramadhan/img/f."""
import re, sys

LI = '<li><svg aria-hidden="true"><use href="#ok"/></svg><span>'
def pain(p, alt, b, t):
    return '<figure><img src="img/%s.webp" alt="%s" loading="lazy" width="720" height="900"><figcaption><b>%s</b>%s</figcaption></figure>' % (p, alt, b, t)
ARROW = '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M6 9l6 6 6-6"/></svg>'
def faq(q, a): return '<details><summary>%s%s</summary><p>%s</p></details>' % (q, ARROW, a)

H1, P1 = 'Baju raya dah tempah. Badan dah sedia?', 'Pelan makan dan workout 30 hari untuk wanita. Dari 10 minit di rumah, dengan coach wanita.'
ONE = [
  ("var UNTUK='';", "var UNTUK='w';"),
  ('<title>RAMADHAN FIT 30 · HITFAT+</title>', '<title>RAMADHAN FIT 30 untuk wanita · HITFAT+</title>'),
  ('content="Kenapa ramai puasa, tapi berat tak turun? Pelan makan dan workout 30 hari, dari 10 minit di rumah. RM79, bayar sekali."', 'content="%s %s RM79, bayar sekali."' % (H1, P1)),
  ('content="Kenapa ramai puasa, tapi berat tak turun? Pelan makan dan workout 30 hari, dari 10 minit di rumah."', 'content="%s %s"' % (H1, P1)),
  ('<meta property="og:title" content="RAMADHAN FIT 30">', '<meta property="og:title" content="RAMADHAN FIT 30 untuk wanita">'),
  ('ramadhan/img/og.jpg', 'ramadhan/img/f/og.jpg'),
  ('content="https://app.hitfat.io/ramadhan/"', 'content="https://app.hitfat.io/ramadhan/wanita/"'),
  # the first screen
  ('srcset="img/hero-w.webp"', 'srcset="img/f/hero-w.webp"'),
  ('<img src="img/hero.webp" alt="Seorang wanita berbaju kurung dan seorang lelaki berbaju melayu, tersenyum yakin"', '<img src="img/f/hero.webp" alt="Seorang wanita berbaju kurung hijau, tersenyum yakin"'),
  ('<h1 id="h1">Kenapa ramai puasa, tapi berat tak turun?</h1>', '<h1 id="h1">%s</h1>' % H1),
  ('<p id="h1p">Sebab puasa sahaja tak cukup. Ini pelan makan dan workout 30 hari, dari 10 minit di rumah.</p>', '<p id="h1p">%s</p>' % P1),
  ('<li>Tanpa gym</li><li>Coach tunjuk</li><li>Lelaki &amp; wanita</li>', '<li>Coach wanita</li><li>Tanpa alat</li><li>Tiada lompat</li>'),
  # why it is hard, and the answers
  ('<span id="h2c">Ini sebabnya</span>', '<span id="h2c">Semua anda uruskan</span>'),
  (pain('p1', 'Lelaki keletihan di sofa selepas balik kerja', 'Penat', 'Sebulan kurang bergerak.'), pain('f/p1', 'Wanita memasak untuk berbuka selepas balik kerja', 'Dapur dulu', 'Balik kerja, terus masak.')),
  (pain('p2', 'Wanita bertudung melihat jam, kasut sukan di sebelah', 'Tak tahu bila', 'Sebelum berbuka? Lepas terawih?'), pain('f/p2', 'Wanita melipat baju di ruang tamu pada waktu malam', 'Diri sendiri?', 'Selalu jadi yang terakhir.')),
  (pain('p3', 'Lelaki kekenyangan di depan meja penuh juadah', 'Lapar mata', 'Air manis, kuih, bazar. Semua nak.'), pain('f/p3', 'Wanita berehat di sofa dengan minuman panas', 'Datang haid', 'Rentak putus, susah nak sambung.')),
  (pain('p4', 'Lelaki berbaju melayu kekenyangan di rumah terbuka', 'Raya, naik balik', 'Sebulan jaga, seminggu hilang.'), pain('f/p4', 'Wanita berbaju kurung dengan sepinggan juadah raya', 'Raya, naik balik', 'Sebulan jaga, seminggu hilang.')),
  ('Kali ni, <em>dah ada jawapan.</em>', 'Kali ni, <em>ada masa untuk anda.</em>'),
  (LI + '<b>Penat?</b>Mula 10 minit sahaja', LI + '<b>Sibuk di dapur?</b>Sahur Kilat, siap dalam 10 minit'),
  (LI + '<b>Tak tahu bila?</b>App tunjuk waktunya setiap hari', LI + '<b>Tak sempat?</b>10 minit, di ruang tamu pun boleh'),
  (LI + '<b>Lapar mata?</b>Bazar Mode: 1 lauk, 1 kuih, 1 air', LI + '<b>Datang haid?</b>Sesi ringan atau rehat, lepas tu sambung'),
  # what members say: the women
  ('<h2><small>Peserta kelas HITFAT</small>Dah buktikan</h2>', '<h2><small>Wanita kelas HITFAT</small>Dah buktikan</h2>'),
  ('    <figure><img src="img/t2.webp" alt="Sebelum dan selepas, peserta HITFAT" loading="lazy" width="640" height="542"><figcaption><b>107.5 → 84 kg</b>Peserta HITFAT</figcaption></figure>\n', ''),
  ('    <figure><img src="img/t4.webp" alt="Sebelum dan selepas, peserta HITFAT" loading="lazy" width="640" height="542"><figcaption><b>120 → 103 kg</b>Peserta HITFAT</figcaption></figure>\n', ''),
  # the phone
  ('Coach ajar anda</h2>', 'Coach wanita ajar anda</h2>'),
  ('src="img/c-m.webp" alt="Coach Dhil menunjukkan High Knee di gym HITFAT"', 'src="img/f/c-w.webp" alt="Coach wanita menunjukkan Side Lunges di gym HITFAT"'),
  ("var C={n:'Coach Seth',v:'1183253177',t:['Berdiri tegak, mendarat di hujung kaki.','Angkat lutut silih ganti, tangan ikut bergerak.','Jangan mendarat berat.']};",
   "var C={n:'Coach',v:'1239746397',t:['Buka kaki luas, dada tegak.','Duduk ke satu sisi, kaki sebelah lurus.','Tolak balik ke tengah, tukar sisi.']};"),
  ("'Masa, set dan alat semua dah siap.'", "'Masa dan set dah siap. Tak perlu alat.'"),
  ("'Coach tunjuk, coach cakap'", "'Coach tunjuk setiap gerakan'"),
  ('<img src="img/build.webp" alt="" loading="lazy">', '<img src="img/f/build.webp" alt="" loading="lazy">'),
  ('<img src="img/shine.webp" alt="" loading="lazy">', '<img src="img/f/shine.webp" alt="" loading="lazy">'),
  # what they want
  ('src="img/w3.webp" alt="Ayah mendukung anak di taman"', 'src="img/f/w3.webp" alt="Ibu berlari bersama anak di taman"'),
  ('src="img/w4.webp" alt="Lelaki mengelap peluh selepas push up di rumah"', 'src="img/f/w4.webp" alt="Wanita tersenyum selepas workout di rumah"'),
  ('Video dan suara coach setiap gerakan', 'Video coach wanita untuk setiap gerakan'),
  ('<div class="ch"><p><img src="/img/p/ram/coach-m.jpg"', '<div class="ch"><p><img src="/img/p/ram/coach-w.jpg"'),
  ('</p><p><img src="/img/p/ram/coach-m.jpg"', '</p><p><img src="/img/p/ram/coach-w.jpg"'),
  ('src="img/team.webp" alt="Enam orang dewasa pelbagai umur tersenyum"', 'src="img/f/team.webp" alt="Enam wanita pelbagai umur tersenyum"'),
  # is it for me, and the questions women ask
  ('Lebih selesa bersenam di rumah</span>', 'Lebih selesa bersenam di rumah, dengan coach wanita</span>'),
  (faq('Tak pernah bersenam. Boleh?', 'Boleh. Pilih Beginner: 10 hingga 12 minit, tiada lompat bersama coach.'),
   faq('Coach wanita ke?', 'Ya. Semua gerakan untuk wanita ditunjuk oleh coach wanita. Soalan dalam chat dijawab oleh Coach Seth.') +
   faq('Tak pernah bersenam. Boleh?', 'Boleh. Pilih Beginner: 10 hingga 12 minit, tiada lompat bersama coach.') +
   faq('Datang haid. Macam mana?', 'Kalau badan rasa okay, teruskan. Kalau senggugut atau letih, pilih sesi ringan atau rehat, kemudian sambung. Panduan penuh ada dalam app.')),
  (faq('Datang haid atau menyusu?', 'Ada jawapan khas dalam app untuk haid, menyusu dan selepas bersalin. Kalau hamil, menyusu atau baru bersalin, tanya doktor dulu sebelum mula atau berpuasa.'),
   faq('Menyusu atau baru bersalin?', 'Tanya doktor dulu sebelum mula atau berpuasa. Ada jawapan khas dalam app untuk menyusu dan selepas bersalin. Program ini bukan untuk ibu hamil.') +
   faq('Dah beli MAK2FIT. Apa beza?', 'MAK2FIT boleh dibuat bila-bila masa. Yang ini khas untuk bulan puasa: waktu latihan, menu sahur dan berbuka, dan pelan sampai raya. Dibeli berasingan.')),
  (faq('Perlu alat?', 'Tuala, kerusi, botol air dan beg galas sahaja.'), faq('Perlu alat?', 'Tak perlu. Alas dengan tikar atau tuala kalau lantai keras.')),
  # the five questions
  ('<img src="/img/p/ram/coach-m.jpg" alt="" width="38" height="38"><p><b>Coach Seth</b>', '<img src="/img/p/ram/coach-w.jpg" alt="" width="38" height="38"><p><b>Coach</b>'),
  ('<p class="say"><img src="/img/p/ram/coach-m.jpg"', '<p class="say"><img src="/img/p/ram/coach-w.jpg"'),
  ("p:'img/build.webp'", "p:'img/f/build.webp'"), ("p:'img/q-tangga.webp'", "p:'img/f/q-tangga.webp'"),
  ("p:'img/q-reg.webp'", "p:'img/f/q-reg.webp'"), ("p:'img/q-fit.webp'", "p:'img/f/q-fit.webp'"), ("'img/q-reg2.webp'", "'img/f/q-reg2.webp'"),
  ("row('img/q-'+f[1]", "row('img/f/q-'+f[1]"), ("row('img/q-'+v.f[1]", "row('img/f/q-'+v.f[1]"),
  ('saya nak tanya tentang RAMADHAN FIT 30.', 'saya nak tanya tentang RAMADHAN FIT 30 untuk wanita.'),
  # screens of the app as a woman sees it
] + [('img/%s.webp' % n, 'img/f/%s.webp' % n) for n in ('a-sahur', 'a-iftar', 'a-malam', 'km1', 'km2', 'km3', 'km4', 'km5', 'g-latih', 'g-reset', 'g-early', 'g-prep', 'g-set', 'g-set-m')]
# quotes from men are left out
MEN = ('Amir', 'Shahrul Nizam')

# On hold (31 Dec 2026, Seth): the women's page stays as it was before the picture cards of #dapat. page() is still
# checked at every build. To let it follow again: HOLD=False, and `git checkout a5f66d2 -- ramadhan/img/f` for its pictures.
HOLD = True

def page():
    s = open('../ramadhan/index.html').read()
    # a part taken out that the page's script still asks for stops the script, and nobody can pay
    gone = [i for i in sorted(set(re.findall(r"\$\('([\w-]+)'\)", s))) if 'id="%s"' % i not in s and "id='%s'" % i not in s]
    if gone: sys.exit('ramadhan/index.html: the script uses these ids, and the page has none of them: ' + ', '.join(gone))
    for a, b in ONE:
        if s.count(a) != 1: sys.exit('src/ramwanita.py: this is in ramadhan/index.html %d times, not once: %s' % (s.count(a), a[:140]))
        s = s.replace(a, b)
    for n in MEN:
        s, k = re.subn(r'<figure><blockquote>[^<]*</blockquote><figcaption><img [^>]*><span><b>' + n + r'</b>[^<]*</span></figcaption></figure>', '', s)
        if k != 1: sys.exit('src/ramwanita.py: the quote of %s is there %d times' % (n, k))
    s = s.replace('<!doctype html>', '<!doctype html>\n<!-- Made by src/ramwanita.py from ramadhan/index.html. Do not edit here. -->', 1)
    return re.sub(r'''(["'(])img/''', r'\1/ramadhan/img/', s)

def write():
    s = page()   # first, so a line that has changed leaves the last good page
    if HOLD:
        old = open('../ramadhan/wanita/index.html').read()
        v = lambda t: re.findall(r'^var [A-Z].*', t, re.M)
        if v(s) != v(old): sys.exit('src/ramwanita.py: HOLD is on, but the price, its dates or LIVE changed in ramadhan/index.html; the women\'s page would keep the old ones')
        return
    open('../ramadhan/wanita/index.html', 'w').write(s)
