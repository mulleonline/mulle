/* Mulle! 모든 페이지가 같이 쓰는 설정 — 서버(Apps Script) 주소, 한영 전환, 메뉴 */
window.MULLE={
 API:'https://script.google.com/macros/s/AKfycbwDXOtW_OjszMveARWrLiPRBfYrbAIQN_7uFYEQ35nP8E5rzbjbloaXtbXtrqCs5yr9yw/exec',
 lang:function(){try{return localStorage.getItem('lang')==='ko'?'ko':'en'}catch(e){return 'en'}},
 setLang:function(l){try{localStorage.setItem('lang',l)}catch(e){}},
 /* 왼쪽 위 메뉴 버튼: 열기/닫기, 바깥을 누르거나 Esc로 닫기 */
 menu:function(){var b=document.getElementById('menuBtn'),m=document.getElementById('menu');if(!b||!m)return;
  b.addEventListener('click',function(e){e.stopPropagation();m.hidden=!m.hidden;b.setAttribute('aria-expanded',String(!m.hidden))});
  m.addEventListener('click',function(e){e.stopPropagation();if(e.target.closest('a'))m.hidden=true});
  document.addEventListener('click',function(){m.hidden=true});
  document.addEventListener('keydown',function(e){if(e.key==='Escape')m.hidden=true})}
};
