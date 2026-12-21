# per option: section height, horizontal overflow, clipped / overlapping chart text, text integrity vs the Figma source
W=$1; H=$2
ab(){ agent-browser --session usQ "$@" 2>/dev/null; }
ab set viewport $W $H >/dev/null; ab set media light >/dev/null
SRC='["04","User Survey","설문조사를 통해 불필요한 댑스, 복잡한 인터페이스의 문제점을 파악했어요.","IKEA App을 한번이라도 사용한 적이 있는 사용자 31명을 대상으로 설문 조사를 진행한 결과,","상품 탐색 과정과 구매 과정 모두 기능을 사용하는데에 있어 불편함을 겪고 있음을 알 수 있었습니다.","원하는 물건이나 기능을 찾기 쉬웠나요?","매우쉽다","쉽다","보통이다","어렵다","매우어렵다","35%","가장 힘들었던 점은 무엇이었나요?","카테고리 구분이 잘 되지 않았다.","검색 결과가 내가 원하는 것과 맞지 않았다.","메뉴 구성이 헷갈렸다.","기타","29%","23%","13%","구매 과정은 어떠셨나요?","간단하다","적당하다","조금 복잡함","매우 복잡함","45%","가장 불편했던 단계는 무엇이었나요?","매장 픽업 / 배송 선택","주소 입력","결제 방법 선택","장바구니 확인","26%","10%","6%"]'
for o in original a b c d; do
ab open "http://localhost:3000/proto/user-survey/refinement?opt=$o&at=us" >/dev/null; ab wait 2500 >/dev/null
ab eval "(()=>{const s=document.querySelector('[data-usr]');const r=s.getBoundingClientRect();const txt=s.innerText.replace(/\s+/g,' ');const miss=$SRC.filter(t=>!txt.includes(t));
const lab=[...s.querySelectorAll('.us-v__labels li,.us-h__l,.us-q__t,.us-v__val,.usd-key__a,.us-heading,.us-body')];let clip=0,ov=[];for(const n of lab){if(n.scrollWidth>n.clientWidth+1)clip++}
const vl=[...s.querySelectorAll('.us-v__labels')];for(const l of vl){const li=[...l.children].map(x=>{const rg=document.createRange();rg.selectNodeContents(x);return rg.getBoundingClientRect()});for(let i=1;i<li.length;i++)if(li[i].left<li[i-1].right-0.5)ov.push(li[i-1].right-li[i].left)}
const qs=s.querySelectorAll('.us-q,.uso-q').length;const minFont=Math.min(...[...s.querySelectorAll('*')].filter(n=>n.childElementCount===0&&n.textContent.trim()&&n.getClientRects().length&&!n.closest('.us-sr')).map(n=>parseFloat(getComputedStyle(n).fontSize)*(n.closest('.uso')?+getComputedStyle(n.closest('.uso-fit')).getPropertyValue('--s')||1:1)));
return '$W $o h='+Math.round(r.height)+' ('+(r.height/innerHeight).toFixed(2)+'vh) overflowX='+(document.documentElement.scrollWidth>innerWidth)+' missing='+JSON.stringify(miss)+' clippedText='+clip+' labelOverlap='+JSON.stringify(ov.map(Math.round))+' questions='+qs+' minFontPx='+minFont.toFixed(1)})()"
done
