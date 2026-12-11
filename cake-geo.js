/* Mulle! 케이크 만들기 — 입체 만들기 (manifold-3d 사용)
   cake.html이 불러서 씀. 모든 치수는 mm (원본 파일을 1000% 키운 크기).
   클리커: 몸통(원본 그대로) + 뚜껑(원본 뚜껑 밑판 + 새 윗판 + 토핑)
   초 케이크·키링: 몸통 + 안쪽을 채운 마개 + 토핑을 하나로 합친 한 덩어리
   초 케이크는 가운데 막힌 구멍(지름 HOLE, 깊이 DEPTH), 둘레는 어디든 WALL 이상 두께가 남게 토핑을 다듬음
   키링은 원본 몸통에 있는 구멍(위쪽 크림 장식 안을 지나는 터널)을 그대로 써요 — 따로 고리를 달지 않아요 */
(function(root){
var SPEC={HOLE:6.0,DEPTH:15.0,WALL:2.0,
 LID_R:12.07,LID_Z:6.7,LID_CUT:5.6,       /* 클리커 뚜껑: 반지름, 윗면 높이, 원본 밑판을 자르는 높이 */
 TOP_R:13.0,TOP_Z:19.8,PLUG_Z:8.5,        /* 한 덩어리: 마개 반지름(몸통 안쪽 12.85보다 살짝 크게 겹침), 윗면 높이, 마개 바닥 */
 LID_IN_BODY:15.3,                        /* 미리보기에서 뚜껑을 몸통 위에 놓는 높이 */
 QUILT_S:4.2,QUILT_W:1.0,QUILT_D:.4,SINK:.55}; /* SINK: 토핑을 바탕에 묻는 깊이 (격자 홈보다 깊게 — 토핑 밑으로 홈이 터널처럼 남지 않게) */     /* 격자무늬 간격, 홈 폭, 홈 깊이 */
function make(W,ASSET){
 var M=W.Manifold,CS=W.CrossSection,TMP=[];
 function t(x){TMP.push(x);return x}                   /* 다 쓰고 지울 중간 결과 */
 function flush(keep){flushFrom(0,keep)}
 function flushFrom(mark,keep){TMP.splice(mark).forEach(function(x){if(keep.indexOf(x)<0)try{x.delete()}catch(e){}})} /* mark 이후에 만든 중간 결과만 지움 */
 function fromBin(buf){var dv=new DataView(buf),nv=dv.getUint32(0,true),nt=dv.getUint32(4,true);
  var v=new Float32Array(buf,8,nv*3),f=new Uint32Array(buf,8+nv*12,nt*3);
  return new M(new W.Mesh({numProp:3,vertProperties:new Float32Array(v),triVerts:new Uint32Array(f)}))}
 /* 몸통을 -90° 돌려서 키링 구멍이 뒤쪽(+y)에 오게: 위에서 보면 구멍이 위, 그 아래로 리본(꼬리가 앞쪽)이 달린 모양 */
 var B0=fromBin(ASSET.body),BODY=B0.rotate([0,0,-90]),LID=fromBin(ASSET.lid);B0.delete();
 var CACHE={};
 function rev(prof,seg){return t(M.revolve(t(new CS([prof])),seg||96))}
 /* ---- 바탕 ---- */
 function quiltCut(R,z,holeR){var g=[];for(var k=-9;k<=9;k++)for(var a=-1;a<=1;a+=2)g.push(t(t(M.cube([44,SPEC.QUILT_W,1],true)).translate([0,k*SPEC.QUILT_S,0]).rotate([0,0,45*a])));
  var G=t(t(M.union(g)).intersect(t(M.cylinder(2,R-1.2,R-1.2,96,true))));
  if(holeR)G=t(G.subtract(t(M.cylinder(3,holeR+SPEC.WALL+.8,holeR+SPEC.WALL+.8,64,true))));
  return t(G.translate([0,0,z+.5-SPEC.QUILT_D]))}
 /* 클리커 뚜껑 윗판: 원본 밑판 위에 올리는 둥근 판 (위 모서리 0.5mm 둥글게) */
 function lidSlab(quilt){var R=SPEC.LID_R,Z=SPEC.LID_Z,f=.5,p=[[0,SPEC.LID_CUT-.3],[R,SPEC.LID_CUT-.3],[R,Z-f]];for(var i=1;i<=8;i++){var a=i/8*Math.PI/2;p.push([R-f+f*Math.cos(a),Z-f+f*Math.sin(a)])}p.push([0,Z]);
  var s=rev(p,160);return quilt?t(s.subtract(quiltCut(R,Z,0))):s}
 function lidBase(){return CACHE.lb||(CACHE.lb=LID.trimByPlane([0,0,-1],-SPEC.LID_CUT))}
 /* 한 덩어리 마개 + 스위치 홈 메우기 */
 function plug(quilt,holeR){var p=t(M.cylinder(SPEC.TOP_Z-SPEC.PLUG_Z,SPEC.TOP_R,SPEC.TOP_R,128)).translate([0,0,SPEC.PLUG_Z]);t(p);
  var fill=t(t(M.cube([15.6,15.6,6.6],true)).translate([0,0,6.1]));p=t(p.add(fill));
  return quilt?t(p.subtract(quiltCut(SPEC.TOP_R,SPEC.TOP_Z,holeR))):p}
 /* ---- 토핑 (바닥 z=0 기준, 가운데 0,0) ---- */
 function dot(){if(CACHE.dot)return CACHE.dot;var R=2.3,H=3.7,p=[[0,0]];for(var i=0;i<24;i++){var u=i/24;p.push([R*Math.pow(Math.sin(Math.PI/2*(1-u)),.9)*(1-.25*u),H*(1-Math.pow(1-u,1.6))])}p.push([0,H]);
  var m=M.revolve(new CS([p]),48);return CACHE.dot=m}
 /* 딸기: 끝이 위. holeR가 있으면 아래쪽이 구멍+벽두께보다 가늘어지지 않게 하고, 그보다 가는 윗부분은 평평하게 잘라요 */
 function straw(Rm,H,holeR){var key='s'+Rm+'|'+H+'|'+holeR;if(CACHE[key])return CACHE[key];var mark=TMP.length;
  var RB=holeR?holeR+SPEC.WALL:0,prf=function(u){return Rm*Math.pow(Math.sin(Math.PI/2*Math.min(1,(1-u)*1.25)),.7)*Math.min(1,.55+u*3)},n=120,tp=0,best=0;
  for(var i=0;i<n;i++){var r0=prf(i/n);if(r0>best){best=r0;tp=i/n}}
  var rf=function(u){var r=prf(u);return holeR&&u<tp?Math.max(r,RB+.4):r},p=[[0,0]];for(var i=0;i<n;i++)p.push([Math.max(rf(i/n),.01),H*i/n]);p.push([0,H]);
  var m=t(M.revolve(t(new CS([p])),128)),sd=[];
  for(var k=0;k<40;k++){var u=.14+.74*(k+.5)/40,a=k*2.39996,r=rf(u);sd.push(t(t(M.sphere(.6,16)).translate([(r+.28)*Math.cos(a),(r+.28)*Math.sin(a),H*u])))}
  m=t(m.subtract(t(M.union(sd))));var zc=H;
  if(holeR){zc=0;for(var i=0;i<=n;i++){if(rf(i/n)>=RB+.15)zc=H*i/n}m=t(m.trimByPlane([0,0,-1],-zc))}
  flushFrom(mark,[m]);return CACHE[key]={m:m,top:zc}}
 function heartPts(sz){var k=sz/16*1.1,P=[];function bez(a,b,c,d){for(var i=0;i<40;i++){var u=i/40,w=[(1-u)*(1-u)*(1-u),3*(1-u)*(1-u)*u,3*(1-u)*u*u,u*u*u];P.push([w[0]*a[0]+w[1]*b[0]+w[2]*c[0]+w[3]*d[0],w[0]*a[1]+w[1]*b[1]+w[2]*c[1]+w[3]*d[1]].map(function(x){return x*k}))}}
  bez([0,-7],[-2,-5],[-8.2,-1.6],[-8,2.6]);bez([-8,2.6],[-7.8,6.4],[-3,7.6],[0,4.4]);bez([0,4.4],[3,7.6],[7.8,6.4],[8,2.6]);bez([8,2.6],[8.2,-1.6],[2,-5],[0,-7]);return P}
 function inscribed(P){var x0=1e9,x1=-1e9,y0=1e9,y1=-1e9;P.forEach(function(q){x0=Math.min(x0,q[0]);x1=Math.max(x1,q[0]);y0=Math.min(y0,q[1]);y1=Math.max(y1,q[1])});
  function inside(x,y){var c=false;for(var i=0,j=P.length-1;i<P.length;j=i++){var a=P[i],b=P[j];if((a[1]>y)!==(b[1]>y)&&x<(b[0]-a[0])*(y-a[1])/(b[1]-a[1])+a[0])c=!c}return c}
  function dist(x,y){var m=1e9;for(var i=0;i<P.length;i++){var a=P[i],b=P[(i+1)%P.length],dx=b[0]-a[0],dy=b[1]-a[1],u=Math.max(0,Math.min(1,((x-a[0])*dx+(y-a[1])*dy)/(dx*dx+dy*dy))),ex=a[0]+dx*u-x,ey=a[1]+dy*u-y;m=Math.min(m,ex*ex+ey*ey)}return Math.sqrt(m)}
  var best=[0,0,0];for(var i=0;i<=60;i++)for(var j=0;j<=60;j++){var x=x0+(x1-x0)*i/60,y=y0+(y1-y0)*j/60;if(!inside(x,y))continue;var d=dist(x,y);if(d>best[0])best=[d,x,y]}return best}
 /* 하트 판: 두께 th, 위 모서리 1mm 둥글게. 구멍이 있으면 하트에서 가장 넓은 곳에 구멍이 오게 옮기고, 둘레가 벽두께 이상 남을 때까지 키워요 */
 function heart(holeR,th){th=th||4.8;var key='h'+holeR;if(CACHE[key])return CACHE[key];var sz=15,P,ins,mark=TMP.length;
  for(;;){P=heartPts(sz);ins=inscribed(P);if(!holeR||ins[0]>=holeR+SPEC.WALL+.3||sz>=19)break;sz+=.5}
  var pts=P.map(function(q){return [q[0]-ins[1],q[1]-ins[2]]}).reverse(),cs=t(t(new CS([pts])).offset(-1,'Round',2,48)),parts=[t(M.extrude(t(cs.offset(1,'Round',2,48)),th-1))],N=28;
  for(var i=0;i<N;i++){var a=(i+1)/N*Math.PI/2;parts.push(t(t(M.extrude(t(cs.offset(Math.max(Math.cos(a),.02),'Round',2,48)),1/N)).translate([0,0,th-1+i/N])))}
  var m=M.union(parts);flushFrom(mark,[]);return CACHE[key]={m:m,top:th,size:sz}}
 /* 리본: 원본 뚜껑의 윗부분(격자 바탕 + 리본). 한 덩어리 케이크에는 윗면 크기에 맞게 키워서 */
 function bowTop(){if(CACHE.bow)return CACHE.bow;var s=SPEC.TOP_R/SPEC.LID_R;var m=LID.trimByPlane([0,0,1],SPEC.LID_CUT);var m2=m.scale([s,s,1]).translate([0,0,SPEC.TOP_Z-SPEC.LID_Z]);m.delete();return CACHE.bow=m2}
 /* 초 구멍 받침 (리본 매듭 자리): 높이는 구멍 둘레의 리본 높이 */
 function bowBoss(holeR){var RB=holeR+SPEC.WALL,key='bb'+holeR;if(CACHE[key])return CACHE[key];var g=bowTop().getMesh(),v=g.vertProperties,np=g.numProp,hz=SPEC.TOP_Z;
  for(var i=0;i<v.length;i+=np){if(Math.hypot(v[i],v[i+1])<RB+1)hz=Math.max(hz,v[i+2])}
  var f=.8,p=[[0,SPEC.TOP_Z-1],[RB,SPEC.TOP_Z-1],[RB,hz-f]];for(var i=1;i<=9;i++){var a=i/9*Math.PI/2;p.push([RB-f+f*Math.cos(a),hz-f+f*Math.sin(a)])}p.push([0,hz]);
  var m=M.revolve(new CS([p]),96);return CACHE[key]={m:m,top:hz}}
 function circ(r,n,cx){var p=[];for(var i=0;i<n;i++){var a=i/n*2*Math.PI;p.push([cx+r*Math.cos(a),r*Math.sin(a)])}return p}
 /* ---- 조립 ----
    o = {type:'click'|'candle'|'key', top:'straw'|'heart'|'bow'|'none', quilt:bool, dots:bool}
    돌려주는 것: {top: 미리보기에 그릴 윗부분(Manifold), z: 미리보기에서 올려놓을 높이, info: 안내} — 몸통은 따로 그림 */
 function parts(o){var list=[],info={};var hole=o.type==='candle'?SPEC.HOLE/2:0;
  if(o.type==='click'){var Z=SPEC.LID_Z;
   if(o.top==='bow'){list.push(LID)}
   else{list.push(lidBase(),lidSlab(o.quilt));
    if(o.top==='straw'){var s=straw(5.6,11.5,0);list.push(t(s.m.translate([0,0,Z-SPEC.SINK])))}
    if(o.top==='heart'){var h=heart(0,4.8);list.push(t(h.m.translate([0,0,Z-SPEC.SINK])))}}
   addDots(list,o,o.top==='bow'?0:9.4,Z);return {list:list,info:info}}
  var Z=SPEC.TOP_Z,tp=null;
  if(o.top==='bow'){list.push(plug(false,hole),bowTop());if(hole){var bb=bowBoss(hole);list.push(bb.m);info.top=bb.top}}
  else{list.push(plug(o.quilt,hole));
   if(o.top==='straw'){var s2=o.type==='candle'?straw(7.2,13,hole):straw(6.2,12,0);tp=t(s2.m.translate([0,0,Z-SPEC.SINK]));list.push(tp);info.top=Z-SPEC.SINK+s2.top}
   if(o.top==='heart'){var h2=heart(hole,4.8);tp=t(h2.m.translate([0,0,Z-SPEC.SINK]));list.push(tp);info.top=Z-SPEC.SINK+4.8;info.heart=h2.size}}
  addDots(list,o,o.top==='straw'||o.top==='heart'?10.4:9.6,Z,[tp]);
  return {list:list,info:info}}
 function addDots(list,o,R,Z,avoid){if(!o.dots||!R||o.top==='bow')return;var d=dot(),n=0;
  for(var k=0;k<8;k++){var a=k/8*2*Math.PI+Math.PI/8,m=t(d.translate([R*Math.cos(a),R*Math.sin(a),Z-SPEC.SINK]));
   if((avoid||[]).some(function(x){return x&&t(x.intersect(m)).volume()>.01}))continue;list.push(m);n++}
  list.dots=n}
 /* 미리보기용: 윗부분만 합쳐서 (구멍 포함). 몸통은 따로 */
 function preview(o){var P=parts(o),top=M.union(P.list);if(o.type==='candle'){var c=t(t(M.cylinder(60,SPEC.HOLE/2,SPEC.HOLE/2,64)).translate([0,0,SPEC.TOP_Z-SPEC.DEPTH]));var t2=top.subtract(c);top.delete();top=t2}
  var keep=[top].concat(Object.keys(CACHE).map(function(k){var c=CACHE[k];return c&&c.m?c.m:c}));flush(keep);
  return {top:top,info:P.info,dots:P.list.dots}}
 /* 출력용: 클리커는 뚜껑만, 나머지는 몸통까지 합친 한 덩어리 */
 function print(o){var P=parts(o),all=o.type==='click'?P.list:[BODY].concat(P.list),m=M.union(all);
  if(o.type==='candle'){var c=t(t(M.cylinder(60,SPEC.HOLE/2,SPEC.HOLE/2,64)).translate([0,0,SPEC.TOP_Z-SPEC.DEPTH]));var m2=m.subtract(c);m.delete();m=m2}
  var keep=[m].concat(Object.keys(CACHE).map(function(k){var c=CACHE[k];return c&&c.m?c.m:c}));flush(keep);return m}
 /* 구멍 둘레 가장 얇은 곳 (검사용): 구멍 가운데서 바깥으로 쏜 선이 구멍 벽을 지나 다음 면까지 가는 거리 */
 return {SPEC:SPEC,BODY:BODY,LID:LID,preview:preview,print:print,parts:parts}}
root.CAKEGEO={SPEC:SPEC,make:make};
})(typeof window!=='undefined'?window:globalThis);
