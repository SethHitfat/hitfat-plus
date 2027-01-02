import re,sys,os
shell=open('shell2.html').read()
def rd(p): return open(p).read()
subs=[('/*__CSS__*/','parts/hybrid-red.css'),('/*__MASCOTCSS__*/','parts/hitfat-mascot.css'),('/*__DESIGN__*/','parts/design.css'),('/*__BRAND__*/','parts/brand.css'),('<!--__AUTH__-->','auth.html'),('<!--__SCANUI__-->','scanui.html'),
 ('/*__MASCOT__*/','parts/hitfat-mascot.js'),('/*__MASCOTGLUE__*/','mascot.js'),('/*__BELL__*/','bell.js'),('/*__SCORE__*/','score.js'),('/*__SCORE2__*/','score2.js'),('/*__CHECKIN__*/','checkin.js'),('/*__MEALREPORT__*/','mealreport.js'),('/*__DRINKS__*/','drinks.js'),('/*__PUSH__*/','push.js'),('/*__I18N__*/','i18n.js'),('/*__DB__*/','parts/db.js'),('/*__PROGRAMS_MULTI__*/','parts/programs_multi.js'),
 ('/*__PROGRAMS__*/','parts/programs.js'),('/*__REHABLIB__*/','parts/rehablib.js'),('/*__BARLIB__*/','parts/barlib.js'),('/*__PLANS__*/','plans2.js'),('/*__BARPLANS__*/','barplans.js'),('/*__REHABPLANS__*/','rehabplans.js'),('/*__WL30__*/','wl30.js'),('/*__LB30__*/','ladies30.js'),('/*__AY30__*/','ayah30.js'),('/*__MF__*/','mula.js'),('/*__SYNC__*/','sync30.js'),('/*__GYMP__*/','gym8.js'),('/*__D6DATA__*/','parts/diet6data.js'),('/*__D6__*/','diet6.js'),('/*__HYROXDATA__*/','parts/hyroxdata.js'),('/*__HYROX__*/','hyrox.js'),('/*__HXTEAM__*/','hxteam.js'),('/*__REDLINE__*/','redline.js'),('/*__H28__*/','h28.js'),('/*__H28M__*/','h28m.js'),('/*__TFORM__*/','tform.js'),('/*__PLX__*/','plx.js'),('/*__IFAST__*/','ifast.js'),('/*__RAMADHAN__*/','ramadhan.js'),('/*__RAMCOACH__*/','ramcoach.js'),('/*__RAMUI__*/','ramui.js'),('/*__RAMROAD__*/','ramroad.js'),('/*__RAMLEVEL__*/','ramlevel.js'),('/*__RAMPRINT__*/','ramprint.js'),('/*__RAMNUTRI__*/','ramnutri.js'),('/*__RAMBAZAR__*/','rambazar.js'),('/*__RAMCHAT__*/','ramchat.js'),('/*__HFCHAT__*/','hfchat.js'),('/*__RAMSHOP__*/','ramshop.js'),('/*__TVLINK__*/','tvlink.js'),('/*__TABBAR__*/','tabbar.js'),('/*__RAMTV__*/','ramtv.js'),('/*__MONTHLY__*/','monthly.js'),('/*__AICOACH__*/','aicoach.js'),('/*__ACADEMY__*/','academy.js'),('/*__STORE__*/','store.js'),('/*__FINDER__*/','finder.js'),('/*__MEALDB__*/','parts/mealdb.js'),('/*__RECIPES__*/','content/recipes.js'),('/*__MYWEEK__*/','content/myweek.js'),('/*__MEALPLAN__*/','mealplan.js'),('/*__CUSTOM__*/','custom.js'),('/*__PLAYER__*/','player.js'),('/*__CHALLENGES__*/','parts/challenges.js'),('/*__ICONS__*/','icons.js'),('/*__CLUB__*/','club.js'),('/*__KELAS__*/','kelas.js'),('/*__KPLAN__*/','kplan.js'),('/*__SOUND__*/','sound.js'),('/*__COACH__*/','coach.js'),('/*__T42__*/','t42.js'),('/*__T42DEMO__*/','t42demo.js'),
 ('/*__VIEWS__*/','views2.js'),('/*__EAT__*/','eat2.js'),('/*__PROG__*/','prog2.js'),
 ('/*__TRAIN__*/','train2.js'),('/*__TRAINWEEK__*/','trainweek.js'),('/*__BADGES__*/','badges.js'),('/*__AUTHJS__*/','authjs.js'),('/*__USAGE__*/','usage.js')]
for k,f in subs:
    if k not in shell: sys.exit('marker missing: '+k)
    shell=shell.replace(k,rd(f))
left=re.findall(r'__[A-Z]+__',shell)
if left: sys.exit('unconsumed markers: '+str(set(left)))

body=shell.split('<script>')[-1]
defined=set(re.findall(r'function ([a-zA-Z_$][\w$]*)\s*\(',body))
defined|=set(re.findall(r'(?:const|let|var)\s+([a-zA-Z_$][\w$]*)\s*=\s*(?:\(|[a-zA-Z_$][\w$]*\s*=>)',body))
called=set(re.findall(r'onclick="([a-zA-Z_$][\w$]*)\(',shell))
bad=sorted(c for c in called if c not in defined)
if bad: sys.exit('onclick with no definition: '+str(bad))

css=shell.split('<style>',1)[1].split('</style>',1)[0]
have=set(re.findall(r'\.([a-zA-Z][\w-]*)',css))
need=['app','screen','pad','tabs','tab','hhdr','wk2','plan','ov','pi','join','acard','arow','mbar',
      'sechead','hscroll','frow','th','chev','wrow','num','bigbtn','ovl','hgroup','empty','pbar','inp',
      'sheet','segs','seg','fsec','fland','fact','fbig','ftile','fplan','flib','fnew','share-in','y','av2',
      'nhero','nrows','nrow','ncard','ranked','rk','pb',
      'cp-in','cpbar','cpstep','cph','cpsub','cpgrid','cpo','cpdays','cpd','cpnote','cprow','cpfoot',
      'pl-scrim','pl-top','pl-x','pl-hd','pl-bot','pl-name','pl-sub','pl-clock','pl-mid','pl-skip','pl-row','pl-tl','pl-bar','pl-track','pl-go','pl-ov','pl-pill','pl-next','pl-segs','pl-sm','now','done',
      'pl-fill','pl-ic','pl-dot','pl-modes','pl-mo','pl-busy','mirrormode','camoff','hascam','rdt','rds',
      'mpbadge','mppill','mpnote','mpday','mpday-h','mpday-b','mpbals','mpbal','mpslot','mpslot-h',
      'mpopt-h','mpitem','mpgap','mpgap-h','mpgap-s','mpopts','mpo',
      'ehero','estat','eslot','emacs','emac','ecta','elog','hit',
      'pw-in','pwtop','pwx','pwhero','pwmark','pwh','pws','pwlist','pwf','pwprice','pwfine','plocked','plock',
      'prods','prod','pr','pbig','flat','paychs','paych','sigb','nofilm','fqwhy','fqcta','mcard','mcb','mcd','mcr','scnx','wkok','me','mn','mbar','mrow','mgrid','mday','mbadges','mbadge',
      # HITFAT Club — check-in, body and rewards
      'cstats','cstat','cs-l','cs-v','cs-m','chero','chero-k','chero-s','chero-go',
      'cacts','cact','cpill','cweek','cwd','cpts','cpts-l','cpts-n','cpts-next','cshield',
      'cbody-mini','cbm','cbm-l','cbm-v','cd','cloc','ccls','ccls-t','ccls-time','ccls-m',
      'ccls-n','ccls-c','ccls-k','ccls-s','ccls-go','ctag','cbar','cbtn',
      'cqr','cqr-lead','cqr-frame','cqr-name','cqr-id','cqr-code','cqr-hint','cqr-note','cqr-wait',
      'cc','qrsvg','cdone','cdone-i','cdone-t','cdone-s','cdone-p','crow3','cr3',
      'cscore','cscore-l','cscore-k','cscore-n','cscore-d','cscore-r','cgrid','cib','cib-l','cib-v','cib-d',
      'ctr-h','ctr-l','ctr-v','ctr-svg','ctr-x','cseg','cseg-l','cseg-b','cseg-v',
      'chist-r','chist-d','chist-n','chist-v','chist-s','chist-a',
      'cbal','cbal-n','cbal-l','crtabs','crt','cmis','cpts-tag','crw','crwc','crwc-h','crwc-n',
      'crwc-c','crwc-p','crwc-b',
      # T42 — the 42-day challenge
      't42-hero','t42-logo','t42-sub','t42-by','t42-line','t42-when',
      't42-modes','t42-mini','t42-mini-n','t42-mini-t',
      't42-trackrow','t42-trackicon','t42-trackn',
      't42-card','t42-card-h','t42-card-n','t42-card-t','t42-radio','t42-bul',
      't42-note','t42-q','t42-opt','t42-field','t42-pills','t42-pill',
      't42-photos','t42-photo','t42-photo-i','t42-photo-l','t42-code',
      't42-count','t42-count-n','t42-count-l',
      't42-grid','t42-stat','t42-stat-l','t42-stat-v','t42-home',
      # T42 — the running challenge
      't42-day','t42-day-l','t42-day-n','t42-day-s',
      't42-row','t42-row-i','t42-row-b','t42-row-l','t42-row-v',
      't42-tick','t42-chev','t42-rest','t42-glasses','t42-glass',
      't42-ex','t42-ex-n','t42-ex-b','t42-ex-s',
      # T42 — progress
      't42-meter','t42-meter-h','t42-photo-img',
      # T42 — leaderboard
      't42-boards','t42-me','t42-me-l','t42-me-r','t42-me-s','t42-me-n',
      't42-lb','t42-lb-p','t42-lb-n','t42-lb-s',
      # T42 — the end
      't42-trophy','t42-score','t42-score-l','t42-score-n','t42-score-r','t42-cert',
      # T42 — gym duo
      't42-codein','t42-duo','t42-duo-c','t42-duo-n','t42-duo-l','t42-duo-ok','t42-duo-no',
      # T42 — the Home banner
      't42-banner','t42-banner-top','t42-banner-logo','t42-banner-tag','t42-banner-line',
      't42-banner-sub','t42-banner-cta','t42-miss',
      # T42 — grouped lists and icon tiles
      't42-list','t42-ic',
      # shared icons
      'uic','gly']
miss=[c for c in need if c not in have]
if miss: sys.exit('classes with no CSS: '+str(miss))

ids=set(re.findall(r'id="([\w-]+)"',shell))
needids=['home','train','eat','progress','me','tr-segs','tr-body','prog-body','eat-body',
         'library','lib-body','scan','sharemodal','share-canvas','screen','tabs','cpm','cp-body','play','pl-video','pl-cam','pl-clock','pl-rest','pl-cd','pl-done','pl-ready','pl-modes','pl-camdot','pl-mode','pl-camhide','pl-pill','pl-next','pl-segs','mpm','mp-body','mealplan','mp-view','eat-segs','pwm','pw-body','store','store-segs','store-body','pl-nofilm','pl-nofilm-m','fqm','fq-body','tab-train','monthly','mth-body','club','club-body','club-segs','t42','t42-body','t42-segs','home-t42']
missid=[i for i in needids if i not in ids]
if missid: sys.exit('ids missing: '+str(missid))
if 'class="screen" id="screen"' not in shell: sys.exit('scroller lost its .screen class')

# Straight to the file that ships. The old flow wrote here and relied on me
# remembering to copy it up a level, which is exactly the kind of step that
# gets skipped at midnight.
# (24 Dec 2026) Three files, not one: a small page with the splash, and the app's
# CSS and code beside it in assets/. The name carries a hash of the contents, so a
# phone keeps them until they really change, and never pairs a new page with old
# code. plus_body.js is the readable code, for the tests.
import hashlib as _hl, glob as _gl
sys.path.insert(0,'tools'); from minify import minify as _min
_js=shell.split('<script>')[-1].split('</script>')[0]
open('plus_body.js','w').write(_js)
_sp0,_sp1=css.index('/* >>> splash */'),css.index('/* <<< splash */')
_css=css[:_sp0]+css[_sp1+len('/* <<< splash */'):]
if '@import' in _css: sys.exit('no @import in the CSS: the fonts are linked in shell2.html')
os.makedirs('../assets',exist_ok=True)
def _asset(name,ext,text):
    b=_min(text,ext).encode(); f='assets/%s-%s.%s'%(name,_hl.sha256(b).hexdigest()[:10],ext)
    for old in _gl.glob('../assets/%s-*.%s'%(name,ext)): os.remove(old)
    open('../'+f,'wb').write(b); return '/'+f
_jsf,_cssf=_asset('app','js',_js),_asset('app','css',_css)
_page=shell.replace('<style>'+css+'</style>','<style>'+_min(css[_sp0:_sp1],'css')+'</style>')
_page,_n1=re.subn(r'<!-- >>> the app.s own CSS goes here.*?-->',lambda m:'<link rel="stylesheet" href="%s" onerror="hfAgain(this.href)">'%_cssf,_page)
_page=_page.replace('<script>'+_js+'</script>','<script src="%s" onerror="hfAgain(this.src)"></script>'%_jsf)
if _n1!=1 or _page.count('<style>')!=1 or len(_page)>200000: sys.exit('index.html was not split as expected')
_page=re.sub(r'<!--.*?-->\n?','',_page,flags=re.S)
open('../index.html','w').write(_page)
# REDLINE Prep's own door (/redline): the same page with its own name and icon, and no manifest (see rlHead in redline.js)
_rl=_page
for _a,_b in (('<title>HITFAT+</title>','<title>REDLINE Prep · HITFAT+</title><meta name="robots" content="noindex">'),
              ('<meta name="apple-mobile-web-app-title" content="Hitfat+">','<meta name="apple-mobile-web-app-title" content="REDLINE Prep">'),
              ('href="/img/icon/app-apple-180.png?v=1"','href="/img/icon/rl-a3-apple-180.png?v=1"'),
              ('<link rel="manifest" href="/manifest.webmanifest">','')):
    if _rl.count(_a)!=1: sys.exit('redline.html: cannot find '+_a)
    _rl=_rl.replace(_a,_b)
if _rl.count('/img/splash/splash-')!=11: sys.exit('redline.html: eleven launch pictures expected')
_rl=_rl.replace('/img/splash/splash-','/img/splash/rl-')   # an iPhone's launch pictures, made to match rlsplash.html's first frame
_rj=rd('redline.js'); _rs=rd('rlsplash.html')   # its own opening, straight after the splash it replaces
for _a,_b in (('__RLSUM__',_rj[_rj.index('function rlSum'):_rj.index('function rlGuest')]),('__RLGUEST__',re.search(r"var RL_GUEST=(.*?);",_rj).group(1)),
              ('__RLMARK__','data:image/webp;base64,'+__import__('base64').b64encode(open('../img/p/rl/sp-mark.webp','rb').read()).decode())):
    if _rs.count(_a)!=1: sys.exit('rlsplash.html: marker '+_a)
    _rs=_rs.replace(_a,_b)
_a='<link rel="stylesheet" href="%s"'%_cssf
if _rl.count(_a)!=1: sys.exit('redline.html: cannot find the app CSS')
_rl=_rl.replace(_a,_rs+_a)
open('../redline.html','w').write(_rl)
print('page %d KB, code %d KB, css %d KB'%tuple(os.path.getsize('../'+f.lstrip('/'))//1024 for f in ('index.html',_jsf,_cssf)))
# ── the TV's page, app.hitfat.io/play (24 Dec 2026) ──
# Its line to the phone and its QR code are the app's own files, so the two ends cannot drift apart.
_tv=rd('tvpage.html'); _club=rd('club.js')
_conf=dict(re.findall(r"const (SUPA_URL|SUPA_KEY)='([^']+)'",shell))
for _k,_v in [('/*__QR__*/',_club[_club.index('var QR_EXP'):_club.index("'<path d=\"'+d+'\" fill=\"#000\"/></svg>';")]+"'<path d=\"'+d+'\" fill=\"#000\"/></svg>';\n}\n"),
              ('/*__TVLINK__*/',rd('tvlink.js')),('__SUPA_URL__',_conf['SUPA_URL']),('__SUPA_KEY__',_conf['SUPA_KEY'])]:
    if _tv.count(_k)!=1: sys.exit('tvpage.html: marker '+_k)
    _tv=_tv.replace(_k,_v)
_old=re.search(r'=>|`|\?\.[a-z(\[]|\b(?:let|const|async|await)\b',re.sub(r'<!--.*?-->|/\*.*?\*/','',_tv,flags=re.S))
if _old: sys.exit('the TV page must stay ES5: '+_old.group(0))
os.makedirs('../play',exist_ok=True); open('../play/index.html','w').write(_tv)
# ── prices must match the server's catalogue ──
# store.js decides what the buyer is shown; deploy/_shared/catalogue.ts decides
# what they are charged. A price changed in one and not the other means the app
# advertises RM29 while Bayarcash asks for RM39 — so the build refuses to ship it.
import json as _json, subprocess as _sp
_server = dict(re.findall(r'"(\w+)":\s*\{\s*price:\s*(\d+(?:\.\d+)?)', open('deploy/_shared/catalogue.ts').read()))
_r = _sp.run(['/System/Library/Frameworks/JavaScriptCore.framework/Versions/A/Helpers/jsc','pricecheck.js'],
             capture_output=True, text=True)
if _r.returncode != 0:
    sys.exit('price check could not run: ' + (_r.stderr.strip() or 'no output')[:300])
_app = _json.loads(_r.stdout.strip().splitlines()[-1])
_drift = sorted(set([k for k in _app if k not in _server]
                  + [k for k in _server if k not in _app]
                  + [k for k in _app if k in _server and _app[k] != _server[k]]))
if _drift:
    sys.exit('price drift between store.js and deploy/_shared/catalogue.ts: ' + ', '.join(_drift[:10]))
print('prices match the server catalogue (%d skus)' % len(_app))
# ── the Ramadhan sales page (../ramadhan) repeats the app's price and first day ──
_rp, _ra = open('../ramadhan/index.html').read(), open('ramadhan.js').read()
_pg = re.search(r"var DAY1='([\d-]+)', PRICE=(\d+), WAS=(\d+);", _rp).groups()
_ap = (re.search(r"RAM_FIRST='([\d-]+)'", _ra).group(1),) + re.search(r'RF_PRICE=(\d+), RF_WAS=(\d+)', _ra).groups()
if 'var PRICE=%s;' % _ap[1] not in open('../ramadhan/berjaya/index.html').read(): sys.exit('ramadhan/berjaya has another price')
if _pg != _ap: sys.exit('ramadhan/index.html says %s, the app says %s' % (_pg, _ap))
# ── and the day its launch price ends, in five places ──
_rise = re.search(r"RF_RISE='([\d-]+)'", _ra).group(1)
for _f, _w in (('../ramadhan/index.html', "RISE='%s'" % _rise),
               ('../ramadhan/berjaya/index.html', "'%sT00:00:00+08:00')) PRICE=%s;" % (_rise, _ap[2])),
               ('deploy/landing-pay/index.ts', "prog_ramfit: { until: '%sT00:00:00+08:00', after: %s }" % (_rise, _ap[2])),
               ('deploy/pay-create/index.ts', "'%sT00:00:00+08:00')) price = %s;" % (_rise, _ap[2]))):
    if _w not in open(_f).read(): sys.exit('%s: the Ramadhan price must rise to RM%s on %s' % (_f, _ap[2], _rise))
# ── the women's sales page is made from the page above ──
sys.dont_write_bytecode = True
sys.path.insert(0, '.'); import ramwanita as _rw
_rw.write()
# ── the dashboard copies must match their sources ──
# deploy/dashboard/*.ts is what gets pasted into Supabase. A change to
# pay-create or _shared that is not regenerated there ships the old code.
sys.path.insert(0, 'deploy'); import dashboard as _dash
_stale = [f for f in _dash.FUNCS
          if open('deploy/dashboard/%s.ts' % f).read() != _dash.build('deploy', f)]
if _stale:
    sys.exit('deploy/dashboard is stale for %s: cd deploy && python3 dashboard.py' % ', '.join(_stale))
print('assembled',len(shell),'bytes — all guards passed')
