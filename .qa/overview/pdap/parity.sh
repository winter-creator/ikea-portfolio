#!/bin/bash
W=$1; H=$2; S="--session pdap"; ab(){ agent-browser $S "$@" 2>/dev/null; }
ab set media light >/dev/null; ab set viewport $W $H >/dev/null
M='(sel,t,p1,p2,g,img)=>{const R=n=>Math.round(n*10)/10;const el=document.querySelector(sel);const sec=el.closest("section");const sb=sec.getBoundingClientRect();const r=s=>{const b=el.querySelector(s).getBoundingClientRect();return [R(b.left),R(b.top-sb.top),R(b.width),R(b.height)].join("/")};const im=el.querySelector(img).getBoundingClientRect();const cs=s=>{const c=getComputedStyle(el.querySelector(s));return [c.fontSize,c.lineHeight,c.fontWeight,c.letterSpacing,c.color].join(" ")};
return JSON.stringify({secTop:R(sb.top),secH:R(sb.height),title:r(t),p1:r(p1),p2:r(p2),goal:r(g),lamp:[R(im.left),R(im.top-sb.top),R(im.width),R(im.height)].join("/"),fTitle:cs(t),fP:cs(p1),fG:cs(g),hOv:document.documentElement.scrollWidth-document.documentElement.clientWidth})}'
ab open "http://localhost:3000/proto/overview/refinement?opt=pd-ap&at=overview&line=scroll&map=visible&lw=88&pm=light" >/dev/null; ab wait 2600 >/dev/null
echo "pd-ap   $(ab eval "($M)('.pd-ap','.nx__title','.nx-p1','.nx-p2','.nx__goal p','.pd__photo')")"
ab open "http://localhost:3000/proto/overview/refinement?opt=pd-f&at=overview" >/dev/null; ab wait 2600 >/dev/null
echo "pd-f    $(ab eval "($M)('.ovr--pd-f .ovp','.ovp__title','.ovp__p1','.ovp__p2','.ovp__goal p','.ovp__on')")"
ab open "http://localhost:3000/proto/showcase" >/dev/null; ab wait 2200 >/dev/null
ab eval "(()=>{const s=document.querySelector('.sc .ov');scrollTo(0,s.getBoundingClientRect().top+scrollY);return 1})()" >/dev/null; ab wait 600 >/dev/null
echo "final   $(ab eval "($M)('.sc .ovp','.ovp__title','.ovp__p1','.ovp__p2','.ovp__goal p','.ovp__on')")"
echo "errors: $(ab errors 2>&1 | head -c 300)"; echo "console: $(ab console 2>&1 | grep -iE 'error|warn|hydrat' | head -5)"
