document.head.insertAdjacentHTML("beforeend",`<style>
#signin{position:fixed;top:0;left:0;right:0;bottom:0;z-index:75;overflow:auto;display:flex;align-items:center;justify-content:center;padding:18px;background:radial-gradient(900px 500px at 50% 0%,#F8E3A0,#E6BD4B 55%,#C8921A)}
.acc{display:flex;align-items:center;gap:10px;margin:0 0 10px;font-weight:700}
</style>`);

/* ---------- Sign in with email or phone number (saved on this phone, goes with backups) ---------- */
const account=()=>DB.get("account",null);
let siType="email";
function normPhone(v){
let d=String(v).replace(/[^\d+]/g,"");
if(d.startsWith("+"))return /^\+\d{10,15}$/.test(d)?d:"";
if(d.startsWith("234")&&d.length>=12)d="+"+d;
else if(d.startsWith("0")&&d.length===11)d="+234"+d.slice(1);
else return "";
return /^\+\d{10,15}$/.test(d)?d:"";
}
const isEmail=v=>/^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(String(v).trim());
function showSignIn(next){
const old=document.getElementById("signin");if(old)old.remove();
const a=account();
const o=document.createElement("div");o.id="signin";
siType=a&&a.type==="phone"?"phone":"email";
o.innerHTML=`<div class="wpanel"><h1>Sign in 👋</h1><p class="sub">Use your email or your phone number. It identifies your shop and goes with your backups.</p>
<div class="seg"><button id="si_e" class="${siType==="email"?"on":""}" onclick="siTab('email')">Email</button><button id="si_p" class="${siType==="phone"?"on":""}" onclick="siTab('phone')">Phone</button></div>
<label id="si_label">${siType==="email"?"Email address":"Phone number"}</label><input id="si_val" inputmode="${siType==="email"?"email":"tel"}" value="${esc(a?a.id:"")}" placeholder="${siType==="email"?"you@example.com":"0803 000 0000"}">
<label>Your name <span class="small">optional</span></label><input id="si_name" value="${esc(a&&a.name||"")}" placeholder="e.g. Kemi">
<button class="btn green" onclick="siDone()">Continue</button><div class="gap"></div>
<label class="btn ghost" style="display:flex;align-items:center;justify-content:center;margin:0">📥 I have a backup. Restore it<input type="file" accept=".txt,.json,text/plain,application/json" style="display:none" onchange="restoreFile(this,true)"></label><div class="gap"></div>
<button class="btn sm ghost" onclick="siSkip()">Not now</button>
<p class="small" style="margin:10px 0 0">Your account is saved on this phone. A verification code by SMS or email comes with online accounts.</p></div>`;
o._next=next||(()=>{});
document.body.appendChild(o);
}
function siTab(t){
siType=t;
document.getElementById("si_e").classList.toggle("on",t==="email");
document.getElementById("si_p").classList.toggle("on",t==="phone");
document.getElementById("si_label").textContent=t==="email"?"Email address":"Phone number";
const v=document.getElementById("si_val");v.value="";v.inputMode=t==="email"?"email":"tel";v.placeholder=t==="email"?"you@example.com":"0803 000 0000";
}
function siDone(){
const raw=document.getElementById("si_val").value.trim();
let id="";
if(siType==="email"){if(!isEmail(raw))return toast("Please type a valid email address");id=raw.toLowerCase()}
else{id=normPhone(raw);if(!id)return toast("Please type a valid phone number, for example 0803 000 0000")}
DB.set("account",{type:siType,id,name:document.getElementById("si_name").value.trim(),at:new Date().toISOString()});
DB.set("signinSkipped",false);
const o=document.getElementById("signin"),n=o._next;o.remove();
toast("Signed in");if(n)n();render();
}
function siSkip(){
DB.set("signinSkipped",true);
const o=document.getElementById("signin"),n=o._next;o.remove();if(n)n();render();
}
const accLabel=a=>a?(a.type==="email"?"✉️ ":"📱 ")+a.id:"";

/* ---------- Backup and restore (Google Drive, email, or a file on the phone) ---------- */
function backupObject(){
const data={};
for(let i=0;i<localStorage.length;i++){const k=localStorage.key(i);data[k]=localStorage.getItem(k)}
return{app:"ShopRoot",version:1,at:new Date().toISOString(),shop:shop(),account:account(),data};
}
function backupFile(){
const nm="ShopRoot-backup-"+(shop().replace(/[^A-Za-z0-9]+/g,"-").replace(/^-|-$/g,"")||"shop")+"-"+ymd(new Date())+".txt";
return new File([JSON.stringify(backupObject())],nm,{type:"text/plain"});
}
function openExternal(url){location.href=url}
function downloadFile(f){
const a=document.createElement("a");a.href=URL.createObjectURL(f);a.download=f.name;document.body.appendChild(a);a.click();a.remove();
}
function markBackup(){DB.set("lastbackup",new Date().toISOString());render()}
function backupDays(){
const t=DB.get("lastbackup",null);
return t?Math.floor((Date.now()-new Date(t))/864e5):null;
}
function backupDue(){
const has=items().length>0||DB.get("sales",[]).length>0;
const d=backupDays();
return has&&(d===null||d>=7);
}
async function backupShare(kind){
const f=backupFile();
try{
if(navigator.canShare&&navigator.canShare({files:[f]})){
await navigator.share({files:[f],title:"ShopRoot backup",text:"ShopRoot backup for "+shop()});
markBackup();toast("Backup shared");return;
}
}catch(e){if(e&&e.name==="AbortError")return}
downloadFile(f);markBackup();
if(kind==="email"){
const a=account();
openExternal("mailto:"+(a&&a.type==="email"?a.id:"")+"?subject="+encodeURIComponent("ShopRoot backup")+"&body="+encodeURIComponent("The backup file was saved on your phone. Attach it to this email and send it."));
toast("Backup saved. Attach it to the email.");
}else toast("Backup saved. Open Google Drive and upload it.");
}
function backupSave(){downloadFile(backupFile());markBackup();toast("Backup saved on this phone")}
let pendingRestore=null;
function restoreFile(inp,silent){
const f=inp.files&&inp.files[0];if(!f)return;
const fr=new FileReader();
fr.onload=()=>{
let o;
try{o=JSON.parse(fr.result)}catch(e){return toast("This file is not a ShopRoot backup")}
if(!o||o.app!=="ShopRoot"||!o.data)return toast("This file is not a ShopRoot backup");
const cnt=k=>{try{return JSON.parse(o.data[k]||"[]").length}catch(e){return 0}};
pendingRestore=o;
const empty=items().length===0&&DB.get("sales",[]).length===0;
if(empty||silent)return doRestore();
sheet(`<h1>Restore this backup?</h1><p class="sub">${esc(o.shop||"Shop")} · saved ${fdate(o.at)}<br>${cnt("sr_items")} products · ${cnt("sr_sales")} sales<br><b>Everything now on this phone will be replaced.</b></p><button class="btn red" onclick="doRestore()">Yes, restore</button><div class="gap"></div><button class="btn ghost" onclick="closeSheet()">Cancel</button>`);
};
fr.readAsText(f);
}
function doRestore(){
const o=pendingRestore;if(!o)return;
localStorage.clear();
Object.keys(o.data).forEach(k=>localStorage.setItem(k,o.data[k]));
toast("Restored. Opening...");
setTimeout(()=>location.reload(),600);
}

/* ---------- Printer: Bluetooth receipt printer, normal printer / PDF, or the RawBT app ---------- */
const PRN_DEFAULT=()=>({mode:isWholesale()?"system":"bt",paper:58});
const prn=()=>Object.assign(PRN_DEFAULT(),DB.get("printer",{}));
function setPrn(k,v){const p=prn();p[k]=v;DB.set("printer",p);render()}
function escposRaster(canvas,w){
const h=Math.max(1,Math.round(canvas.height*w/canvas.width));
const c=document.createElement("canvas");c.width=w;c.height=h;
const x=c.getContext("2d");x.fillStyle="#fff";x.fillRect(0,0,w,h);x.drawImage(canvas,0,0,w,h);
const d=x.getImageData(0,0,w,h).data,bpr=w/8,out=[0x1B,0x40];
for(let y0=0;y0<h;y0+=128){
const rows=Math.min(128,h-y0);
out.push(0x1D,0x76,0x30,0x00,bpr&255,bpr>>8,rows&255,rows>>8);
for(let y=y0;y<y0+rows;y++)for(let bx=0;bx<bpr;bx++){
let b=0;
for(let bit=0;bit<8;bit++){const px=(y*w+bx*8+bit)*4,lum=.299*d[px]+.587*d[px+1]+.114*d[px+2];b=(b<<1)|(lum<140?1:0)}
out.push(b);
}
}
out.push(0x0A,0x0A,0x0A,0x1D,0x56,0x42,0x00);
return Uint8Array.from(out);
}
const BT_SERVICES=["000018f0-0000-1000-8000-00805f9b34fb","0000ffe0-0000-1000-8000-00805f9b34fb","0000fff0-0000-1000-8000-00805f9b34fb","0000ff00-0000-1000-8000-00805f9b34fb","e7810a71-73ae-499d-8c15-faa9aef0c3f2","49535343-fe7d-4ae5-8fa9-9fafd205e455"];
let btDev=null,btChar=null;
const sleep=ms=>new Promise(r=>setTimeout(r,ms));
async function btFind(dev){
const srv=await dev.gatt.connect();
const services=await srv.getPrimaryServices();
for(const s of services){
const chs=await s.getCharacteristics();
for(const c of chs){if(c.properties.write||c.properties.writeWithoutResponse)return c}
}
throw new Error("noprinter");
}
async function btConnect(){
if(!navigator.bluetooth)throw new Error("nobt");
const dev=await navigator.bluetooth.requestDevice({acceptAllDevices:true,optionalServices:BT_SERVICES});
const ch=await btFind(dev);
btDev=dev;btChar=ch;
if(dev.addEventListener)dev.addEventListener("gattserverdisconnected",()=>{btChar=null});
return dev.name||"Printer";
}
async function btSend(bytes){
if(btDev&&(!btChar||!btDev.gatt.connected)){btChar=await btFind(btDev)}
const ch=btChar;
if(!ch)throw new Error("nobt");
for(let i=0;i<bytes.length;i+=100){
const part=bytes.slice(i,i+100);
if(ch.properties.writeWithoutResponse)await ch.writeValueWithoutResponse(part);else await ch.writeValue(part);
await sleep(15);
}
}
function rawbtSend(bytes){
let s="";
for(let i=0;i<bytes.length;i+=0x8000)s+=String.fromCharCode.apply(null,bytes.subarray(i,i+0x8000));
openExternal("rawbt:base64,"+btoa(s));
}
const btErr=e=>e&&e.name==="NotFoundError"?"No printer was chosen":(e&&(e.name==="NetworkError"||e instanceof TypeError))?"The printer disconnected. Please try again.":(e&&e.message==="nobt")?"This phone cannot use Bluetooth printers from the browser. Choose Normal printer or RawBT.":(e&&e.message==="noprinter")?"Chrome cannot print to this device. Choose Normal printer or RawBT.":"Could not print: "+((e&&e.message)||"error");
async function btPair(){
try{toast("Choose your printer in the list");const n=await btConnect();toast("Connected to "+n);render()}
catch(e){toast(btErr(e))}
}
async function printCanvas(canvas,minDots){
const p=prn();
if(p.mode==="system"){showImage(canvas.toDataURL("image/png"),"print");setTimeout(()=>window.print(),400);return}
const bytes=escposRaster(canvas,Math.max(p.paper===80?576:384,minDots||0));
if(p.mode==="rawbt"){rawbtSend(bytes);toast("Sent to RawBT");return}
try{
if(!btChar||!btDev||!btDev.gatt.connected)await btConnect();
toast("Printing...");await btSend(bytes);toast("Printed ✓");
}catch(e){toast(btErr(e))}
}
function imgToCanvas(src){
return new Promise((res,rej)=>{const im=new Image();im.onload=()=>{const c=document.createElement("canvas");c.width=im.naturalWidth;c.height=im.naturalHeight;c.getContext("2d").drawImage(im,0,0);res(c)};im.onerror=rej;im.src=src});
}
async function printNow(){
const img=document.querySelector("#rview img");if(!img)return;
if(prn().mode==="system"){window.print();return}
const c=await imgToCanvas(img.src);
printCanvas(c,c.width>1000?576:0);
}
function printSale(id){
const s=DB.get("sales",[]).find(x=>x.id===id);if(!s)return;
if(prn().mode==="system"){showReceipt(id);setTimeout(()=>window.print(),400);return}
printCanvas(drawReceipt(s),s.kind==="invoice"?576:0);
}
function testPrint(){
const c=document.createElement("canvas");c.width=440;c.height=300;
const x=c.getContext("2d");x.fillStyle="#fff";x.fillRect(0,0,440,300);x.fillStyle="#000";x.textAlign="center";
x.font="bold 28px Arial";x.fillText(shop(),220,70);
x.font="18px Arial";x.fillText("Test print",220,110);x.fillText(new Date().toLocaleString("en-NG"),220,140);
x.fillRect(40,170,360,3);x.font="16px Arial";x.fillText("If you can read this, your printer works.",220,210);
x.fillText("Powered by ShopRoot",220,250);
printCanvas(c);
}
const _showImage=showImage;
showImage=function(url,name){
_showImage(url,name);
const b=document.querySelector('#rview .rbar button[onclick="window.print()"]');
if(b)b.setAttribute("onclick","printNow()");
};
const _sr2=screens.receipt;
screens.receipt=()=>{
const h=_sr2();
const s=DB.get("sales",[]).find(x=>x.id===viewSale);
if(!s)return h;
const btn=`<button class="btn" onclick="printSale('${s.id}')">🖨️ Print ${s.kind==="invoice"?"invoice":"receipt"}</button><div class="gap"></div>`;
const g=h.lastIndexOf('onclick="go('),k=g>=0?h.lastIndexOf("<button",g):-1;
return k>=0?h.slice(0,k)+btn+h.slice(k):h+btn;
};

/* ---------- Settings cards: account, backup, printer ---------- */
function backupCard(){
const d=backupDays();
return `<div class="card"><b>☁️ Backup</b><p class="sub">${d===null?"You have not backed up yet.":"Last backup: "+(d===0?"today":d+" day"+(d===1?"":"s")+" ago")+"."}</p>
<button class="btn green" onclick="backupShare('drive')">☁️ Back up to Google Drive</button><div class="gap"></div>
<button class="btn" onclick="backupShare('email')">✉️ Back up by email</button><div class="gap"></div>
<div class="g2"><button class="btn sm ghost" onclick="backupSave()">💾 Save on phone</button><label class="btn sm ghost" style="display:flex;align-items:center;justify-content:center;margin:0">♻️ Restore<input type="file" accept=".txt,.json,text/plain,application/json" style="display:none" onchange="restoreFile(this)"></label></div>
<p class="small">A menu opens. Tap <b>Drive</b> or <b>Gmail</b> in it. To restore on a new phone, open ShopRoot, tap "I have a backup" and choose the file.</p></div>`;
}
function accountCard(){
const a=account();
return `<div class="card"><b>👤 Account</b>${a?`<p class="acc">${esc(accLabel(a))}${a.name?" · "+esc(a.name):""}</p>`:`<p class="sub">You are not signed in.</p>`}<button class="btn sm ghost" onclick="showSignIn(()=>render())">${a?"Change":"Sign in"}</button><p class="small" style="margin:8px 0 0">Saved on this phone and added to your backups. A code by SMS or email comes with online accounts.</p></div>`;
}
function printerCard(){
const p=prn(),conn=!!(btChar&&btDev&&btDev.gatt&&btDev.gatt.connected);
const mb=(m,t)=>`<button class="btn sm ${p.mode===m?"green":"ghost"}" onclick="setPrn('mode','${m}')">${t}</button>`;
const help={bt:"Works with Bluetooth printers that Chrome can connect to. If yours is not in the list, choose Normal printer or RawBT.",system:"Opens your phone's print screen. You can print on a printer or save as PDF. Best for invoices on A4 paper.",rawbt:"Install the free RawBT app, pair your printer inside it, then print from here."}[p.mode];
return `<div class="card"><b>🖨️ Printer</b><p class="sub">How this shop prints receipts${isWholesale()?" and invoices":""}.</p>
<label>Print with</label><div class="g2">${mb("bt","Bluetooth receipt printer")}${mb("system","Normal printer or PDF")}</div><div class="gap"></div>${mb("rawbt","RawBT app")}
<label>Paper width (receipt printers)</label><div class="g2"><button class="btn sm ${p.paper===58?"green":"ghost"}" onclick="setPrn('paper',58)">58 mm</button><button class="btn sm ${p.paper===80?"green":"ghost"}" onclick="setPrn('paper',80)">80 mm</button></div>
${p.mode==="bt"?`<div class="gap"></div><button class="btn" onclick="btPair()">🔌 ${conn?"Connected: "+esc(btDev.name||"printer")+" (tap to change)":"Connect Bluetooth printer"}</button>`:""}
<div class="gap"></div><button class="btn ghost" onclick="testPrint()">🧾 Test print</button>
<p class="small">${help}</p></div>`;
}
const _st1=screens.settings;
screens.settings=()=>{
const b=_st1();
if(!isOwner())return b;
return b+accountCard()+backupCard()+printerCard();
};

/* ---------- Alerts: remind to back up ---------- */
alertCount=function(){return items().filter(isLow).length+(isOwner()?remindItems().length:0)+(backupDue()?1:0)};
showAlerts=function(){
const low=items().filter(isLow),rem=isOwner()?remindItems():[],bk=backupDue();
let h=`<h1>Alerts</h1>`;
if(!low.length&&!rem.length&&!bk)h+=`<div class="card"><p class="sub" style="margin:0">All clear. Nothing needs your attention. ✓</p></div>`;
if(rem.length)h+=`<div class="card"><b>⏰ Payments</b>${rem.map(p=>`<div class="it" onclick="closeSheet();finGo('p:${p.id}','${p.kind}');go('fin')"><span>${LK[p.kind].icon} <b>${esc(p.name)}</b><br><span class="small" style="color:${dueColor(p)};font-weight:700">${dueText(p)} · ${p.kind==="owe"?"pay":"collect"}</span></span><b>${naira(balOf(p))}</b></div>`).join("")}</div>`;
if(low.length)h+=`<div class="card"><b>⚠️ Running low</b>${low.map(i=>`<div class="it"><span>${esc(i.name)}</span><span class="small">${fmt(i,i.stock)} left</span></div>`).join("")}<button class="btn sm ghost" onclick="closeSheet();go('product')">Open Inventory</button></div>`;
if(bk&&isOwner()){const d=backupDays();h+=`<div class="card"><b>☁️ Back up your shop</b><p class="sub">${d===null?"You have not backed up yet.":"Your last backup was "+d+" days ago."}</p><button class="btn sm green" onclick="closeSheet();go('settings')">Back up now</button></div>`}
sheet(h+`<button class="btn ghost" onclick="closeSheet()">Close</button>`);
};

/* ---------- First start: sign in, then shop name and business type ---------- */
(function(){
const w=document.getElementById("welcome");
if(w)w.remove();
const needSign=!account()&&!DB.get("signinSkipped",false);
const after=()=>{if(DB.get("biz",null)===null)showWelcome()};
if(needSign)showSignIn(after);else after();
})();
