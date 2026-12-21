const sharp=require(process.argv[2]+"/node_modules/sharp");
(async()=>{const {data,info}=await sharp("src/phone-raw.png").removeAlpha().raw().toBuffer({resolveWithObject:true});const W=info.width,H=info.height;
const L=(x,y)=>{const i=(y*W+x)*3;return (data[i]+data[i+1]+data[i+2])/3};
// screen left/right at y=1000: first/last pixel > 240 scanning inward from edges past the bezel
let y=1000,l=-1,r=-1;for(let x=0;x<W/2;x++){if(L(x,y)>245&&L(x+1,y)>245&&L(x+5,y)>245){l=x;break}}for(let x=W-1;x>W/2;x--){if(L(x,y)>245&&L(x-1,y)>245&&L(x-5,y)>245){r=x;break}}
let t=-1;for(let yy=0;yy<400;yy++){if(L(700,yy)>245&&L(700,yy+3)>245){t=yy;break}}
console.log("screen raw l r top",l,r,t,"scale",(r-l+1)/390);
const s=(r-l+1)/390;const app=(x,yy)=>[((x-l)/s).toFixed(1),((yy-t)/s).toFixed(1)];
// row profile: rows containing dark ink (<120) in screen area x l..r, collapse runs
let runs=[],inR=false,st=0;for(let yy=t;yy<H-150;yy++){let d=0;for(let x=l+10;x<r-10;x+=2)if(L(x,yy)<200)d++;const on=d>0;if(on&&!inR){inR=true;st=yy}if(!on&&inR){inR=false;runs.push([st,yy])}}
for(const [a,b] of runs){if(b-a<4)continue;let x0=r,x1=l;for(let yy=a;yy<b;yy++)for(let x=l;x<r;x++)if(L(x,yy)<200){if(x<x0)x0=x;if(x>x1)x1=x}console.log("y",app(0,a)[1],"-",app(0,b)[1],"x",app(x0,0)[0],"-",app(x1,0)[0])}
})();
