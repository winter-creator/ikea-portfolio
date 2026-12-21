(()=>{const sec=document.querySelector("[data-insr]");
const T=[["P1 / 30대 / 여성","“찾는 건 어렵고, 결제는 끝까지 가는게 너무 길어요.”"],["P2 / 20대 / 남성","“단계를 너무 많이 거쳐야 해서 인내심이 필요한 것 같아요”"],["P3 / 30대 / 여성","“카테고리가 너무 헷갈려서 원하는 걸 빨리 못 찾겠어요.”"],["P4 / 30대 / 여성","“주소랑 결제 입력하는게 왜이렇게 복잡한지 모르겠어요.”"],["P5 / 30대 / 남성","“결제를 하려는데 결제창이 너무 낯설어서 시간이 좀 걸렸네요.”"]];
const figs=[...sec.querySelectorAll("figure")].map(f=>[f.querySelector("figcaption")?.textContent,f.querySelector("blockquote")?.textContent]);
const miss=T.filter(([w,t])=>!figs.some(([a,b])=>a===w&&b===t)).map(x=>x[0]);
const S=["카테고리 계층 가시화","탐색 페이지 직관성 향상","결제 과정 단순화"];const P=["카테고리 탭에서 상, 하위 구분과 현재 위치에 대한 인지 부족으로 인한 사용 시간 증가","특정 상품까지의 탐색 과정 중 직관성 부족으로 인해 원하는 상품까지 불필요한 댑스 발생","결제 과정 내 평균 체류 시간이 3분 이상으로 결제 과정 중 반복 입력 및 인지 부족으로 인한 가장 많은 댑스 발생"];
const txt=sec.textContent;const missS=[...S,...P,"UT를 통해 3가지 솔루션을 제시했어요.","5명의 인원에게 UT를 진행한 이후 크게 3가지의 문제점을 파악하였고, 이에 대해 3가지 솔루션으로 리디자인을 진행하였습니다."].filter(s=>!txt.includes(s));
const imgs=[...sec.querySelectorAll("img")].map(i=>i.naturalWidth).filter(w=>w===0).length;
return JSON.stringify({toastFigs:figs.length,missingToasts:miss,missingText:missS.map(s=>s.slice(0,10)),brokenImgs:imgs})})()
