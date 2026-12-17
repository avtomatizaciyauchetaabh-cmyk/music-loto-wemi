@echo off
setlocal
chcp 65001 >nul
set "LOTOFILE=%~f0"
set "LOTOHOME=%LOCALAPPDATA%\MusicLotoWiFi"
if not exist "%LOTOHOME%" mkdir "%LOTOHOME%"
cd /d "%LOTOHOME%" || exit /b 1
if exist "env\Scripts\python.exe" goto deps
py -3 -V >nul 2>&1
if errorlevel 1 goto usepython
py -3 -m venv env
goto deps
:usepython
python -V >nul 2>&1
if errorlevel 1 goto missing
python -m venv env
:deps
if not exist "env\Scripts\python.exe" goto missing
"env\Scripts\python.exe" -c "import qrcode, cryptography" >nul 2>&1
if not errorlevel 1 goto play
"env\Scripts\python.exe" -m pip install qrcode cryptography
if errorlevel 1 goto failed
:play
"env\Scripts\python.exe" -c "import os,pathlib; p=pathlib.Path(os.environ['LOTOFILE']); __file__=str(pathlib.Path.cwd()/'loto.py'); exec(compile(p.read_text(encoding='utf-8').split('\n#BEGIN_L0T0\n',1)[1],__file__,'exec'))"
goto failed
:missing
echo Установите Python 3.11 или новее с python.org и снова откройте этот файл.
:failed
pause
exit /b
#BEGIN_L0T0
# -*- coding: utf-8 -*-
"""Муз Лото по Wi-Fi. Python 3.9+, pip install cryptography qrcode"""
import base64, getpass, html, ipaddress, json, os, re, secrets, socket, threading, time, webbrowser
from concurrent.futures import ThreadPoolExecutor
from http.server import BaseHTTPRequestHandler, ThreadingHTTPServer
from pathlib import Path
from urllib.request import urlopen
from cryptography.hazmat.primitives.ciphers.aead import AESGCM
import qrcode
import qrcode.image.svg
import io

root = Path(__file__).resolve().parent / "Loto-local-v3"
root.mkdir(exist_ok=True)
source = "https://raw.githubusercontent.com/avtomatizaciyauchetaabh-cmyk/music-loto-wemi/d15f2999560e3d0b508242ec8c77c21288a5c445/"
def get(name):
    p=root/('index-muz.html' if name=='index.html' else name)
    if not p.exists():
        for attempt in range(3):
            try:
                with urlopen(source+name,timeout=35) as r: data=r.read()
                if not data: raise ValueError()
                temp=p.with_suffix('.tmp')
                temp.write_bytes(data)
                temp.replace(p)
                break
            except Exception:
                if attempt==2: raise
    return p.read_bytes()

def qr(url):
    img=qrcode.make(url,image_factory=qrcode.image.svg.SvgPathImage)
    buf=io.BytesIO()
    img.save(buf)
    return "data:image/svg+xml;base64,"+base64.b64encode(buf.getvalue()).decode()

print("Подготовка музыки. Первый запуск требует интернета.")
page=get('index.html').decode('utf-8')
page=page.replace('#invite{','#invite{background:white;').replace('<meta charset=utf-8>','<meta charset=utf-8><script>window.LOTO_WIFI=true</script>',1).encode()
with ThreadPoolExecutor(5) as pool:
    files=list(pool.map(lambda n:get(str(n)+'.bin'),range(55)))
while True:
    code=getpass.getpass("Вставьте личную ссылку ведущего или код после # и нажмите Enter (ввод скрыт): ").strip().split('#')[-1]
    try:
        if not re.fullmatch('[A-Za-z0-9_-]{22}',code): raise ValueError()
        aes=AESGCM(base64.urlsafe_b64decode(code+'=='))
        songs=[aes.decrypt(b[:12],b[12:],None) for b in files]
        break
    except Exception:
        print("Код не подошёл. Используйте исходную личную ссылку.")
choices=sorted({a for a in socket.gethostbyname_ex(socket.gethostname())[2] if ipaddress.ip_address(a).is_private and not a.startswith(('127.','169.254.'))})
if not choices: raise SystemExit("Сначала подключите ноутбук к Wi-Fi.")
for k,v in enumerate(choices): print(k+1,v)
ip=choices[0] if len(choices)==1 else choices[int(input("Номер IPv4-адреса Wi-Fi: "))-1]
port=8765
base='http://'+ip+':'+str(port)
auth=secrets.token_hex(24)
secret=secrets.token_hex(16)
hosturl=base+'/#host-'+auth
panel=('<meta charset=utf-8><title>Муз Лото</title><body style="text-align:center;font:20px system-ui"><h2>Муз Лото · Только для ведущего</h2>'
       '<p>Отсканируйте код телефоном ведущего. Гостевой код появится на телефоне.</p>'
       '<img width=350 src="'+qr(hosturl)+'"><p>Оставьте окно программы открытым.</p></body>').encode()
lock=threading.Lock()
rooms={}
closed={}
class Server(BaseHTTPRequestHandler):
    def log_message(self,*args): pass
    def reply(self,data,kind='application/json',status=200):
        if not isinstance(data,bytes): data=json.dumps(data).encode()
        self.send_response(status)
        self.send_header('Content-Type',kind)
        self.send_header('Cache-Control','no-store')
        self.send_header('Content-Length',str(len(data)))
        self.send_header('X-Frame-Options','DENY')
        self.send_header('Referrer-Policy','no-referrer')
        self.end_headers()
        self.wfile.write(data)
    def reject(self): self.reply({},status=403)
    def do_GET(self):
        if self.headers.get('Host')!=base[7:]: return self.reject()
        if self.path=='/'+secret and self.client_address[0]==ip: return self.reply(panel,'text/html; charset=utf-8')
        if self.path=='/': return self.reply(page,'text/html; charset=utf-8')
        if re.fullmatch('/song/[0-9]{1,2}',self.path) and self.headers.get('X-Host')==auth:
            n=int(self.path[6:])
            if n<55: return self.reply(songs[n],'audio/mpeg')
        self.reject()
    def do_POST(self):
        if self.headers.get('Host')!=base[7:] or self.headers.get('Origin')!=base or self.headers.get_content_type()!='application/json': return self.reject()
        try:
            size=int(self.headers['Content-Length'])
            if not 0<size<2000000: return self.reject()
            data=json.loads(self.rfile.read(size))
            if self.path=='/playlist':
                if not isinstance(data,dict) or data.get('auth')!=auth: return self.reject()
                uid=data.get('id','')
                if not re.fullmatch('[a-fA-F0-9]{8}-(?:[a-fA-F0-9]{4}-){3}[a-fA-F0-9]{12}',uid): return self.reject()
                try:
                    with urlopen('https://api.music.yandex.ru/playlist/'+uid,timeout=7) as response:
                        payload=json.loads(response.read(16000001))
                    result=payload['result']
                    return self.reply({k:result[k] for k in ('title','tracks','trackCount') if k in result})
                except Exception: return self.reply({},status=502)
            room=data['room']
            if not re.fullmatch('loto-[a-f0-9]{32}',room): return self.reject()
            with lock: result=self.handle_room(room,data)
            if result is None: return self.reject()
            self.reply(result)
        except (KeyError,TypeError,ValueError): self.reject()
    def handle_room(self,r,d):
        now=time.monotonic()
        if self.path=='/player':
            if r not in rooms:
                saved=closed.get(r)
                if saved and now-saved[0]<30: return {'type':'end','final':saved[1].pop(d.get('token',''),None)}
                return {'type':'end'}
            state=rooms[r]
            token=d['token']
            if not re.fullmatch('[a-f0-9]{32}',token) or not isinstance(d['name'],str): return
            if token not in state['users'] and len(state['users'])>=100: return {'type':'error','message':'Комната заполнена.'}
            if state['cards'].get(token,{}).get('type')=='error': state['users'].pop(token,None); return state['cards'].pop(token)
            state['users'][token]=({'name':d['name'][:24],'qty':2 if d.get('qty')==2 else 1},now)
            if now-state['time']>20: return {'type':'waiting'}
            return state['cards'].get(token,{'type':'waiting'})
        if d.get('auth')!=auth: return
        if self.path=='/stop':
            closed[r]=(now,d.get('final',{}))
            for key,(stamp,_) in list(closed.items()):
                if now-stamp>30: closed[key]=(stamp,{})
            rooms.pop(r,None)
            return {}
        if self.path=='/host':
            if r in closed: return None
            first=r not in rooms
            if first:
                rooms.clear()
                rooms[r]={'users':{},'cards':{},'qr':qr(base+'/#join-'+r)}
            state=rooms[r]
            state['time']=now
            state['cards'].update(d['batch'])
            return {'users':{t:n for t,(n,seen) in state['users'].items() if now-seen<7 and state['cards'].get(t,{}).get('type')!='error'},'qr':state['qr'] if d.get('needQR',True) else ''}
ThreadingHTTPServer.request_queue_size=64
server=ThreadingHTTPServer((ip,port),Server)
url=base+'/'+secret
print('Откройте на этом ноутбуке',url)
print('Для завершения нажмите Ctrl+C.')
webbrowser.open(url)
server.serve_forever()
