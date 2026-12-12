/* Mulle! 직접 만들기 카드 목록 — 메인 페이지 상품창 맨 앞 카드와 관리자 페이지 「만들기 가격」 칸이 둘 다 이 목록을 읽어요.
   새 만들기 버튼을 더하려면 여기에 한 줄만 추가하면 돼요. (가격은 관리자 페이지에서 적어요)
   id: 가격을 저장하는 이름표 (영어 소문자·숫자·-·_ , 한 번 정하면 바꾸지 마세요 — 바꾸면 가격을 다시 적어야 해요)
   href: 누르면 가는 주소 / cat: 분류 (pots 화분 · acc 소품) / img: 샘플 이미지 / ko·en: 이름 (화면 읽기용 · 관리자 화면 표시용)
   guide: 메인 페이지 상세 팝업의 「만드는 과정」 — [단계 이름, 설명]을 한국어(ko)·영어(en)로 (3D 샘플은 models/sample-<id>.bin) */
window.MULLE_MAKES=[
 {id:'wheel',    href:'mini-pot.html?mode=wheel',    cat:'pots',img:'images/sample-pot-wheel.png',   ko:'물레 화분 만들기',  en:'Make a wheel pot',
   guide:{ko:[['성형','물레 위 흙을 손으로 누르고 당기듯 모양을 빚어요. 누르는 범위와 입구·굽 모서리 둥글기도 정할 수 있어요.'],['시문','글자와 문양을 새겨요.'],['출요','색과 유광·무광을 고르고 제작을 요청하면 3D 프린팅해서 보내 드려요.']],
          en:[['Shaping','Shape the clay on the wheel by pressing and pulling, like by hand. Set the press size and round the rim and foot.'],['Decorating','Carve letters and patterns.'],['Kiln out','Pick a color and glossy or matte finish, then request it — we 3D print and ship it.']]}},
 {id:'designer', href:'mini-pot.html?mode=designer', cat:'pots',img:'images/sample-pot-designer.png',ko:'디자이너 화분 만들기',en:'Make a designer pot',
   guide:{ko:[['성형','샘플(경사형·직선형·볼록형·립형, 원형·사각형)에서 시작해 높이·지름과 옆선을 다듬어요.'],['시문','글자(서체 선택)와 문양을 새겨요.'],['출요','색과 유광·무광을 고르고 제작을 요청하면 3D 프린팅해서 보내 드려요.']],
          en:[['Shaping','Start from a sample (tapered, straight, bulging, rim — round or square) and adjust height, width and profile.'],['Decorating','Carve letters (choose a typeface) and patterns.'],['Kiln out','Pick a color and glossy or matte finish, then request it — we 3D print and ship it.']]}},
 {id:'br2',      href:'bracelet.html',               cat:'acc', img:'images/sample-br2.png',         ko:'두줄 팔찌 만들기',  en:'Make a double bracelet',
   guide:{ko:[['사이즈','손목 둘레와 여유, 큰 파츠 개수를 정해요.'],['시문','파츠마다 입체 무늬나 글자·문양을 넣어요.'],['미리보기','출력될 모양 그대로 확인하고 색을 골라 제작을 요청해요.']],
          en:[['Size','Set your wrist size, ease and the number of large parts.'],['Decorating','Add raised shapes, letters or patterns to each part.'],['Preview','Check the exact print shape, pick a color and request it.']]}},
 {id:'br1',      href:'bracelet-1.html',             cat:'acc', img:'images/sample-br1.png?v=2',     ko:'한줄 팔찌 만들기',  en:'Make a single bracelet',
   guide:{ko:[['사이즈','손목 둘레와 여유를 정해요.'],['파츠 끼우기','정육면체·직사각형·원통·큰 구슬·작은 구슬·삼각기둥을 원하는 순서로 끼우거나, 랜덤으로 채워요.'],['미리보기','출력될 모양 그대로 확인하고 색을 골라 제작을 요청해요.']],
          en:[['Size','Set your wrist size and ease.'],['Stringing','String cubes, bars, cylinders, large and small beads and prisms in any order — or fill at random.'],['Preview','Check the exact print shape, pick a color and request it.']]}},
 {id:'cake',     href:'cake.html',                   cat:'acc', img:'images/sample-cake.png',        ko:'케이크 만들기',     en:'Make a cake',
   guide:{ko:[['종류','클리커(누르면 딸깍), 초 꽂는 케이크, 키링 중에 골라요.'],['꾸미기','토핑(딸기·하트·리본·없음), 윗면 바탕(매끈·격자), 테두리 크림을 골라요.'],['색상','색을 고르고 3D로 확인한 뒤 제작을 요청해요.']],
          en:[['Type','Choose a clicker (it clicks when pressed), a candle cake or a keyring.'],['Decorate','Pick a topping (strawberry, heart, ribbon or none), the top surface (smooth or quilted) and a cream border.'],['Color','Pick a color, check it in 3D and request it.']]}}
];
