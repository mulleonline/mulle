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
/* 로고 느낌표: 글꼴(IBM Plex Mono)의 '!'는 아래로 갈수록 가늘어져 옆선이 비스듬해 보여서, 굵기가 일정한 곧은 막대 + 네모난 점으로 바꿔 그려요.
   'Mulle!'만 적힌 로고 링크·제목과 아래 푸터의 '© MULLE!'를 찾아 바꾸므로 페이지 디자인을 고쳐도 그대로 적용돼요. (글자를 다시 쓰는 경우에도 자동으로 다시 바꿔요) */
(function(){
 var CSS='.mbang{display:inline-block;position:relative;width:.6em;height:.7em;vertical-align:baseline}'+
  '.mbang:before,.mbang:after{content:"";position:absolute;left:50%;background:currentColor}'+
  '.mbang:before{top:0;bottom:.26em;width:.14em;margin-left:-.07em}'+
  '.mbang:after{bottom:0;width:.14em;height:.14em;margin-left:-.07em}';
 function fix(){
  if(!document.getElementById('mbangCss')){var st=document.createElement('style');st.id='mbangCss';st.textContent=CSS;(document.head||document.documentElement).appendChild(st)}
  var els=document.querySelectorAll('a,h1,footer span');
  for(var i=0;i<els.length;i++){var e=els[i],m=/^\s*(©\s*)?Mulle!\s*$/i.exec(e.textContent);if(e.children.length||!m)continue;
   var tx=e.textContent.trim();e.textContent=tx.slice(0,-1);var s=document.createElement('span');s.className='mbang';s.setAttribute('aria-hidden','true');e.appendChild(s);
   if(!e.getAttribute('aria-label'))e.setAttribute('aria-label',tx)}}
 var q=0;function later(){if(q)return;q=1;requestAnimationFrame(function(){q=0;fix()})}
 function start(){fix();try{new MutationObserver(function(ms){for(var i=0;i<ms.length;i++){var m=ms[i],t=m.target.nodeType===3?m.target.parentNode:m.target;if(t&&t.nodeType===1&&/^(A|H1|SPAN)$/.test(t.nodeName)){later();return}
   for(var j=0;j<m.addedNodes.length;j++){var n=m.addedNodes[j];if(n.nodeType===1&&(/^(A|H1)$/.test(n.nodeName)||n.querySelector('a,h1,span'))){later();return}}}}).observe(document.body,{childList:true,subtree:true,characterData:true})}catch(x){}}
 if(document.readyState==='loading')document.addEventListener('DOMContentLoaded',start);else start();
})();
