/* Mulle! 모든 페이지가 같이 쓰는 설정 — 서버(Apps Script) 주소, 한영 전환, 메뉴 */
window.MULLE={
 API:'https://script.google.com/macros/s/AKfycbwfltLJ7Vcv3K2Xh8nvuAn3xpuoobvNlw22lkKKfF4Qcww8hu2nA5-93LWfqttvatLQug/exec',
 lang:function(){try{return localStorage.getItem('lang')==='ko'?'ko':'en'}catch(e){return 'en'}},
 /* 가격 표시: 숫자만 적으면 자릿수 쉼표와 단위(원)를 붙인다. 35000 → 35,000원 (영어 화면은 ₩35,000). 글자가 섞인 값(예: 가격 미정)은 그대로 */
 money:function(v,l){var s=String(v==null?'':v).trim();if(!s)return '';var m=/^[₩\s]*(\d[\d,\s]*)(\.\d+)?\s*(원|won|krw)?$/i.exec(s);if(!m)return s;var n=Number(m[1].replace(/[,\s]/g,'')+(m[2]||''));if(!isFinite(n))return s;var t=n.toLocaleString(l==='ko'?'ko-KR':'en-US',{maximumFractionDigits:0});return l==='ko'?t+'원':'₩'+t},
 setLang:function(l){try{localStorage.setItem('lang',l)}catch(e){}},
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
