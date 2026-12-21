# capus.sh — User Survey graph interaction states (ready / mid / done) for groups 01 and 02, as editable HTML
cd "$(dirname "$0")/../preview/pay" && . ./lib.sh; cd ../../figma-sync
ab set media light no-preference >/dev/null; ab set viewport 1920 1080 >/dev/null; ab open "http://localhost:3000/proto/portfolio" >/dev/null; ab wait 7000 >/dev/null
ab eval "$(cat ser.js)" >/dev/null
ab eval 'window.__caps=[];window.__res=null;(async()=>{
const out=[];const sl=m=>new Promise(r=>setTimeout(r,m));
const el=document.querySelector(".usapr2");const gs=[...el.querySelectorAll(".usf-g")];
el.scrollIntoView();await sl(1500);
const oc=t=>1-(1-t)**3, si=t=>0.5-Math.cos(Math.PI*t)/2;
const plan=g=>[...g.querySelectorAll("figure")].flatMap((f,j)=>{const s=j*250;if(f.classList.contains("us-v")){const l=[...f.querySelectorAll(".us-v__bars li")];const tg=l.length>4;return l.map((li,i)=>({li,val:li.querySelector(".us-v__val"),d:s+(tg?0:i*150),u:tg?900:600,e:tg?si:oc}))}return [...f.querySelectorAll(".us-h__rows li")].map((li,i)=>({li,val:li.querySelector(".us-h__v"),d:s+i*120,u:700,e:oc}))});
gs.forEach(g=>{g.setAttribute("data-active","");});
const P=gs.map(plan);const ST={"보통이다":"35%","조금 복잡함":"45%","카테고리 구분이 잘 되지 않았다.":"35%","검색 결과가 내가 원하는 것과 맞지 않았다.":"29%","메뉴 구성이 헷갈렸다.":"23%","매장 픽업 / 배송 선택":"35%","주소 입력":"26%","결제 방법 선택":"23%","장바구니 확인":"10%"};P.flat().forEach(b=>{const lab=[...b.li.querySelectorAll("*")].map(e=>e.childElementCount?"":e.textContent.trim()).find(t=>t in ST)||"";const fig=b.li.closest("figure");b.text=lab?ST[lab]:(fig.querySelectorAll(".us-h__rows li").length===5&&b.li===[...fig.querySelectorAll(".us-h__rows li")][4]?"6%":(fig.querySelectorAll(".us-h__rows li").length===4&&b.li===[...fig.querySelectorAll(".us-h__rows li")][3]?"13%":(b.val?.textContent||"")));b.to=parseFloat(b.text)||0;if(b.val)b.val.style.minWidth=Math.ceil(b.val.getBoundingClientRect().width)+"px"});
P.forEach((bs,gi)=>bs.forEach(b=>{if(b.val&&b.li.closest(".us-v"))b.text=gi===0?"35%":"45%";b.to=parseFloat(b.text)||0}));el.setAttribute("data-gfx","");
for(const [gi,g] of gs.entries()){for(const [lab,t] of [["ready · t=0",0],["play · t=450ms",450],["play · t=900ms",900],["done",99999]]){
 g.setAttribute("data-gfx",t===0?"ready":t>9999?"done":"play");
 for(const b of P[gi]){const p=Math.min(1,Math.max(0,(t-b.d)/b.u));const k=b.e(p);b.li.style.setProperty("--k",k.toFixed(4));if(b.val){b.val.style.opacity=k>0?"1":"0";b.val.textContent=k>=1?b.text:Math.round(b.to*k)+"%"}}
 await sl(100);out.push(window.__cap("User Survey · graph group 0"+(gi+1)+" · "+lab,g));}}
window.__res=JSON.stringify(out)})();1' >/dev/null; await_res 60
ab eval 'window.__res=null;window.__build().then(n=>window.__res=String(n));1' >/dev/null; await_res 120
N=$(ab eval 'window.__html.length' | tr -d '"'); : > caps-us.html
for ((o=0;o<N;o+=400000)); do ab eval "window.__html.slice($o,$((o+400000)))" | node -e 'let s="";process.stdin.on("data",d=>s+=d).on("end",()=>process.stdout.write(JSON.parse(s)))' >> caps-us.html; done
wc -c caps-us.html
ab set viewport 1800 1000 >/dev/null; ab open "file:///$(pwd -W)/caps-us.html" >/dev/null; ab wait 2000 >/dev/null
ab eval 'document.body.style.display="grid";document.body.style.gridTemplateColumns="repeat(4,max-content)";document.body.style.gap="10px";document.body.style.zoom=0.45;1' >/dev/null; sleep 1; ab screenshot "$(pwd)/view-us.png" >/dev/null; echo shot
