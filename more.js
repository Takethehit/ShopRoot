document.head.insertAdjacentHTML("beforeend",`<style>
nav button{font-size:11.5px;letter-spacing:-.2px;padding-left:2px;padding-right:2px;white-space:nowrap}
#welcome{position:fixed;top:0;left:0;right:0;bottom:0;z-index:70;overflow:auto;display:flex;align-items:center;justify-content:center;padding:18px;background:radial-gradient(900px 500px at 50% 0%,#F8E3A0,#E6BD4B 55%,#C8921A)}
.wpanel{width:100%;max-width:420px;background:linear-gradient(180deg,#FFFDF6,#FBF1D3);border-radius:28px;padding:22px;box-shadow:0 20px 50px rgba(138,94,11,.45);border:1px solid rgba(200,146,26,.4)}
.wpanel .paytile small{font-size:11px;font-weight:600;color:#7A6A45;text-align:center;padding:0 6px}
.sigc{width:100%;height:150px;background:#fff;border:2px dashed #C8921A;border-radius:16px;touch-action:none;display:block;margin-bottom:8px}
.sigprev{background:#fff;border:1px solid #E3C66E;border-radius:14px;padding:8px;text-align:center;margin-bottom:8px}
.sigprev img{max-width:100%;max-height:90px}
#crop{position:fixed;top:0;left:0;right:0;bottom:0;z-index:80;background:rgba(27,20,7,.94);overflow:auto;display:flex;justify-content:center;padding:12px}
.cwrap{width:100%;max-width:540px}
.cwrap .cn{color:#F8E3A0;font-weight:700;margin:6px 0 10px}
.cwrap canvas{display:block;margin:0 auto 12px;border-radius:12px;background:#fff}
#rview .rbar{position:sticky;top:0;z-index:3;display:flex;gap:8px;margin-bottom:10px}
#rview .rbar button{position:static;margin:0;flex:1;min-height:48px;padding:0 6px;font-size:14px;display:block}
@media print{body>*:not(#rview){display:none!important}#rview{position:static!important;background:#fff!important;padding:0!important;overflow:visible!important}#rview .rbar{display:none!important}#rview img{width:100%!important;max-width:none!important}}
.tpl{display:flex;gap:10px;align-items:center;margin:8px 0}
.tpl img{max-width:48%;max-height:80px;border:1px solid #E3C66E;border-radius:8px;background:#fff}
.exrow{display:flex;justify-content:space-between;gap:10px;margin-bottom:10px}
</style>`);
const biz=()=>DB.get("biz","retail");
const isWholesale=()=>biz()==="wholesale";
const ymdDmy=s=>s?s.split("-").reverse().join("/"):"";

/* ---------- First start: shop name and business type ---------- */
let wType="";
function showWelcome(){
if(DB.get("biz",null)!==null)return;
const o=document.createElement("div");o.id="welcome";
o.innerHTML=`<div class="wpanel"><h1>Welcome 👋</h1><p class="sub">Let us set up your shop.</p><label>Shop name</label><input id="w_name" value="${esc(shop()==="My Shop"?"":shop())}" placeholder="e.g. Tere Kitchen"><label>What kind of business is it?</label><div class="g2"><button class="paytile" id="w_retail" onclick="wPick('retail')"><span style="font-size:30px">🛍️</span>Retailer<small>Sells to customers. Gives receipts.</small></button><button class="paytile" id="w_whole" onclick="wPick('wholesale')"><span style="font-size:30px">🏭</span>Wholesaler<small>Sells in bulk. Gives signed invoices.</small></button></div><div class="gap"></div><button class="btn green" onclick="wDone()">Continue</button></div>`;
document.body.appendChild(o);
}
function wPick(t){wType=t;$("#w_retail").classList.toggle("on",t==="retail");$("#w_whole").classList.toggle("on",t==="wholesale")}
function wDone(){
const n=$("#w_name").value.trim();
if(!n)return toast("Please type your shop name");
if(!wType)return toast("Please choose Retailer or Wholesaler");
store.set("shopName",n);DB.set("biz",wType);
$("#welcome").remove();render();
if(wType==="wholesale")toast("Invoices are on. Add your invoice design in Settings.");
}
function setBiz(t){DB.set("biz",t);toast(t==="wholesale"?"Wholesaler: invoices are on":"Retailer: receipts are on");render()}

/* ---------- Picture viewer with Print, Share and Save ---------- */
function showImage(url,name){
const o=document.createElement("div");o.id="rview";o.dataset.name=name||"document";
o.innerHTML=`<div class="rbar"><button onclick="document.getElementById('rview').remove()">Close</button><button onclick="window.print()">🖨️ Print</button><button onclick="shareImage()">📤 Share</button><button onclick="saveImage()">💾 Save</button></div><img src="${url}" alt="">`;
document.body.appendChild(o);
}
async function viewBlob(){const img=document.querySelector("#rview img");const r=await fetch(img.src);return r.blob()}
async function saveImage(){
const b=await viewBlob(),n=(document.getElementById("rview").dataset.name||"document")+".png";
const a=document.createElement("a");a.href=URL.createObjectURL(b);a.download=n;document.body.appendChild(a);a.click();a.remove();toast("Saved");
}
async function shareImage(){
const b=await viewBlob(),n=(document.getElementById("rview").dataset.name||"document")+".png";
const f=new File([b],n,{type:"image/png"});
try{if(navigator.canShare&&navigator.canShare({files:[f]})){await navigator.share({files:[f],title:n});return}}catch(e){if(e&&e.name==="AbortError")return}
saveImage();
}
showReceipt=function(id){
const s=DB.get("sales",[]).find(x=>x.id===id);if(!s)return;
showImage(drawReceipt(s).toDataURL("image/png"),(s.kind==="invoice"?"invoice-":"receipt-")+s.no);
};

/* ---------- Settings: business type and your own invoice design ---------- */
const _st0=screens.settings;
screens.settings=()=>{
const base=_st0();
if(!isOwner())return base;
const w=isWholesale(),head=DB.get("invhead",null),sig=DB.get("invsig",null),tpl=DB.get("invtpl",null);
return base+`<div class="card"><b>Business type</b><p class="sub">${w?"Wholesaler: you give invoices that the buyer signs on the screen.":"Retailer: you give receipts."}</p><div class="g2"><button class="btn sm ${w?"ghost":"green"}" onclick="setBiz('retail')">Retailer</button><button class="btn sm ${w?"green":"ghost"}" onclick="setBiz('wholesale')">Wholesaler</button></div></div>`+
(w?`<div class="card"><b>Your invoice design</b><p class="sub">Upload a photo of your own invoice, already signed by you. Then draw a box around your letterhead and around your signature. The app builds the same kind of invoice for every sale.</p><label class="btn green" style="display:flex;align-items:center;justify-content:center;margin:0">📤 Upload my invoice photo<input type="file" accept="image/*" style="display:none" onchange="pickTpl(this)"></label>${tpl?`<div class="gap"></div><div class="g2"><button class="btn sm ghost" onclick="cropTool('head')">Choose letterhead</button><button class="btn sm ghost" onclick="cropTool('sig')">Choose signature</button></div>`:""}<div class="tpl">${head?`<img src="${head}" alt="">`:""}${sig?`<img src="${sig}" alt="">`:""}</div><p class="small" style="margin:0">${head?"Letterhead saved ✓":"No letterhead yet"} · ${sig?"Signature saved ✓":"No signature yet (you will sign on the screen)"}</p></div>`:"");
};
function pickTpl(inp){
const f=inp.files&&inp.files[0];if(!f)return;
const fr=new FileReader();
fr.onload=()=>{
const im=new Image();
im.onload=()=>{
const W=Math.min(1000,im.width),sc=W/im.width,H=Math.round(im.height*sc);
const c=document.createElement("canvas");c.width=W;c.height=H;
const x=c.getContext("2d");x.fillStyle="#fff";x.fillRect(0,0,W,H);x.drawImage(im,0,0,W,H);
DB.set("invtpl",c.toDataURL("image/jpeg",0.8));
toast("Photo saved. Now choose your letterhead.");render();
setTimeout(()=>cropTool("head"),250);
};
im.onerror=()=>toast("Could not read this photo");
im.src=fr.result;
};
fr.readAsDataURL(f);
}
let crop=null;
function drawCrop(){
const c=document.getElementById("cc");if(!c||!crop)return;
const x=c.getContext("2d");
x.clearRect(0,0,crop.cw,crop.ch);x.drawImage(crop.im,0,0,crop.cw,crop.ch);
if(crop.r){
const[a,b,w,h]=crop.r;
x.save();x.fillStyle="rgba(27,20,7,.55)";
x.fillRect(0,0,crop.cw,b);x.fillRect(0,b+h,crop.cw,crop.ch-b-h);x.fillRect(0,b,a,h);x.fillRect(a+w,b,crop.cw-a-w,h);
x.strokeStyle="#E6BD4B";x.lineWidth=3;x.strokeRect(a,b,w,h);x.restore();
}
}
function cropTool(kind){
const src=DB.get("invtpl",null);
if(!src)return toast("Upload your invoice photo first");
const im=new Image();
im.onload=()=>{
const o=document.createElement("div");o.id="crop";
const maxW=Math.min(innerWidth-24,520),sc=maxW/im.width,cw=Math.round(im.width*sc),ch=Math.round(im.height*sc);
o.innerHTML=`<div class="cwrap"><p class="cn">${kind==="head"?"Drag your finger to draw a box around the top of your invoice: logo, company name and address.":"Drag your finger to draw a box around your signature."}</p><canvas id="cc" width="${cw}" height="${ch}" style="touch-action:none;width:${cw}px;height:${ch}px"></canvas><div class="g2"><button class="btn ghost" onclick="cropCancel()">Cancel</button><button class="btn green" onclick="cropSave('${kind}')">Use this area</button></div></div>`;
document.body.appendChild(o);
crop={im,sc,cw,ch,r:null};
const c=document.getElementById("cc");
let st=null;
const pt=e=>{const b=c.getBoundingClientRect();return[Math.max(0,Math.min(cw,e.clientX-b.left)),Math.max(0,Math.min(ch,e.clientY-b.top))]};
c.onpointerdown=e=>{st=pt(e);crop.r=[st[0],st[1],0,0];try{c.setPointerCapture(e.pointerId)}catch(_){}drawCrop()};
c.onpointermove=e=>{if(!st)return;const p=pt(e);crop.r=[Math.min(st[0],p[0]),Math.min(st[1],p[1]),Math.abs(p[0]-st[0]),Math.abs(p[1]-st[1])];drawCrop()};
c.onpointerup=()=>{st=null};
drawCrop();
};
im.src=src;
}
function cropCancel(){const o=document.getElementById("crop");if(o)o.remove();crop=null}
function cropSave(kind){
if(!crop||!crop.r||crop.r[2]<12||crop.r[3]<12)return toast("Draw a box first");
const[a,b,w,h]=crop.r,sc=crop.sc;
const sw=w/sc,sh=h/sc,tw=Math.min(kind==="head"?900:420,Math.round(sw)),th=Math.round(sh*tw/sw);
const c=document.createElement("canvas");c.width=tw;c.height=th;
const x=c.getContext("2d");x.fillStyle="#fff";x.fillRect(0,0,tw,th);
x.drawImage(crop.im,a/sc,b/sc,sw,sh,0,0,tw,th);
if(kind==="sig"){
const d=x.getImageData(0,0,tw,th),px=d.data;
for(let i=0;i<px.length;i+=4){const l=(px[i]+px[i+1]+px[i+2])/3;if(l>190){px[i+3]=0}else{px[i]=17;px[i+1]=17;px[i+2]=17;px[i+3]=Math.min(255,(190-l)*3)}}
x.putImageData(d,0,0);
DB.set("invsig",c.toDataURL("image/png"));
}else DB.set("invhead",c.toDataURL("image/jpeg",0.85));
cropCancel();toast(kind==="head"?"Letterhead saved":"Signature saved");render();
if(kind==="head"&&!DB.get("invsig",null))setTimeout(()=>{toast("Now choose your signature");cropTool("sig")},900);
}

/* ---------- Signature pads (the buyer signs on the screen) ---------- */
function sigPad(id){
const c=document.getElementById(id);if(!c)return;
const x=c.getContext("2d");x.lineWidth=4;x.lineCap="round";x.lineJoin="round";x.strokeStyle="#111";
c._drawn=false;let d=false;
const pt=e=>{const b=c.getBoundingClientRect();return[(e.clientX-b.left)*c.width/b.width,(e.clientY-b.top)*c.height/b.height]};
c.onpointerdown=e=>{d=true;const p=pt(e);x.beginPath();x.moveTo(p[0],p[1]);x.lineTo(p[0]+.1,p[1]+.1);x.stroke();c._drawn=true;try{c.setPointerCapture(e.pointerId)}catch(_){}};
c.onpointermove=e=>{if(!d)return;const p=pt(e);x.lineTo(p[0],p[1]);x.stroke()};
c.onpointerup=()=>{d=false};
}
function sigClear(id){const c=document.getElementById(id);c.getContext("2d").clearRect(0,0,c.width,c.height);c._drawn=false}
const sigOk=id=>{const c=document.getElementById(id);return !!(c&&c._drawn)};
function sigData(id){
const c=document.getElementById(id),o=document.createElement("canvas");
o.width=360;o.height=Math.round(360*c.height/c.width);
o.getContext("2d").drawImage(c,0,0,o.width,o.height);
return o.toDataURL("image/png");
}
const IMGC={};
function getImg(url){
if(!url)return null;
const c=IMGC[url];
if(c&&c.complete&&c.naturalWidth)return c;
if(!c){const im=new Image();IMGC[url]=im;im.onload=()=>{if(current==="receipt")render()};im.src=url}
return null;
}
function preload(urls){
return Promise.all(urls.filter(Boolean).map(u=>new Promise(res=>{
const c=IMGC[u];if(c&&c.complete&&c.naturalWidth)return res();
const im=c||new Image();IMGC[u]=im;im.onload=()=>res();im.onerror=()=>res();im.src=u;
})));
}

/* ---------- Wholesaler: invoice instead of receipt ---------- */
let inv={buyer:"",phone:"",addr:"",paid:0,method:"Cash",due:""};
const _openPay=openPay;
openPay=function(){if(isWholesale())return invoiceForm();_openPay()};
const _review=reviewOrder;
reviewOrder=function(){
_review();
if(isWholesale()){const b=document.querySelector('#sheet button[onclick="openPay()"]');if(b)b.textContent="Create invoice"}
};
const _pp2=pickPill;
pickPill=function(g,b){
_pp2(g,b);
const t=b.textContent;
if(g==="iv_mode"){$("#iv_methodBox").style.display=t==="Pay later"?"none":"block";$("#iv_partBox").style.display=t==="Part paid"?"block":"none";$("#iv_dueBox").style.display=t==="Paid in full"?"none":"block"}
if(g==="iv_due"){$("#iv_date").style.display=t==="Pick a date"?"block":"none"}
if(g==="ex_lv"){$("#ex_d").style.display=t==="Daily"?"block":"none";$("#ex_m").style.display=t==="Monthly"?"block":"none";$("#ex_y").style.display=t==="Yearly"?"block":"none"}
};
function invoiceForm(){
if(!cart.length)return;
const u=usage(),its=items();
for(const id in u){const i=its.find(x=>x.id===id);if(!i||u[id]>i.stock+1e-9)return toast("Not enough stock. Please check your order")}
sheet(`<h1>Create invoice</h1><p class="sub">Total ${naira(grandTotal())}</p>
<label>Buyer name</label><input id="iv_name" value="${esc(inv.buyer)}" placeholder="Name or company">
<label>Buyer phone <span class="small">optional</span></label><input id="iv_phone" type="tel" inputmode="tel" value="${esc(inv.phone)}" placeholder="e.g. 0803 000 0000">
<label>Buyer address <span class="small">optional</span></label><input id="iv_addr" value="${esc(inv.addr)}" placeholder="Street, town">
<label>Payment (tap one)</label>${pills("iv_mode",["Paid in full","Part paid","Pay later"],"Paid in full")}
<div id="iv_methodBox"><label>Paid by</label>${pills("iv_method",["Cash","POS","Transfer"],"Cash")}</div>
<div id="iv_partBox" style="display:none"><label>Amount paid now (₦)</label><input id="iv_paid" type="number" inputmode="decimal" placeholder="e.g. 50000"></div>
<div id="iv_dueBox" style="display:none"><label>Balance due date (tap one)</label>${pills("iv_due",DUES,"No date")}<input id="iv_date" type="date" style="display:none"></div>
<button class="btn green" onclick="invoiceNext()">Continue to signatures</button><div class="gap"></div><button class="btn ghost" onclick="reviewOrder()">Back to order</button>`);
}
function invoiceNext(){
const name=$("#iv_name").value.trim();
if(!name)return toast("Please type the buyer name");
const mode=$("#iv_mode").value,total=grandTotal();
let paid=total;
if(mode==="Part paid"){paid=parseFloat($("#iv_paid").value);if(!(paid>0)||paid>=total)return toast("Type an amount paid that is less than the total")}
if(mode==="Pay later")paid=0;
let due="";
if(paid<total){due=dueFrom($("#iv_due").value,$("#iv_date").value);if($("#iv_due").value==="Pick a date"&&!due)return toast("Please pick the date")}
inv={buyer:name,phone:$("#iv_phone").value.trim(),addr:$("#iv_addr").value.trim(),paid,method:paid>0?(pillVal("iv_method")||"Cash"):"",due};
invoiceSign();
}
function invoiceSign(){
const total=grandTotal(),bal=Math.round((total-inv.paid)*100)/100,sig=DB.get("invsig",null);
sheet(`<h1>Signatures</h1><p class="sub">${esc(inv.buyer)} · Total ${naira(total)}${bal>0?" · Balance "+naira(bal):""}</p>
<label>Seller · ${esc(shop())}</label>${sig?`<div class="sigprev"><img src="${sig}" alt=""></div><p class="small" style="margin-top:0">Your signature from your invoice design.</p>`:`<canvas id="sg_seller" class="sigc" width="600" height="220"></canvas><button class="btn sm ghost" onclick="sigClear('sg_seller')">Clear</button>`}
<label>Buyer · sign here with your finger</label><canvas id="sg_buyer" class="sigc" width="600" height="220"></canvas><button class="btn sm ghost" onclick="sigClear('sg_buyer')">Clear</button>
<label class="chk"><input type="checkbox" id="iv_ok" style="width:28px;height:28px;margin:0;padding:0">The buyer received these goods and agrees to this invoice.</label>
<button class="btn green" onclick="invoiceDone()">Sign and create invoice</button><div class="gap"></div><button class="btn ghost" onclick="invoiceForm()">Back</button>`);
sigPad("sg_buyer");if(!sig)sigPad("sg_seller");
}
async function invoiceDone(){
const sig=DB.get("invsig",null);
if(!sigOk("sg_buyer"))return toast("The buyer must sign first");
if(!sig&&!sigOk("sg_seller"))return toast("Please sign as the seller");
if(!$("#iv_ok").checked)return toast("Please tick the box first");
const bs=sigData("sg_buyer"),ss=sig||sigData("sg_seller");
await preload([bs,ss,DB.get("invhead",null)]);
completeInvoice(bs,ss);
}
function completeInvoice(bs,ss){
const u=usage(),its=items();
for(const id in u){const i=its.find(x=>x.id===id);if(!i||u[id]>i.stock+1e-9){closeSheet();return toast("Not enough stock. Please check your order")}}
const lines=cart.map(c=>{const p=prodOf(c.pid);return{pid:p.id,name:p.name,qty:c.qty,price:p.price,disc:lineDisc(c),cost:Math.round(costOf(p)*100)/100}});
const subtotal=subTotal(),od=orderDisc(),discount=discAmt(),total=subtotal-discount;
const paid=Math.min(inv.paid,total),balance=Math.round((total-paid)*100)/100;
const cost=Math.round(lines.reduce((s,l)=>s+l.cost*l.qty,0)*100)/100;
const no="INV-"+nextNo();
const sale={id:DB.id(),no,kind:"invoice",date:new Date().toISOString(),lines,subtotal,orderDiscount:od,discount,discType:disc.t,discValue:disc.v,total,pay:paid>0?(balance>0?"Part paid":inv.method):"On credit",method:(paid>0?inv.method:"").toLowerCase(),paid,balance,due:balance>0?inv.due:"",buyer:{name:inv.buyer,phone:inv.phone,addr:inv.addr},buyerSig:bs,sellerSig:ss,cost,profit:Math.round((total-cost)*100)/100,by:"Owner",status:balance>0?"unpaid":"paid"};
const sales=DB.get("sales",[]);sales.push(sale);DB.set("sales",sales);
for(const id in u){const i=its.find(x=>x.id===id);i.stock=Math.round((i.stock-u[id])*10000)/10000;addMove(id,"sold",-u[id],no)}
DB.set("items",its);
if(balance>0){
const l=ledger();
let p=l.find(x=>x.kind==="owed"&&x.name.trim().toLowerCase()===inv.buyer.trim().toLowerCase());
if(!p){p={id:DB.id(),kind:"owed",name:inv.buyer,tag:"Customer",note:inv.phone||"",due:inv.due||"",entries:[]};l.push(p)}
else if(inv.due)p.due=inv.due;
p.entries.push({id:DB.id(),type:"charge",amount:balance,date:new Date().toISOString(),note:"Invoice "+no});
saveLedger(l);
}
const low=its.filter(i=>u[i.id]&&isLow(i)).map(i=>i.name);
cart=[];disc={t:"amt",v:0};closeSheet();
inv={buyer:"",phone:"",addr:"",paid:0,method:"Cash",due:""};
showSuccess(sale,()=>{viewSale=sale.id;viewOwner=false;receiptBack="sell";current="receipt";render();if(low.length)toast("Running low: "+low.join(", "))});
}
function drawInvoice(s){
const W=820,M=40,SC=2,F="Arial,Helvetica,sans-serif",GOLD="#B98410";
const info=DB.get("shopinfo",{});
const head=getImg(DB.get("invhead",null)),sS=getImg(s.sellerSig||DB.get("invsig",null)),sB=getImg(s.buyerSig);
const code=sigOf(s),d=new Date(s.date),dmy=fdate(s.date);
const bal=s.balance!=null?s.balance:0,paid=s.paid!=null?s.paid:s.total;
const od=s.orderDiscount!=null?s.orderDiscount:(s.discount||0),ld=s.lines.reduce((t,l)=>t+(l.disc||0),0);
const status=bal>0?(paid>0?"PART PAID":"UNPAID"):"PAID";
function run(ctx,draw){
let y=M;
const font=(sz,b)=>{ctx.font=(b?"bold ":"")+sz+"px "+F};
const txt=(t,x,al,col)=>{if(!draw)return;ctx.textAlign=al||"left";ctx.fillStyle=col||"#111";ctx.fillText(t,x,y)};
const wrap=(t,maxW)=>{const w=String(t).split(" "),out=[];let cur="";for(const x of w){const tt=cur?cur+" "+x:x;if(ctx.measureText(tt).width>maxW&&cur){out.push(cur);cur=x}else cur=tt}if(cur)out.push(cur);return out.length?out:[""]};
const line=(x1,x2,col,wd)=>{if(!draw)return;ctx.strokeStyle=col||"#ddd";ctx.lineWidth=wd||1;ctx.beginPath();ctx.moveTo(x1,y);ctx.lineTo(x2,y);ctx.stroke()};
if(head){const hw=W-2*M,sc=Math.min(hw/head.naturalWidth,170/head.naturalHeight),w=head.naturalWidth*sc,h=head.naturalHeight*sc;if(draw)ctx.drawImage(head,M,y,w,h);y+=h+14}
else{font(30,true);y+=30;txt(shop(),M);font(14,false);if(info.address){y+=22;txt(info.address,M,"left","#444")}if(info.phone){y+=18;txt("Tel: "+info.phone,M,"left","#444")}y+=14}
if(draw){ctx.fillStyle=GOLD;ctx.fillRect(M,y,W-2*M,3)}y+=26;
font(30,true);y+=30;txt("INVOICE",M);
font(15,true);txt(s.no,W-M,"right");
y+=30;
const meta=(l,v,col)=>{font(14,false);txt(l,M);font(14,true);txt(v,M+120,"left",col);y+=22};
meta("Date:",dmy);
if(s.due&&bal>0)meta("Due date:",ymdDmy(s.due));
meta("Status:",status,bal>0?"#B91C1C":"#15803d");
y+=6;
const by=y;
font(13,true);y+=14;txt("BILL TO",M,"left",GOLD);
font(17,true);y+=24;txt((s.buyer&&s.buyer.name)||"",M);
font(14,false);
if(s.buyer&&s.buyer.phone){y+=20;txt(s.buyer.phone,M,"left","#444")}
if(s.buyer&&s.buyer.addr){wrap(s.buyer.addr,W-2*M).forEach(l=>{y+=19;txt(l,M,"left","#444")})}
y+=22;
if(draw){ctx.fillStyle="#FBF1D3";ctx.fillRect(M,y,W-2*M,34)}
font(13,true);y+=22;
txt("#",M+10);txt("DESCRIPTION",M+44);txt("QTY",W-M-250,"right");txt("UNIT PRICE",W-M-130,"right");txt("AMOUNT",W-M-10,"right");
y+=12;
s.lines.forEach((l,k)=>{
font(14,false);const nm=wrap(l.name,W-2*M-44-270);
y+=26;txt(String(k+1),M+10);txt(nm[0],M+44);txt(String(l.qty),W-M-250,"right");txt(naira(l.price),W-M-130,"right");txt(naira(l.price*l.qty),W-M-10,"right");
for(let q=1;q<nm.length;q++){y+=19;txt(nm[q],M+44)}
if(l.disc>0){font(12,false);y+=18;txt("Discount",M+44,"left","#B91C1C");txt("-"+naira(l.disc),W-M-10,"right","#B91C1C")}
y+=8;line(M,W-M);
});
y+=10;
const tr=(l,v,b,col,sz)=>{font(sz||15,b);y+=26;txt(l,W-M-260,"left",col);txt(v,W-M-10,"right",col)};
tr("Sub-total",naira(s.subtotal));
if(ld)tr("Item discounts","-"+naira(ld),false,"#B91C1C");
if(od)tr("Order discount","-"+naira(od),false,"#B91C1C");
y+=6;line(W-M-270,W-M,"#111",2);
tr("TOTAL",naira(s.total),true,"#111",20);
tr("Amount paid",naira(paid),false);
tr("Balance due",naira(bal),true,bal>0?"#B91C1C":"#15803d",17);
y+=18;
font(14,false);
const pay=bal<=0?("Paid in full"+(s.method?" by "+(s.method==="pos"?"POS":s.method.charAt(0).toUpperCase()+s.method.slice(1)):"")):(paid>0?("Part payment received"+(s.method?" by "+(s.method==="pos"?"POS":s.method.charAt(0).toUpperCase()+s.method.slice(1)):"")+". Balance due"+(s.due?" on "+ymdDmy(s.due):"")+"."):("Payment on credit"+(s.due?". Due on "+ymdDmy(s.due):"")+"."));
wrap("Payment: "+pay,W-2*M).forEach(l=>{y+=20;txt(l,M,"left","#333")});
y+=8;wrap("The buyer confirms receiving the goods listed above in good condition.",W-2*M).forEach(l=>{y+=19;txt(l,M,"left","#666")});
y+=26;
const sy=y,sw=(W-2*M-40)/2;
[[M,"SELLER",shop(),sS],[M+sw+40,"BUYER",(s.buyer&&s.buyer.name)||"",sB]].forEach(([x,lab,nm,im])=>{
if(draw){ctx.fillStyle=GOLD;ctx.font="bold 12px "+F;ctx.textAlign="left";ctx.fillText(lab,x,sy+4)}
if(im&&draw){const sc=Math.min((sw-10)/im.naturalWidth,70/im.naturalHeight);ctx.drawImage(im,x+4,sy+10+(70-im.naturalHeight*sc),im.naturalWidth*sc,im.naturalHeight*sc)}
if(draw){ctx.strokeStyle="#111";ctx.lineWidth=1;ctx.beginPath();ctx.moveTo(x,sy+90);ctx.lineTo(x+sw,sy+90);ctx.stroke();ctx.fillStyle="#111";ctx.font="14px "+F;ctx.textAlign="left";ctx.fillText(nm,x,sy+108);ctx.fillStyle="#666";ctx.font="12px "+F;ctx.fillText("Signed "+dmy,x,sy+126)}
});
y=sy+140;
if(draw)QR.draw(ctx,"SR|"+s.no+"|"+code,M,y,110);
font(12,false);
if(draw){ctx.fillStyle="#555";ctx.textAlign="left";ctx.fillText("Scan to verify this invoice",M+124,y+40);ctx.font="bold 14px "+F;ctx.fillStyle="#111";ctx.fillText("Code: "+codeShow(code),M+124,y+62)}
y+=120;
font(11,false);y+=16;txt("Powered by ShopRoot",W/2,"center","#999");
y+=M-10;
return y;
}
const H=run(document.createElement("canvas").getContext("2d"),false);
const c=document.createElement("canvas");c.width=W*SC;c.height=H*SC;
const ctx=c.getContext("2d");ctx.scale(SC,SC);
ctx.fillStyle="#fff";ctx.fillRect(0,0,W,H);
ctx.strokeStyle="#E3C66E";ctx.lineWidth=3;ctx.strokeRect(10,10,W-20,H-20);
run(ctx,true);
return c;
}
const _dr=drawReceipt;
drawReceipt=function(s){return s.kind==="invoice"?drawInvoice(s):_dr(s)};
const _sr=screens.receipt;
screens.receipt=()=>{
let h=_sr();
const s=DB.get("sales",[]).find(x=>x.id===viewSale);
if(s&&s.kind==="invoice")h=h.replace("Send receipt (WhatsApp, email...)","Send invoice (WhatsApp, email...)").replace("Show receipt to customer","Show invoice").replace("Sale complete ✅","Invoice created ✅");
return h;
};

/* ---------- Finance: optional expenses (daily, monthly or yearly) ---------- */
const expenses=()=>DB.get("expenses",[]);
const saveExp=l=>DB.set("expenses",l);
fin.view="debts";
let exLv="day";
const KL={day:"Daily",month:"Monthly",year:"Yearly"};
const expKeyNow=lv=>lv==="day"?ymd(new Date()):lv==="month"?ymd(new Date()).slice(0,7):String(new Date().getFullYear());
function expMatch(e,lv,key){
if(lv==="day")return e.level==="day"&&e.date===key;
if(lv==="month")return(e.level==="day"||e.level==="month")&&e.date.slice(0,7)===key;
return e.date.slice(0,4)===key;
}
const expSum=(lv,key)=>sumOf(expenses().filter(e=>expMatch(e,lv,key)),e=>e.amount);
const _fh=financeHome;
financeHome=function(){
if(fin.page.startsWith("p:"))return _fh();
const seg=`<div class="seg"><button class="${fin.view!=="exp"?"on":""}" onclick="finView('debts')">Debts</button><button class="${fin.view==="exp"?"on":""}" onclick="finView('exp')">Expenses</button></div>`;
if(fin.view==="exp")return `<h1>💼 Finance</h1>`+seg+expensesPage();
return _fh().replace("<h1>💼 Finance</h1>","<h1>💼 Finance</h1>"+seg);
};
function finView(v){fin.view=v;fin.page="home";render()}
function setExLv(k){exLv=k;render()}
function expLabel(e){
if(e.level==="day")return fdate(e.date+"T00:00:00");
if(e.level==="month")return new Date(e.date+"T00:00:00").toLocaleDateString("en-NG",{month:"long",year:"numeric"});
return e.date.slice(0,4);
}
const fdate=iso=>{const d=new Date(iso),p=n=>String(n).padStart(2,"0");return p(d.getDate())+"/"+p(d.getMonth()+1)+"/"+d.getFullYear()};
function expensesPage(){
const list=expenses().filter(e=>e.level===exLv).sort((a,b)=>b.date.localeCompare(a.date)).slice(0,60);
return `<div class="kpi"><div class="kc"><span>📅 Today</span><b>${naira(expSum("day",expKeyNow("day")))}</b><span>daily expenses</span></div><div class="kc"><span>🗓️ This month</span><b>${naira(expSum("month",expKeyNow("month")))}</b><span>all expenses</span></div></div>
<div class="kpi"><div class="kc"><span>📆 This year</span><b>${naira(expSum("year",expKeyNow("year")))}</b><span>all expenses</span></div><div class="kc"><span>🧾 Entries</span><b>${expenses().length}</b><span>recorded</span></div></div>
<button class="btn green" onclick="expenseForm()">+ Add expense</button><div class="gap"></div>
<div class="seg">${["day","month","year"].map(k=>`<button class="${exLv===k?"on":""}" onclick="setExLv('${k}')">${KL[k]}</button>`).join("")}</div>
<div class="card">${list.length?list.map(e=>`<div class="exrow" onclick="delExpense('${e.id}')"><span><b>${esc(e.name)}</b>${e.note?" · "+esc(e.note):""}<br><span class="small">${expLabel(e)}</span></span><b>${naira(e.amount)}</b></div>`).join(""):`<p class="sub" style="margin:0">No ${KL[exLv].toLowerCase()} expenses yet. Expenses are optional.</p>`}</div>
<p class="small">Tap an entry to remove it if it was a mistake.</p>`;
}
function expenseForm(){
const used=[...new Set(expenses().map(e=>e.name))];
const starters=["Rent","Salary","Transport","Electricity","Internet","Packaging"];
const opts=[...new Set([...used,...starters])].slice(0,14).concat("Other");
const now=new Date(),lvl={day:"Daily",month:"Monthly",year:"Yearly"}[exLv];
sheet(`<h1>Add expense</h1><p class="sub">Optional. It appears in your settlements.</p>
<label>What is it for? (tap one)</label>${pills("ex_name",opts,"")}
<label>Amount (₦)</label><input id="ex_amt" type="number" inputmode="decimal" placeholder="e.g. 5000">
<label>This expense is (tap one)</label>${pills("ex_lv",["Daily","Monthly","Yearly"],lvl)}
<input id="ex_d" type="date" value="${ymd(now)}" style="display:${exLv==="day"?"block":"none"}">
<input id="ex_m" type="month" value="${ymd(now).slice(0,7)}" style="display:${exLv==="month"?"block":"none"}">
<input id="ex_y" type="number" min="2000" max="2100" value="${now.getFullYear()}" style="display:${exLv==="year"?"block":"none"}">
<label>Note <span class="small">optional</span></label><input id="ex_note" placeholder="e.g. paid to landlord">
<button class="btn green" onclick="saveExpense()">Save</button><div class="gap"></div><button class="btn ghost" onclick="closeSheet()">Cancel</button>`);
}
function saveExpense(){
const name=pillVal("ex_name"),amt=parseFloat($("#ex_amt").value),lv=({Daily:"day",Monthly:"month",Yearly:"year"})[$("#ex_lv").value]||"day";
if(!name)return toast("Please tap what it is for");
if(!(amt>0))return toast("Type an amount more than 0");
let date="";
if(lv==="day")date=$("#ex_d").value||ymd(new Date());
else if(lv==="month"){const m=$("#ex_m").value||ymd(new Date()).slice(0,7);date=m+"-01"}
else{const y=parseInt($("#ex_y").value)||new Date().getFullYear();date=y+"-01-01"}
const l=expenses();l.push({id:DB.id(),name,amount:amt,level:lv,date,note:$("#ex_note").value.trim()});saveExp(l);
exLv=lv;toast("Expense saved");render();
}
function delExpense(id){
const e=expenses().find(x=>x.id===id);
sheet(`<h1>Remove this expense?</h1><p class="sub">${esc(e.name)}: ${naira(e.amount)}</p><button class="btn red" onclick="doDelExpense('${id}')">Yes, remove</button><div class="gap"></div><button class="btn ghost" onclick="closeSheet()">Cancel</button>`);
}
function doDelExpense(id){saveExp(expenses().filter(x=>x.id!==id));toast("Removed");render()}

/* ---------- Settlement: daily, monthly and yearly (print, share or save) ---------- */
const settlements=()=>DB.get("settlements",[]);
let st={kind:"day",key:""};
const keyOf=(k,d)=>k==="day"?ymd(d):k==="month"?ymd(d).slice(0,7):String(d.getFullYear());
function periodLabel(k,key){
if(k==="day")return new Date(key+"T00:00:00").toLocaleDateString("en-NG",{weekday:"long",day:"numeric",month:"long",year:"numeric"});
if(k==="month")return new Date(key+"-01T00:00:00").toLocaleDateString("en-NG",{month:"long",year:"numeric"});
return "Year "+key;
}
function settleData(kind,key){
const sales=DB.get("sales",[]).filter(s=>{const d=ymd(new Date(s.date));return kind==="day"?d===key:d.startsWith(key)});
const m={cash:0,pos:0,transfer:0};let credit=0;
sales.forEach(s=>{if(s.kind==="invoice"){if(s.method&&m[s.method]!=null)m[s.method]+=s.paid||0;credit+=s.balance||0}else if(m[s.pay]!=null)m[s.pay]+=s.total});
const it={};
sales.forEach(s=>s.lines.forEach(l=>{const a=it[l.name]||(it[l.name]={name:l.name,qty:0,amt:0});a.qty+=l.qty;a.amt+=l.price*l.qty-(l.disc||0)}));
const by={};
if(kind!=="day")sales.forEach(s=>{const d=ymd(new Date(s.date)),k=kind==="month"?d:d.slice(0,7);by[k]=(by[k]||0)+s.total});
const exps=expenses().filter(e=>expMatch(e,kind,key)),eg={};
exps.forEach(e=>{eg[e.name]=(eg[e.name]||0)+e.amount});
const total=sumOf(sales,s=>s.total),cost=sumOf(sales,saleCostNow),expTotal=sumOf(exps,e=>e.amount);
const rec=settlements().find(r=>r.kind===kind&&r.key===key)||null;
return{kind,key,label:periodLabel(kind,key),count:sales.length,total,discount:sumOf(sales,s=>s.discount||0),m,credit,items:Object.values(it).sort((a,b)=>b.amt-a.amt),by,exp:Object.keys(eg).map(n=>({name:n,amount:eg[n]})),expTotal,profit:Math.round((total-cost)*100)/100,net:Math.round((total-cost-expTotal)*100)/100,rec};
}
function openSettle(k){st.kind=k||"day";st.key=keyOf(st.kind,new Date());go("settle")}
function setStKind(k){st.kind=k;st.key=keyOf(k,new Date());render()}
function setStKey(v){if(!v)return;st.key=v;render()}
function settleImage(){const D=settleData(st.kind,st.key);showImage(drawSettlement(D).toDataURL("image/png"),"settlement-"+st.kind+"-"+st.key)}
function settleNow(){
const D=settleData(st.kind,st.key),el=$("#st_counted"),cs=el?el.value.trim():"";
const counted=cs===""?null:parseFloat(cs);
if(cs!==""&&!(counted>=0))return toast("Type the cash you counted");
const l=settlements().filter(r=>!(r.kind===st.kind&&r.key===st.key));
l.push({id:DB.id(),kind:st.kind,key:st.key,at:new Date().toISOString(),counted,note:($("#st_note")?$("#st_note").value.trim():""),total:D.total,count:D.count});
DB.set("settlements",l);toast(KL[st.kind]+" settlement saved");render();
}
screens.settle=()=>{
if(!st.key)st.key=keyOf(st.kind,new Date());
const D=settleData(st.kind,st.key),own_=isOwner();
const inp=st.kind==="day"?`<input type="date" value="${st.key}" onchange="setStKey(this.value)">`:st.kind==="month"?`<input type="month" value="${st.key}" onchange="setStKey(this.value)">`:`<input type="number" min="2000" max="2100" value="${st.key}" onchange="setStKey(this.value)">`;
const past=settlements().slice().sort((a,b)=>b.at.localeCompare(a.at)).slice(0,12);
return `<button class="btn sm ghost" onclick="go('hist')">← Back to History</button><div class="gap"></div><h1>✅ Settlement</h1>
<div class="seg">${["day","month","year"].map(k=>`<button class="${st.kind===k?"on":""}" onclick="setStKind('${k}')">${KL[k]}</button>`).join("")}</div>
${inp}
<div class="hero" style="margin-top:4px"><div class="hl"><span>${esc(D.label)}</span><b>${naira(D.total)}</b><small>${D.count} sale${D.count===1?"":"s"} · discounts ${naira(D.discount)}</small></div><div class="hr"><i>${D.rec?"Settled ✓":"Open"}</i></div></div>
<div class="card"><b>Money received</b><div class="it"><span>Cash</span><b>${naira(D.m.cash)}</b></div><div class="it"><span>POS</span><b>${naira(D.m.pos)}</b></div><div class="it"><span>Transfer</span><b>${naira(D.m.transfer)}</b></div><div class="it" style="margin:0"><span>Not paid yet (credit)</span><b style="color:${D.credit>0?"var(--red)":"inherit"}">${naira(D.credit)}</b></div></div>
${own_?`<div class="card"><b>Result (only you see this)</b><div class="it"><span>Gross profit</span><b>${money(D.profit)}</b></div><div class="it"><span>Expenses</span><b>-${naira(D.expTotal)}</b></div><div class="it" style="margin:0"><span>Net profit</span><b style="color:${D.net>=0?"var(--green)":"var(--red)"}">${money(D.net)}</b></div></div>`:""}
${st.kind==="day"?`<div class="card"><b>Close the day</b><label>Cash you counted (₦) <span class="small">optional</span></label><input id="st_counted" type="number" inputmode="decimal" value="${D.rec&&D.rec.counted!=null?D.rec.counted:""}" placeholder="Expected ${D.m.cash}"><label>Note <span class="small">optional</span></label><input id="st_note" value="${esc(D.rec?D.rec.note||"":"")}" placeholder="e.g. all good"></div>`:`<div class="card"><label>Note <span class="small">optional</span></label><input id="st_note" value="${esc(D.rec?D.rec.note||"":"")}" placeholder="e.g. checked with accountant"></div>`}
<button class="btn green" onclick="settleNow()">${D.rec?"Save settlement again":"Settle this "+({day:"day",month:"month",year:"year"})[st.kind]}</button><div class="gap"></div>
<button class="btn" onclick="settleImage()">🖨️ Print, share or save</button><div class="gap"></div>
${past.length?`<h1 style="font-size:20px">Past settlements</h1><div class="card">${past.map(r=>`<div class="it" onclick="st.kind='${r.kind}';st.key='${r.key}';render()"><span><b>${KL[r.kind]}</b> · ${esc(periodLabel(r.kind,r.key))}<br><span class="small">Settled ${fdate(r.at)}</span></span><b>${naira(r.total)}</b></div>`).join("")}</div>`:""}`;
};
function drawSettlement(D){
const W=600,M=32,SC=2,F="Arial,Helvetica,sans-serif",own_=isOwner(),GOLD="#B98410";
function run(ctx,draw){
let y=M;
const font=(sz,b)=>{ctx.font=(b?"bold ":"")+sz+"px "+F};
const txt=(t,x,al,col)=>{if(!draw)return;ctx.textAlign=al||"left";ctx.fillStyle=col||"#111";ctx.fillText(t,x,y)};
const lr=(l,r,b,col)=>{y+=24;font(15,b);txt(l,M);txt(r,W-M,"right",col)};
const sec=t=>{y+=18;if(draw){ctx.fillStyle=GOLD;ctx.fillRect(M,y,W-2*M,2)}y+=26;font(16,true);txt(t,M,"left","#8A5E0B")};
font(26,true);y+=26;txt(shop(),W/2,"center");
font(18,true);y+=30;txt(KL[D.kind].toUpperCase()+" SETTLEMENT",W/2,"center",GOLD);
font(15,false);y+=24;txt(D.label,W/2,"center","#333");
font(12,false);y+=20;txt("Prepared "+new Date().toLocaleString("en-NG",{day:"2-digit",month:"short",year:"numeric",hour:"2-digit",minute:"2-digit"}),W/2,"center","#777");
sec("SALES");
lr("Total sales",naira(D.total),true);lr("Number of sales",String(D.count));lr("Discounts given",naira(D.discount));lr("Average sale",naira(D.count?D.total/D.count:0));
sec("MONEY RECEIVED");
lr("Cash",naira(D.m.cash));lr("POS",naira(D.m.pos));lr("Transfer",naira(D.m.transfer));
lr("Not paid yet (credit)",naira(D.credit),false,D.credit>0?"#B91C1C":"#111");
if(D.kind==="day"){
sec("CASH CHECK");
lr("Cash expected",naira(D.m.cash));
if(D.rec&&D.rec.counted!=null){const diff=D.rec.counted-D.m.cash;lr("Cash counted",naira(D.rec.counted));lr("Difference",(diff>=0?"+":"-")+naira(Math.abs(diff)),true,diff===0?"#15803d":"#B91C1C")}
else lr("Cash counted","____________");
}else{
sec(D.kind==="month"?"BY DAY":"BY MONTH");
const keys=Object.keys(D.by).sort();
if(!keys.length)lr("No sales","");
keys.forEach(k=>lr(D.kind==="month"?fdate(k+"T00:00:00"):new Date(k+"-01T00:00:00").toLocaleDateString("en-NG",{month:"long"}),naira(D.by[k])));
}
sec("ITEMS SOLD");
if(!D.items.length)lr("Nothing sold","");
D.items.slice(0,30).forEach(i=>lr((i.name.length>28?i.name.slice(0,27)+"…":i.name),i.qty+" · "+naira(i.amt)));
if(D.items.length>30)lr("and "+(D.items.length-30)+" more items","");
if(own_){
sec("EXPENSES");
if(!D.exp.length)lr("None recorded","");
D.exp.forEach(e=>lr(e.name,naira(e.amount)));
lr("Total expenses",naira(D.expTotal),true);
sec("RESULT");
lr("Gross profit",money(D.profit));lr("Expenses","-"+naira(D.expTotal));lr("Net profit",money(D.net),true,D.net>=0?"#15803d":"#B91C1C");
}
y+=46;
if(draw){ctx.strokeStyle="#111";ctx.lineWidth=1;ctx.beginPath();ctx.moveTo(M,y);ctx.lineTo(M+200,y);ctx.moveTo(W-M-200,y);ctx.lineTo(W-M,y);ctx.stroke()}
font(12,false);y+=18;txt("Prepared by",M,"left","#555");txt("Checked by",W-M-200,"left","#555");
y+=34;font(11,false);txt("Powered by ShopRoot",W/2,"center","#999");
y+=M-8;
return y;
}
const H=run(document.createElement("canvas").getContext("2d"),false);
const c=document.createElement("canvas");c.width=W*SC;c.height=H*SC;
const ctx=c.getContext("2d");ctx.scale(SC,SC);
ctx.fillStyle="#fff";ctx.fillRect(0,0,W,H);
ctx.strokeStyle="#E3C66E";ctx.lineWidth=3;ctx.strokeRect(8,8,W-16,H-16);
run(ctx,true);
return c;
}
const _hist0=screens.hist;
screens.hist=()=>_hist0().replace("<h1>History</h1>",`<h1>History</h1><button class="btn green" onclick="openSettle()">✅ Settle the day</button><div class="gap"></div>`);

/* ---------- Wording: Inventory ---------- */
function showAlerts(){
const low=items().filter(isLow),rem=isOwner()?remindItems():[];
let h=`<h1>Alerts</h1>`;
if(!low.length&&!rem.length)h+=`<div class="card"><p class="sub" style="margin:0">All clear. Nothing needs your attention. ✓</p></div>`;
if(rem.length)h+=`<div class="card"><b>⏰ Payments</b>${rem.map(p=>`<div class="it" onclick="closeSheet();finGo('p:${p.id}','${p.kind}');go('fin')"><span>${LK[p.kind].icon} <b>${esc(p.name)}</b><br><span class="small" style="color:${dueColor(p)};font-weight:700">${dueText(p)} · ${p.kind==="owe"?"pay":"collect"}</span></span><b>${naira(balOf(p))}</b></div>`).join("")}</div>`;
if(low.length)h+=`<div class="card"><b>⚠️ Running low</b>${low.map(i=>`<div class="it"><span>${esc(i.name)}</span><span class="small">${fmt(i,i.stock)} left</span></div>`).join("")}<button class="btn sm ghost" onclick="closeSheet();go('product')">Open Inventory</button></div>`;
sheet(h+`<button class="btn ghost" onclick="closeSheet()">Close</button>`);
}
function vaultMain(){
const its=items(),miss=its.filter(i=>!hasCost(i));
return `<h1>🔐 Vault</h1>`+(hasPin()?`<button class="btn sm ghost" onclick="lockNow()">Lock vault now</button><div class="gap"></div>`:"")+kpiRow()+
(miss.length?`<div class="card" style="border:2px solid #f59e0b;background:#fffbeb"><b>⚠️ ${miss.length} product${miss.length>1?"s have":" has"} no buying price</b><p class="sub" style="margin:0">Profit is too high until you add what you paid. Scroll down to add them.</p></div>`:"")+
`<h1 style="font-size:22px">Buying prices</h1><p class="sub">What you paid for each product. Only you can see this.</p>`+
(its.length?priceRows(its):`<div class="card"><p class="sub" style="margin:0">No products yet. Add products in Inventory first.</p></div>`)+
(hasPin()?`<div class="g2"><button class="btn sm ghost" onclick="changePin()">Change PIN</button><button class="btn sm ghost" onclick="turnOffPin()">Turn off PIN</button></div>`:`<div class="card"><b>🔓 No PIN set</b><p class="sub" style="margin:0 0 10px">Anyone using this phone can open the Vault and Finance. Set a PIN to protect them.</p><button class="btn sm green" onclick="startPin()">Set a PIN</button></div>`);
}
showWelcome();
