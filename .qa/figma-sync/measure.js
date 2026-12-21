(()=>{const R=n=>Math.round(n*10)/10, rr=e=>{if(!e)return null;const b=e.getBoundingClientRect();return [R(b.left),R(b.top),R(b.width),R(b.height)]};
const sc=document.querySelector('.sc-b'), cov=document.querySelector('.sc .hy-cover'), ov=document.querySelector('.ov');
const sb=sc.getBoundingClientRect(); const cs=getComputedStyle(sc), ca=getComputedStyle(sc,'::after');
const h=document.querySelector('.sc-h'), hcs=getComputedStyle(h);
const fig=[...sc.querySelectorAll('.sc-f')].map(f=>{const i=f.querySelector('img');const b=i.getBoundingClientRect();const fc=getComputedStyle(f);return {v:[R(b.left),R(b.top),R(b.width),R(b.height)], s:[R(b.left-sb.left),R(b.top-sb.top)], op:fc.opacity, z:fc.zIndex}});
return JSON.stringify({scrollY:R(scrollY), q:sc.style.getPropertyValue('--q'), qc:sc.parentElement.style.getPropertyValue('--qc'), r:sc.style.getPropertyValue('--r'),
 vars:{hw:sc.style.getPropertyValue('--hw'),hcy:sc.style.getPropertyValue('--hcy'),dx:sc.style.getPropertyValue('--dx'),hs0:sc.style.getPropertyValue('--hs0')},
 sec:rr(sc), secBg:cs.backgroundColor, covBg:cov&&getComputedStyle(cov).backgroundColor, cov:rr(cov), ov:rr(ov), ovBg:ov&&getComputedStyle(ov).backgroundColor,
 spot:{l:ca.left,t:ca.top,w:ca.width,h:ca.height,tf:ca.transform,op:ca.opacity,bg:ca.backgroundImage},
 head:{r:rr(h),ff:hcs.fontFamily,fs:hcs.fontSize,lh:hcs.lineHeight,ls:hcs.letterSpacing,fw:hcs.fontWeight,c:hcs.color},
 fig, dev:rr(document.querySelector('.hy-cover__live .ika-device')), phone:rr(document.querySelector('.hy-cover__phone')), stage:rr(document.querySelector('.hy-cover__stage')), tag:rr(document.querySelector('.hy-cover__tag')),
 ovIdx:rr(document.querySelector('.ov__index')), ovText:rr(document.querySelector('.ov__text')), ovImg:rr(document.querySelector('.ov__img'))})})()
