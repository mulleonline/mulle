/* Mulle! 메인 페이지 — 만들기 상세 팝업
   만들기 카드를 누르면 그 카드 자리에서 커지며 열리는 창: 3D 샘플(돌려 보기 · 색 바꾸기) · 이름 · 가격 · 종류 표시 · 설명 · 만들기 시작
   「제품 이미지 보기」를 누르면 카드가 뒤집히며 관리자가 올린 제품 이미지가 나와요 (없으면 빈 화면).
   필요한 것: common.js(MULLE), makes.js(MULLE_MAKES), index.html이 넘겨 주는 MKPOP.data() = {lang, prices, detail, hiddenColors, hiddenSamples}
   화분 만들기는 샘플(경사형·직선형·볼록형·립형·항아리형·꽂이형·세운 벽·밥그릇 × 원형·사각형)을 골라 볼 수 있어요: models/sample-designer-<샘플>[_sq].bin
   3D 모델: models/sample-<이름표>.bin (꼭짓점·삼각형 묶음, z가 위). three.js는 처음 열 때 불러와요. */
(function(){
var COLORS=[['Porcelain','#f2efe6','백자',1],['Black','#2b2724','흑유',1],['Mint Green','#a6d9c3','민트 그린',0],['Light Blue','#9cc8e6','라이트 블루',0],['Peach Pink','#f3b6c4','피치 핑크',0]];
var SMP=[['pot1','경사형','Tapered'],['pot2','직선형','Straight'],['pot3','볼록형','Bulging'],['pot4','립형','Rim'],['pot5','항아리형','Jar'],['vase1','꽂이형','Tall'],['tray1','세운 벽','Straight wall'],['bowl1','밥그릇','Bowl']],SHP=[['round','원형','Round'],['sq','사각형','Square']]; /* 디자이너 화분 샘플 (mini-pot.html의 PRE와 같은 이름) */
var TX={ko:{how:'만드는 과정',smp:'샘플',drag:'끌어서 돌려 보세요',imgs:'제품 이미지 보기',front:'앞면으로',back:'제품 이미지',start:'만들기 시작',close:'닫기',color:'색상',glossy:'유광',matte:'무광',noGL:'이 브라우저에서는 3D를 볼 수 없어요'},
 en:{how:'How it works',smp:'Sample',drag:'Drag to rotate',imgs:'See product images',front:'Back to front',back:'Product images',start:'Start making',close:'Close',color:'Color',glossy:'Glossy',matte:'Matte',noGL:'3D is not available in this browser'}};
var css=`
#grid a.card.mk{perspective:900px}
#grid a.card.mk .img{transition:transform .35s cubic-bezier(.2,.9,.3,1.2),box-shadow .35s,background .15s;will-change:transform}
@media (hover:hover){#grid a.card.mk:hover .img{box-shadow:0 18px 40px -18px rgba(0,0,0,.35)}}
.pm-bg{position:fixed;inset:0;z-index:50;background:rgba(20,20,20,.36);-webkit-backdrop-filter:blur(3px);backdrop-filter:blur(3px);opacity:0}
.pm-wrap{position:fixed;inset:0;z-index:51;display:flex;align-items:center;justify-content:center;perspective:1600px;pointer-events:none}
.pm{pointer-events:auto;position:relative;width:min(1000px,calc(100vw - 48px));height:min(650px,calc(100vh - 70px));transform-style:preserve-3d;font-family:var(--mono);color:#111}
.pm .face{position:absolute;inset:0;background:#fff;border:0;border-radius:36px;overflow:hidden;-webkit-backface-visibility:hidden;backface-visibility:hidden;display:grid;grid-template-columns:1.1fr 1fr}
.pm .back{transform:rotateY(180deg);display:flex;flex-direction:column}
.pm:not(.flipped) .back,.pm.flipped .front{pointer-events:none} /* 뒤에 숨은 면은 누를 수 없게 */
.pm .sheen{position:absolute;inset:0;pointer-events:none;border-radius:36px;background:radial-gradient(420px circle at var(--mx,50%) var(--my,30%),rgba(255,255,255,.55),transparent 60%);mix-blend-mode:soft-light}
.pm .v{position:relative;background:#f2f2f0;margin:14px;border-radius:28px;overflow:hidden;touch-action:none;cursor:grab}.pm .v:active{cursor:grabbing}
.pm .v canvas{position:absolute;inset:0;width:100%!important;height:100%!important;display:block}
.pm .v .tg{position:absolute;left:18px;top:16px;font-size:11px;letter-spacing:.08em;color:#8a8a8a;z-index:1}
.pm .v .rot{position:absolute;left:0;right:0;bottom:18px;text-align:center;z-index:1;pointer-events:none}
.pm .v .rot b{display:inline-block;border:1px solid #bbb;border-radius:20px;padding:4px 12px;font-weight:400;font-size:11px;color:#555;background:#fff}
.pm .v .ld{position:absolute;inset:0;display:flex;align-items:center;justify-content:center;font-size:11px;color:#8a8a8a;letter-spacing:.06em}.pm .v .ld .poster{width:100%;aspect-ratio:1/1;object-fit:contain;display:block}
.pm .i{padding:30px 30px 24px 14px;display:flex;flex-direction:column;gap:16px;overflow:auto;min-height:0}
.pm .x{position:absolute;right:18px;top:16px;width:38px;height:38px;border:1px solid #111;border-radius:50%;background:#fff;color:#111;font-size:16px;cursor:pointer;z-index:3;display:flex;align-items:center;justify-content:center}
.pm h2{font-size:20px;font-weight:500;letter-spacing:.04em;margin:6px 48px 0 0}
.pm .pr{font-size:15px;letter-spacing:.02em}
.pm .ds{font-size:13px;line-height:1.75;color:#333;margin:0;white-space:pre-line}
.pm .chips{display:flex;gap:6px;flex-wrap:wrap}.pm .chips span{border:1px solid #111;border-radius:20px;padding:4px 10px;font-size:11px}
.pm .cl{display:flex;flex-direction:column;gap:8px}.pm .cl .lb{font-size:11px;letter-spacing:.08em;color:#8a8a8a}
.pm .sws{display:flex;gap:8px;flex-wrap:wrap;align-items:center}
.pm .sw{width:28px;height:28px;border-radius:50%;border:1px solid rgba(0,0,0,.25);cursor:pointer;padding:0;transition:transform .2s}
.pm .sw:hover{transform:scale(1.12)}.pm .sw[aria-pressed="true"]{outline:2px solid #111;outline-offset:3px}
.pm .cn{font-size:11px;color:#555;letter-spacing:.04em}
.pm .sp{display:flex;gap:6px;flex-wrap:wrap}.pm .sp button{border:1px solid #111;border-radius:20px;background:#fff;color:#111;padding:5px 11px;font:inherit;font-size:11px;cursor:pointer;transition:background .15s,color .15s}
.pm .sp button:hover{background:#efefef}.pm .sp button[aria-pressed="true"]{background:#111;color:#fff}.pm .sp+.sp{margin-top:-2px}
.pm .flip{align-self:flex-start;border:1px solid #111;border-radius:22px;background:#fff;color:#111;padding:8px 14px;font-size:12px;cursor:pointer;letter-spacing:.04em;font-family:inherit}
.pm .flip:hover{background:#111;color:#fff}
.pm .gd{margin:2px 0 0;padding:0;list-style:none;display:flex;flex-direction:column;gap:9px;font-size:12px;line-height:1.65;color:#333}
.pm .gd li{display:flex;flex-direction:column;gap:1px}.pm .gd b{font-weight:500;color:#111;white-space:nowrap}.pm .gd.ttl{font-size:11px;letter-spacing:.08em;color:#8a8a8a;margin-top:2px}
.pm .go{margin-top:auto;display:block;text-align:center;background:#efefef;color:#111;border:0;border-radius:999px;padding:14px;font-size:13px;letter-spacing:.08em;text-decoration:none;cursor:pointer;transition:background .2s,transform .35s cubic-bezier(.2,.9,.3,1.3)}
.pm .go:hover,.pm .go:focus-visible{background:#b1f2d6;transform:scale(1.035)}@media (hover:none){.pm .go{background:#b1f2d6}} /* 휴대폰: 처음부터 민트 */
.pm .bi{padding:28px 30px;display:flex;flex-direction:column;gap:14px;flex:1;min-height:0}
.pm .bi h3{margin:4px 48px 0 0;font-size:16px;font-weight:500;letter-spacing:.04em}
.pm .ph{display:grid;grid-template-columns:repeat(4,1fr);gap:10px;overflow:auto;align-content:start;flex:1;min-height:0}
.pm .ph button{aspect-ratio:1/1;border:0;padding:0;border-radius:20px;overflow:hidden;background:#f2f2f0;cursor:zoom-in}
.pm .ph img{width:100%;height:100%;object-fit:cover;display:block;transition:transform .35s}.pm .ph button:hover img{transform:scale(1.05)}
.pm .st>*{opacity:0}
.pm-lb{position:fixed;inset:0;z-index:60;background:rgba(10,10,10,.82);display:flex;align-items:center;justify-content:center;cursor:zoom-out}
.pm-lb img{max-width:92vw;max-height:90vh;border-radius:18px;object-fit:contain}
@media (max-width:760px){
 .pm-wrap{align-items:flex-end}
 .pm{width:100%;height:calc(100% - 40px)}
 .pm .face{border-radius:28px 28px 0 0;grid-template-columns:1fr;grid-template-rows:minmax(240px,44%) 1fr}
 .pm .sheen{display:none}
 .pm .v{margin:10px}
 .pm .i{padding:4px 18px 0}
 .pm .go{position:sticky;bottom:0;margin:auto -18px 0;border-radius:0;padding:18px}
 .pm .go:hover{transform:none}
 .pm .x{right:14px;top:12px}
 .pm .bi{padding:22px 18px}
 .pm .ph{grid-template-columns:repeat(2,1fr)}
}`;
var st=document.createElement('style');st.textContent=css;document.head.appendChild(st);
var SPRING='cubic-bezier(.2,1.25,.35,1)',EASE='cubic-bezier(.3,.7,.2,1)',HOVER=matchMedia('(hover:hover) and (pointer:fine)').matches,MOB=function(){return innerWidth<=760};
function esc(s){return String(s==null?'':s).replace(/[&<>"]/g,function(c){return{'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[c]})}
function img(id,w){return 'https://drive.google.com/thumbnail?id='+encodeURIComponent(id)+'&sz=w'+(w||800)}

/* ---- 메인 카드: 포인터 쪽으로 살짝 기울고 커져요 ---- */
if(HOVER)document.addEventListener('pointermove',function(e){var a=e.target.closest&&e.target.closest('#grid a.card.mk');
 document.querySelectorAll('#grid a.card.mk .img').forEach(function(im){if(!a||im.parentNode!==a){if(im.style.transform)im.style.transform='';return}
  var r=im.getBoundingClientRect(),x=(e.clientX-r.left)/r.width-.5,y=(e.clientY-r.top)/r.height-.5;im.style.transform='rotateY('+(x*10)+'deg) rotateX('+(-y*10)+'deg) scale(1.03)'})});

/* ---- 3D 보기 ---- */
var THREE_P=null,MODELS={};
function loadThree(){if(window.THREE)return Promise.resolve();if(THREE_P)return THREE_P;THREE_P=new Promise(function(ok,no){var s=document.createElement('script');s.src='https://cdnjs.cloudflare.com/ajax/libs/three.js/r128/three.min.js';s.onload=ok;s.onerror=no;document.head.appendChild(s)});return THREE_P}
function loadModel(m,u){u=u||m.model||('models/sample-'+m.id+'.bin');if(MODELS[u])return MODELS[u];
 MODELS[u]=fetch(u,{cache:'no-cache'}).then(/* 누를 때마다 바뀐 파일인지 확인해요(안 바뀌었으면 기억해 둔 걸 그대로 써요) */function(r){if(!r.ok)throw 0;return r.arrayBuffer()}).then(function(buf){var dv=new DataView(buf),nv=dv.getUint32(0,true),nt=dv.getUint32(4,true);return {v:new Float32Array(buf,8,nv*3),f:new Uint32Array(buf,8+nv*12,nt*3)}});return MODELS[u]}
/* 매끈한 곳은 부드럽게, 35° 넘게 꺾인 곳은 각지게 */
function geo(d){var v=d.v,tv=d.f,nt=tv.length/3,nv=v.length/3,fn=new Float32Array(nt*3),inc=new Array(nv),i,k;
 for(i=0;i<nt;i++){var a=tv[3*i]*3,b=tv[3*i+1]*3,c=tv[3*i+2]*3,ux=v[b]-v[a],uy=v[b+1]-v[a+1],uz=v[b+2]-v[a+2],wx=v[c]-v[a],wy=v[c+1]-v[a+1],wz=v[c+2]-v[a+2],x=uy*wz-uz*wy,y=uz*wx-ux*wz,z=ux*wy-uy*wx,l=Math.hypot(x,y,z)||1;
  fn[3*i]=x/l;fn[3*i+1]=y/l;fn[3*i+2]=z/l;for(k=0;k<3;k++){var q=tv[3*i+k];(inc[q]||(inc[q]=[])).push(i)}}
 var P=new Float32Array(nt*9),N=new Float32Array(nt*9),cs=Math.cos(35*Math.PI/180);
 for(i=0;i<nt;i++)for(k=0;k<3;k++){var q2=tv[3*i+k],o=(3*i+k)*3,nx=0,ny=0,nz=0,L2=inc[q2];P[o]=v[q2*3];P[o+1]=v[q2*3+1];P[o+2]=v[q2*3+2];
  for(var j=0;j<L2.length;j++){var f=L2[j];if(fn[3*f]*fn[3*i]+fn[3*f+1]*fn[3*i+1]+fn[3*f+2]*fn[3*i+2]>=cs){nx+=fn[3*f];ny+=fn[3*f+1];nz+=fn[3*f+2]}}
  var l2=Math.hypot(nx,ny,nz)||1;N[o]=nx/l2;N[o+1]=ny/l2;N[o+2]=nz/l2}
 var g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.BufferAttribute(P,3));g.setAttribute('normal',new THREE.BufferAttribute(N,3));g.computeBoundingSphere();return g}
function mat(c){return new THREE.MeshPhysicalMaterial({color:c[1],roughness:c[3]?.3:.72,clearcoat:c[3]?.5:0,clearcoatRoughness:.25})}
function Viewer(box){var V={yaw:-.5,pit:.42,dist:1,spin:true,need:true,alive:true};
 try{V.r=new THREE.WebGLRenderer({antialias:true,alpha:true});V.r.setPixelRatio(Math.min(devicePixelRatio||1,2))}catch(e){return null}
 box.appendChild(V.r.domElement);V.s=new THREE.Scene();V.s.add(new THREE.HemisphereLight(0xffffff,0x8a857c,.62));
 var k=new THREE.DirectionalLight(0xffffff,.62);k.position.set(-60,-90,120);V.s.add(k);var k2=new THREE.DirectionalLight(0xfff2e6,.25);k2.position.set(90,60,40);V.s.add(k2);
 V.cam=new THREE.PerspectiveCamera(30,1,1,4000);V.cam.up.set(0,0,1);
 var pt=new Map(),last=0;
 box.addEventListener('pointerdown',function(e){try{box.setPointerCapture(e.pointerId)}catch(x){}pt.set(e.pointerId,[e.clientX,e.clientY]);V.spin=false});
 box.addEventListener('pointermove',function(e){var o=pt.get(e.pointerId);if(!o)return;
  if(pt.size===2){var q=null;pt.forEach(function(v,kk){if(kk!==e.pointerId)q=v});V.dist=Math.min(2,Math.max(.5,V.dist*Math.hypot(o[0]-q[0],o[1]-q[1])/Math.max(1,Math.hypot(e.clientX-q[0],e.clientY-q[1]))))}
  else{V.yaw-=(e.clientX-o[0])*.01;V.pit=Math.max(-.3,Math.min(1.45,V.pit+(e.clientY-o[1])*.008))}pt.set(e.pointerId,[e.clientX,e.clientY]);V.need=true});
 var up=function(e){pt.delete(e.pointerId)};box.addEventListener('pointerup',up);box.addEventListener('pointercancel',up);
 box.addEventListener('wheel',function(e){e.preventDefault();V.dist=Math.min(2,Math.max(.5,V.dist*Math.exp(e.deltaY*.0012)));V.need=true},{passive:false});
 V.set=function(d,c){if(V.mesh){V.s.remove(V.mesh);V.mesh.geometry.dispose();V.mesh.material.dispose()}V.mesh=new THREE.Mesh(geo(d),mat(c));V.s.add(V.mesh);var b=V.mesh.geometry.boundingSphere;V.c=b.center;V.R=b.radius;V.need=true};
 V.color=function(c){if(V.mesh){V.mesh.material.dispose();V.mesh.material=mat(c);V.need=true}};
 (function loop(t){if(!V.alive)return;requestAnimationFrame(loop);var dt=Math.min(50,t-(last||t));last=t;if(V.spin&&V.mesh){V.yaw+=dt*.00035;V.need=true}if(!V.need||!V.mesh)return;V.need=false;
  var w=box.clientWidth,h=box.clientHeight;if(!w||!h)return;V.r.setSize(w,h,false);V.cam.aspect=w/h;V.cam.updateProjectionMatrix();
  var d=V.R/Math.sin(15*Math.PI/180)*.98*V.dist/Math.min(1,V.cam.aspect),c=V.c;
  V.cam.position.set(c.x+Math.sin(V.yaw)*Math.cos(V.pit)*d,c.y-Math.cos(V.yaw)*Math.cos(V.pit)*d,c.z+Math.sin(V.pit)*d);V.cam.lookAt(c);V.r.render(V.s,V.cam)})(0);
 /* 닫을 때: 처음 각도·거리로 부드럽게 돌아가서 메인 카드 사진과 같은 모습으로 들어가요 */
 V.home=function(ms){V.spin=false;var y0=V.yaw,p0=V.pit,d0=V.dist,y1=-.5+Math.round((y0+.5)/(2*Math.PI))*2*Math.PI,t0=performance.now();
  (function st(){var k=Math.min(1,(performance.now()-t0)/ms),e=1-Math.pow(1-k,3);V.yaw=y0+(y1-y0)*e;V.pit=p0+(.42-p0)*e;V.dist=d0+(1-d0)*e;V.need=true;if(k<1&&V.alive)requestAnimationFrame(st)})()};
 V.kill=function(){V.alive=false;try{V.r.dispose();V.r.forceContextLoss()}catch(e){}};return V}

/* ---- 팝업 ---- */
var cur=null;
/* 3D 칸이 메인 카드 사진 자리에 딱 맞도록: 팝업을 얼마나 옮기고 줄일지(T), 앞면을 3D 칸만 남게 자를 모양(cl) */
function morph(pm,im){pm.style.transform='none';var F=pm.getBoundingClientRect(),v=pm.querySelector('.front .v'),C=im&&im.isConnected?im.getBoundingClientRect():null;
 if(!v||!C||!C.width||!F.width)return null;var V=v.getBoundingClientRect(),q=Math.min(V.width,V.height),qx=V.left+V.width/2,qy=V.top+V.height/2,fx=F.left+F.width/2,fy=F.top+F.height/2,s=C.width/q,
 dx=C.left+C.width/2-fx-s*(qx-fx),dy=C.top+C.height/2-fy-s*(qy-fy),R=parseFloat(getComputedStyle(im).borderTopLeftRadius)||0;
 return {T:'translate('+dx+'px,'+dy+'px) scale('+s+')',cl:'inset('+(qy-q/2-F.top)+'px '+(F.right-qx-q/2)+'px '+(F.bottom-qy-q/2)+'px '+(qx-q/2-F.left)+'px round '+(R/s)+'px)',
  full:'inset(0px 0px 0px 0px round '+(MOB()?'28px 28px 0px 0px':'36px')+')'}}
function stagger(root,dir){root.querySelectorAll('.st>*').forEach(function(el,i){el.animate(dir>0?[{opacity:0,transform:'translateY(14px)'},{opacity:1,transform:'none'}]:[{opacity:1},{opacity:0}],{duration:dir>0?300:150,delay:dir>0?100+i*30:0,easing:EASE,fill:'forwards'})})}
function open(a,m){var D=MKPOP.data(),L=D.lang==='en'?'en':'ko',t=TX[L],det=(D.detail||{})[m.id]||{},price=D.prices[m.id]?MULLE.money(D.prices[m.id],'en'):'',
  hide=D.hiddenColors||[],cols=COLORS.filter(function(c){return hide.indexOf(c[0])<0});if(!cols.length)cols=COLORS.slice(0,1);
 var desc=L==='en'?(det.de||det.dk||''):(det.dk||''),tags=(L==='en'?(det.te&&det.te.length?det.te:det.tk):det.tk)||[],imgs=det.imgs||[],col=cols[0];
 function guide(){var dg=det.g||{},g=dg[L]&&dg[L].length?dg[L]:dg.ko&&dg.ko.length&&L==='ko'?dg.ko:m.guide&&(m.guide[L]||m.guide.ko);if(!g||!g.length)return '';return '<div><div class="gd ttl">'+esc(t.how)+'</div><ol class="gd">'+g.map(function(x,i){return '<li><b>0'+(i+1)+' / '+esc(x[0])+'</b><span>'+esc(x[1]||'')+'</span></li>'}).join('')+'</ol></div>'}
 var bg=document.createElement('div');bg.className='pm-bg';var w=document.createElement('div');w.className='pm-wrap';w.setAttribute('role','dialog');w.setAttribute('aria-modal','true');w.setAttribute('aria-label',L==='en'?(det.ne||m.en):(det.nk||m.ko));
 w.innerHTML='<div class="pm"><div class="face front"><div class="v"><span class="tg">3D</span><div class="ld"><img class="poster" alt="" src="'+esc(m.img)+'"></div><div class="rot"><b>⟲ '+esc(t.drag)+'</b></div></div>'+
  '<div class="i st"><h2>'+esc(L==='en'?(det.ne||m.en):(det.nk||m.ko))+'</h2>'+(price?'<div class="pr">'+esc(price)+'</div>':'')+(tags.length?'<div class="chips">'+tags.map(function(x){return '<span>'+esc(x)+'</span>'}).join('')+'</div>':'')+
  (desc?'<p class="ds">'+esc(desc)+'</p>':'')+(m.id==='designer'?'<div class="cl" style="display:none"><span class="lb">'+esc(t.smp)+'</span><div class="sp sps"></div><div class="sp shp"></div></div>':'')+'<div class="cl" style="display:none"><span class="lb">'+esc(t.color)+'</span><div class="sws"></div><span class="cn"></span></div><button class="flip" type="button">'+esc(t.imgs)+' ↻</button>'+guide()+'<a class="go" href="#">'+esc(t.start)+'</a></div><div class="sheen"></div><button class="x" type="button" aria-label="'+esc(t.close)+'">✕</button></div>'+
  '<div class="face back"><div class="bi st">'+(imgs.length?'<h3>'+esc(t.back)+'</h3><div class="ph">'+imgs.map(function(f){return '<button type="button" data-f="'+esc(f)+'"><img loading="lazy" alt="" src="'+esc(img(f,600))+'"></button>'}).join('')+'</div>':'<div style="flex:1"></div>')+
  '<button class="flip" type="button">↻ '+esc(t.front)+'</button></div><div class="sheen"></div><button class="x" type="button" aria-label="'+esc(t.close)+'">✕</button></div></div>';
 document.body.append(bg,w);var pm=w.querySelector('.pm'),go=w.querySelector('.go'),sws=w.querySelector('.sws'),cn=w.querySelector('.cn');
 var hs=D.hiddenSamples||[],smp=null,shp='round';
 function smpOk(id,sh){return hs.indexOf(id+(sh==='sq'?'_sq':''))<0}
 function smpUrl(){return 'models/sample-designer-'+smp+(shp==='sq'?'_sq':'')+'.bin'}
 function link(){go.href=m.href+(smp?(m.href.indexOf('?')<0?'?':'&')+'pot='+smp+'&shape='+shp:'')} /* 색상은 팝업에서 고르지 않고 각 만들기 페이지에서 골라요 (팝업 3D는 기본 흰색) */
 function smpUI(){var a=w.querySelector('.sps'),b=w.querySelector('.shp');if(!a)return;a.innerHTML='';b.innerHTML='';
  SMP.forEach(function(x){if(!smpOk(x[0],shp))return;var e=document.createElement('button');e.type='button';e.textContent=L==='ko'?x[1]:x[2];e.setAttribute('aria-pressed',String(x[0]===smp));e.onclick=function(){smp=x[0];smpUI();showSmp()};a.appendChild(e)});
  SHP.forEach(function(x){if(!SMP.some(function(p){return smpOk(p[0],x[0])}))return;var e=document.createElement('button');e.type='button';e.textContent=L==='ko'?x[1]:x[2];e.setAttribute('aria-pressed',String(x[0]===shp));
   e.onclick=function(){shp=x[0];if(!smpOk(smp,shp)){var f=SMP.filter(function(p){return smpOk(p[0],shp)})[0];if(f)smp=f[0]}smpUI();showSmp()};b.appendChild(e)})}
 function showSmp(){link();var me2=cur,u=smpUrl();loadModel(m,u).then(function(d){if(cur===me2&&cur.V&&smpUrl()===u)cur.V.set(d,col)})}
 if(m.id==='designer'){smp=smpOk('pot3','round')?'pot3':null;if(!smp){var ok=[];SHP.forEach(function(h){SMP.forEach(function(p){if(smpOk(p[0],h[0]))ok.push([p[0],h[0]])})});if(ok.length){smp=ok[0][0];shp=ok[0][1]}}}
 cols.forEach(function(c){var b=document.createElement('button');b.type='button';b.className='sw';b.style.background=c[1];b.title=L==='ko'?c[2]:c[0];b.setAttribute('aria-label',b.title);b.setAttribute('aria-pressed',String(c===col));
  b.onclick=function(){col=c;sws.querySelectorAll('.sw').forEach(function(x){x.setAttribute('aria-pressed',String(x===b))});cn.textContent=(L==='ko'?c[2]:c[0])+' · '+(c[3]?t.glossy:t.matte);link();if(cur&&cur.V)cur.V.color(c)};sws.appendChild(b)});
 cn.textContent=(L==='ko'?col[2]:col[0])+' · '+(col[3]?t.glossy:t.matte);smpUI();link();
 var im=a.querySelector('.img');im.style.transform='';cur={a:a,im:im,id:m.id,bg:bg,w:w,pm:pm,flipped:false,V:null};im.style.visibility='hidden';
 /* 누른 카드 자리에서 커지며 열기 (FLIP) */
 /* 카드 사진이 3D 칸으로 커지고, 설명 칸은 뒤따라 펼쳐져요 */
 var M=morph(pm,im);
 if(M){pm.animate([{transform:M.T},{transform:'none'}],{duration:440,easing:SPRING});
  pm.querySelector('.front').animate([{clipPath:M.cl},{clipPath:M.full}],{duration:380,delay:50,easing:EASE,fill:'backwards'})}
 bg.animate([{opacity:0},{opacity:1}],{duration:240,fill:'forwards'});stagger(pm.querySelector('.front'),1);
 /* 3D */
 var box=w.querySelector('.v'),ld=w.querySelector('.ld'),me=cur;
 loadThree().then(function(){return loadModel(m,smp?smpUrl():null)}).then(function(d){if(me!==cur)return;var V=Viewer(box);if(!V){ld.textContent=t.noGL;return}cur.V=V;V.set(d,col);ld.animate([{opacity:1},{opacity:0}],{duration:280,fill:'forwards'}).onfinish=function(){ld.remove()}}).catch(function(){if(me!==cur)return;ld.innerHTML='<img alt="" src="'+esc(m.img)+'" style="width:78%;height:auto">'});
 /* 포인터 따라 살짝 기울고 빛이 움직여요 (마우스가 있는 화면만) */
 if(HOVER)w.addEventListener('pointermove',function(ev){if(!cur||cur.busy||cur.flipped||ev.target.closest('.v'))return; /* 뒤집힌 면은 기울이지 않아요 (뒷면 버튼이 마우스 아래서 흔들려 깜박이지 않게) */var b=pm.getBoundingClientRect(),x=(ev.clientX-b.left)/b.width,y=(ev.clientY-b.top)/b.height;
  pm.querySelectorAll('.sheen').forEach(function(s){s.style.setProperty('--mx',x*100+'%');s.style.setProperty('--my',y*100+'%')});pm.style.transform='rotateY('+((cur.flipped?180:0)+(x-.5)*5)+'deg) rotateX('+(-(y-.5)*4)+'deg)'});
 w.addEventListener('pointerleave',function(){if(cur)pm.style.transform='rotateY('+(cur.flipped?180:0)+'deg)'});
 pm.querySelectorAll('.flip').forEach(function(b){b.onclick=flip});pm.querySelectorAll('.x').forEach(function(b){b.onclick=function(){close()}});bg.onclick=function(){close()};
 w.addEventListener('click',function(e){if(e.target===w)close()});
 pm.querySelectorAll('.ph button').forEach(function(b){b.onclick=function(){var lb=document.createElement('div');lb.className='pm-lb';lb.innerHTML='<img alt="" src="'+esc(img(b.getAttribute('data-f'),1600))+'">';lb.onclick=function(){lb.remove()};document.body.appendChild(lb);lb.animate([{opacity:0},{opacity:1}],{duration:200})}});
 try{history.pushState({mkpop:1},'')}catch(e){}
 setTimeout(function(){var x=w.querySelector('.x');if(x)x.focus({preventScroll:true})},50)}
function flip(){if(!cur)return;var pm=cur.pm,from=cur.flipped?180:0,to=from+180;cur.flipped=!cur.flipped;pm.classList.toggle('flipped',cur.flipped);pm.style.transform='rotateY('+(to%360)+'deg)';
 cur.busy=true;var c0=cur;pm.animate([{transform:'rotateY('+from+'deg) scale(1)'},{transform:'rotateY('+(from+90)+'deg) scale(.94)',offset:.5},{transform:'rotateY('+to+'deg) scale(1)'}],{duration:760,easing:'cubic-bezier(.45,.05,.2,1)'}).onfinish=function(){c0.busy=false};
 if(cur.flipped)stagger(pm.querySelector('.back'),1)}
/* 닫기: 원래 카드 자리로 줄어들며 */
function close(fromPop){if(!cur)return;var c=cur;cur=null;/* 새로고침 직후 가격이 도착하면 메인 카드가 다시 그려져요: 지금 화면에 있는 카드를 다시 찾아서 그쪽으로 돌아가요 */if(!c.im.isConnected){var na=c.id&&document.querySelector('a.card.mk[data-id="'+c.id+'"]'),ni=na&&na.querySelector('.img');if(ni){c.a=na;c.im=ni;ni.style.visibility='hidden'}}
 stagger(c.pm,-1);c.bg.animate([{opacity:1},{opacity:0}],{duration:360,fill:'forwards'});
 var M=c.flipped?null:morph(c.pm,c.im),an,E2='cubic-bezier(.5,0,.2,1)';
 if(M&&c.V)c.V.home(380);
 if(M){/* 설명 칸이 먼저 빨리 접히고, 3D 칸이 카드 사진 자리에 맞춰 들어가요 */
  c.pm.querySelector('.front').animate([{clipPath:M.full},{clipPath:M.cl}],{duration:300,easing:'cubic-bezier(.4,0,.2,1)',fill:'forwards'});
  an=c.pm.animate([{transform:'none'},{transform:M.T}],{duration:480,easing:E2,fill:'forwards'});
  c.pm.animate([{opacity:1},{opacity:0}],{duration:120,delay:360,fill:'forwards'});setTimeout(function(){c.im.style.visibility=''},360)}
 else{var r=c.im.getBoundingClientRect(),f=c.pm.getBoundingClientRect(),dx=(r.left+r.width/2)-(f.left+f.width/2),dy=(r.top+r.height/2)-(f.top+f.height/2),sx=r.width/f.width,sy=r.height/f.height,ok=c.im.isConnected&&r.width>0,rf=c.flipped?' rotateY(180deg)':'';
  an=ok?c.pm.animate([{transform:(c.flipped?'rotateY(180deg)':'none')},{transform:'translate('+dx+'px,'+dy+'px) scale('+sx+','+sy+')'+rf}],{duration:420,easing:E2,fill:'forwards'})
  :c.pm.animate([{transform:(c.flipped?'rotateY(180deg)':'none'),opacity:1},{transform:'scale(.9)'+rf,opacity:0}],{duration:300,easing:'ease-in',fill:'forwards'})}
 an.onfinish=function(){c.im.style.visibility='';if(c.V)c.V.kill();c.bg.remove();c.w.remove()};
 if(!fromPop){try{if(history.state&&history.state.mkpop)history.back()}catch(e){}}
 try{c.a.focus({preventScroll:true})}catch(e){}}
addEventListener('popstate',function(){if(cur)close(true)});
document.addEventListener('keydown',function(e){if(!cur)return;if(e.key==='Escape'){var lb=document.querySelector('.pm-lb');if(lb)lb.remove();else close()}});
document.addEventListener('click',function(e){var a=e.target.closest&&e.target.closest('#grid a.card.mk');if(!a||cur)return;var id=a.getAttribute('data-id'),m=(window.MULLE_MAKES||[]).filter(function(x){return x.id===id})[0];if(!m||m.pop===false)return;e.preventDefault();open(a,m)}); /* pop:false 카드는 팝업 없이 바로 이동 */
window.MKPOP=window.MKPOP||{};
})();
