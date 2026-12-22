# Öffnet die App in WebKit unter trackapp://lokal/index.html, wie in der iPhone-Hülle: läuft sie mit der Inhaltsregel (CSP im Kopf von index.html), kommen Nachrichten zur Hülle an, bleibt ein fremder Server gesperrt?
# Einrichten wie tests/webkit.py. Aufruf: WEBKIT_DISABLE_COMPOSITING_MODE=1 WEBKIT_DISABLE_SANDBOX_THIS_IS_DANGEROUS=1 xvfb-run -a /usr/bin/python3.12 tests/webkit-regel.py
# Erwartet: „vorher“ leer, „fremd“ gesperrt, „fehler“ leer, POST über 0. Nach jeder Änderung an der Inhaltsregel laufen lassen.
import gi,json,os,subprocess
gi.require_version('Gtk','3.0'); gi.require_version('WebKit2','4.1')
from gi.repository import Gtk,WebKit2,GLib,Gio
D=os.path.dirname(os.path.dirname(os.path.abspath(__file__)))+'/'
bsp=subprocess.run(['node','-e',"process.stdout.write(JSON.stringify(require('./tests/daten').beispiel()))"],cwd=D,capture_output=True,text=True).stdout
def ruf(r):
    p=(r.get_path() or '/').lstrip('/') or 'index.html'
    b=open(D+p,'rb').read(); r.finish(Gio.MemoryInputStream.new_from_bytes(GLib.Bytes.new(b)),len(b),'text/html' if p.endswith('html') else 'image/png' if p.endswith('png') else 'application/json')
ctx=WebKit2.WebContext.new_ephemeral(); ctx.register_uri_scheme('trackapp',ruf)
ctx.get_security_manager().register_uri_scheme_as_secure('trackapp')
um=WebKit2.UserContentManager(); post=[]
um.connect('script-message-received::track',lambda m,r:post.append(r.get_js_value().to_json(0))); um.register_script_message_handler('track')
um.add_script(WebKit2.UserScript.new("window.__v=[];addEventListener('securitypolicyviolation',e=>__v.push(e.violatedDirective+' '+e.blockedURI));window.__f=[];addEventListener('error',e=>__f.push(e.message));if(!localStorage.getItem('takt.v1'))localStorage.setItem('takt.v1',"+json.dumps(bsp)+");",0,0,None,None))
view=WebKit2.WebView(web_context=ctx,user_content_manager=um); win=Gtk.OffscreenWindow(); win.set_default_size(390,844); win.add(view); win.show_all()
JS="""(async()=>{const w=ms=>new Promise(r=>setTimeout(r,ms));const o={};window.TrackHuelle&&TrackHuelle.info({app:'4.6',health:'an'});await w(500);
for(const b of ['gewicht','training','heute']){document.querySelector('.tab[data-view="'+b+'"]').click();await w(400);o[b]=document.querySelector('#v-'+b).innerText.length}
o.schrift=document.fonts.check('600 20px Outfit');o.vorher=__v.slice();const i=new Image();i.src='icon-192.png';await w(300);o.eigenesBild=i.naturalWidth;
o.fremd='raus';try{await fetch('https://example.com/x',{mode:'no-cors'})}catch(e){o.fremd='gesperrt'}o.nachher=__v.slice(o.vorher.length);o.fehler=__f;document.title='ERG '+JSON.stringify(o)})()"""
def t(v,p):
    s=v.get_title() or ''
    if s.startswith('ERG'): print(s,'POST',len(post),post[:2] and post[0][:80]); Gtk.main_quit()
view.connect('notify::title',t)
view.connect('load-changed',lambda v,e: e==WebKit2.LoadEvent.FINISHED and GLib.timeout_add(800,lambda:(v.evaluate_javascript(JS,-1,None,None,None,None),False)[1]))
view.load_uri('trackapp://lokal/index.html'); GLib.timeout_add(25000,lambda:(print('ZEIT'),Gtk.main_quit())); Gtk.main()
