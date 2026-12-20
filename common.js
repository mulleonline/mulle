/* Mulle! 모든 페이지가 같이 쓰는 설정 — 서버(Apps Script) 주소, 한영 전환, 메뉴 */
window.MULLE={
 /* 3D 프린팅 적층 결(은은하게): 모양은 그대로 두고, 화면에 그릴 때만 높이 방향으로 0.5mm 간격 줄무늬가 빛에 비치게 해요.
    줄이 화면에서 너무 촘촘해지면(멀리서 볼 때) 흐리게 해서 물결 모양 간섭무늬가 생기지 않게 해요.
    mat: three.js 재질, o.axis: 'y'(화분·물레) 또는 'z'(케이크처럼 z가 위인 장면), o.period(mm), o.amp(세기) */
 layer:function(mat,o){if(!mat||mat.__layer)return mat;o=o||{};var P=o.period||.5,A=o.amp||.012,ax=o.axis==='z'?'z':'y',prev=mat.onBeforeCompile;mat.__layer=1;mat.extensions=mat.extensions||{};mat.extensions.derivatives=true;
  mat.onBeforeCompile=function(sh,r){if(prev)prev.call(this,sh,r);sh.uniforms.lP={value:P};sh.uniforms.lA={value:A};
   sh.vertexShader=sh.vertexShader.replace('#include <common>','#include <common>\nvarying float vLH;').replace('#include <worldpos_vertex>','#include <worldpos_vertex>\nvLH=(modelMatrix*vec4(transformed,1.0)).'+ax+';');
   sh.fragmentShader=sh.fragmentShader.replace('#include <common>','#include <common>\nvarying float vLH;uniform float lP;uniform float lA;').replace('#include <normal_fragment_maps>','#include <normal_fragment_maps>\n{float t=vLH/lP;float aa=clamp(3.0-fwidth(t)*12.0,0.0,1.0);float f=fract(t)-0.5;float hg=aa*lA*(1.0-4.0*f*f);vec2 dH=vec2(dFdx(hg),dFdy(hg));vec3 sx=dFdx(-vViewPosition),sy=dFdy(-vViewPosition);vec3 r1=cross(sy,normal),r2=cross(normal,sx);float det=dot(sx,r1);normal=normalize(abs(det)*normal-sign(det)*(dH.x*r1+dH.y*r2));}')};
  mat.customProgramCacheKey=function(){return 'mulleLayer'+ax+P+A};mat.needsUpdate=true;return mat},
 API:'https://script.google.com/macros/s/AKfycbwfltLJ7Vcv3K2Xh8nvuAn3xpuoobvNlw22lkKKfF4Qcww8hu2nA5-93LWfqttvatLQug/exec',
 lang:function(){try{return localStorage.getItem('lang')==='ko'?'ko':'en'}catch(e){return 'en'}},
 /* 가격 표시: 숫자만 적으면 자릿수 쉼표와 단위(원)를 붙인다. 35000 → 35,000원 (영어 화면은 ₩35,000). 글자가 섞인 값(예: 가격 미정)은 그대로 */
 money:function(v,l){var s=String(v==null?'':v).trim();if(!s)return '';var m=/^[₩\s]*(\d[\d,\s]*)(\.\d+)?\s*(원|won|krw)?$/i.exec(s);if(!m)return s;var n=Number(m[1].replace(/[,\s]/g,'')+(m[2]||''));if(!isFinite(n))return s;var t=n.toLocaleString(l==='ko'?'ko-KR':'en-US',{maximumFractionDigits:0});return l==='ko'?t+'원':'₩'+t},
 setLang:function(l){try{localStorage.setItem('lang',l)}catch(e){}},
 /* ===== 무통장입금 ===== 서버 설정(config)을 불러 두고, 주문 확인 화면의 예상 금액과 접수 화면의 입금 안내 상자를 만든다 */
 cfg:null,
 getCfg:function(){var M=this;return fetch(M.API+'?action=config').then(function(r){return r.json()}).then(function(j){if(j&&j.ok)M.cfg=j;return j})},
 /* mk: 만들기 종류(makes.js의 id). 가격이 숫자가 아니면 null */
 quote:function(mk){var c=this.cfg;if(!c||!c.mkPrices)return null;var s=String(c.mkPrices[mk]==null?'':c.mkPrices[mk]).replace(/[,\s원₩]/g,'');if(!/^\d{1,9}$/.test(s))return null;var p=Number(s),sh=c.pay?Number(c.pay.ship)||0:0;return {price:p,ship:sh,total:p+sh}},
 won:function(n,l){n=Number(n);return l==='ko'?n.toLocaleString('ko-KR')+'원':'₩'+n.toLocaleString('en-US')},
 quoteText:function(mk,l){var q=this.quote(mk),M=this;if(!q)return l==='ko'?'입금 금액은 주문 확인 후 연락처로 안내해 드려요.':'We will contact you with the amount to pay after checking your order.';
  return (l==='ko'?'입금 금액: ':'Amount to pay: ')+M.won(q.total,l)+(q.ship?(l==='ko'?' (상품 '+M.won(q.price,l)+' + 배송비 '+M.won(q.ship,l)+')':' (item '+M.won(q.price,l)+' + shipping '+M.won(q.ship,l)+')'):'')},
 /* 접수 응답(j)으로 입금 안내 상자를 만든다: 금액 · 계좌(복사 버튼) · 입금자명 · 기한 */
 /* 스마트스토어 상품 주소 (관리자 → 만들기 버튼 → 상세에서 정해요). 없으면 null */
 storeUrl:function(mk){var c=this.cfg,d=c&&c.mkDetail&&c.mkDetail[mk],u=d&&String(d.st||'');return /^https:\/\/((m\.)?smartstore\.naver\.com|naver\.me)\/\S{1,300}$/.test(u||'')?u:null},
 /* 접수된 주문번호를 크고 굵게 + 복사 버튼 */
 oidBox:function(oid,l){var ko=l==='ko',d=document,w=d.createElement('div');w.style.cssText='display:flex;align-items:center;gap:10px;flex-wrap:wrap;margin:4px 0 12px';
  var k=d.createElement('span');k.style.cssText='font-size:13px;opacity:.7';k.textContent=ko?'주문번호':'Order number';
  var v=d.createElement('b');v.style.cssText='font-size:22px;font-weight:700;letter-spacing:.02em;user-select:all;-webkit-user-select:all';v.textContent=oid;
  var c=d.createElement('button');c.type='button';c.className='btn';c.style.cssText='padding:4px 10px;font-size:11px;min-height:0';c.textContent=ko?'복사':'Copy';
  c.onclick=function(){MULLE.copy(oid,function(){c.textContent=ko?'복사했어요':'Copied';setTimeout(function(){c.textContent=ko?'복사':'Copy'},1500)},l)};
  w.append(k,v,c);return w},
 copy:function(t,done,l){try{navigator.clipboard.writeText(t).then(done,function(){prompt(l==='ko'?'복사해 주세요':'Copy this',t)})}catch(e){prompt(l==='ko'?'복사해 주세요':'Copy this',t)}},
 /* 스마트스토어 결제 상자: 누르면 주문번호를 복사하고 상품 페이지를 새 창으로 열어요 */
 storeBox:function(oid,mk,l){var M=this,u=M.storeUrl(mk);if(!u)return null;var ko=l==='ko',d=document,box=d.createElement('div');box.style.cssText='border:2px solid var(--red,#e5321f);padding:12px 14px;margin:0 0 12px';
  var h=d.createElement('div');h.style.cssText='font-weight:700;font-size:13px;margin:0 0 6px;letter-spacing:.04em';h.textContent=ko?'카드 · 네이버페이로 결제':'Pay by card or Naver Pay';
  var p=d.createElement('p');p.style.cssText='margin:0 0 10px;font-size:12.5px;line-height:1.55';p.textContent=ko?'버튼을 누르면 주문번호가 복사되고 스마트스토어 상품 페이지가 열려요. 「Mulle 주문번호」 칸에 붙여 넣고 구매해 주세요.':'Tap the button to copy your order number and open the Smart Store page. Paste it into the "Mulle 주문번호" field, then buy.';
  var a=d.createElement('a');a.href=u;a.target='_blank';a.rel='noopener';a.className='btn primary wide';a.style.cssText='display:flex;align-items:center;justify-content:center;text-decoration:none;box-sizing:border-box;width:100%';a.textContent=ko?'스마트스토어에서 결제하기':'Pay on Smart Store';
  a.onclick=function(){try{navigator.clipboard.writeText(oid).catch(function(){})}catch(e){}}; /* 링크는 그대로 열리고, 복사는 같은 탭에서 함께 */
  var n=d.createElement('p');n.style.cssText='margin:8px 0 0;font-size:11.5px;line-height:1.5;opacity:.75';n.textContent=ko?'복사가 안 되면 위의 주문번호를 길게 눌러 복사해 주세요.':'If copying fails, press and hold the order number above to copy it.';
  box.append(h,p,a,n);return box},
 /* 접수 완료 화면: 주문번호 · 안내 문구 · (스마트스토어 결제) · 무통장입금 */
 doneBlock:function(j,oid,name,l,mk){var M=this,ko=l==='ko',d=document,f=d.createDocumentFragment(),st=M.storeBox(oid,mk,l);
  var t=d.createElement('p');t.className='st';t.style.whiteSpace='pre-line';
  t.textContent=ko?(st?'주문서가 접수됐어요. 아래 방법 중 하나로 결제해 주시면 확인 후 제작을 시작해요.':'주문서가 접수됐어요. 아래 계좌로 입금해 주시면 확인 후 제작을 시작해요.')+'\n주문한 디자인은 「내 보관함」에 자동으로 저장했어요.'
   :(st?'Your order has been received. Please pay with one of the options below — we start making it once payment is confirmed.':'Your order has been received. Please send the payment to the account below — we start making it once payment is confirmed.')+'\nYour design has been saved to "My library" automatically.';
  f.append(M.oidBox(oid,l),t);if(st)f.appendChild(st);f.appendChild(M.payBox(j,name,l));return f},
 payBox:function(j,name,l){var M=this,ko=l==='ko',d=document,box=d.createElement('div');box.style.cssText='border:2px solid var(--ink,#111);padding:12px 14px;margin:0 0 12px';
  var p=j&&j.pay?j.pay:(M.cfg&&M.cfg.pay)||null;
  function row(k,v,copy){var r=d.createElement('div');r.style.cssText='display:flex;align-items:center;gap:8px;padding:6px 0;border-top:1px solid var(--line,#ddd);font-size:13px';
   var a=d.createElement('span');a.style.cssText='flex:none;width:76px;opacity:.65;font-size:12px';a.textContent=k;var b=d.createElement('span');b.style.cssText='flex:1;min-width:0;font-weight:600;word-break:break-all';b.textContent=v;r.append(a,b);
   if(copy){var c=d.createElement('button');c.type='button';c.className='btn';c.style.cssText='flex:none;padding:4px 10px;font-size:11px;min-height:0';c.textContent=ko?'복사':'Copy';
    c.onclick=function(){var done=function(){c.textContent=ko?'복사했어요':'Copied';setTimeout(function(){c.textContent=ko?'복사':'Copy'},1500)};
     try{navigator.clipboard.writeText(copy).then(done,function(){prompt(ko?'복사해 주세요':'Copy this',copy)})}catch(e){prompt(ko?'복사해 주세요':'Copy this',copy)}};r.appendChild(c)}
   box.appendChild(r);return r}
  var h=d.createElement('div');h.style.cssText='font-weight:700;font-size:13px;margin:0 0 6px;letter-spacing:.04em';h.textContent=ko?'무통장입금 안내':'Bank transfer';box.appendChild(h);
  if(j&&j.amount!=null)row(ko?'입금 금액':'Amount',M.won(j.amount,l)+(j.ship?(ko?' (배송비 '+M.won(j.ship,l)+' 포함)':' (incl. shipping '+M.won(j.ship,l)+')'):''),String(j.amount));
  else row(ko?'입금 금액':'Amount',ko?'확인 후 연락처로 안내해 드려요':'We will contact you with the amount');
  if(p){row(ko?'입금 계좌':'Account',p.bank+' '+p.acct,String(p.acct).replace(/[^0-9]/g,''));row(ko?'예금주':'Holder',p.holder)}
  if(name)row(ko?'입금자명':'Depositor',name);
  if(j&&j.due)row(ko?'입금 기한':'Pay by',j.due+(ko?' 까지':' (KST)'));
  var n=d.createElement('p');n.style.cssText='margin:8px 0 0;font-size:11.5px;line-height:1.5;opacity:.75';n.textContent=ko?'입금자명이 주문자 이름과 같아야 확인이 빨라요. 입금이 확인되면 제작을 시작해요.':'Please use the same name as on the order. We start making it once payment is confirmed.';box.appendChild(n);
  return box},
 /* 왼쪽 위 메뉴 버튼: 열기/닫기, 바깥을 누르거나 Esc로 닫기 */
 menu:function(){var b=document.getElementById('menuBtn'),m=document.getElementById('menu');if(!b||!m)return;
  b.addEventListener('click',function(e){e.stopPropagation();m.hidden=!m.hidden;b.setAttribute('aria-expanded',String(!m.hidden))});
  m.addEventListener('click',function(e){e.stopPropagation();if(e.target.closest('a'))m.hidden=true});
  document.addEventListener('click',function(){m.hidden=true});
  document.addEventListener('keydown',function(e){if(e.key==='Escape')m.hidden=true})}
};
/* 로고 느낌표: 글꼴(IBM Plex Mono)의 '!'는 아래로 갈수록 가늘어져 옆선이 비스듬해 보여서, 로고에만 '!' 한 글자짜리 작은 글꼴(MulleBang: 굵기가 일정한 곧은 막대 + 네모난 점)을 씌워요.
   진짜 글자라서 드래그해 복사하면 느낌표도 같이 복사되고, 선택했을 때 색도 다른 글자와 같이 바뀌어요.
   'Mulle!'만 적힌 로고 링크·제목과 아래 푸터의 '© MULLE!'에 붙으므로 페이지 디자인을 고쳐도 그대로 적용돼요 */
(function(){
 var CSS="@font-face{font-family:'MulleBang';font-weight:100 900;font-style:normal;unicode-range:U+0021;src:url(data:font/woff;base64,d09GRgABAAAAAAJ4AAoAAAAAApwAAQAAAAAAAAAAAAAAAAAAAAAAAAAAAABPUy8yAAABZAAAADEAAABgRi1Eq2NtYXAAAAGgAAAAKgAAADQADAB0Z2x5ZgAAAdQAAAA+AAAAPrH8J/5oZWFkAAAA9AAAADYAAAA2L4p0gGhoZWEAAAEsAAAAIAAAACQF9wGraG10eAAAAZgAAAAGAAAABgM+AABsb2NhAAABzAAAAAYAAAAGAB8ADG1heHAAAAFMAAAAFwAAACAABQAKbmFtZQAAAhQAAABTAAAAZphVmuRwb3N0AAACaAAAAA8AAAAmAAgAAAABAAAAAQAAEquf218PPPUAAwPoAAAAAOdAGHIAAAAA50AYcgAAAAAB9AK8AAAAAwACAAAAAAAAeJxjYGRgYGH895aBgSmCgYEhhfELAyMDKmAEAFzFA6d4nGNgZGBgYGLgYGBiYACz0AAAAY0AEAB4nGNgZopgnMDAysDCQBgwInPs7e3tGRgYFBkUWRj/vWVgYGFkFEZTr8DAAAC4eQRgAAAAAlgAAADmAAB4nCXHQQ0AIAwAscImAQHg3xRORjI+dykmAksY/bSRsn2qfuu2PU/3Bn0AAAAAAAwAHwAAAAEAAAAAAfQCvAADAAAxESERAfQCvP1EAAIA5gAAAXICuQADAAcAABMRMxEDNTMV5oyMjAEEAbX+S/78jIwAAHicLYgxCsAgEMByVigupfQJfUQf4O7SHzgctxwOgv8vSjOEECDyIEyEtDwJ7CQ2JCaEi/PvwMFdhrvm2uxVG147hYHjKJlKw3hRbN1K/wCaVw1iAHicY2BiwA9A8iwAAH4ACQA=) format('woff')}";
 function fix(){
  if(!document.getElementById('mbangCss')){var st=document.createElement('style');st.id='mbangCss';st.textContent=CSS;(document.head||document.documentElement).appendChild(st)}
  var els=document.querySelectorAll('a,h1,footer span');
  for(var i=0;i<els.length;i++){var e=els[i];if(e.getAttribute('data-mbang')||e.children.length||!/^\s*(©\s*)?Mulle!\s*$/i.test(e.textContent))continue;
   e.setAttribute('data-mbang','1');e.style.fontFamily="'MulleBang',"+getComputedStyle(e).fontFamily}}
 var q=0;function later(){if(q)return;q=1;requestAnimationFrame(function(){q=0;fix()})}
 function start(){fix();try{new MutationObserver(function(ms){for(var i=0;i<ms.length;i++){var m=ms[i];for(var j=0;j<m.addedNodes.length;j++){var n=m.addedNodes[j];if(n.nodeType===1&&(/^(A|H1|SPAN)$/.test(n.nodeName)||n.querySelector('a,h1,span'))){later();return}}}}).observe(document.body,{childList:true,subtree:true})}catch(x){}}
 if(document.readyState==='loading')document.addEventListener('DOMContentLoaded',start);else start();
})();
