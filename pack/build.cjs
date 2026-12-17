const fs=require('node:fs'),read=p=>fs.readFileSync(p,'utf8'),write=(p,s)=>fs.writeFileSync(p,s)
const site='https://avtomatizaciyauchetaabh-cmyk.github.io/music-loto-wemi/'
let page=read('www/index.html').replace(/\r\n?/g,'\n')
if(!page.includes('key55v3')||!page.includes('id=capacity')||!page.includes('function seat(')||!page.includes('id=yImport'))throw Error('Wrong web app')
const layout=new Function(page.slice(page.indexOf('function layout('),page.indexOf('function show('))+';return layout')()
for(let count=20;count<=30;count++)for(const k of [9,12,15])for(const size of [k+2,55,500])for(const v of [0,1,2]){
 const cards=layout(Array.from({length:size},(_,i)=>i),k,v,count)
 if(cards.length!==count||cards.some(card=>new Set(card).size!==k)||new Set(cards.map(card=>card.slice().sort().join())).size!==count)throw Error('Card limit test failed')
}
// Exercise guest allocation and host scoring without a browser.
const checkGuests=s=>{
let js=s.slice(s.indexOf('const names='),s.lastIndexOf('if(joining)guestBoot()'))
let el=()=>({value:'',children:[],pause(){},append(...items){this.children.push(...items)},setAttribute(){},add(){this.selectedIndex=0},classList:{toggle(){}},removeAttribute(){},options:[{}],selectedIndex:0}),els={},doc={body:{appendChild(){}},createElement:el,getElementById:k=>els[k]??=el()};doc.getElementById("tabs").children=[el(),el(),el()]
return new Function('window','document','location','Audio','Option','setInterval','const clearTimeout=()=>{},setTimeout=()=>{},confirm=()=>true;'+js+`
init();startUI();let out=[]
const token=k=>String(k).padStart(32,'0')
for(let n=20;n<=30;n++){
room='';$('capacity').value=n;$('capacity').onchange();room='test';players.clear();bindings.clear();firstWinners=[];done=[]
seat('blank','  ',token(33),2);if(players.size)throw Error('blank')
seat('x','Вера',token(0),2);seat('again','Вера',token(0),1)
if(players.size!==1||issued().length!==2||mail.again.hand[1].number!==2)throw Error('reconnect')
for(let k=2;k<n-1;k++)seat('k'+k,'Имя'+k,token(k),1)
seat('last','Анна',token(n),2)
if(!mail.last.single||issued().length!==n-1)throw Error('last')
seat('last','Анна',token(n),1);seat('extra','Саша',token(40),2)
if(issued().length!==n||mail.extra.type!=='error')throw Error('limit')
done=cards[1].slice();syncRoom();receiveCard(mail.again)
if(!mail.again.hand[1].won||!$('victory').textContent.includes('Вера · № 2')||!$('resultGuest').textContent.includes('№ 2'))throw Error('wins')
$('guestTabs').children[1].onclick();if(!$('who').textContent.includes('№ 2'))throw Error('tabs')
out.push(n)}
let sequence=0
randomID=()=>String(++sequence).padStart(32,'0')
launch=()=>{}
wifi=async()=>({})
$('roomBox').scrollIntoView=()=>{}
$('invite').removeAttribute=()=>{}
finishGame()
for(let j=0;j<3;j++){
let previous=room
$('reset').onclick()
if(previous===room||players.size||bindings.size||done.length||firstWinners.length||!$('linkText').value.endsWith(room))throw Error('reset')
seat('p','Гость',token(4),2)
done=cards[0].slice(0,-1);i=cards[0].at(-1);a.play=()=>Promise.resolve();$('answer').onclick()
if(!finished||$('linkText').value||!$('victory').textContent.includes('Гость'))throw Error('end')
}
return out`)({music:[],LOTO_WIFI:true,addEventListener(){},scrollTo(){}},doc,{hash:''},function(){return el()},function(){},()=>{})}
checkGuests(page)
const blobs=Array.from({length:55},(_,j)=>{let b=fs.readFileSync('www/'+j+'.bin');if(b.length<1000)throw Error('Audio '+j);return b.toString('base64')})
page=page.replace('location.origin+location.pathname',JSON.stringify(site))
.replace('<div id=status>',`<div id=unlock><p>Вставьте личную ссылку ведущего или код после #. Музыка уже в приложении.</p><input type=password id=pass style="width:100%" autocomplete=off><button id=unlockBtn>Открыть игру</button></div><div id=status>`)
.replace("async function boot(){",`const packed=${JSON.stringify(blobs)}
$('unlockBtn').onclick=()=>boot($('pass').value.trim().split('#').pop())
async function boot(code){`)
.replace("raw=location.hash.slice(1)","raw=code||location.hash.slice(1)")
.replace(/let cache=await caches.open[^\n]+\nlet reg=[^\n]+/,"let cache=null,reg=null,n=0,count=0,saved=0")
.replace(/let j=n\+\+,url=[\s\S]*?let audio=new Uint8Array/,"let j=n++,url='',b=Uint8Array.from(atob(packed[j]),c=>c.charCodeAt(0))\nlet audio=new Uint8Array")
.replace("await restore();init();startUI();$('test').disabled=$('reset').disabled=false\nel.textContent", "$('pass').value='';$('unlock').hidden=true;await restore();init();startUI();$('test').disabled=$('reset').disabled=false\nel.textContent")
.replace('Не удалось загрузить музыку. Откройте полную ссылку с интернетом.','Проверьте личную ссылку или код ведущего.')
.replace(/<p id=tip>[^<]+/,'<p id=tip>Музыка работает без сети. Для QR-комнаты и Яндекс Музыки нужен интернет.')
.replace(/<link rel="(?:apple-touch-icon|manifest)"[^>]*>/g,'')
if(!page.includes("packed[j]")||!page.includes("$('unlock').hidden=true"))throw Error('Packing failed')
new Function(page.slice(page.indexOf('const names='),page.lastIndexOf('</script>')))
if(process.platform==='win32'){
fs.mkdirSync('desktop',{recursive:true});write('desktop/index.html',page)
fs.copyFileSync('www/icon.png','desktop/icon.png')
write('desktop/package.json',JSON.stringify({name:'loto55',version:'2.3.0',main:'main.cjs',devDependencies:{electron:'39.2.7','electron-builder':'26.0.12'},build:{appId:'com.musicloto.host55',productName:'Муз Лото',artifactName:'Loto55.exe',win:{icon:'icon.png',signAndEditExecutable:true}}}))
write('desktop/main.cjs',`const {app,BrowserWindow,shell}=require('electron')
const profile=require('node:path').join(app.getPath('appData'),'Loto55')
require('node:fs').mkdirSync(profile,{recursive:true})
app.setPath('userData',profile)
app.setName('Муз Лото')
let w
app.whenReady().then(()=>{
 w=new BrowserWindow({icon:require('node:path').join(__dirname,'icon.png'),title:"Муз Лото",width:960,height:860,autoHideMenuBar:true,webPreferences:{sandbox:true,nodeIntegration:false,contextIsolation:true}})
 w.webContents.setWindowOpenHandler(({url})=>{if(url.startsWith('https://music.yandex.ru/')||url.startsWith('https://api.music.yandex.ru/'))shell.openExternal(url);return {action:'deny'}})
 w.webContents.on('will-navigate',e=>e.preventDefault())
 w.loadFile('index.html')
})
app.on('window-all-closed',()=>app.quit())`)
}else{
const root='app/src/main/',java=root+'java/com/musicloto/wemi/MainActivity.java'
write(root+'assets/index.html',page)
fs.mkdirSync(root+'res/mipmap-xxxhdpi',{recursive:true})
fs.copyFileSync('www/icon.png',root+'res/mipmap-xxxhdpi/muz_loto.png')
write(root+'AndroidManifest.xml',read(root+'AndroidManifest.xml').replace('<application ', '<application android:icon="@mipmap/muz_loto" android:roundIcon="@mipmap/muz_loto" ').replace('android:screenOrientation="landscape"','android:configChanges="orientation|screenSize|keyboardHidden"'))
write('app/build.gradle',read('app/build.gradle').replace("applicationId 'com.musicloto.wemi'","applicationId 'com.musicloto.host55.v23'").replace('versionCode 1','versionCode 23').replace("versionName '1.0'","versionName '2.3'"))
write(java,read(java).replace('setAllowFileAccess(true)','setAllowFileAccess(false)').replace('new WebViewClient(){',`new WebViewClient(){
 @Override public WebResourceResponse shouldInterceptRequest(WebView v,WebResourceRequest r){
 if("https://appassets.androidplatform.net/index.html".equals(r.getUrl().toString())){
 try{return new WebResourceResponse("text/html","UTF-8",getAssets().open("index.html"));}catch(Exception e){return null;}}
 return null;}
 `).replace('if(u.startsWith("https://www.youtube.com/"))','if(!r.isForMainFrame())return false;if(u.startsWith("https://music.yandex.ru/")||u.startsWith("https://api.music.yandex.ru/"))').replace('YouTube','Яндекс Музыки').replace('file:///android_asset/index.html','https://appassets.androidplatform.net/index.html'))
}
