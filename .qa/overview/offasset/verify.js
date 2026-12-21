const sharp=require(process.cwd()+"/node_modules/sharp");(async()=>{
const A=await sharp("public/overview/pendant-photo.png").raw().toBuffer({resolveWithObject:true});const B=await sharp("public/overview/pendant-photo-off.png").raw().toBuffer({resolveWithObject:true});const M=await sharp(".qa/overview/offasset/mask.png").extractChannel(0).raw().toBuffer();
const W=A.info.width,H=A.info.height,C=A.info.channels;console.log("size ON",W,H,A.info.channels,"OFF",B.info.width,B.info.height,B.info.channels);
const bbox=(d,t)=>{let x0=W,x1=0,y0=H,y1=0;for(let y=0;y<H;y++)for(let x=0;x<W;x++){const i=(y*W+x)*C;if((d[i]+d[i+1]+d[i+2])/3<t){x0=Math.min(x0,x);x1=Math.max(x1,x);y0=Math.min(y0,y);y1=Math.max(y1,y)}}return [x0,x1,y0,y1]};
const cord=d=>[0,30,55].map(y=>{let l=-1,r=-1;for(let x=0;x<W;x++){const i=(y*W+x)*C;if((d[i]+d[i+1]+d[i+2])/3<80){if(l<0)l=x;r=x}}return l+"-"+r}).join(",");
const rows=d=>[60,104,160,200,224].map(y=>{let l=-1,r=-1;for(let x=0;x<W;x++){const i=(y*W+x)*C;if((d[i]+d[i+1]+d[i+2])/3<246){if(l<0)l=x;r=x}}return y+":"+l+"-"+r}).join(" ");
let outside=0,changed=0,ys=[H,0];const s=[0,0,0],s2=[0,0,0];let n=0;
for(let y=0;y<H;y++)for(let x=0;x<W;x++){const i=(y*W+x)*C;const d=Math.max(...[0,1,2].map(k=>Math.abs(A.data[i+k]-B.data[i+k])));if(d){changed++;ys=[Math.min(ys[0],y),Math.max(ys[1],y)]}if(!M[y*W+x]&&d)outside++;if(M[y*W+x]>250){for(let k=0;k<3;k++){s[k]+=A.data[i+k];s2[k]+=B.data[i+k]}n++}}
console.log("bbox ON",bbox(A.data,246),"OFF",bbox(B.data,246));console.log("silhouette rows ON",rows(A.data));console.log("silhouette rows OFF",rows(B.data));console.log("cord ON",cord(A.data),"OFF",cord(B.data));
console.log("changed px",changed,"rows",ys,"outside mask",outside);console.log("interior mean ON",s.map(v=>Math.round(v/n)),"OFF",s2.map(v=>Math.round(v/n)),"px",n);})()
