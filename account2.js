document.head.insertAdjacentHTML("beforeend",`<style>#recaptcha-box{margin-top:6px}</style>`);
/* ---------- Online account screens, plan sync, cloud backup and payment steps ---------- */
const cloudOn=()=>!!(window.Cloud&&Cloud.enabled);
const cloudUser=()=>cloudOn()?Cloud.user:null;
function cloudErr(e){
const c=(e&&e.code)||"",m=(e&&e.message)||"";
const map={"auth/invalid-email":"That email address is not valid.","auth/missing-password":"Please type your password.","auth/user-not-found":"No account with this email. Tap Create an account.","auth/wrong-password":"Wrong password. Try again or tap Forgot password.","auth/invalid-credential":"Wrong email or password.","auth/email-already-in-use":"This email already has an account. Tap Sign in.","auth/weak-password":"Use a password with at least 6 characters.","auth/too-many-requests":"Too many tries. Please wait a few minutes.","auth/network-request-failed":"No internet. Please try again when you are online.","auth/invalid-phone-number":"That phone number is not valid.","auth/invalid-verification-code":"Wrong code. Try again.","auth/code-expired":"The code expired. Send a new one.","auth/captcha-check-failed":"Could not check that you are not a robot. Try again.","auth/operation-not-allowed":"This sign-in method is not switched on yet.","auth/unauthorized-domain":"This website address is not allowed in Firebase yet."};
if(map[c])return map[c];
if(c==="permission-denied"||/permission/i.test(m))return "Not allowed. Cloud backup needs an active Premium plan.";
if(m==="too-big")return "Your backup is too big for the cloud. Remove some photos and try again.";
if(/network|offline|Failed to fetch|import/i.test(m))return "No internet. Please try again when you are online.";
return "Something went wrong"+(c?" ("+c+")":"")+". Please try again.";
}

/* ----- sign in or create an account ----- */
let ciCreate=false,ciTab="email",ciStep=1,ciVals={email:"",name:"",phone:""},ciBusy=false;
function showSignInCloud(next){
const old=document.getElementById("signin");if(old)old.remove();
const o=document.createElement("div");o.id="signin";o._next=next||(()=>{});
document.body.appendChild(o);
ciTab="email";ciStep=1;ciCreate=!account();
drawSignIn();
}
function ciKeep(){
const g=id=>{const e=document.getElementById(id);return e?e.value:null};
const a=g("ci_email");if(a!==null)ciVals.email=a;
const n=g("ci_name");if(n!==null)ciVals.name=n;
const p=g("ci_phone");if(p!==null)ciVals.phone=p;
}
function drawSignIn(){
const o=document.getElementById("signin");if(!o)return;
const tabs=Cloud.phone?`<div class="seg"><button class="${ciTab==="email"?"on":""}" onclick="ciSetTab('email')">Email</button><button class="${ciTab==="phone"?"on":""}" onclick="ciSetTab('phone')">Phone</button></div>`:"";
let body;
if(ciTab==="email"){
body=`<label>Email address</label><input id="ci_email" type="email" inputmode="email" autocomplete="email" placeholder="you@example.com" value="${esc(ciVals.email)}">
<label>Password</label><input id="ci_pass" type="password" autocomplete="${ciCreate?"new-password":"current-password"}" placeholder="${ciCreate?"At least 6 characters":"Your password"}">
${ciCreate?`<label>Your name <span class="small">optional</span></label><input id="ci_name" value="${esc(ciVals.name)}" placeholder="e.g. Kemi">`:""}
<button class="btn green" onclick="ciGo()">${ciCreate?"Create account":"Sign in"}</button><div class="gap"></div>
<div class="g2"><button class="btn sm ghost" onclick="ciToggle()">${ciCreate?"I have an account":"Create an account"}</button>${ciCreate?"<span></span>":`<button class="btn sm ghost" onclick="ciForgot()">Forgot password?</button>`}</div>`;
}else if(ciStep===1){
body=`<label>Phone number</label><input id="ci_phone" type="tel" inputmode="tel" placeholder="0803 000 0000" value="${esc(ciVals.phone)}"><button class="btn green" onclick="ciPhoneSend()">Send me a code</button>`;
}else{
body=`<p class="sub">We sent a code by SMS to ${esc(ciVals.phone)}.</p><label>6-digit code</label><input id="ci_code" inputmode="numeric" maxlength="6" placeholder="123456"><button class="btn green" onclick="ciPhoneVerify()">Verify and continue</button><div class="gap"></div><button class="btn sm ghost" onclick="ciStep=1;drawSignIn()">Change number</button>`;
}
o.innerHTML=`<div class="wpanel"><h1>${ciCreate&&ciTab==="email"?"Create your account":"Sign in"} 👋</h1><p class="sub">Your account keeps your shop safe and lets you use ShopRoot on a new phone.</p>${tabs}${body}<div class="gap"></div>
<label class="btn ghost" style="display:flex;align-items:center;justify-content:center;margin:0">📥 I have a backup file. Restore it<input type="file" accept=".txt,.json,text/plain,application/json" style="display:none" onchange="restoreFile(this,true)"></label><div class="gap"></div>
<button class="btn sm ghost" onclick="siSkip()">Not now</button><div id="recaptcha-box"></div></div>`;
}
function ciSetTab(t){ciKeep();ciTab=t;ciStep=1;drawSignIn()}
function ciToggle(){ciKeep();ciCreate=!ciCreate;drawSignIn()}
async function ciGo(){
if(ciBusy)return;
const email=document.getElementById("ci_email").value.trim(),pass=document.getElementById("ci_pass").value;
ciKeep();
if(!isEmail(email))return toast("Please type a valid email address");
if(pass.length<6)return toast("Your password needs at least 6 characters");
ciBusy=true;toast("Please wait...");
try{
const nm=ciCreate?(document.getElementById("ci_name").value.trim()):"";
const u=ciCreate?await Cloud.signUp(email.toLowerCase(),pass):await Cloud.signIn(email.toLowerCase(),pass);
ciBusy=false;await afterCloud(u,nm,ciCreate);
}catch(e){ciBusy=false;toast(cloudErr(e))}
}
async function ciForgot(){
const email=document.getElementById("ci_email").value.trim();
if(!isEmail(email))return toast("Type your email first, then tap Forgot password");
try{await Cloud.reset(email.toLowerCase());toast("We sent a reset link to your email")}catch(e){toast(cloudErr(e))}
}
async function ciPhoneSend(){
if(ciBusy)return;
const ph=normPhone(document.getElementById("ci_phone").value);
if(!ph)return toast("Please type a valid phone number, for example 0803 000 0000");
ciVals.phone=ph;ciBusy=true;toast("Sending code...");
try{await Cloud.phoneStart(ph);ciBusy=false;ciStep=2;drawSignIn();toast("Code sent")}catch(e){ciBusy=false;toast(cloudErr(e))}
}
async function ciPhoneVerify(){
if(ciBusy)return;
const code=document.getElementById("ci_code").value.trim();
if(code.length<6)return toast("Type the 6-digit code");
ciBusy=true;
try{const u=await Cloud.phoneConfirm(code);ciBusy=false;await afterCloud(u,"",false)}catch(e){ciBusy=false;toast(cloudErr(e))}
}
async function afterCloud(u,name,created){
const old=account()||{};
DB.set("account",{type:u.email?"email":"phone",id:u.email||u.phone,uid:u.uid,name:name||old.name||"",at:new Date().toISOString(),cloud:true});
DB.set("signinSkipped",false);
try{await Cloud.profileInit({email:u.email||null,phone:u.phone||null,name:name||old.name||"",shop:shop(),biz:DB.get("biz",null)})}catch(e){}
const o=document.getElementById("signin"),n=o&&o._next;if(o)o.remove();
toast(created?"Account created. Check your email to verify it.":"Signed in");
await syncPlan();
if(n)n();
render();
offerCloudRestore();
}
const _ssi=showSignIn;
showSignIn=function(next){return cloudOn()?showSignInCloud(next):_ssi(next)};

/* ----- account card ----- */
const _acc=accountCard;
accountCard=function(){
if(!cloudOn())return _acc();
const u=cloudUser(),a=account();
if(u)return `<div class="card"><b>👤 Online account</b><p class="acc">${u.email?"✉️ "+esc(u.email):"📱 "+esc(u.phone)}</p><p class="small" style="margin:0 0 8px">${u.email?(u.verified?"Email verified ✓":"Email not verified yet."):"Phone verified ✓"}</p><div class="g2">${u.email&&!u.verified?`<button class="btn sm ghost" onclick="resendVerify()">Send verify email</button>`:`<button class="btn sm ghost" onclick="checkPlan()">🔄 Check my plan</button>`}<button class="btn sm ghost" onclick="signOutCloud()">Sign out</button></div>${u.email&&!u.verified?`<div class="gap"></div><button class="btn sm ghost" onclick="checkPlan()">🔄 I verified. Check again</button>`:""}</div>`;
return `<div class="card"><b>👤 Account</b><p class="sub">${a?esc(accLabel(a))+" (saved on this phone only)":"You are not signed in."}</p><button class="btn sm green" onclick="showSignIn(()=>render())">Sign in or create an online account</button><p class="small" style="margin:8px 0 0">An online account lets you restore your shop on a new phone and use Premium cloud backup.</p></div>`;
};
async function resendVerify(){try{await Cloud.resendVerify();toast("Verification email sent")}catch(e){toast(cloudErr(e))}}
async function signOutCloud(){
try{await Cloud.logout()}catch(e){return toast(cloudErr(e))}
const a=account();if(a)DB.set("account",Object.assign({},a,{cloud:false}));
toast("Signed out");render();
}

/* ----- plan from the server ----- */
let lastSync=0;
async function syncPlan(){
if(!cloudOn())return false;
try{
const d=await Cloud.profile(),p=planRaw(),pu=d&&d.premiumUntil;
if(pu){const end=pu.toDate?pu.toDate():new Date(pu);p.tier="premium";p.plan=d.planName||"month";p.end=end.toISOString();p.everPaid=true}
else{p.tier="free";p.plan=null;p.end=null;p.everPaid=false}
savePlan(p);lastSync=Date.now();planTick();render();return true;
}catch(e){return false}
}
async function checkPlan(){
if(!cloudUser()){showSignIn(()=>render());return}
toast("Checking your plan...");
try{await Cloud.refresh()}catch(e){}
const ok=await syncPlan();
toast(ok?(isPremium()?"Premium is active ✓":"No active Premium found yet"):"Could not check. Please try again.");
render();
}

/* ----- cloud backup ----- */
async function cloudBackupNow(silent){
if(!cloudUser()){if(!silent)showSignIn(()=>render());return}
if(!isPremium()){if(!silent)showPlans("Cloud backup is a Premium feature.");return}
try{
if(!silent)toast("Backing up...");
await Cloud.uploadBackup(JSON.stringify(backupObject()),{shop:shop()});
const now=new Date().toISOString();DB.set("lastcloud",now);DB.set("lastbackup",now);
if(!silent){toast("Backed up to your account ✓");render()}
}catch(e){if(!silent)toast(cloudErr(e))}
}
async function autoCloud(){
if(!cloudOn()||!cloudUser()||!isPremium()||!navigator.onLine)return;
const t=DB.get("lastcloud",null);
if(t&&Date.now()-new Date(t)<20*36e5)return;
if(items().length===0&&DB.get("sales",[]).length===0)return;
await cloudBackupNow(true);
}
async function cloudRestore(){
if(!cloudUser())return showSignIn(()=>render());
try{
toast("Looking for your backup...");
const r=await Cloud.downloadBackup();
if(!r)return toast("No backup found in your account yet");
let o;try{o=JSON.parse(r.text)}catch(e){return toast("The backup could not be read")}
if(!o||o.app!=="ShopRoot"||!o.data)return toast("The backup could not be read");
pendingRestore=o;
const cnt=k=>{try{return JSON.parse(o.data[k]||"[]").length}catch(e){return 0}};
sheet(`<h1>Restore your backup?</h1><p class="sub">${esc(r.meta.shop||"Shop")} · saved ${fdate(r.meta.at)}<br>${cnt("sr_items")} product${cnt("sr_items")===1?"":"s"} · ${cnt("sr_sales")} sale${cnt("sr_sales")===1?"":"s"}<br><b>Everything now on this phone will be replaced.</b></p><button class="btn red" onclick="doRestore()">Yes, restore</button><div class="gap"></div><button class="btn ghost" onclick="closeSheet()">Cancel</button>`);
}catch(e){toast(cloudErr(e))}
}
async function offerCloudRestore(){
if(!cloudOn()||items().length||DB.get("sales",[]).length)return;
try{
const m=await Cloud.backupMeta();if(!m)return;
sheet(`<h1>We found your shop</h1><p class="sub">${esc(m.shop||"Shop")} · backed up ${fdate(m.at)}. Restore it on this phone?</p><button class="btn green" onclick="closeSheet();cloudRestore()">Restore my shop</button><div class="gap"></div><button class="btn ghost" onclick="closeSheet()">Not now</button>`);
}catch(e){}
}
const _bc2=backupCard;
backupCard=function(){
const base=_bc2();
if(!cloudOn())return base;
if(!cloudUser())return `<div class="card"><b>☁️ Account backup</b><p class="sub">Sign in to your online account to back up to the cloud and restore on a new phone.</p><button class="btn sm green" onclick="showSignIn(()=>render())">Sign in</button></div>`+base;
if(!isPremium())return `<div class="card"><b>☁️ Account backup</b><p class="sub">Cloud backup is a Premium feature. You can still restore a backup you made earlier.</p><button class="btn sm ghost" onclick="cloudRestore()">Restore from my account</button></div>`+base;
const t=DB.get("lastcloud",null);
return `<div class="card"><b>☁️ Account backup</b><p class="sub">${t?"Last cloud backup: "+fdate(t)+".":"No cloud backup yet."} Your shop is also backed up automatically about once a day when you open the app.</p><div class="g2"><button class="btn sm green" onclick="cloudBackupNow()">Back up now</button><button class="btn sm ghost" onclick="cloudRestore()">Restore</button></div></div>`+base;
};

/* ----- Premium payment steps (you add Premium to the account after the payment arrives) ----- */
const _sc=startCheckout;
startCheckout=function(plan){
if(!cloudOn())return _sc(plan);
const o=document.getElementById("plans");if(!o)return;
if(!cloudUser()){
o.innerHTML=`<div class="pwrap"><h1>⭐ Premium</h1><div class="card"><b>Sign in first</b><p class="sub" style="margin:0">Premium is added to your online account, so please sign in or create an account.</p></div><button class="btn green" onclick="document.getElementById('plans').remove();showSignIn(()=>render())">Sign in</button><div class="gap"></div><button class="btn ghost" onclick="showPlans()">Back</button></div>`;
return;
}
const link=plan==="year"?window.PAY_LINK_YEAR:window.PAY_LINK_MONTH;
if(!link)return _sc(plan);
o.dataset.link=link;
o.innerHTML=`<div class="pwrap"><h1>⭐ Premium ${plan==="year"?"yearly":"monthly"}</h1>
<div class="card"><b>Step 1</b><p class="sub">Pay on the secure payment page. Use the same email as your account.</p><button class="btn green" onclick="openPayPage()">Open the payment page</button></div>
<div class="card"><b>Step 2</b><p class="sub">After you pay, tap below. Premium is added to your account soon.</p><label>Payment reference or receipt <span class="small">optional</span></label><input id="pay_ref" placeholder="e.g. receipt number"><button class="btn" onclick="payDone('${plan}')">I have paid</button></div>
<button class="btn ghost" onclick="showPlans()">Back</button></div>`;
};
function openPayPage(){const o=document.getElementById("plans"),l=o&&o.dataset.link;if(l)window.open(l,"_blank")}
async function payDone(plan){
const r=document.getElementById("pay_ref");
try{await Cloud.addPayment({plan,ref:r?r.value.trim():""});toast("Thank you. Premium will be added to your account soon.");const o=document.getElementById("plans");if(o)o.remove()}
catch(e){toast(cloudErr(e))}
}
const _sp=showPlans;
showPlans=function(m){
_sp(m);
const o=document.getElementById("plans");
if(o&&cloudUser()){
const cl=[...o.querySelectorAll("button")].find(b=>b.textContent==="Close");
if(cl)cl.insertAdjacentHTML("beforebegin",`<button class="btn ghost" onclick="document.getElementById('plans').remove();checkPlan()">🔄 I already paid. Check my plan</button><div class="gap"></div>`);
}
};

/* ----- start up ----- */
if(cloudOn()){
const cur=document.getElementById("signin");
if(cur){const n=cur._next;cur.remove();showSignInCloud(n)}
Cloud.onUser(u=>{
if(u){
const a=account()||{};
DB.set("account",Object.assign({},a,{type:u.email?"email":"phone",id:u.email||u.phone,uid:u.uid,cloud:true}));
syncPlan().then(autoCloud);
}else{const a=account();if(a&&a.cloud)DB.set("account",Object.assign({},a,{cloud:false}))}
render();
});
addEventListener("online",()=>{Cloud.load().catch(()=>{})});
document.addEventListener("visibilitychange",()=>{if(!document.hidden&&cloudUser()&&Date.now()-lastSync>5*60000)syncPlan().then(autoCloud)});
setInterval(()=>{if(cloudUser()&&Date.now()-lastSync>30*60000)syncPlan().then(autoCloud)},5*60000);
}
