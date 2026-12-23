/* 관리자 「보관 설정」 탭이 보여 주는 색상·샘플 목록 (mini-pot.html에 있는 목록의 복사본)
   ※ mini-pot.html 에 색상이나 샘플을 새로 추가하면 여기에도 똑같이 추가해야 관리자 화면에 나와요 */
const PRE=[
 {id:'pot1',cat:'pot',n:'Tapered',k:'경사형'},
 {id:'pot2',cat:'pot',n:'Straight',k:'직선형'},
 {id:'pot3',cat:'pot',n:'Bulging',k:'볼록형'},
 {id:'pot4',cat:'pot',n:'Rim',k:'립형'},
 {id:'pot5',cat:'pot',n:'Jar',k:'항아리형'},
 {id:'vase1',cat:'vase',n:'Tall',k:'꽂이형'},
 {id:'tray1',cat:'tray',n:'Straight wall',k:'세운 벽'},
 {id:'bowl1',cat:'bowl',n:'Bowl',k:'밥그릇'}
];
const COLORS_ALL=[
 {n:'Porcelain',k:'백자',c:'#f2efe6',g:33},
 {n:'Black',k:'흑유',c:'#2b2724',g:33},
 {n:'Mint Green',k:'민트 그린',c:'#a6d9c3',g:42},
 {n:'Light Blue',k:'라이트 블루',c:'#9cc8e6',g:42},
 {n:'Peach Pink',k:'피치 핑크',c:'#f3b6c4',g:42}
];
const smpId=(p,sq)=>p.id+(sq?'_sq':''); /* 샘플 보관 이름: 원형은 pot1, 사각형은 pot1_sq */
let HIDE={colors:[],samples:[]};
function applyHide(h){HIDE={colors:(h&&h.colors)||[],samples:(h&&h.samples)||[]}}
try{const c=JSON.parse(localStorage.getItem('mulle_cfg')||'null');if(c)applyHide(c)}catch(e){}
fetch(MULLE.API+'?action=config').then(r=>r.json()).then(j=>{if(j&&j.ok&&j.hidden){applyHide(j.hidden);try{localStorage.setItem('mulle_cfg',JSON.stringify(j.hidden))}catch(e){}}}).catch(()=>{});
