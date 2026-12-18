/* Mulle! 흥얼거리는 물레(hum.html) · 허공 물레(air.html)가 같이 쓰는 것
   - 물레 위 흙 3D (three.js r128): 옆선(33개 점)을 받아 돌아가는 흙으로 그려요
   - 화면 좌표 → 흙 위 좌표(반지름 mm, 높이 mm) 바꾸기
   - 화분 범위(높이 30~50mm, 최대 지름 40~60mm, 안쪽 공간 유지)로 맞추기
   - 완성한 모양을 화분 만들기(디자이너 모드)의 시문 단계로 넘기기
   - 인스타그램 등 앱 안 브라우저 안내 띠 */
(function(){
var GLOSSY=['#f2efe6','#2b2724'];
/* Mulle! 색상 (다른 만들기 페이지와 같은 5색): [영어, 색, 한글, 유광] */
var COLORS=[['Porcelain','#f2efe6','백자',1],['Black','#2b2724','흑유',1],['Mint Green','#a6d9c3','민트 그린',0],['Light Blue','#9cc8e6','라이트 블루',0],['Peach Pink','#f3b6c4','피치 핑크',0]];
var N=33,LIM={H:[30,50],W:[40,60]},RMIN=7,RMAX=30,WALL=2.5;
var clamp=function(v,a,b){return Math.min(b,Math.max(a,v))};

/* 옆선 다듬기: [1,2,1] 이웃 평균을 n번 (바닥·입구 끝점도 같이 다듬되 바깥 점은 한쪽만) */
function smooth(r,n){r=r.slice();for(var k=0;k<n;k++){var q=r.slice();for(var i=0;i<r.length;i++){var a=q[Math.max(0,i-1)],b=q[Math.min(r.length-1,i+1)];r[i]=(a+2*q[i]+b)/4}}return r}
/* 3D 프린팅이 가능하게: 위로 갈수록 바깥으로 너무 급하게 벌어지지 않게(점 사이 높이의 maxSlope배까지) */
function slopeLimit(r,H,maxSlope){var dy=H/(N-1),m=dy*(maxSlope||1.2);for(var i=1;i<r.length;i++)if(r[i]>r[i-1]+m)r[i]=r[i-1]+m;return r}

/* 최대 크기로 맞추기: 모양(높이·너비 비율)은 그대로 두고, 높이 50mm나 최대 지름 60mm 중 먼저 닿는 데까지 키워요.
   r: 33개 반지름(mm, 아래→위), H: 높이(mm). 안쪽 공간이 남도록 가장 좁은 곳은 RMIN 이상, 3D 프린팅이 되도록 급하게 벌어지지 않게 */
function fit(r,H){
 r=r.map(function(v){return Math.max(.5,v)});H=Math.max(1,H);
 var mx=Math.max.apply(null,r),k=Math.min(LIM.H[1]/H,LIM.W[1]/2/mx);
 H=clamp(H*k,LIM.H[0],LIM.H[1]);r=r.map(function(v){return clamp(v*k,RMIN,LIM.W[1]/2)});
 r=slopeLimit(r,H,1.2);mx=Math.max.apply(null,r);
 if(2*mx<LIM.W[0]){k=LIM.W[0]/2/mx;r=r.map(function(v){return v*k});mx=LIM.W[0]/2}
 return {r:r,H:Math.round(H*2)/2,W:Math.round(2*mx*100)/100,prof:r.map(function(v){return Math.round(v/mx*1e4)/1e4})}}

/* 화분 만들기 디자이너 모드로 넘기기: mini-pot.html 이 열리면서 이 모양을 불러와 시문 단계부터 시작해요 */
function handoff(f,color,from){
 /* 메인 페이지 팝업에서 고른 색(?color=)이 있으면 그 색으로 이어가요 */
 var qc=String(new URLSearchParams(location.search).get('color')||''),col=/^#[0-9a-fA-F]{6}$/.test(color||'')?color.toLowerCase():/^#[0-9a-fA-F]{6}$/.test(qc)?qc.toLowerCase():'#f2efe6';
 var d={v:1,mode:'designer',cat:'pot',cur:'pot1',custom:true,stage:'decorate',color:col,
  from:from||null,S:{prof:f.prof,H:f.H,W:f.W,wall:WALL,floor:3,hole:0,holes:0,rim:.8,foot:1.5,shape:'round',corner:6,ex:0,ez:0},decos:[]};
 try{sessionStorage.setItem('mulle_pend',JSON.stringify(d))}catch(e){}
 location.href='mini-pot.html?mode=designer'}

/* 앱 안 브라우저(인스타그램·페이스북·카카오톡·네이버·라인 등) */
function inApp(){return /Instagram|FBAN|FBAV|FB_IAB|KAKAOTALK|NAVER\(|Line\/|everytimeApp|DaumApps|wv\)/i.test(navigator.userAgent||'')}

/* ===== 물레 위 흙 3D ===== */
function Wheel(host){
 var W=host.clientWidth||400,Hh=host.clientHeight||400;
 var R=new THREE.WebGLRenderer({antialias:true,alpha:true,preserveDrawingBuffer:true});
 R.setPixelRatio(Math.min(2,window.devicePixelRatio||1));R.setSize(W,Hh);R.outputEncoding=THREE.sRGBEncoding;host.appendChild(R.domElement);
 var sc=new THREE.Scene(),cam=new THREE.PerspectiveCamera(30,W/Hh,1,2000);
 sc.add(new THREE.HemisphereLight(0xffffff,0x8f877c,.55));
 var dl=new THREE.DirectionalLight(0xffffff,.85);dl.position.set(-90,100,70);sc.add(dl);
 var dl2=new THREE.DirectionalLight(0xffffff,.25);dl2.position.set(80,40,-60);sc.add(dl2);
 var wheel=new THREE.Group();sc.add(wheel);
 /* 바닥판 없이, 화분 아래 옅은 그림자만 */
 var sh=document.createElement('canvas');sh.width=sh.height=128;var sg=sh.getContext('2d'),gr=sg.createRadialGradient(64,64,10,64,64,64);gr.addColorStop(0,'rgba(0,0,0,.16)');gr.addColorStop(1,'rgba(0,0,0,0)');sg.fillStyle=gr;sg.fillRect(0,0,128,128);
 var shadow=new THREE.Mesh(new THREE.PlaneGeometry(90,90),new THREE.MeshBasicMaterial({map:new THREE.CanvasTexture(sh),transparent:true,depthWrite:false}));shadow.rotation.x=-Math.PI/2;shadow.position.y=-.2;sc.add(shadow);
 /* 흙 색: 기본은 흰색(백자). 메인 페이지 팝업에서 고른 색(?color=)이 있으면 그 색. 돌아가는 게 보이도록 옅은 물레 자국(가로 결 + 세로 얼룩) */
 var qc=String(new URLSearchParams(location.search).get('color')||''),base=/^#[0-9a-fA-F]{6}$/.test(qc)?qc:'#f2efe6';
 var cv=document.createElement('canvas');cv.width=512;cv.height=128;var g=cv.getContext('2d');
 /* 무늬(가로 결·세로 얼룩) 위치는 한 번 정해 두고, 색만 바꿀 때 다시 칠해요 */
 var rows=[],streaks=[];for(var y=0;y<128;y+=3)rows.push([y,.015+.025*Math.random()]);
 for(var i=0;i<14;i++)streaks.push([Math.random()*512,3+Math.random()*10,.05+.07*Math.random(),2+Math.random()*4]);
 function paint(c){g.fillStyle=c;g.fillRect(0,0,512,128);
  rows.forEach(function(r){g.fillStyle='rgba(60,50,40,'+r[1]+')';g.fillRect(0,r[0],512,1)});
  streaks.forEach(function(q){g.fillStyle='rgba(255,255,255,'+q[2]+')';g.fillRect(q[0],0,q[1],128);g.fillStyle='rgba(60,50,40,.04)';g.fillRect(q[0]+12,0,q[3],128)})}
 paint(base);
 var tex=new THREE.CanvasTexture(cv);tex.wrapS=THREE.RepeatWrapping;tex.encoding=THREE.sRGBEncoding;
 var mat=new THREE.MeshStandardMaterial({color:0xffffff,map:tex,roughness:.55,side:THREE.DoubleSide});if(window.MULLE&&MULLE.layer)MULLE.layer(mat); /* 3D 프린팅 결 (common.js) */
 var pot=new THREE.Mesh(new THREE.BufferGeometry(),mat);wheel.add(pot);
 var P={r:[],H:0,lump:false};
 function build(r,H,opt){
  opt=opt||{};P.r=r.slice();P.H=H;var pts=[],n=r.length,t=Math.min(WALL,H*.25),fl=Math.min(3,H*.3),dy=n>1?H/(n-1):0,i;
  pts.push(new THREE.Vector2(0,0));
  for(i=0;i<n;i++)pts.push(new THREE.Vector2(Math.max(.3,r[i]),i*dy));
  if(opt.solid||H<12){pts.push(new THREE.Vector2(0,H))}
  else{
   var top=Math.max(.3,r[n-1]);pts.push(new THREE.Vector2(Math.max(.3,top-t*.5),H+t*.35));pts.push(new THREE.Vector2(Math.max(.2,top-t),H));
   for(i=n-1;i>=0;i--){var yy=i*dy;if(yy<fl)break;pts.push(new THREE.Vector2(Math.max(.2,r[i]-t),yy))}
   pts.push(new THREE.Vector2(0,fl))}
  var geo=new THREE.LatheGeometry(pts,72);geo.computeVertexNormals();
  /* 무늬 높이 맞추기: v를 높이(mm)/40 으로 */
  var uv=geo.attributes.uv,pos=geo.attributes.position;for(i=0;i<uv.count;i++)uv.setY(i,pos.getY(i)/40);
  pot.geometry.dispose();pot.geometry=geo}
 /* 카메라: 살짝 위에서 내려다봄. 흙이 화면 가운데에 오도록 */
 var view={el:13,dist:240,cy:23};
 function place(){var e=view.el*Math.PI/180;cam.position.set(0,view.cy+Math.sin(e)*view.dist,Math.cos(e)*view.dist);cam.lookAt(0,view.cy,0);cam.updateMatrixWorld()}
 place();
 function resize(){W=host.clientWidth||W;Hh=host.clientHeight||Hh;R.setSize(W,Hh);cam.aspect=W/Hh;cam.updateProjectionMatrix();fitView()}
 /* 높이 60mm·지름 64mm가 화면에 들어오게 거리 조절 */
 function fitView(){var vf=cam.fov*Math.PI/180,needH=66,needW=96/(cam.aspect||1);view.dist=Math.max(needH,needW)/2/Math.tan(vf/2)+40;place()}
 fitView();window.addEventListener('resize',resize);
 var spin=1.6,last=performance.now(),hooks=[];
 function loop(t){var dt=Math.min(.05,(t-last)/1000);last=t;wheel.rotation.y-=spin*dt;for(var i=0;i<hooks.length;i++)hooks[i](dt,t);R.render(sc,cam);requestAnimationFrame(loop)}
 requestAnimationFrame(loop);
 /* 화면 좌표 → 흙을 세로로 자른 면 위 좌표: x(mm, 축에서 오른쪽 +), y(mm, 물레판 위 높이) */
 var rc=new THREE.Raycaster(),pl=new THREE.Plane(new THREE.Vector3(0,0,1),0),hit=new THREE.Vector3();
 function toPot(cx,cy){var b=R.domElement.getBoundingClientRect();var v=new THREE.Vector2((cx-b.left)/b.width*2-1,-((cy-b.top)/b.height)*2+1);
  rc.setFromCamera(v,cam);if(!rc.ray.intersectPlane(pl,hit))return null;return {x:hit.x,y:hit.y}}
 function toScreen(x,y){var v=new THREE.Vector3(x,y,0).project(cam),b=R.domElement.getBoundingClientRect();return {x:(v.x+1)/2*b.width,y:(1-v.y)/2*b.height}}
 return {setColor:function(c){paint(c);tex.needsUpdate=true;mat.roughness=GLOSSY.indexOf(String(c).toLowerCase())>=0?.4:.75},build:build,P:P,setSpin:function(s){spin=s},onFrame:function(f){hooks.push(f)},toPot:toPot,toScreen:toScreen,canvas:R.domElement,resize:resize,
  snap:function(){R.render(sc,cam);return R.domElement.toDataURL('image/png')},parts:{wheel:wheel,pot:pot,mat:mat,scene:sc,cam:cam,R:R,view:view,place:place}}}

/* ===== 한영 전환 (다른 페이지와 같은 KO|EN 단추) ===== */
function i18n(T,after){
 var L=window.MULLE?MULLE.lang():'en';
 function ap(){document.documentElement.lang=L;var d=T[L];
  document.querySelectorAll('[data-i]').forEach(function(e){var k=e.getAttribute('data-i');if(d[k]!=null)e.innerHTML=d[k]});
  document.querySelectorAll('[data-ia]').forEach(function(e){var k=e.getAttribute('data-ia');if(d[k]!=null)e.setAttribute('aria-label',d[k])});
  if(d.title)document.title=d.title;
  document.querySelectorAll('.lang button').forEach(function(b){b.setAttribute('aria-pressed',String(b.getAttribute('data-l')===L))});
  if(after)after(L)}
 document.querySelectorAll('.lang button').forEach(function(b){b.addEventListener('click',function(){L=b.getAttribute('data-l');if(window.MULLE)MULLE.setLang(L);ap()})});
 ap();return {t:function(k){return T[L][k]},L:function(){return L}}}


/* ===== 공용 화면 조각: 색상 고르기 · 처음 안내 팝업 (CSS도 여기서 넣어요) ===== */
var CSS='.ccol{display:flex;flex-wrap:wrap;align-items:flex-end;justify-content:center;gap:14px}'+
 '.ccol .grp{display:flex;flex-direction:column;align-items:center;gap:6px}.ccol .gl{font-size:10.5px;color:var(--mute,#8a8a8a);letter-spacing:.06em}'+
 '.ccol .sws{display:flex;gap:8px}.ccol .sw{width:34px;height:34px;border-radius:50%;border:1px solid rgba(0,0,0,.18);cursor:pointer;padding:0;transition:transform .15s}'+
 '.ccol .sw:hover{transform:scale(1.08)}.ccol .sw[aria-pressed="true"]{outline:2px solid var(--red,#e5321f);outline-offset:3px}'+
 '.ccol .cn{width:100%;text-align:center;font-size:11px;color:var(--mute,#8a8a8a)}'+
 '.cintro{position:fixed;inset:0;z-index:50;background:rgba(17,17,17,.38);display:flex;align-items:center;justify-content:center;padding:18px;animation:cfade .2s}'+
 '@keyframes cfade{from{opacity:0}}'+
 '.cintro .card{background:#fff;border-radius:28px;max-width:440px;width:100%;max-height:calc(100vh - 36px);overflow:auto;padding:24px 22px 18px;box-shadow:0 10px 40px rgba(0,0,0,.18)}'+
 '.cintro h2{margin:0 0 4px;font-size:14px;font-weight:600;letter-spacing:.04em}.cintro .sub{margin:0 0 14px;font-size:11.5px;color:var(--mute,#8a8a8a)}'+
 '.cintro ul{list-style:none;margin:0 0 16px;padding:0;display:flex;flex-direction:column;gap:10px}'+
 '.cintro li{display:grid;grid-template-columns:52px minmax(0,1fr);gap:12px;align-items:center;text-align:left}'+
 '.cintro li.noic{grid-template-columns:minmax(0,1fr);padding:10px 14px;border-radius:16px;background:#f6f6f4}'+
 '.cintro .ic{width:52px;height:52px;border-radius:16px;background:#f2f2f0;display:grid;place-items:center}.cintro .ic svg{width:34px;height:34px}'+
 '.cintro b{display:block;font-size:12.5px;font-weight:600}.cintro span{display:block;font-size:11.5px;color:#555;line-height:1.5}'+
 '.cintro .go{width:100%;min-height:44px;border:0;border-radius:999px;background:var(--mint,#b1f2d6);font:inherit;font-size:13px;font-weight:500;letter-spacing:.06em;cursor:pointer}'+
 '.chelp{border:0;background:none;color:var(--mute,#8a8a8a);font:inherit;font-size:11.5px;text-decoration:underline;text-underline-offset:3px;cursor:pointer;padding:4px}';
(function(){var st=document.createElement('style');st.textContent=CSS;document.head.appendChild(st)})();

/* 색상 줄: 유광(백자·흑유) / 무광(민트·블루·핑크). onPick(색) */
function colorRow(host,init,onPick){
 var cur=String(init||'#f2efe6').toLowerCase(),L='en';
 function render(l){if(l)L=l;host.className='ccol';host.innerHTML='';
  [[1,'유광','Glossy'],[0,'무광','Matte']].forEach(function(gp){var g=document.createElement('div');g.className='grp';
   var lb=document.createElement('span');lb.className='gl';lb.textContent=L==='ko'?gp[1]:gp[2];var w=document.createElement('div');w.className='sws';
   COLORS.filter(function(c){return c[3]===gp[0]}).forEach(function(c){var b=document.createElement('button');b.type='button';b.className='sw';b.style.background=c[1];
    b.setAttribute('aria-label',L==='ko'?c[2]:c[0]);b.title=L==='ko'?c[2]:c[0];b.setAttribute('aria-pressed',String(c[1]===cur));
    b.onclick=function(){cur=c[1];render();onPick(cur)};w.appendChild(b)});
   g.append(lb,w);host.appendChild(g)});
  var c=COLORS.filter(function(x){return x[1]===cur})[0],n=document.createElement('div');n.className='cn';
  n.textContent=c?(L==='ko'?c[2]+' · '+(c[3]?'유광':'무광'):c[0]+' · '+(c[3]?'Glossy':'Matte')):'';host.appendChild(n)}
 if(!COLORS.some(function(c){return c[1]===cur}))cur='#f2efe6';
 render();return {render:render,get:function(){return cur}}}

/* 처음 안내 팝업. o={title,sub,btn,items:[{ic:svg문자열,t,d}]} (각 글자는 {ko,en}). 닫으면 done() */
function intro(o,L,done){
 var k=function(x){return x?(x[L]||x.en||''):''},w=document.createElement('div');w.className='cintro';w.setAttribute('role','dialog');w.setAttribute('aria-modal','true');
 var h='<div class="card"><h2>'+k(o.title)+'</h2>'+(o.sub?'<p class="sub">'+k(o.sub)+'</p>':'')+'<ul>';
 o.items.forEach(function(it){h+=it.ic?'<li><div class="ic">'+it.ic+'</div><div><b>'+k(it.t)+'</b><span>'+k(it.d)+'</span></div></li>':'<li class="noic"><div><b>'+k(it.t)+'</b><span>'+k(it.d)+'</span></div></li>'}); /* 그림(ic)이 없으면 글만 */
 w.innerHTML=h+'</ul><button class="go" type="button">'+k(o.btn)+'</button></div>';
 function close(){document.removeEventListener('keydown',esc);w.remove();if(done)done()}
 function esc(e){if(e.key==='Escape')close()}
 w.querySelector('.go').onclick=close;w.addEventListener('click',function(e){if(e.target===w)close()});document.addEventListener('keydown',esc);
 document.body.appendChild(w);w.querySelector('.go').focus()}
/* 안내 그림 (선 그림, 40×40) */
var SV=function(b){return '<svg viewBox="0 0 40 40" fill="none" stroke="#111" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round">'+b+'</svg>'};
var ICON={
 pitch:SV('<path d="M6 30h6M14 24h6M22 17h6M30 10h4"/><path d="M8 34h26" stroke="#bbb"/>'),
 loud:SV('<path d="M8 16h5l7-6v20l-7-6H8z"/><path d="M25 15c2 2.5 2 7.5 0 10M29 12c4 4.5 4 11.5 0 16"/>'),
 time:SV('<circle cx="20" cy="21" r="12"/><path d="M20 14v7l5 3M17 6h6"/>'),
 rest:SV('<path d="M6 22c3-6 6-6 9 0" /><path d="M15 22h10" stroke-dasharray="2 3"/><path d="M25 22c3-6 6-6 9 0"/>'),
 fist:SV('<rect x="10" y="12" width="20" height="18" rx="6"/><path d="M10 18h14M10 24h14M24 12v18"/><path d="M14 30v4h12v-4"/>'),
 point:SV('<path d="M17 34V12a3 3 0 0 1 6 0v12"/><path d="M23 20h3a3 3 0 0 1 3 3v5a6 6 0 0 1-6 6h-6l-5-7"/><path d="M6 18l4 2-4 2M34 18l-4 2 4 2" stroke="#e5321f"/>'),
 pinch:SV('<path d="M14 26c-3-4-1-10 4-11l4 6"/><path d="M26 26c3-4 1-10-4-11"/><path d="M20 4v6M17 7l3-3 3 3M20 36v-6M17 33l3 3 3-3" stroke="#e5321f"/>'),
 away:SV('<rect x="5" y="8" width="22" height="24" rx="5" stroke="#bbb"/><path d="M22 20h13M31 16l4 4-4 4"/>')};

window.MULLE_CLAY={colorRow:colorRow,intro:intro,ICON:ICON,COLORS:COLORS,N:N,LIM:LIM,RMIN:RMIN,RMAX:RMAX,clamp:clamp,smooth:smooth,slopeLimit:slopeLimit,fit:fit,handoff:handoff,inApp:inApp,Wheel:Wheel,i18n:i18n};
})();
