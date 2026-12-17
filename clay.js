/* Mulle! 흥얼거리는 물레(hum.html) · 허공 물레(air.html)가 같이 쓰는 것
   - 물레 위 흙 3D (three.js r128): 옆선(33개 점)을 받아 돌아가는 흙으로 그려요
   - 화면 좌표 → 흙 위 좌표(반지름 mm, 높이 mm) 바꾸기
   - 화분 범위(높이 30~50mm, 최대 지름 40~60mm, 안쪽 공간 유지)로 맞추기
   - 완성한 모양을 화분 만들기(디자이너 모드)의 시문 단계로 넘기기
   - 인스타그램 등 앱 안 브라우저 안내 띠 */
(function(){
var N=33,LIM={H:[30,50],W:[40,60]},RMIN=7,RMAX=30,WALL=2.5;
var clamp=function(v,a,b){return Math.min(b,Math.max(a,v))};

/* 옆선 다듬기: [1,2,1] 이웃 평균을 n번 (바닥·입구 끝점도 같이 다듬되 바깥 점은 한쪽만) */
function smooth(r,n){r=r.slice();for(var k=0;k<n;k++){var q=r.slice();for(var i=0;i<r.length;i++){var a=q[Math.max(0,i-1)],b=q[Math.min(r.length-1,i+1)];r[i]=(a+2*q[i]+b)/4}}return r}
/* 3D 프린팅이 가능하게: 위로 갈수록 바깥으로 너무 급하게 벌어지지 않게(점 사이 높이의 maxSlope배까지) */
function slopeLimit(r,H,maxSlope){var dy=H/(N-1),m=dy*(maxSlope||1.2);for(var i=1;i<r.length;i++)if(r[i]>r[i-1]+m)r[i]=r[i-1]+m;return r}

/* 화분 범위 안으로 맞추기. r: 33개 반지름(mm, 아래→위), H: 높이(mm) */
function fit(r,H){
 H=clamp(H,LIM.H[0],LIM.H[1]);r=r.map(function(v){return Math.max(.5,v)});
 var mx=Math.max.apply(null,r),W=clamp(2*mx,LIM.W[0],LIM.W[1]),k=W/2/mx;
 r=r.map(function(v){return clamp(v*k,RMIN,W/2)});
 r=slopeLimit(r,H,1.2);
 mx=Math.max.apply(null,r);W=clamp(2*mx,LIM.W[0],LIM.W[1]);
 if(2*mx<LIM.W[0]){k=LIM.W[0]/2/mx;r=r.map(function(v){return v*k});mx=LIM.W[0]/2;W=LIM.W[0]}
 return {r:r,H:Math.round(H*2)/2,W:Math.round(2*mx*100)/100,prof:r.map(function(v){return Math.round(v/mx*1e4)/1e4})}}

/* 화분 만들기 디자이너 모드로 넘기기: mini-pot.html 이 열리면서 이 모양을 불러와 시문 단계부터 시작해요 */
function handoff(f){
 /* 메인 페이지 팝업에서 고른 색(?color=)이 있으면 그 색으로 이어가요 */
 var qc=String(new URLSearchParams(location.search).get('color')||''),col=/^#[0-9a-fA-F]{6}$/.test(qc)?qc.toLowerCase():'#f2efe6';
 var d={v:1,mode:'designer',cat:'pot',cur:'pot1',custom:true,stage:'decorate',color:col,
  S:{prof:f.prof,H:f.H,W:f.W,wall:WALL,floor:3,hole:0,holes:0,rim:.8,foot:1.5,shape:'round',corner:6,ex:0,ez:0},decos:[]};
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
 sc.add(new THREE.HemisphereLight(0xffffff,0xb8b0a6,.75));
 var dl=new THREE.DirectionalLight(0xffffff,.75);dl.position.set(-60,120,90);sc.add(dl);
 var dl2=new THREE.DirectionalLight(0xffffff,.25);dl2.position.set(80,40,-60);sc.add(dl2);
 /* 물레판 */
 var wheel=new THREE.Group();sc.add(wheel);
 var plate=new THREE.Mesh(new THREE.CylinderGeometry(46,44,5,72),new THREE.MeshStandardMaterial({color:0xdedcd8,roughness:.6}));plate.position.y=-2.5;wheel.add(plate);
 var ring=new THREE.Mesh(new THREE.RingGeometry(30,30.8,72),new THREE.MeshBasicMaterial({color:0xc9c6c0}));ring.rotation.x=-Math.PI/2;ring.position.y=.05;wheel.add(ring);
 var tick=new THREE.Mesh(new THREE.BoxGeometry(6,.4,1.2),new THREE.MeshBasicMaterial({color:0xe5321f}));tick.position.set(40,.2,0);wheel.add(tick);
 var base=new THREE.Mesh(new THREE.CylinderGeometry(40,46,26,72),new THREE.MeshStandardMaterial({color:0xefefef,roughness:.9}));base.position.y=-18;sc.add(base);
 /* 흙: 돌아가는 게 보이도록 물레 자국(가로 결 + 얇은 세로 얼룩) 무늬 */
 var cv=document.createElement('canvas');cv.width=512;cv.height=128;var g=cv.getContext('2d');
 g.fillStyle='#c9a98a';g.fillRect(0,0,512,128);
 for(var y=0;y<128;y+=3){g.fillStyle='rgba(90,60,40,'+(.03+.05*Math.random())+')';g.fillRect(0,y,512,1)}
 for(var i=0;i<14;i++){var x=Math.random()*512;g.fillStyle='rgba(255,240,225,'+(.06+.08*Math.random())+')';g.fillRect(x,0,3+Math.random()*10,128);g.fillStyle='rgba(80,50,30,.06)';g.fillRect(x+12,0,2+Math.random()*4,128)}
 var tex=new THREE.CanvasTexture(cv);tex.wrapS=THREE.RepeatWrapping;tex.encoding=THREE.sRGBEncoding;
 var mat=new THREE.MeshStandardMaterial({color:0xffffff,map:tex,roughness:.85,side:THREE.DoubleSide});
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
 var view={el:13,dist:240,cy:17};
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
 return {build:build,P:P,setSpin:function(s){spin=s},onFrame:function(f){hooks.push(f)},toPot:toPot,toScreen:toScreen,canvas:R.domElement,resize:resize,
  snap:function(){R.render(sc,cam);return R.domElement.toDataURL('image/png')},parts:{wheel:wheel,base:base,pot:pot,mat:mat,scene:sc,cam:cam,R:R,view:view,place:place}}}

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

window.MULLE_CLAY={N:N,LIM:LIM,RMIN:RMIN,RMAX:RMAX,clamp:clamp,smooth:smooth,slopeLimit:slopeLimit,fit:fit,handoff:handoff,inApp:inApp,Wheel:Wheel,i18n:i18n};
})();
