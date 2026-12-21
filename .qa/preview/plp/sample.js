const sharp=require(process.argv[2]+"/node_modules/sharp");
(async()=>{const {data,info}=await sharp("src/phone-raw.png").removeAlpha().raw().toBuffer({resolveWithObject:true});const W=info.width;
const l=120,t=122,s=3.023;const px=(ax,ay)=>{const x=Math.round(l+ax*s),y=Math.round(t+ay*s);const i=(y*W+x)*3;return "#"+[data[i],data[i+1],data[i+2]].map(v=>v.toString(16).padStart(2,"0")).join("")};
// darkest pixel in a box
const dark=(x0,y0,x1,y1)=>{let b=999,c="";for(let y=Math.round(t+y0*s);y<t+y1*s;y++)for(let x=Math.round(l+x0*s);x<l+x1*s;x++){const i=(y*W+x)*3;const v=data[i]+data[i+1]+data[i+2];if(v<b){b=v;c="#"+[data[i],data[i+1],data[i+2]].map(v=>v.toString(16).padStart(2,"0")).join("")}}return c};
console.log({bg:px(200,320),chipFill:px(30,285),chipEdge:px(17,285),backBtn:px(25,60),title:dark(17,114,55,135),blue:dark(17,340,120,358),name:dark(40,499,140,513),desc:dark(40,527,140,569),price:dark(40,583,140,596),label:dark(30,224,100,235),chipText:dark(30,277,80,295)});
})();
