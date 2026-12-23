/* Mulle! QR로 3D 보기 — 모든 만들기 페이지가 같이 써요
   1) pack/unpack: 디자인(각 페이지의 snap() 결과)을 짧은 글자로 줄이고(바이트 → base64url) 다시 풀어요.
      QR이 작게 나오도록 숫자는 1바이트씩, 장식은 최대 15개, 비대칭 화분은 16방향 × 12높이로 줄여 담아요.
   2) open(snap): 「QR로 3D 보기」 팝업 — QR, 이미지로 저장, 링크 복사
   3) viewData()/viewMode(): view.html 안의 3D 창으로 열렸을 때(?mv=1#q=…) 3D 화면만 크게 보여 줘요
   주소 형식: view.html#q=<base64url>  (예전 형식 view.html#d=… 도 view.html이 그대로 읽어요)
   ※ 표(KINDS·COLORS·KEYS·TYPES·TOPS)는 순서를 바꾸지 말고 뒤에만 붙여 주세요. 이미 찍어 둔 QR이 깨지지 않게요. */
(function(){
var VER=3,MAXD=15,CATS=['pot','vase','tray','bowl'],CUR0={pot:'pot1',vase:'vase1',tray:'tray1',bowl:'bowl1'},TEXS=['none','hammer','grid','dot','stone'],GA=16,GH=12,NA=96,N=33;
var COLORS=['#f2efe6','#2b2724','#a6d9c3','#9cc8e6','#f3b6c4'],GLOSS=[1,1,0,0,0];
var KINDS=['star','heart','circle','square','tri','dia','sun','cloud','flower','studs','studs1','text',
 'p_flower','p_excl','p_smile','p_heart','p_wing_l','p_wing','p_note','p_note2','p_cone'];
var B1KEYS=['sq','sq8','flat','cy','b13','b10','tri'],CTYPES=['click','candle','key'],CTOPS=['straw','heart','bow','none'];
var KIND={pot:1,wheel:2,bracelet:3,bracelet1:4,cake:5};
function clamp(v,a,b){v=+v;if(!isFinite(v))v=a;return Math.min(b,Math.max(a,v))}
function q8(v,a,b){return Math.round(clamp((v-a)/(b-a),0,1)*255)}          /* a~b 를 0~255 로 */
function u8(x,a,b){return a+(b-a)*x/255}
var TAU=Math.PI*2;

/* ---- 바이트 쓰기·읽기 ---- */
function W(){var a=[];return {b:function(v){a.push(Math.round(clamp(v,0,255)))},s:function(t){t=String(t).slice(0,40);a.push(t.length);for(var i=0;i<t.length;i++)a.push(t.charCodeAt(i)&255)},
 u16:function(v){v=Math.round(clamp(v,0,65535));a.push(v>>8,v&255)},out:function(){return a}}}
function R(a){var i=0;return {b:function(){if(i>=a.length)throw 'end';return a[i++]},s:function(){var n=this.b(),t='';for(var k=0;k<n;k++)t+=String.fromCharCode(this.b());return t},
 u16:function(){var h=this.b();return h*256+this.b()},left:function(){return a.length-i}}}
function b64(a){var t='';for(var i=0;i<a.length;i++)t+=String.fromCharCode(a[i]);return btoa(t).replace(/\+/g,'-').replace(/\//g,'_').replace(/=+$/,'')}
function unb64(s){s=String(s).replace(/-/g,'+').replace(/_/g,'/');while(s.length%4)s+='=';var t=atob(s),a=[];for(var i=0;i<t.length;i++)a.push(t.charCodeAt(i));return a}

/* 색: 다섯 가지 색은 번호, 그 밖의 색은 255 + RGB */
function wCol(w,c){c=String(c||'').toLowerCase();var i=COLORS.indexOf(c);if(i>=0){w.b(i);return}var m=/^#([0-9a-f]{6})$/.exec(c);if(!m){w.b(0);return}w.b(255);var n=parseInt(m[1],16);w.b(n>>16);w.b((n>>8)&255);w.b(n&255)}
function rCol(r){var i=r.b();if(i<255)return COLORS[i]||COLORS[0];var n=(r.b()<<16)|(r.b()<<8)|r.b();return '#'+('00000'+n.toString(16)).slice(-6)}
/* 장식 종류: 표에 있으면 번호, 없으면 254 + 이름 */
function wKind(w,k){var i=KINDS.indexOf(k);if(i>=0)w.b(i);else{w.b(254);w.s(k)}}
function rKind(r){var i=r.b();return i===254?r.s():KINDS[i]}
/* 글자 장식: 글꼴(1비트) + 글자 수(1~2) + 글자(UTF-16 2바이트씩) */
function wText(w,d){var c=String(d.ch||'A').slice(0,2);w.b((d.font==='sans'?1:0)|(c.length<<1));for(var i=0;i<c.length;i++)w.u16(c.charCodeAt(i))}
function rText(r){var f=r.b(),n=(f>>1)&3,c='';for(var i=0;i<n;i++)c+=String.fromCharCode(r.u16());return {font:f&1?'sans':'serif',ch:c||'A'}}

/* ---- 화분 (대칭 = 디자이너 / 비대칭 = 물레) ---- */
function packPot(w,d){var S=d.S||{},wheel=d.mode==='wheel';
 w.b(Math.max(0,CATS.indexOf(d.cat)));w.u16(S.H*100);w.u16(S.W*100); /* 버전 3: 종류와 높이·지름(꽂이형 95mm, 트레이 110mm까지) */
 /* 옆선 33점: 12비트(1/4095) — 8비트로 담으면 반짝이는 색에서 가로 줄무늬가 보여요 (버전 2) */
 var pb=bits(w);(S.prof||[]).slice(0,N).forEach(function(p){pb.put(Math.round(clamp(p,0,1)*4095),12)});pb.end();
 w.b(S.wall*50);w.b(S.floor*50);w.b(S.rim*25);w.b(S.foot*25);w.b(S.hole*6);w.b(S.holes);w.b(S.shape==='sq'?1:0);w.b(S.corner*10);w.b(S.ex*8);w.b(S.ez*8);
 wCol(w,d.color);
 var tx=d.tex||{};w.b(Math.max(0,TEXS.indexOf(tx.k)));w.b(clamp(tx.sz||0,0,2));w.b((+d.rough||33)>37?1:0); /* 표면 질감 · 무광 */
 if(wheel)packWF(w,d,S,64);
 var ds=(d.decos||[]).slice(0,MAXD);w.b(ds.length);
 ds.forEach(function(x){wKind(w,x.kind);if(x.kind==='text')wText(w,x);
  w.b(((x.th%TAU)+TAU)%TAU/TAU*256);w.u16(x.s0*200);w.b((x.size-4)*4);w.b((((x.ang%TAU)+TAU+Math.PI)%TAU)/TAU*256);
  w.b(x.fl?1:0);if(x.fl){w.u16((+x.fx+100)*100);w.u16((+x.fz+100)*100)}}); /* 트레이 안쪽 바닥 장식 */
 return (d.decos||[]).length>MAXD}
function unpackPot(r,wheel,ver){var S={},i,cat='pot';
 if(ver>=3){cat=CATS[r.b()]||'pot';S.H=r.u16()/100;S.W=r.u16()/100}else{S.H=30+r.b()/10;S.W=40+r.b()/10}S.prof=[];if(ver>=2){var pr=bitsR(r);for(i=0;i<N;i++)S.prof.push(pr.get(12)/4095)}else for(i=0;i<N;i++)S.prof.push(r.b()/250);
 S.wall=r.b()/50;S.floor=r.b()/50;S.rim=r.b()/25;S.foot=r.b()/25;S.hole=r.b()/6;S.holes=r.b();S.shape=r.b()?'sq':'round';S.corner=r.b()/10;S.ex=r.b()/8;S.ez=r.b()/8;
 var d={v:1,stage:'decorate',custom:true,cat:cat,cur:CUR0[cat],S:S,color:rCol(r),mode:wheel?'wheel':'designer',decos:[],base:{shape:'none'}}; /* 3D 보기에서는 바닥판 없이 */
 if(ver>=3){d.tex={k:TEXS[r.b()]||'none',sz:r.b()};d.rough=r.b()?42:33}
 if(wheel)unpackWF(r,d,S,ver);
 var n=r.b();for(i=0;i<n;i++){var k=rKind(r),x={kind:k,ch:'A',font:'serif'};if(k==='text'){var t=rText(r);x.ch=t.ch;x.font=t.font}
  x.th=r.b()/256*TAU;x.s0=ver>=3?r.u16()/200:r.b()/3;x.size=4+r.b()/4;x.ang=r.b()/256*TAU-Math.PI;
  if(ver>=3&&r.b()&1){x.fl=1;x.fx=r.u16()/100-100;x.fz=r.u16()/100-100}d.decos.push(x)}
 return d}
/* 비대칭 모양: 96방향 × 33높이 반지름 → 16방향 × 12높이로 줄여, 대칭 옆선과의 차이를 4비트(−7~+7)로 담아요 */
function wfDecode(s){try{var t=atob(s),b=new Uint8Array(t.length);for(var i=0;i<t.length;i++)b[i]=t.charCodeAt(i);var u=new Uint16Array(b.buffer),R=new Float32Array(u.length);for(i=0;i<u.length;i++)R[i]=u[i]/50;return R}catch(e){return null}}
function base(S,j){return (S.prof[j]||0)*S.W/2}
/* 비대칭 모양 (새 방식, 표시 255): ① 높이 33곳마다 둘레 평균 반지름(진짜 옆선)을 12비트(약 0.008mm 단위)로 — 거칠게 담으면 반짝이는 색에서 가로 줄무늬가 보여요,
   ② 평균에서 벗어난 부분은 높이 FH(8)곳에서 둘레 방향 푸리에 성분 K(5)개(cos·sin)를 6비트로 담아요.
   격자를 4비트로 담던 예전 방식은 표면에 가로 물결이 생겨서 바꿨어요. (예전 QR도 그대로 읽어요) */
var FH=8,FK=5;
function bits(w){var acc=0,nb=0;return {put:function(v,n){acc=(acc*Math.pow(2,n))+v;nb+=n;while(nb>=8){nb-=8;w.b(Math.floor(acc/Math.pow(2,nb))&255);acc=acc%Math.pow(2,nb)}},end:function(){if(nb){w.b((acc*Math.pow(2,8-nb))&255);acc=0;nb=0}}}}
function bitsR(r){var acc=0,nb=0;return {get:function(n){while(nb<n){acc=acc*256+r.b();nb+=8}nb-=n;var v=Math.floor(acc/Math.pow(2,nb));acc=acc%Math.pow(2,nb);return v}}}
function packWF(w,d,S,MR){MR=MR||32;var Rf=typeof d.wf==='string'?wfDecode(d.wf):null;if(!Rf||Rf.length!==NA*N){w.b(0);return}
 var a,j,k,mean=[];w.b(255);
 var bw=bits(w);for(j=0;j<N;j++){var m=0;for(a=0;a<NA;a++)m+=Rf[a*N+j];m/=NA;mean.push(m);bw.put(Math.round(clamp(m,0,MR)/MR*4095),12)}bw.end();
 var C=[],mx=0;
 for(var h=0;h<FH;h++){var jj=Math.round(h*(N-1)/(FH-1));for(k=1;k<=FK;k++){var cs=0,sn=0;for(a=0;a<NA;a++){var dv=Rf[a*N+jj]-mean[jj],t=k*a/NA*TAU;cs+=dv*Math.cos(t);sn+=dv*Math.sin(t)}cs*=2/NA;sn*=2/NA;C.push(cs,sn);mx=Math.max(mx,Math.abs(cs),Math.abs(sn))}}
 var sc=Math.min(255,Math.ceil(mx/31*100));w.b(sc);if(!sc)return;var st=sc/100,cb=bits(w);
 C.forEach(function(v){cb.put(Math.round(clamp(v/st,-31,31))+32,6)});cb.end()}
function unpackWF(r,d,S,ver){var sc=r.b();if(!sc)return;if(sc!==255)return unpackWF0(r,d,S,sc);
 var MR=ver>=3?64:32,j,a,k,mean=[],br=bitsR(r);for(j=0;j<N;j++)mean.push(br.get(12)/4095*MR);
 var st=r.b()/100,C=[];
 if(st){var cr=bitsR(r);for(var q=0;q<FH*FK*2;q++)C.push((cr.get(6)-32)*st)}
 function cub(p0,p1,p2,p3,t){return p1+.5*t*(p2-p0+t*(2*p0-5*p1+4*p2-p3+t*(3*(p1-p2)+p3-p0)))}
 var row=function(h){h=Math.min(FH-1,Math.max(0,h));return C.slice(h*FK*2,(h+1)*FK*2)};
 var u=new Uint16Array(NA*N);
 for(j=0;j<N;j++){var co=null;
  if(C.length){var fh=j*(FH-1)/(N-1),h0=Math.min(FH-2,Math.floor(fh)),t=fh-h0,r0=row(h0-1),r1=row(h0),r2=row(h0+1),r3=row(h0+2);co=r1.map(function(_,i){return cub(r0[i],r1[i],r2[i],r3[i],t)})}
  for(a=0;a<NA;a++){var v=mean[j];if(co)for(k=1;k<=FK;k++){var th=k*a/NA*TAU;v+=co[2*k-2]*Math.cos(th)+co[2*k-1]*Math.sin(th)}u[a*N+j]=Math.round(clamp(v,3,MR>32?60:30)*50)}}
 var b=new Uint8Array(u.buffer),s='';for(var q=0;q<b.length;q++)s+=String.fromCharCode(b[q]);d.wf=btoa(s);d.w0=null}
/* 예전 방식(16방향×12높이 격자, 4비트) 읽기 — 이미 찍어 둔 QR용 */
function unpackWF0(r,d,S,sc){var st=sc/20,G=[];

 for(var i=0;i<GA*GH;i+=2){var v=r.b();G.push(((v>>4)-8)*st,((v&15)-8)*st)}
 var g=function(a,h){a=((a%GA)+GA)%GA;h=clamp(h,0,GH-1);return G[a*GH+h]};
 /* 부드럽게 늘리기: 방향은 둥글게 이어지는 3차 보간, 높이도 3차 보간 */
 function cub(p0,p1,p2,p3,t){return p1+.5*t*(p2-p0+t*(2*p0-5*p1+4*p2-p3+t*(3*(p1-p2)+p3-p0)))}
 var u=new Uint16Array(NA*N),mxR=30;
 for(var a=0;a<NA;a++){var fa=a*GA/NA,a0=Math.floor(fa),ta=fa-a0;
  for(var j=0;j<N;j++){var fh=j*(GH-1)/(N-1),h0=Math.min(GH-2,Math.floor(fh)),th=fh-h0;
   var row=function(aa){return cub(g(aa,h0-1),g(aa,h0),g(aa,h0+1),g(aa,h0+2),th)};
   var dv=cub(row(a0-1),row(a0),row(a0+1),row(a0+2),ta),R0=clamp(base(S,j)+dv,3,mxR);u[a*N+j]=Math.round(R0*50)}}
 var b=new Uint8Array(u.buffer),t='';for(var k=0;k<b.length;k++)t+=String.fromCharCode(b[k]);d.wf=btoa(t);d.w0=null}

/* ---- 두줄 팔찌 ---- */
function packBr(w,d){w.b((d.wr-10)*10);w.b(d.ez);w.b(d.n);w.b(d.rd*20);w.b(d.bd==='cyl'?1:0);wCol(w,d.col);
 var ps=(d.parts||[]).slice(0,d.n);w.b(ps.length);ps.forEach(function(p){if(!p){w.b(253);return}wKind(w,p.k);if(p.k==='text')wText(w,{ch:p.c,font:p.f});w.b((p.s-4)*4);w.b((p.a+7)*18)})}
function unpackBr(r){var d={v:1,kind:'bracelet'};d.wr=10+r.b()/10;d.ez=r.b();d.n=r.b();d.rd=r.b()/20;d.bd=r.b()?'cyl':'ball';d.col=rCol(r);d.gl=GLOSS[COLORS.indexOf(d.col)]||0;d.parts=[];
 var n=r.b();for(var i=0;i<n;i++){var k=r.b();if(k===253){d.parts.push(null);continue}var kk=k===254?r.s():KINDS[k],p={k:kk,c:'A',f:'serif'};if(kk==='text'){var t=rText(r);p.c=t.ch;p.f=t.font}p.s=4+r.b()/4;p.a=r.b()/18-7;d.parts.push(p)}return d}
/* ---- 한줄 팔찌 ---- */
function packB1(w,d){w.b((d.wr-10)*10);w.b(d.ez);wCol(w,d.col);var s=(d.seq||[]).slice(0,80);w.b(s.length);for(var i=0;i<s.length;i+=2){var a=B1KEYS.indexOf(s[i]),b=i+1<s.length?B1KEYS.indexOf(s[i+1]):0;w.b((a<0?0:a)<<4|(b<0?0:b))}}
function unpackB1(r){var d={v:1,kind:'bracelet1'};d.wr=10+r.b()/10;d.ez=r.b();d.col=rCol(r);d.gl=GLOSS[COLORS.indexOf(d.col)]||0;var n=r.b();d.seq=[];for(var i=0;i<n;i+=2){var v=r.b();d.seq.push(B1KEYS[v>>4]);if(i+1<n)d.seq.push(B1KEYS[v&15])}return d}
/* ---- 케이크 ---- */
function packCake(w,d){w.b(Math.max(0,CTYPES.indexOf(d.type)));w.b(Math.max(0,CTOPS.indexOf(d.top)));w.b((d.quilt?1:0)|(d.dots?2:0));wCol(w,d.col)}
function unpackCake(r){var d={v:1,kind:'cake'};d.type=CTYPES[r.b()]||'click';d.top=CTOPS[r.b()]||'none';var f=r.b();d.quilt=!!(f&1);d.dots=!!(f&2);d.col=rCol(r);d.gl=GLOSS[COLORS.indexOf(d.col)]||0;return d}

function kindOf(d){if(!d)return 0;if(d.kind==='bracelet')return KIND.bracelet;if(d.kind==='bracelet1')return KIND.bracelet1;if(d.kind==='cake')return KIND.cake;if(d.S)return d.mode==='wheel'?KIND.wheel:KIND.pot;return 0}
function pack(d){var k=kindOf(d);if(!k)return null;var w=W(),cut=false;w.b(VER<<4|k);
 if(k===KIND.pot||k===KIND.wheel)cut=packPot(w,d);else if(k===KIND.bracelet)packBr(w,d);else if(k===KIND.bracelet1)packB1(w,d);else packCake(w,d);
 return {code:b64(w.out()),cut:cut,kind:k}}
function unpack(s){try{var r=R(unb64(s)),h=r.b(),ver=h>>4;if(ver<1||ver>VER)return null;var k=h&15; /* 버전 1(처음 만든 QR)도 읽어요 */
 if(k===KIND.pot||k===KIND.wheel)return unpackPot(r,k===KIND.wheel,ver);if(k===KIND.bracelet)return unpackBr(r);if(k===KIND.bracelet1)return unpackB1(r);if(k===KIND.cake)return unpackCake(r);return null}catch(e){return null}}
/* 3D 창으로 열 페이지 */
function pageOf(d){if(!d)return null;if(d.kind==='bracelet')return 'bracelet.html?mv=1';if(d.kind==='bracelet1')return 'bracelet-1.html?mv=1';if(d.kind==='cake')return 'cake.html?mv=1';return 'mini-pot.html?mv=1&mode='+(d.mode==='wheel'?'wheel':'designer')}
function viewUrl(code){var u=new URL('view.html',location.href);u.search='';u.hash='q='+code;return u.href}

/* ---- 「QR로 3D 보기」 팝업 ---- */
var L=function(){return window.MULLE&&MULLE.lang?MULLE.lang():(document.documentElement.lang==='ko'?'ko':'en')};
var TX={ko:{t:'휴대폰으로 3D 보기',d:'휴대폰 카메라로 QR을 찍으면 내 디자인을 3D로 돌려 볼 수 있어요.',save:'이미지로 저장',copy:'링크 복사',close:'닫기',copied:'링크를 복사했어요',saved:'이미지를 저장했어요',cut:'장식이 많아서 QR에는 처음 '+MAXD+'개만 담았어요.',fail:'QR을 만들지 못했어요. 잠시 뒤 다시 해 주세요.',btn:'QR로 3D 보기',cap:'Mulle!에서 빚은 내 디자인'},
 en:{t:'See it in 3D on your phone',d:'Scan the QR with your phone camera to turn your design around in 3D.',save:'Save image',copy:'Copy link',close:'Close',copied:'Link copied',saved:'Image saved',cut:'There are many decorations, so the QR holds the first '+MAXD+'.',fail:'Could not make the QR. Please try again.',btn:'3D view QR',cap:'My design, made on Mulle!'}};
function tx(k){return TX[L()][k]}
var CSS='.mqr{position:fixed;inset:0;z-index:200;background:rgba(17,17,17,.38);display:flex;align-items:center;justify-content:center;padding:18px;font-family:"IBM Plex Mono","Noto Sans KR","Noto Sans CJK KR","Apple SD Gothic Neo","Malgun Gothic",monospace;color:#111}'+
 '.mqr .card{background:#fff;border-radius:28px;width:min(100%,380px);max-height:calc(100vh - 36px);overflow:auto;padding:24px 22px 18px;text-align:center;box-shadow:0 10px 40px rgba(0,0,0,.18)}'+
 '.mqr h3{margin:0 0 4px;font-size:14px;font-weight:600;letter-spacing:.04em}.mqr p{margin:0 0 14px;font-size:11.5px;color:#777;line-height:1.55}'+
 '.mqr .qbox{background:#efefef;border-radius:22px;padding:18px;margin:0 0 12px}.mqr canvas{display:block;width:100%;height:auto;image-rendering:pixelated;border-radius:8px}'+
 '.mqr .row{display:flex;gap:8px;justify-content:center;flex-wrap:wrap}.mqr button{min-height:40px;padding:0 16px;border:0;border-radius:999px;background:#efefef;color:#111;font:inherit;font-size:12px;font-weight:500;letter-spacing:.06em;cursor:pointer;transition:background .15s}'+
 '.mqr button:hover,.mqr button:focus-visible{background:#b1f2d6}.mqr button.p{background:#b1f2d6}.mqr .st{min-height:18px;margin:10px 0 0;font-size:11px;color:#777}.mqr .cut{color:#e5321f}';
function css(){if(document.getElementById('mqrCss'))return;var s=document.createElement('style');s.id='mqrCss';s.textContent=CSS;document.head.appendChild(s)}
var libP=null;function lib(){if(window.qrcode)return Promise.resolve();if(libP)return libP;
 var src=(document.currentScript&&document.currentScript.src)||'';libP=new Promise(function(ok,no){var s=document.createElement('script');s.src=new URL('qrcode.min.js',location.href).href;s.onload=ok;s.onerror=function(){libP=null;no()};document.head.appendChild(s)});return libP}
/* QR 모듈을 캔버스에 (흰 여백 4칸) */
function draw(url,px){var q=qrcode(0,'M');q.addData(url);q.make();var n=q.getModuleCount(),m=4,s=Math.max(2,Math.floor(px/(n+2*m))),c=document.createElement('canvas');c.width=c.height=s*(n+2*m);
 var g=c.getContext('2d');g.fillStyle='#fff';g.fillRect(0,0,c.width,c.height);g.fillStyle='#111';for(var y=0;y<n;y++)for(var x=0;x<n;x++)if(q.isDark(y,x))g.fillRect((x+m)*s,(y+m)*s,s,s);c.dataset.n=n;return c}
function open(snap,opt){opt=opt||{};css();var pk=pack(snap);window.MULLE_QR.last=snap; /* 확인용 */var ov=document.createElement('div');ov.className='mqr';ov.setAttribute('role','dialog');ov.setAttribute('aria-modal','true');
 ov.innerHTML='<div class="card"><h3>'+tx('t')+'</h3><p>'+tx('d')+'</p><div class="qbox"></div><div class="row"><button type="button" class="p" data-a="save">'+tx('save')+'</button><button type="button" data-a="copy">'+tx('copy')+'</button><button type="button" data-a="close">'+tx('close')+'</button></div><p class="st'+(pk&&pk.cut?' cut':'')+'">'+(pk&&pk.cut?tx('cut'):'')+'</p></div>';
 document.body.appendChild(ov);var st=ov.querySelector('.st'),box=ov.querySelector('.qbox'),url=pk?viewUrl(pk.code):'',cv=null;
 function close(){document.removeEventListener('keydown',esc);ov.remove()}function esc(e){if(e.key==='Escape')close()}document.addEventListener('keydown',esc);
 ov.addEventListener('click',function(e){if(e.target===ov)close()});
 var say=function(k){st.classList.remove('cut');st.textContent=tx(k)};
 lib().then(function(){if(!pk)throw 0;cv=draw(url,640);box.appendChild(cv)}).catch(function(){say('fail')});
 ov.querySelector('[data-a=close]').onclick=close;
 ov.querySelector('[data-a=copy]').onclick=function(){if(!url)return;(navigator.clipboard?navigator.clipboard.writeText(url):Promise.reject()).then(function(){say('copied')}).catch(function(){window.prompt('URL',url)})};
 ov.querySelector('[data-a=save]').onclick=function(){if(!cv)return;saveImg(cv,opt).then(function(){say('saved')})};
 return {url:url,code:pk&&pk.code}}
/* 저장 이미지: 1080×1350, 위에 로고, 가운데 QR, 아래 안내 (회색 바탕 + 흰 카드) */
function saveImg(qc,opt){return new Promise(function(done){var S=1080,H=1350,c=document.createElement('canvas');c.width=S;c.height=H;var g=c.getContext('2d');
 g.fillStyle='#efefef';g.fillRect(0,0,S,H);var b=170,qs=S-2*b;g.fillStyle='#fff';rr(g,b-50,250,qs+100,qs+100,56);g.fill();
 g.imageSmoothingEnabled=false;g.drawImage(qc,b,300,qs,qs);
 g.fillStyle='#111';g.textAlign='center';g.font='600 34px "IBM Plex Mono","Noto Sans KR",monospace';g.fillText(opt.name||tx('cap'),S/2,H-150);
 g.fillStyle='#8a8a8a';g.font='400 26px "IBM Plex Mono","Noto Sans KR",monospace';g.fillText(tx('t'),S/2,H-100);
 var fin=function(){var a=document.createElement('a');a.href=c.toDataURL('image/png');a.download='mulle-qr.png';document.body.appendChild(a);a.click();a.remove();done()};
 var lg=new Image();lg.onload=function(){var h=96,w=lg.width*h/lg.height;g.drawImage(lg,(S-w)/2,80,w,h);fin()};lg.onerror=fin;lg.src=new URL('images/logo.png',location.href).href})}
function rr(g,x,y,w,h,r){g.beginPath();g.moveTo(x+r,y);g.arcTo(x+w,y,x+w,y+h,r);g.arcTo(x+w,y+h,x,y+h,r);g.arcTo(x,y+h,x,y,r);g.arcTo(x,y,x+w,y,r);g.closePath()}

/* 만들기 페이지에 버튼 달기: after(제작 요청 버튼) 바로 밑에 */
function button(after,getSnap,opt){if(!after||document.getElementById('qrBtn'))return null;var b=document.createElement('button');b.type='button';b.className=(opt&&opt.cls)||'btn wide';b.id='qrBtn';b.textContent=tx('btn');
 b.style.marginTop='8px';b.onclick=function(){var d=getSnap();if(d)open(d,opt)};after.insertAdjacentElement('afterend',b);
 var upd=function(){b.textContent=tx('btn')};document.addEventListener('click',function(e){if(e.target.closest&&e.target.closest('.lang'))setTimeout(upd,0)});return b}

/* ---- view.html 안의 3D 창 (?mv=1#q=…) ---- */
function viewData(){if(!/[?&]mv=1/.test(location.search))return null;var m=/[#&]q=([A-Za-z0-9_-]+)/.exec(location.hash);return m?unpack(m[1]):null}
/* sel: 크게 보여 줄 3D 영역, hide: 그 안에서 숨길 것들 */
function viewMode(sel,hide){var h=document.documentElement;h.classList.add('mv');var s=document.createElement('style');
 s.textContent='html.mv,html.mv body{background:#efefef!important;overflow:hidden!important}html.mv body *{visibility:hidden!important}'+
 'html.mv '+sel+',html.mv '+sel+' *{visibility:visible!important}html.mv '+sel+'{position:fixed!important;inset:0!important;width:100vw!important;height:100vh!important;max-width:none!important;max-height:none!important;margin:0!important;border:0!important;border-radius:0!important;background:#efefef!important;z-index:9999!important;aspect-ratio:auto!important}'+
 (hide?'html.mv '+hide.split(',').join(',html.mv ')+'{display:none!important}':'')+
 'html.mv .mqr,html.mv .cintro,html.mv .modal{display:none!important}';
 document.head.appendChild(s);setTimeout(function(){window.dispatchEvent(new Event('resize'))},60);setTimeout(function(){window.dispatchEvent(new Event('resize'))},400)}

window.MULLE_QR={pack:pack,unpack:unpack,pageOf:pageOf,viewUrl:viewUrl,open:open,button:button,viewData:viewData,viewMode:viewMode,draw:function(u,p){return lib().then(function(){return draw(u,p)})},MAXD:MAXD};
})();
