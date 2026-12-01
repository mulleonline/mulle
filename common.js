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
