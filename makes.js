/* Mulle! 직접 만들기 카드 목록 — 메인 페이지 상품창 맨 앞 카드와 관리자 페이지 「만들기 가격」 칸이 둘 다 이 목록을 읽어요.
   새 만들기 버튼을 더하려면 여기에 한 줄만 추가하면 돼요. (가격은 관리자 페이지에서 적어요)
   id: 가격을 저장하는 이름표 (영어 소문자·숫자·-·_ , 한 번 정하면 바꾸지 마세요 — 바꾸면 가격을 다시 적어야 해요)
   href: 누르면 가는 주소 / cat: 분류 (pots 화분 · acc 소품) / img: 샘플 이미지 / ko·en: 이름 (화면 읽기용 · 관리자 화면 표시용) */
window.MULLE_MAKES=[
 {id:'wheel',    href:'mini-pot.html?mode=wheel',    cat:'pots',img:'images/sample-pot-wheel.png',   ko:'물레 화분 만들기',  en:'Make a wheel pot'},
 {id:'designer', href:'mini-pot.html?mode=designer', cat:'pots',img:'images/sample-pot-designer.png',ko:'디자이너 화분 만들기',en:'Make a designer pot'},
 {id:'br2',      href:'bracelet.html',               cat:'acc', img:'images/sample-br2.png',         ko:'두줄 팔찌 만들기',  en:'Make a double bracelet'},
 {id:'br1',      href:'bracelet-1.html',             cat:'acc', img:'images/sample-br1.png?v=2',     ko:'한줄 팔찌 만들기',  en:'Make a single bracelet'},
 {id:'cake',     href:'cake.html',                   cat:'acc', img:'images/sample-cake.png',        ko:'케이크 만들기',     en:'Make a cake'}
];
