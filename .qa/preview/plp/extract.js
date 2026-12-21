// PLP assets cut from the original Figma (section 7 PLP: carousel 3 60:222 raw 3932×376, carousel group 60:425 raw
// 1916×968, phone 60:193 raw 1419×2796). Clusters of non-white columns inside an image band → trimmed crops.
const ROOT=process.argv[2];const sharp=require(ROOT+"/node_modules/sharp");const OUT=ROOT+"/public/preview/plp";require("fs").mkdirSync(OUT,{recursive:true});
async function load(f){const {data,info}=await sharp(f).flatten({background:"#ffffff"}).raw().toBuffer({resolveWithObject:true});return {f,data,W:info.width,H:info.height}}
const ink=(im,x,y)=>{const i=(y*im.W+x)*3;return im.data[i]+im.data[i+1]+im.data[i+2]<3*246};
function clusters(im,x0,x1,y0,y1,gap){const cols=[];for(let x=x0;x<x1;x++){let on=false;for(let y=y0;y<y1;y+=2)if(ink(im,x,y)){on=true;break}cols.push(on)}const out=[];let s=-1,last=-1;cols.forEach((on,i)=>{if(on){if(s<0)s=i;last=i}else if(s>=0&&i-last>gap){out.push([x0+s,x0+last]);s=-1}});if(s>=0)out.push([x0+s,x0+last]);return out}
function rows(im,a,b,y0,y1){let t=-1,bt=-1;for(let y=y0;y<y1;y++){for(let x=a;x<=b;x++)if(ink(im,x,y)){if(t<0)t=y;bt=y;break}}return [t,bt]}
async function cut(im,a,b,y0,y1,name,pad){const [t,bt]=rows(im,a,b,y0,y1);const L=Math.max(0,a-pad),T=Math.max(0,t-pad);const w=Math.min(im.W,b+pad+1)-L,h=Math.min(im.H,bt+pad+1)-T;await sharp(im.f).flatten({background:"#ffffff"}).extract({left:L,top:T,width:w,height:h}).png().toFile(`${OUT}/${name}.png`);return {name,w,h}}
(async()=>{const out=[];
const c3=await load("src/carousel3-raw.png");const subKeys=["single","double","sofabed","storage","kids","bunk","cushion","daybed","divan"];
const cs=clusters(c3,0,c3.W,20,260,30);out.push({subClusters:cs.length});
for(let i=0;i<Math.min(cs.length,9);i++)out.push(await cut(c3,cs[i][0],cs[i][1],10,265,"sub-"+subKeys[i],6));
const g=await load("src/group-raw.png");const gs=[[40,600],[680,1240],[1340,1900]].map(([a,b])=>{const c=clusters(g,a,b,40,480,400);return [c[0][0],c[c.length-1][1]]});out.push({prodClusters:gs});
const pk=["idanas","slattum","songesand"];for(let i=0;i<Math.min(gs.length,3);i++)out.push(await cut(g,gs[i][0],gs[i][1],20,490,"prod-"+pk[i],8));
const ph=await load("src/phone-raw.png");const l=120,t=122,s=3.023;const y0=Math.round(t+640*s),y1=Math.round(t+735*s);
const rs=clusters(ph,l+20,l+Math.round(360*s),y0,y1,20);out.push({row2:rs.map(r=>[((r[0]-l)/s).toFixed(1),((r[1]-l)/s).toFixed(1)])});
const rk=["tallasen","tufjord"];for(let i=0;i<Math.min(rs.length,2);i++)out.push(await cut(ph,rs[i][0],rs[i][1],y0,y1,"prod-"+rk[i],6));
console.log(JSON.stringify(out));})();
