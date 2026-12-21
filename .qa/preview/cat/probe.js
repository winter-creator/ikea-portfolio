// prints the background colour of each pill row (sampled at the pill's right part) in raw1 (design 01)
const sharp=require(process.cwd().split('.qa')[0]+'node_modules/sharp');
(async()=>{const k=1419/1307;const img=sharp('raw1.png');const {data,info}=await img.raw().toBuffer({resolveWithObject:true});
const px=(x,y)=>{const i=(Math.round(y*k)*info.width+Math.round(x*k))*info.channels;return [data[i],data[i+1],data[i+2]]};
for(const [n,y] of [['화분',574],['조명',718],['홈스마트',863],['수납',1008],['책상',1153],['침대',1298],['아웃도어',1443],['소파',1588],['러그',1732],['홈데코',1877],['화분2',2022],['조명2',2167]]){console.log(n,px(560,y-40).join(','),px(880,y).join(','))}})();
