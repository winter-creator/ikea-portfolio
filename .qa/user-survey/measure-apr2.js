(()=>{const E=document.querySelector(".usapr2"),vh=innerHeight,r=n=>n.getBoundingClientRect();
const H=r(E.querySelector(".usapr-l .us-heading")).top,G=[...E.querySelectorAll("[data-group]")];
const lab=g=>r(g.querySelector(".us-group"));const qs=g=>[...g.querySelectorAll(".us-q")].map(r);
const charts1=[...G[0].querySelectorAll(".usa-pair > *")].map(r);
const vis=b=>b.bottom<=vh+0.5?"full":b.top<vh?`part ${Math.round(vh-b.top)}/${Math.round(b.height)}`:"none";
const st=JSON.parse(E.getAttribute("data-stage-y")||"null");
return JSON.stringify({y:Math.round(scrollY),vh,stage:st,qaPeek:JSON.parse(E.getAttribute("data-qa-peek")),
 headingTop:Math.round(H),label1Top:Math.round(lab(G[0]).top),align1:+(lab(G[0]).top-H).toFixed(1),label2Top:Math.round(lab(G[1]).top),align2:+(lab(G[1]).top-H).toFixed(1),
 g1Top:Math.round(r(G[0]).top),g1Bottom:Math.round(r(G[0]).bottom),g2Top:Math.round(r(G[1]).top),gap:Math.round(r(G[1]).top-r(G[0]).bottom),
 peek:Math.round(vh-r(G[1]).top),g2Border:vis({top:r(G[1]).top,bottom:r(G[1]).top+1,height:1}),g2Label:vis(lab(G[1])),q3q4:qs(G[1]).map(vis),
 stage1AllVisible:charts1.every(b=>b.top>=0&&b.bottom<=vh)&&r(G[0]).top>=0,
 active:G.findIndex(g=>g.hasAttribute("data-active")),op:G.map(g=>+getComputedStyle(g).opacity)})})()
