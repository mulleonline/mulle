/* Mulle! 직접 만들기 카드 목록 — 메인 페이지 상품창 맨 앞 카드와 관리자 페이지 「만들기 가격」 칸이 둘 다 이 목록을 읽어요.
   새 만들기 버튼을 더하려면 여기에 한 줄만 추가하면 돼요. (가격은 관리자 페이지에서 적어요)
   id: 가격을 저장하는 이름표 (영어 소문자·숫자·-·_ , 한 번 정하면 바꾸지 마세요 — 바꾸면 가격을 다시 적어야 해요)
   href: 누르면 가는 주소 / cat: 분류 (pots 화분 · acc 소품) / img: 샘플 이미지 / ko·en: 이름 (화면 읽기용 · 관리자 화면 표시용)
   guide: 메인 페이지 상세 팝업의 「만드는 과정」 — [단계 이름, 설명]을 한국어(ko)·영어(en)로 (3D 샘플은 models/sample-<id>.bin) */
window.MULLE_MAKES=[
 {id:'wheel',    href:'mini-pot.html?mode=wheel',    cat:'pots',img:'images/sample-pot-wheel.png',   ko:'비대칭 화분',  en:'Asymmetric pot',
   guide:{ko:[['성형','물레 위 흙을 손으로 누르고 당기듯 모양을 빚어요. 누르는 범위와 입구·굽 모서리 둥글기도 정할 수 있어요.'],['시문','글자와 문양을 새겨요.'],['출요','출력될 모양 그대로 확인하고 색을 골라 제작을 요청해요.']],
          en:[['Shaping','Shape the clay on the wheel by pressing and pulling, like by hand. Set the press size and round the rim and foot.'],['Decorating','Carve letters and patterns.'],['Kiln out','Check the exact print shape, pick a color and request it.']]}},
 {id:'designer', href:'mini-pot.html?mode=designer', cat:'pots',img:'images/sample-pot-designer.png',ko:'대칭 화분',en:'Symmetric pot',
   guide:{ko:[['성형','샘플에서 시작해 높이·지름과 옆선을 다듬어요.'],['시문','글자와 문양을 새겨요.'],['출요','출력될 모양 그대로 확인하고 색을 골라 제작을 요청해요.']],
          en:[['Shaping','Start from a sample and adjust height, width and profile.'],['Decorating','Carve letters and patterns.'],['Kiln out','Check the exact print shape, pick a color and request it.']]}},
 {id:'br2',      href:'bracelet.html',               cat:'acc', img:'images/sample-br2.png',         ko:'두줄 팔찌 만들기',  en:'Make a double bracelet',
   guide:{ko:[['사이즈','손목 둘레와 여유, 큰 파츠 개수를 정해요.'],['시문','파츠마다 입체 무늬나 글자·문양을 넣어요.'],['미리보기','출력될 모양 그대로 확인하고 색을 골라 제작을 요청해요.']],
          en:[['Size','Set your wrist size, ease and the number of large parts.'],['Decorating','Add raised shapes, letters or patterns to each part.'],['Preview','Check the exact print shape, pick a color and request it.']]}},
 {id:'br1',      href:'bracelet-1.html',             cat:'acc', img:'images/sample-br1.png?v=2',     ko:'한줄 팔찌 만들기',  en:'Make a single bracelet',
   guide:{ko:[['사이즈','손목 둘레와 여유를 정해요.'],['파츠 끼우기','파츠를 원하는 순서로 끼우거나, 랜덤으로 채워요.'],['미리보기','출력될 모양 그대로 확인하고 색을 골라 제작을 요청해요.']],
          en:[['Size','Set your wrist size and ease.'],['Stringing','String cubes, bars, cylinders, large and small beads and prisms in any order — or fill at random.'],['Preview','Check the exact print shape, pick a color and request it.']]}},
 {id:'cake',     href:'cake.html',                   cat:'acc', img:'images/sample-cake.png',        ko:'케이크 만들기',     en:'Make a cake',
   guide:{ko:[['종류','클리커, 초 꽂는 케이크, 키링 중에 골라요.'],['꾸미기','토핑, 윗면 바탕, 테두리 크림을 골라요.'],['색상','색을 고르고 3D로 확인한 뒤 제작을 요청해요.']],
          en:[['Type','Choose a clicker, a candle cake or a keyring.'],['Decorate','Pick a topping, the top surface and a cream border.'],['Color','Pick a color, check it in 3D and request it.']]}},
 {id:'hum',      href:'hum.html',                    cat:'pots',img:'images/sample-hum.png?v=2',         ko:'소리 화분',   en:'Sound pot',
   guide:{ko:[['흥얼거리기','최대 10초 동안 흥얼거리면 흙이 아래에서 위로 쌓여요. 길게 부를수록 키가 커지고, 높은 음은 넓게, 낮은 음은 좁게 빚어져요.'],['다듬기','부드럽게·생생하게 중에서 다듬는 정도를 고르면, 모양 그대로 최대 크기로 맞춰져요.'],['시문 · 출요','화분 만들기로 이어서 글자와 문양을 새기고, 색을 골라 제작을 요청해요.']],
          en:[['Hum','Hum for up to 10 seconds and clay builds up from the bottom. Longer humming makes it taller, high notes wider and low notes narrower.'],['Refine','Choose how smooth or vivid it should be. The shape is then sized up to the maximum.'],['Decorate · kiln out','Continue in the pot maker to add letters and patterns, pick a color and request it.']]}},
 {id:'air',      href:'air.html',                    cat:'pots',img:'images/sample-air.png?v=2',         ko:'물레 화분',         en:'Wheel pot',
   guide:{ko:[['빚기','카메라 앞에서 손을 움직이거나, 화면을 손가락으로 끌어 물레 위 흙을 빚어요.'],['끌어올리기 · 끌어내리기','엄지와 검지를 집은 채 위로 올리면 흙이 높아지고, 아래로 내리면 낮아져요.'],['시문 · 출요','화분 만들기로 이어서 글자와 문양을 새기고, 색을 골라 제작을 요청해요.']],
          en:[['Shape','Move your hand in front of the camera, or drag on the screen, to shape the clay on the wheel.'],['Pull up · push down','Pinch your thumb and index finger and lift to raise the clay, or lower to push it down.'],['Decorate · kiln out','Continue in the pot maker to add letters and patterns, pick a color and request it.']]}},
 /* 아스키아트: 무료 도구라 팝업 없이 바로 페이지로 가요 (pop:false). cat:'etc' 이라 「전체」에서만 보여요 */
 {id:'ascii',    href:'ascii.html',                  cat:'etc', img:'images/sample-ascii.png',       ko:'아스키아트',        en:'ASCII art', pop:false}
];
