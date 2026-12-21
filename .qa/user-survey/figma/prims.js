const fs=require("fs");const d=JSON.parse(JSON.parse(fs.readFileSync("m1920-s1.json","utf8")));
const hex=s=>{const m=s.match(/\d+/g).slice(0,3).map(Number);return "#"+m.map(v=>v.toString(16).padStart(2,"0")).join("").toUpperCase()};
const r1=v=>Math.round(v*10)/10;
const groups=d.out.filter(o=>o.cls.includes("usf-g"));
function prims(top,bottom,x0){const P=[];
 for(const o of d.out){const [x,y,w,h]=o.r;if(o.cls.includes("usf-g"))continue;if(y<top-1||y>bottom+1)continue;
  if(o.txt){let al=o.ta==="right"?"RIGHT":o.ta==="center"?"CENTER":"LEFT";let lh=parseFloat(o.lh),yy=y,hh=h;if(lh===0){lh=14.4;yy=y-7.2;hh=14.4}
   const fixed=al!=="LEFT"||o.tag==="P";P.push({k:"t",s:o.txt,x:r1(x-x0),y:r1(yy-top),w:r1(w),h:r1(hh),fs:parseFloat(o.fs),fw:+o.fw,lh,ls:o.ls==="normal"?0:parseFloat(o.ls),c:hex(o.col),al,fixed})}
  else if(o.bg!=="rgba(0, 0, 0, 0)")P.push({k:"r",x:r1(x-x0),y:r1(y-top),w:r1(w),h:r1(h),c:hex(o.bg)});}
 return P}
const G=groups.map(g=>{const [x,y,w,h]=g.r;const P=prims(y,y+h,x);
 // tick column + plot from tick LIs (single-char right aligned); add gridlines + baseline (CSS background / border)
 const ticks=P.filter(p=>p.k==="t"&&p.w<14&&p.al==="RIGHT");const t0=ticks[0].y+7.2,t1=ticks[ticks.length-1].y+7.2;const iv=ticks.length-1,step=(t1-t0)/iv;
 const labels=P.filter(p=>p.k==="t"&&p.al==="CENTER");const px=labels[0].x,pw=r1(labels[labels.length-1].x+labels[labels.length-1].w-px);
 const extra=[];for(let k=0;k<iv;k++)extra.push({k:"r",x:px,y:r1(t0+k*step),w:pw,h:1,c:"#EEEEEE",grid:1});extra.push({k:"r",x:px,y:r1(t1-1),w:pw,h:1,c:"#BDBDBD",base:1});
 return {w,h,line:"#E3E3E3",P:[...extra,...P]}});
const T=k=>d.out.find(o=>o.cls===k);
const out={vh:d.vh,groupX:groups[0].r[0],g1Top:groups[0].r[1],g2TopWeb:groups[1].r[1],G,
 body:{...T("us-body"),r:T("us-body").r},foot:T("us-foot"),heading:T("us-heading"),idx:d.out.slice(0,2)};
fs.writeFileSync("prims.json",JSON.stringify(out));console.log(JSON.stringify(out).length,G.map(g=>[g.w,g.h,g.P.length]));
