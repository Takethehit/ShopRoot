/* ---------- Online account and cloud backup (Firebase). It stays switched off until firebase-config.js is filled in. ---------- */
const Cloud=(()=>{
const cfg=window.FB_CONFIG||{};
const enabled=!!(cfg.apiKey&&cfg.projectId&&!/PASTE/i.test(cfg.apiKey+cfg.projectId));
const base="https://www.gstatic.com/firebasejs/10.12.2/";
const S={enabled,user:null,ready:false,phone:!!window.FB_PHONE};
let app,auth,db,A,F,conf=null,verifier=null,loading=null;
const subs=[];
const pick=u=>u?{uid:u.uid,email:u.email||null,phone:u.phoneNumber||null,verified:!!u.emailVerified}:null;
S.onUser=fn=>subs.push(fn);
S.load=()=>{
if(!enabled)return Promise.reject(new Error("cloud-off"));
if(S.ready)return Promise.resolve();
if(loading)return loading;
loading=(async()=>{
const[m1,m2,m3]=await Promise.all([import(base+"firebase-app.js"),import(base+"firebase-auth.js"),import(base+"firebase-firestore.js")]);
A=m2;F=m3;
app=m1.initializeApp(cfg);auth=A.getAuth(app);db=F.getFirestore(app);
S.ready=true;
A.onAuthStateChanged(auth,u=>{S.user=pick(u);subs.forEach(f=>{try{f(S.user)}catch(e){}})});
})().catch(e=>{loading=null;throw e});
return loading;
};
const need=async()=>{await S.load();if(!auth.currentUser)throw new Error("signed-out");return auth.currentUser.uid};
S.signUp=async(email,pass)=>{await S.load();const c=await A.createUserWithEmailAndPassword(auth,email,pass);try{await A.sendEmailVerification(c.user)}catch(e){}return pick(c.user)};
S.signIn=async(email,pass)=>{await S.load();const c=await A.signInWithEmailAndPassword(auth,email,pass);return pick(c.user)};
S.reset=async email=>{await S.load();await A.sendPasswordResetEmail(auth,email)};
S.resendVerify=async()=>{await S.load();if(!auth.currentUser)throw new Error("signed-out");await A.sendEmailVerification(auth.currentUser)};
S.refresh=async()=>{await S.load();if(auth.currentUser){await auth.currentUser.reload();S.user=pick(auth.currentUser)}return S.user};
S.logout=async()=>{await S.load();await A.signOut(auth)};
S.phoneStart=async phone=>{
await S.load();
if(!verifier)verifier=new A.RecaptchaVerifier(auth,"recaptcha-box",{size:"invisible"});
try{conf=await A.signInWithPhoneNumber(auth,phone,verifier)}catch(e){try{verifier.clear()}catch(_){}verifier=null;throw e}
};
S.phoneConfirm=async code=>{if(!conf)throw new Error("no-code");const c=await conf.confirm(code);return pick(c.user)};
S.profile=async()=>{const uid=await need();const s=await F.getDoc(F.doc(db,"users",uid));return s.exists()?s.data():null};
S.profileInit=async info=>{const uid=await need();await F.setDoc(F.doc(db,"users",uid),Object.assign({updatedAt:F.serverTimestamp()},info),{merge:true})};
S.backupMeta=async()=>{const uid=await need();const s=await F.getDoc(F.doc(db,"users",uid,"backup","meta"));return s.exists()?s.data():null};
S.uploadBackup=async(text,meta)=>{
const uid=await need(),SIZE=300000,chunks=[];
for(let i=0;i<text.length;i+=SIZE)chunks.push(text.slice(i,i+SIZE));
if(chunks.length>400)throw new Error("too-big");
const b=F.writeBatch(db);
chunks.forEach((t,i)=>b.set(F.doc(db,"users",uid,"backup","c"+i),{i,text:t}));
b.set(F.doc(db,"users",uid,"backup","meta"),{at:new Date().toISOString(),chunks:chunks.length,size:text.length,shop:(meta&&meta.shop)||""});
await b.commit();
const old=await F.getDocs(F.collection(db,"users",uid,"backup")),del=F.writeBatch(db);let n=0;
old.forEach(d=>{const m=/^c(\d+)$/.exec(d.id);if(m&&+m[1]>=chunks.length){del.delete(d.ref);n++}});
if(n)await del.commit();
};
S.downloadBackup=async()=>{
const meta=await S.backupMeta();if(!meta)return null;
const uid=await need(),qs=await F.getDocs(F.collection(db,"users",uid,"backup")),parts=[];
qs.forEach(d=>{const x=d.data();if(typeof x.i==="number")parts[x.i]=x.text});
return{meta,text:parts.join("")};
};
S.addPayment=async d=>{const uid=await need();await F.setDoc(F.doc(db,"users",uid,"payments",String(Date.now())),{plan:d.plan,ref:d.ref||"",at:F.serverTimestamp(),status:"pending"})};
if(enabled&&navigator.onLine)S.load().catch(()=>{});
return S;
})();

window.Cloud=Cloud;
