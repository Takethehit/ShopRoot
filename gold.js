/* ---------- Gold and ivory theme: 70% gold and ivory, 20% cream cards, 10% black text ---------- */
document.head.insertAdjacentHTML("beforeend",`<style>
:root{--grape:#1B1407;--green:#15803d;--red:#B91C1C;--muted:#7A6A45;--g1:#F8E3A0;--g2:#E6BD4B;--g3:#C8921A;--g4:#8A5E0B;--ivory:#FBF5E6;--cream:#FFFBF0;--line:rgba(200,146,26,.35)}
body{
background-color:#F8EDCB;
background-image:
radial-gradient(900px 440px at 105% -8%,rgba(214,162,36,.60),transparent 62%),
radial-gradient(820px 520px at -12% 108%,rgba(214,162,36,.50),transparent 62%),
radial-gradient(rgba(138,94,11,.07) 1px,transparent 1px),
linear-gradient(160deg,#FFFAEA 0%,#F7E8BC 48%,#FCF2D6 100%);
background-size:auto,auto,22px 22px,auto;
background-attachment:fixed;
color:#1B1407;
}
header{background:linear-gradient(180deg,rgba(230,189,75,.75),rgba(248,227,160,.35) 70%,rgba(251,245,230,0));-webkit-backdrop-filter:none;backdrop-filter:none;border-bottom:0;padding-bottom:6px}
#dot{display:none}
.avatar{background:radial-gradient(circle at 30% 25%,#FFF1B8,#E6BD4B 55%,#B98410);color:#2A1A02;border:3px solid #8A5E0B;box-shadow:0 6px 16px rgba(138,94,11,.45),inset 0 0 0 2px rgba(255,255,255,.55);font-family:"Playfair Display",Georgia,serif;font-weight:700}
.gear,.bell{width:46px;height:46px;border-radius:50%;border:1px solid rgba(138,94,11,.35);background:rgba(255,251,240,.92);color:#1B1407;display:grid;place-items:center;position:relative;box-shadow:0 4px 12px rgba(138,94,11,.22)}
.gear{font-size:0}
.gear::before{content:"";width:22px;height:22px;background:no-repeat center/contain url("data:image/svg+xml;utf8,<svg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 24 24' fill='none' stroke='%231B1407' stroke-width='2' stroke-linecap='round' stroke-linejoin='round'><circle cx='12' cy='12' r='3'/><path d='M19.4 15a1.7 1.7 0 0 0 .3 1.9l.1.1a2 2 0 1 1-2.8 2.8l-.1-.1a1.7 1.7 0 0 0-1.9-.3 1.7 1.7 0 0 0-1 1.5V21a2 2 0 1 1-4 0v-.1a1.7 1.7 0 0 0-1.1-1.5 1.7 1.7 0 0 0-1.9.3l-.1.1a2 2 0 1 1-2.8-2.8l.1-.1a1.7 1.7 0 0 0 .3-1.9 1.7 1.7 0 0 0-1.5-1H3a2 2 0 1 1 0-4h.1a1.7 1.7 0 0 0 1.5-1.1 1.7 1.7 0 0 0-.3-1.9l-.1-.1a2 2 0 1 1 2.8-2.8l.1.1a1.7 1.7 0 0 0 1.9.3H9a1.7 1.7 0 0 0 1-1.5V3a2 2 0 1 1 4 0v.1a1.7 1.7 0 0 0 1 1.5 1.7 1.7 0 0 0 1.9-.3l.1-.1a2 2 0 1 1 2.8 2.8l-.1.1a1.7 1.7 0 0 0-.3 1.9V9a1.7 1.7 0 0 0 1.5 1H21a2 2 0 1 1 0 4h-.1a1.7 1.7 0 0 0-1.5 1z'/></svg>")}
.bell i{position:absolute;top:-3px;right:-3px;min-width:20px;height:20px;border-radius:10px;background:#B91C1C;color:#fff;font-style:normal;font-size:11px;font-weight:800;display:none;place-items:center;padding:0 5px;align-items:center;justify-content:center}
.brand b{color:#1B1407;font-size:22px}
.brand small{color:#6E5A1F;font-weight:700}
.brand small .st{font-size:11px}
.brand small .st.on{color:#16A34A}
.brand small .st.off{color:#B91C1C}
h1{color:#1B1407}
.sub,.small{color:#7A6A45}
label{color:#1B1407}
.card,.tile,.kc,.vt,.oi{background:linear-gradient(180deg,#FFFDF6,#FBF3DC);border:1px solid rgba(200,146,26,.28);box-shadow:0 1px 2px rgba(120,86,10,.10),0 12px 28px rgba(120,86,10,.14)}
.oi{box-shadow:none}
input,select{background:#FFFDF6;border:2px solid #E3C66E;color:#1B1407;box-shadow:inset 0 1px 2px rgba(120,86,10,.08)}
input::placeholder{color:#A8966A}
input:focus,select:focus{outline:none;border-color:#C8921A;box-shadow:0 0 0 3px rgba(230,189,75,.35)}
.btn{background:linear-gradient(135deg,#C8921A,#8A5E0B);color:#FFF6DA;box-shadow:0 6px 16px rgba(138,94,11,.35);text-shadow:none}
.btn.green{background:linear-gradient(180deg,#F8E3A0,#E6BD4B 45%,#C8921A);color:#1B1407;border:1px solid #B98410;box-shadow:0 6px 16px rgba(184,132,16,.45),inset 0 1px 0 rgba(255,255,255,.7)}
.btn.ghost{background:#FFFBF0;color:#1B1407;border:2px solid #C8921A;box-shadow:none}
.btn.red{background:linear-gradient(180deg,#ef4444,#b91c1c);color:#fff}
.btn.redline{background:#FFFBF0;color:#B91C1C;border:2px solid #B91C1C;box-shadow:none}
.btn:disabled{opacity:.45}
.seg{background:rgba(230,189,75,.35)}
.seg button{color:#1B1407}
.seg button.on{background:#FFFBF0;box-shadow:0 2px 8px rgba(138,94,11,.25)}
.chip{background:#FFFBF0;border:1px solid rgba(200,146,26,.35);color:#1B1407}
.chip.red,.badge{background:#fee2e2;color:#B91C1C}
.nm{color:#1B1407}
.pill{border:2px solid #E3C66E;background:#FFFBF0;color:#1B1407}
.pill.on{background:linear-gradient(180deg,#F8E3A0,#E6BD4B);border-color:#B98410;color:#1B1407}
.cats{display:flex;gap:8px;overflow-x:auto;margin:0 -4px 12px;padding:2px 4px 6px;scrollbar-width:none}
.cats::-webkit-scrollbar{display:none}
.cat{flex:none;min-height:44px;padding:0 18px;border-radius:999px;border:1px solid rgba(200,146,26,.45);background:#FFFBF0;color:#1B1407;font-size:15px;font-weight:700;box-shadow:0 3px 8px rgba(138,94,11,.15)}
.cat.on{background:linear-gradient(180deg,#F8E3A0,#E6BD4B 45%,#C8921A);border-color:#8A5E0B;box-shadow:0 5px 12px rgba(184,132,16,.45),inset 0 1px 0 rgba(255,255,255,.7)}
nav{background:linear-gradient(180deg,rgba(255,250,234,.96),rgba(248,230,170,.96));border-radius:28px 28px 0 0;box-shadow:0 -10px 30px rgba(138,94,11,.25);border-top:1px solid rgba(200,146,26,.4);padding:8px 8px calc(8px + env(safe-area-inset-bottom));gap:6px}
nav button{color:#4A3A10;border-radius:18px;padding:8px 0 6px;font-size:12px;font-weight:700}
nav button i{padding:0;background:none!important;display:grid;place-items:center;width:30px;height:26px}
nav button svg{width:24px;height:24px}
nav button.on{background:linear-gradient(180deg,#F8E3A0,#E6BD4B 50%,#C8921A);color:#1B1407;box-shadow:0 5px 14px rgba(184,132,16,.5),inset 0 1px 0 rgba(255,255,255,.7);border:1px solid #B98410}
#sheet .panel{background:linear-gradient(180deg,#FFFDF6,#FBF1D3);border-radius:30px 30px 0 0}
#sheet .panel::before{background:#C8921A}
#sheet .back{background:rgba(27,20,7,.55)}
#toast{background:#1B1407;color:#F8E3A0;border:1px solid #C8921A}
.dsh{border-top-color:#D9B95A}
.paytile{border:2px solid #E3C66E;background:#FFFBF0;color:#1B1407}
.paytile.on{border-color:#8A5E0B;background:linear-gradient(180deg,#F8E3A0,#E6BD4B)}
.slide{background:linear-gradient(90deg,#C8921A,#F1CF6E 55%,#C8921A)}
.slide span{color:#1B1407}
.slide input::-webkit-slider-thumb{border-color:#8A5E0B;background:#FFFBF0}
.slide input::-moz-range-thumb{border-color:#8A5E0B;background:#FFFBF0}
.obar{background:linear-gradient(135deg,#F8E3A0,#E6BD4B 45%,#C8921A);color:#1B1407;box-shadow:0 10px 26px rgba(138,94,11,.5),inset 0 1px 0 rgba(255,255,255,.7);border:1px solid #8A5E0B}
.obar .t span{opacity:.8}
.obar button{background:#1B1407;color:#F8E3A0;box-shadow:0 4px 12px rgba(0,0,0,.35)}
.oi{background:#FBF1D3}
.oe .pimg,.oi .pimg{border-radius:14px}
.oq button{border-color:#8A5E0B;background:#FFFBF0;color:#1B1407}
.bank{background:#FBF1D3;border:1px solid rgba(200,146,26,.4)}
body #ok{background:radial-gradient(900px 500px at 50% 0%,#F8E3A0,#E6BD4B 55%,#C8921A);color:#1B1407}
.stage i[style*="E7D8F7" i]{background:rgba(255,251,240,.75)!important}
.stage i[style*="4A2370" i]{background:linear-gradient(135deg,#8A5E0B,#C8921A)!important}
[style*="background:linear-gradient(135deg,#4A2370" i]{background:linear-gradient(135deg,#F8E3A0,#E6BD4B 50%,#C8921A)!important;color:#1B1407!important;border:1px solid #B98410!important;box-shadow:0 12px 28px rgba(184,132,16,.4),inset 0 1px 0 rgba(255,255,255,.7)!important}
[style*="e7d8f7" i]{border-color:#E3C66E!important}
[style*="d9c8ee" i]{border-color:#E3C66E!important}
.dots i{border-color:#1B1407}
.dots i.on{background:#1B1407}
.keys button{background:linear-gradient(180deg,#FFFDF6,#FBF1D3);color:#1B1407;border:1px solid rgba(200,146,26,.4);box-shadow:0 4px 12px rgba(138,94,11,.2)}
#rview{background:#F3E4B5}
#rview button{background:#1B1407;color:#F8E3A0}
.pcimg,.pbig{background:linear-gradient(180deg,#FFF6DA,#F3E1A6);border:1px solid rgba(200,146,26,.3)}
.on-chip{background:#E6F4D7;color:#2F6B12}
.off-chip{background:#F3E6BD;color:#7A6A45}
.emg button{border:2px solid #E3C66E;background:#FFFBF0}
.emg button.on{border-color:#8A5E0B;background:#F8E3A0}
.kc span{color:#7A6A45}
.vt em,.vt span{color:#7A6A45}
/* product tiles like the design: picture on top, name and price, round gold plus */
.grid{gap:14px}
.tile{padding:8px;text-align:left;border-radius:22px}
.timg{height:104px;border-radius:16px;background:linear-gradient(180deg,#FFF6DA,#F3E1A6);display:grid;place-items:center;font-size:54px;overflow:hidden;margin-bottom:8px}
.timg .pimg{width:100%;height:100%;border-radius:0;object-fit:cover}
.trow{display:flex;align-items:flex-end;justify-content:space-between;gap:6px;padding:0 4px 4px}
.tinfo{display:flex;flex-direction:column;gap:1px;min-width:0}
.tinfo b{font-size:15px;color:#1B1407;line-height:1.2;margin:0}
.tinfo .price{font-size:17px;font-weight:800;color:#1B1407}
.tinfo .tst{font-size:12px;font-weight:700}
.tinfo .tst.ok{color:#15803d}
.tinfo .tst.bad{color:#B91C1C}
.plus{flex:none;width:42px;height:42px;border-radius:50%;border:1px solid #8A5E0B;background:linear-gradient(180deg,#F8E3A0,#E6BD4B 45%,#C8921A);color:#1B1407;font-size:26px;font-weight:800;line-height:1;display:grid;place-items:center;box-shadow:0 5px 12px rgba(184,132,16,.5),inset 0 1px 0 rgba(255,255,255,.7)}
.plus:active{transform:scale(.92)}
.plus:disabled{opacity:.4}
/* hero card: today and yesterday */
.hero{display:flex;justify-content:space-between;gap:10px;border-radius:26px;padding:18px;margin-bottom:14px;background:linear-gradient(135deg,#F8E3A0,#E6BD4B 50%,#C8921A);border:1px solid #8A5E0B;box-shadow:0 14px 30px rgba(184,132,16,.45),inset 0 1px 0 rgba(255,255,255,.75);color:#1B1407}
.hero .hl{display:flex;flex-direction:column;gap:2px;min-width:0}
.hero .hl span{font-size:14px;font-weight:700}
.hero .hl b{font-size:34px;font-weight:800;line-height:1.1;font-family:"Plus Jakarta Sans",system-ui,sans-serif}
.hero .hl small{font-size:13px;font-weight:700;opacity:.8}
.hero .hr{display:flex;flex-direction:column;align-items:flex-end;justify-content:space-between}
.hero .up,.hero .dn{font-style:normal;font-size:13px;font-weight:800;border-radius:999px;padding:4px 10px;background:rgba(27,20,7,.88);color:#F8E3A0}
.hero .dn{background:#7f1d1d;color:#fff}
.hero svg{display:block}
</style>`);

/* ---------- Icons for the five buttons ---------- */
const IC=p=>`<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">${p}</svg>`;
tabs[0][1]=IC('<path d="M3 11l9-8 9 8"/><path d="M5 10v10h14V10"/><path d="M10 20v-6h4v6"/>');
tabs[1][1]=IC('<path d="M21 8l-9-5-9 5 9 5 9-5z"/><path d="M3 8v8l9 5 9-5V8"/><path d="M12 13v8"/>');
tabs[2][1]=IC('<rect x="5" y="11" width="14" height="10" rx="2"/><path d="M8 11V8a4 4 0 0 1 8 0v3"/><circle cx="12" cy="16" r="1.2"/>');
tabs[3][1]=IC('<path d="M4 20V11"/><path d="M10 20V4"/><path d="M16 20v-7"/><path d="M22 20H2"/>');
tabs[4][1]=IC('<circle cx="12" cy="12" r="9"/><path d="M12 7v5l3 2"/>');

/* ---------- Header: bell with alerts, online status ---------- */
document.querySelector(".gear").insertAdjacentHTML("beforebegin",`<button class="bell" id="bell" onclick="showAlerts()">${IC('<path d="M18 8a6 6 0 0 0-12 0c0 7-3 9-3 9h18s-3-2-3-9"/><path d="M13.7 21a2 2 0 0 1-3.4 0"/>')}<i id="bellN"></i></button>`);
function alertCount(){return items().filter(isLow).length+(isOwner()?remindItems().length:0)}
function showAlerts(){
const low=items().filter(isLow),rem=isOwner()?remindItems():[];
let h=`<h1>Alerts</h1>`;
if(!low.length&&!rem.length)h+=`<div class="card"><p class="sub" style="margin:0">All clear. Nothing needs your attention. ✓</p></div>`;
if(rem.length)h+=`<div class="card"><b>⏰ Payments</b>${rem.map(p=>`<div class="it" onclick="closeSheet();finGo('p:${p.id}','${p.kind}');go('fin')"><span>${LK[p.kind].icon} <b>${esc(p.name)}</b><br><span class="small" style="color:${dueColor(p)};font-weight:700">${dueText(p)} · ${p.kind==="owe"?"pay":"collect"}</span></span><b>${naira(balOf(p))}</b></div>`).join("")}</div>`;
if(low.length)h+=`<div class="card"><b>⚠️ Running low</b>${low.map(i=>`<div class="it"><span>${esc(i.name)}</span><span class="small">${fmt(i,i.stock)} left</span></div>`).join("")}<button class="btn sm ghost" onclick="closeSheet();go('product')">Open Product</button></div>`;
sheet(h+`<button class="btn ghost" onclick="closeSheet()">Close</button>`);
}
const _render4=render;
render=function(){
_render4();
const b=document.querySelector(".brand");
if(b){
const on=navigator.onLine,d=new Date().toLocaleDateString("en-NG",{weekday:"short",day:"numeric",month:"short"});
b.innerHTML=`<b>${esc(shop())}${hasPin()&&!isOwner()?" 🔒":""}</b><small><span class="st ${on?"on":"off"}">●</span> ${on?"Online":"Offline"} · ${d}</small>`;
}
const n=alertCount(),bn=document.getElementById("bellN");
if(bn){bn.textContent=n;bn.style.display=n?"flex":"none"}
};
addEventListener("online",()=>render());
addEventListener("offline",()=>render());

/* The bell shows alerts, so the pop-up about reminders when the app opens is not needed */
const _toast=toast;
toast=function(m){if(/payment reminders? in Finance$/.test(String(m)))return;_toast(m)};
