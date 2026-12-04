document.head.insertAdjacentHTML("beforeend",`<style>
.bell,.gear{width:42px;height:42px}
#lock,#plans{position:fixed;top:0;left:0;right:0;bottom:0;overflow:auto;display:flex;justify-content:center;padding:18px;background:radial-gradient(900px 500px at 50% 0%,#F8E3A0,#E6BD4B 55%,#C8921A)}
#lock{z-index:85;align-items:center}
#plans{z-index:88;align-items:flex-start}
#adscreen{position:fixed;top:0;left:0;right:0;bottom:0;z-index:95;background:#1B1407;display:flex;align-items:center;justify-content:center;padding:20px}
.adbox{width:100%;max-width:420px;text-align:center;color:#F8E3A0}
.adbox h1{color:#F8E3A0}
.adbox .sub,.adbox .small{color:#d8c88f}
.adt{font-size:64px;font-weight:800;margin:14px 0}
.adbar{height:12px;border-radius:6px;background:#eadcb0;overflow:hidden;margin:10px 0 6px}
.adbar i{display:block;height:100%;background:linear-gradient(90deg,#E6BD4B,#C8921A)}
.planchip{display:flex;justify-content:space-between;align-items:center;gap:10px;background:#FFFBF0;border:1px solid rgba(200,146,26,.4);border-radius:16px;padding:10px 14px;margin-bottom:12px;font-weight:700;font-size:14px;box-shadow:0 3px 10px rgba(138,94,11,.15)}
.planchip b{color:#8A5E0B;white-space:nowrap}
.plist{margin:6px 0 0;padding-left:18px;line-height:1.6}
.pwrap{width:100%;max-width:440px}
</style>`);

/* ---------- Plans: Free (48 hours, then ads) and Premium ($0.99 a month or a year) ---------- */
const PRICE_MONTH="$0.99",PRICE_YEAR="$9.99",FREE_HOURS=48,WARN_HOURS=30,LAST_WARN_HOURS=45,ADS_PER_DAY=5;
const AD_SECONDS=()=>window.__AD_SECONDS||15;
const HOUR=36e5;
const BIZ_KEYS=["items","products","sales","moves","ledger","expenses","settlements","lastbackup"];
const planRaw=()=>Object.assign({tier:"free",plan:null,end:null,everPaid:false,freeStart:null,adDay:"",ads:0,w30:false,wLast:false},DB.get("plan",{}));
const savePlan=p=>DB.set("plan",p);
const isPremium=()=>{const p=planRaw();return p.tier==="premium"&&!!p.end&&new Date(p.end)>new Date()};
const isFree=()=>!planRaw().everPaid;
const isLapsed=()=>planRaw().everPaid&&!isPremium();
const writeLocked=()=>isLapsed();
const todayKey=()=>ymd(new Date());
const adsToday=()=>{const p=planRaw();return p.adDay===todayKey()?p.ads:0};
const freeHoursUsed=()=>(Date.now()-new Date(planRaw().freeStart))/HOUR;
const hoursLeft=()=>Math.max(0,Math.ceil(FREE_HOURS-freeHoursUsed()));
function planInit(){const p=planRaw();if(!p.freeStart){p.freeStart=new Date().toISOString();savePlan(p)}}
function activatePremium(plan){
const p=planRaw(),now=new Date();
const base=isPremium()?new Date(p.end):now,end=new Date(base);
if(plan==="year")end.setFullYear(end.getFullYear()+1);else end.setMonth(end.getMonth()+1);
p.tier="premium";p.plan=plan;p.end=end.toISOString();p.everPaid=true;savePlan(p);
hideGate();planTick();render();
}
function wipeData(){BIZ_KEYS.forEach(k=>localStorage.removeItem("sr_"+k))}
function newFreeWindow(){const p=planRaw();p.freeStart=new Date().toISOString();p.w30=false;p.wLast=false;p.ads=0;p.adDay="";savePlan(p)}

/* ---------- The 48 hour free window, reminders and the daily ads ---------- */
function hideGate(){const o=document.getElementById("lock");if(o)o.remove()}
function showGate(){
let o=document.getElementById("lock");
if(!o){o=document.createElement("div");o.id="lock";document.body.appendChild(o)}
const n=adsToday();
o.innerHTML=`<div class="wpanel"><h1>⏳ Free time ended</h1><p class="sub">Your first ${FREE_HOURS} free hours are over. To keep your shop data, watch ${ADS_PER_DAY} short ads today, or upgrade to Premium.</p>
<div class="adbar"><i style="width:${Math.min(100,n/ADS_PER_DAY*100)}%"></i></div><p class="small">${n} of ${ADS_PER_DAY} ads watched today</p>
<button class="btn green" onclick="watchAd()">▶️ Watch an ad (${Math.min(n+1,ADS_PER_DAY)} of ${ADS_PER_DAY})</button><div class="gap"></div>
<button class="btn" onclick="showPlans()">⭐ Upgrade to Premium</button><div class="gap"></div>
<button class="btn sm redline" onclick="confirmFresh()">Start fresh (erase my data)</button></div>`;
}
function confirmFresh(){
const o=document.getElementById("lock");if(!o)return;
o.innerHTML=`<div class="wpanel"><h1>Erase your data?</h1><p class="sub">All your products, sales, debts, expenses and settlements will be erased. This cannot be undone. A new free ${FREE_HOURS} hours will start.</p><button class="btn red" onclick="doFresh()">Yes, erase everything</button><div class="gap"></div><button class="btn ghost" onclick="showGate()">Cancel</button></div>`;
}
function doFresh(){wipeData();newFreeWindow();hideGate();toast("Started fresh");render()}
function remindSheet(h){
sheet(`<h1>⏳ ${h} hour${h===1?"":"s"} left</h1><p class="sub">In ${h} hour${h===1?"":"s"} your free data restarts from the beginning. Upgrade to Premium and everything is saved.</p><button class="btn green" onclick="closeSheet();showPlans()">⭐ See Premium</button><div class="gap"></div><button class="btn ghost" onclick="closeSheet()">Later</button>`);
}
function planTick(){
if(!isFree()){hideGate();return}
const p=planRaw(),h=freeHoursUsed();
if(h>=FREE_HOURS){if(adsToday()>=ADS_PER_DAY)hideGate();else showGate();return}
hideGate();
if(h>=LAST_WARN_HOURS&&!p.wLast){p.wLast=true;p.w30=true;savePlan(p);remindSheet(Math.max(1,Math.ceil(FREE_HOURS-h)))}
else if(h>=WARN_HOURS&&!p.w30){p.w30=true;savePlan(p);remindSheet(Math.ceil(FREE_HOURS-h))}
}
/* Placeholder ad screen. Replace with a real rewarded ad when an ad network is connected. */
function watchAd(){
if(document.getElementById("adscreen"))return;
const o=document.createElement("div");o.id="adscreen";
let s=AD_SECONDS();
o.innerHTML=`<div class="adbox"><p class="small">Sponsored · sample ad</p><h1>Your ad plays here</h1><div class="adt" id="ad_t">${s}</div><p class="sub">Please wait. The ad is nearly done.</p><button class="btn" id="ad_b" disabled>Please wait...</button></div>`;
document.body.appendChild(o);
const iv=setInterval(()=>{
s--;const t=document.getElementById("ad_t");if(t)t.textContent=Math.max(0,s);
if(s<=0){clearInterval(iv);const b=document.getElementById("ad_b");if(b){b.disabled=false;b.textContent="Done ✓ Count this ad";b.onclick=adDone}}
},1000);
}
function adDone(){
const o=document.getElementById("adscreen");if(o)o.remove();
const p=planRaw();
if(p.adDay!==todayKey()){p.adDay=todayKey();p.ads=0}
p.ads++;savePlan(p);
toast(p.ads>=ADS_PER_DAY?"Done. Your data is kept for today ✓":"Ad "+p.ads+" of "+ADS_PER_DAY);
planTick();render();
}

/* ---------- Plans screen ---------- */
function showPlans(msg){
const old=document.getElementById("plans");if(old)old.remove();
const o=document.createElement("div");o.id="plans";
const st=isPremium()?`<div class="card"><b>⭐ You are Premium</b><p class="sub" style="margin:0">Until ${fdate(planRaw().end)}. Renew any time.</p></div>`:isLapsed()?`<div class="card"><b>🔒 Premium ended</b><p class="sub" style="margin:0">You can still see all your old records. New sales and records are not saved until you renew.</p></div>`:"";
o.innerHTML=`<div class="pwrap"><h1>⭐ ShopRoot Premium</h1>${msg?`<div class="card" style="border:2px solid #E3A21A"><b>${esc(msg)}</b></div>`:""}${st}
<div class="card"><b>🆓 Free</b><ul class="plist"><li>Your data is kept for ${FREE_HOURS} hours</li><li>After that, watch ${ADS_PER_DAY} ads a day to keep it</li><li>No backup to Google Drive or email</li></ul></div>
<div class="card" style="border:2px solid #C8921A"><b>⭐ Premium</b><ul class="plist"><li>Your data is always saved</li><li>Backup to Google Drive and email</li><li>No ads</li><li>If you stop paying, your old records stay and you can still view them. New records are not saved.</li></ul></div>
<button class="btn green" onclick="startCheckout('month')">${PRICE_MONTH} per month</button><div class="gap"></div>
<button class="btn" onclick="startCheckout('year')">${PRICE_YEAR} per year · best value</button><div class="gap"></div>
<button class="btn ghost" onclick="document.getElementById('plans').remove()">Close</button><div class="gap"></div></div>`;
document.body.appendChild(o);
}
function startCheckout(plan){
/* Connect your payment provider here. After payment is confirmed, call activatePremium(plan). */
const o=document.getElementById("plans");if(!o)return;
o.innerHTML=`<div class="pwrap"><h1>⭐ Premium</h1><div class="card"><b>Payments are being connected</b><p class="sub" style="margin:0">Premium cannot be bought yet. Please check again soon. Your data stays safe in the meantime.</p></div><button class="btn ghost" onclick="showPlans()">Back</button></div>`;
}

/* ---------- What Premium unlocks ---------- */
const _bs=backupShare,_bv=backupSave,_bd=backupDue,_bc=backupCard;
backupShare=function(k){if(!isPremium())return showPlans("Backup to Google Drive or email is a Premium feature.");return _bs(k)};
backupSave=function(){if(!isPremium())return showPlans("Backup is a Premium feature.");return _bv()};
backupDue=function(){return isPremium()&&_bd()};
backupCard=function(){
if(isPremium())return _bc();
return `<div class="card"><b>☁️ Backup</b><p class="sub">Back up to Google Drive or email is a Premium feature. Free shops keep their data on this phone only.</p><button class="btn green" onclick="showPlans()">⭐ See Premium</button><p class="small">Have an old backup file? Use <b>Restore</b> on the sign-in screen when you install the app on a new phone.</p></div>`;
};
["openPay","invoiceForm","productSheet","moveForm","expenseForm","personForm","entryForm","confirmDelete"].forEach(n=>{
const f=window[n];
if(typeof f!=="function")return;
window[n]=function(...a){
if(writeLocked()){showPlans("Your Premium ended. Renew to save new sales and records.");return}
return f.apply(this,a);
};
});

/* ---------- Dashboard: plan line and printer button ---------- */
function planChip(){
const p=planRaw();
let t,c="Upgrade";
if(isPremium()){t="⭐ Premium · until "+fdate(p.end);c="Details"}
else if(isLapsed()){t="🔒 Premium ended · view only";c="Renew"}
else if(freeHoursUsed()<FREE_HOURS){t="🆓 Free · data resets in "+hoursLeft()+"h"}
else{t="🆓 Free · ads today "+adsToday()+"/"+ADS_PER_DAY}
return `<div class="planchip" onclick="showPlans()"><span>${t}</span><b>${c} ›</b></div>`;
}
const _dash2=screens.dash;
screens.dash=()=>planChip()+_dash2();
let prnSheet=false;
function openPrinter(){sheet(printerCard()+`<div class="gap"></div><button class="btn ghost" onclick="closeSheet()">Close</button>`);prnSheet=true}
const _sheet=sheet;sheet=function(h){prnSheet=false;_sheet(h)};
const _closeSheet=closeSheet;closeSheet=function(){prnSheet=false;_closeSheet()};
const _setPrn=setPrn;setPrn=function(k,v){_setPrn(k,v);if(prnSheet)openPrinter()};
const _btPair=btPair;btPair=async function(){await _btPair();if(prnSheet)openPrinter()};
const _bell=document.getElementById("bell");
if(_bell)_bell.insertAdjacentHTML("beforebegin",`<button class="bell" id="prnBtn" onclick="openPrinter()" aria-label="Printer">${IC('<path d="M6 9V3h12v6"/><rect x="6" y="14" width="12" height="7" rx="1"/><path d="M6 18H4a2 2 0 0 1-2-2v-5a2 2 0 0 1 2-2h16a2 2 0 0 1 2 2v5a2 2 0 0 1-2 2h-2"/>')}</button>`);

/* ---------- Settings: your plan (and hidden test controls) ---------- */
let devTaps=0,devOpen=false;
function planTap(){devTaps++;if(devTaps>=7){devOpen=!devOpen;devTaps=0;render()}}
function devSet(k){
const p=planRaw();
if(k==="month"||k==="year"){activatePremium(k);return}
if(k==="expire"){p.tier="premium";p.everPaid=true;p.end=new Date(Date.now()-864e5).toISOString();savePlan(p);planTick();render();return}
if(k==="ad"){adDone();return}
p.tier="free";p.plan=null;p.end=null;p.everPaid=false;p.w30=false;p.wLast=false;p.ads=0;p.adDay="";
p.freeStart=new Date(Date.now()-(k==="fresh"?0:+k)*HOUR).toISOString();
savePlan(p);planTick();render();
}
function planCard(){
const p=planRaw();
const status=isPremium()?"⭐ Premium until "+fdate(p.end)+" ("+(p.plan==="year"?"yearly":"monthly")+")":isLapsed()?"🔒 Premium ended on "+fdate(p.end)+". Old records can be viewed. New records are not saved.":freeHoursUsed()<FREE_HOURS?"🆓 Free · your data resets in "+hoursLeft()+" hours":"🆓 Free · ads today "+adsToday()+" of "+ADS_PER_DAY;
return `<div class="card"><b onclick="planTap()">⭐ Your plan</b><p class="sub">${status}</p><button class="btn sm green" onclick="showPlans()">${isPremium()?"Plan details":"See Premium"}</button>${devOpen?`<p class="small" style="margin:12px 0 6px"><b>Test controls (remove before launch)</b></p><div class="g2"><button class="btn sm ghost" onclick="devSet('month')">Premium month</button><button class="btn sm ghost" onclick="devSet('year')">Premium year</button><button class="btn sm ghost" onclick="devSet('expire')">Expire premium</button><button class="btn sm ghost" onclick="devSet('fresh')">New free</button><button class="btn sm ghost" onclick="devSet('30.1')">Free 30h used</button><button class="btn sm ghost" onclick="devSet('45.5')">Free 45h used</button><button class="btn sm ghost" onclick="devSet('49')">Free 49h used</button><button class="btn sm ghost" onclick="devSet('ad')">Add 1 ad</button></div>`:""}</div>`;
}
const _st2=screens.settings;
screens.settings=()=>{const b=_st2();return isOwner()?planCard()+b:b};

planInit();
planTick();
setInterval(planTick,60000);
document.addEventListener("visibilitychange",()=>{if(!document.hidden)planTick()});
