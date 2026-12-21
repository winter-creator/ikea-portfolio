const sharp=require(process.argv[2]+'/node_modules/sharp');
(async()=>{
 const load=async f=>{const {data,info}=await sharp(f).raw().toBuffer({resolveWithObject:true});return {px:(x,y)=>{const i=(Math.round(y)*info.width+Math.round(x))*info.channels;return [data[i],data[i+1],data[i+2]]},info,data}};
 const k=1419/1307; const a=await load('raw1.png');
 const P=(n,x,y)=>console.log(n,a.px(x*k,y*k).join(','));
 P('bg',700,480);P('bg2',140,1300);
 // darkest pixels in text rows of pills: find min luminance in a text box
 const minIn=(img,x0,y0,x1,y1)=>{let m=999,c;for(let y=y0;y<y1;y++)for(let x=x0;x<x1;x++){const p=img.px(x*k,y*k);const l=p[0]+p[1]+p[2];if(l<m){m=l;c=p}}return c.join(',')};
 const maxIn=(img,x0,y0,x1,y1)=>{let m=-1,c;for(let y=y0;y<y1;y++)for(let x=x0;x<x1;x++){const p=img.px(x*k,y*k);const l=p[0]+p[1]+p[2];if(l>m){m=l;c=p}}return c.join(',')};
 for(const [n,y] of [['화분',574],['조명',718],['홈스마트',863],['수납',1008],['침대',1298],['소파',1588],['러그',1732],['홈데코',1877],['조명2',2167]]) console.log('text',n,minIn(a,560,y-18,760,y+18));
 console.log('promo',maxIn(a,490,300,820,335));console.log('tab active',maxIn(a,180,410,245,450),'tab off',maxIn(a,320,410,480,450),'underline',a.px(200*k,477*k).join(','),'sep',maxIn(a,280,415,290,445));
 const c=await load('c03a.png');
 for(const [n,y0,y1] of [['게이밍',575,625],['주방',745,795],['어린이',1005,1050],['거실',1365,1410],['베란다',1740,1785],['화장실',1995,2040],['다이닝',2165,2210]]) console.log('label',n,maxIn(c,520,y0,790,y1));
 // card left/right edges per row (bg dark < 30)
 const edges=(img,y)=>{let l=-1,r=-1;for(let x=120;x<1190;x++){const p=img.px(x*k,y*k);if(p[0]+p[1]+p[2]>75){if(l<0)l=x;r=x}}return [l,r]};
 let prev=false,out=[];for(let y=520;y<2270;y+=1){const e=edges(c,y);const on=e[0]>=0&&e[1]-e[0]>200;if(on!==prev){out.push((on?'start ':'end ')+y);prev=on}}console.log(out.join(' | '));
})();
