// hand-over + simulation on 20 (guide) and 23: a visitor's own scroll inside the page → demo off, line hidden (P7),
// resume after 3 s back to the step's position; typing stays local; quantity + / − update 제품 / 총 금액 / 주문 요약 /
// 할인 / 결제 amounts; the check box toggles; 결제 / 주소검색 = toasts only; no network request.
window.__res=null;(async()=>{try{const sleep=ms=>new Promise(r=>setTimeout(r,ms));
const c=document.querySelector('.pvq');const svg=c.querySelector('svg.pvp-lines');const app=c.querySelector('.ikq');const sc=app.querySelector('.ikq-scroll');
const r0=c.querySelector('.pvp-railtrack');scrollTo(0,Math.ceil(scrollY+r0.getBoundingClientRect().top)+2);await sleep(3200);
const st=()=>({g:app.dataset.g||'',focus:[...app.querySelectorAll('.ikq-row[data-focus]')].map(x=>x.className.split('--')[1]),dotAnims:c.querySelector('.pvp-dot').getAnimations().length,line:!!svg.querySelector('g circle'),pageTop:Math.round(sc.scrollTop)});
const amounts=()=>({qty:app.querySelector('.ikq-step span').textContent,card:app.querySelector('.ikq-total b').textContent,sum:[...app.querySelectorAll('.ikq-sum dd')].map(d=>d.textContent),total:app.querySelector('.ikq-sum__amt').textContent,fam:app.querySelector('.ikq-fam__amt').textContent,pay:app.querySelector('.ikq-pay span').textContent});
const r={step20:st()};const nBefore=performance.getEntriesByType('resource').length;
// the visitor's own wheel inside the page (native scroll)
for(let i=0;i<6;i++){sc.dispatchEvent(new WheelEvent('wheel',{deltaY:100,bubbles:true,cancelable:true}));sc.scrollTop+=100;await sleep(30)}
await sleep(300);r.afterUserScroll=st();await sleep(3500);r.resumed=st();
const mail=app.querySelector('#ikq-mail');mail.dispatchEvent(new PointerEvent('pointerdown',{bubbles:true}));
const set=Object.getOwnPropertyDescriptor(HTMLInputElement.prototype,'value').set;set.call(mail,'test');mail.dispatchEvent(new Event('input',{bubbles:true}));await sleep(200);
r.mailValue=mail.value;r.amounts1=amounts();
const plus=app.querySelector('.ikq-step button:last-child'),minus=app.querySelector('.ikq-step button:first-child');
r.minusDisabledAt1=minus.disabled;plus.click();await sleep(120);plus.click();await sleep(200);r.amounts3=amounts();
for(let i=0;i<10;i++){plus.click();await sleep(20)}await sleep(150);r.maxQty=app.querySelector('.ikq-step span').textContent;r.plusDisabledAtMax=plus.disabled;
for(let i=0;i<12;i++){minus.click();await sleep(20)}await sleep(150);r.amountsBack=amounts();
const ck=app.querySelector('.ikq-check');app.querySelector('.ikq-row--check span').click();await sleep(100);r.checkAfterLabelTap=ck.checked;ck.click();await sleep(100);r.checkAfter2=ck.checked;
app.querySelector('.ikq-pay').click();await sleep(250);r.payToast=app.querySelector('.ika-toast')?.textContent||null;
app.querySelector('.ikq-ship').click();await sleep(250);r.shipToast=app.querySelector('.ika-toast')?.textContent||null;
const res=performance.getEntriesByType('resource').slice(nBefore).map(e=>e.name).filter(n=>!/_next\/static|__nextjs|hmr|webpack|turbopack|\.(png|svg|woff2?)$/.test(n));
r.networkAfterInput=res;r.formAction=app.querySelector('form').getAttribute('action');
window.__res=JSON.stringify(r)}catch(e){window.__res='ERR '+e.stack}})();1
