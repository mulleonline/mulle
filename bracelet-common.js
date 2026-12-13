/* Mulle! 팔찌 공통 코드 — 두줄 팔찌(bracelet.html)와 한줄 팔찌(bracelet-1.html)가 같이 쓰는 저장·보관함·주문 기능.
   여기를 고치면 두 팔찌 페이지에 함께 적용돼요.
   페이지마다 다른 것(디자인 저장 내용 snap/restore, 주문서 본문 orderText, 주문 사진 orderImages, 썸네일 thumbUrl, 캡처)은 각 페이지에 있어요.
   각 페이지는 이 파일보다 먼저 아래 값을 정해 둬요: LIBK(보관함 저장 칸), ORDER_URL, OF, orderId, X2, mk, $, T, L, S, ST, COLORS,
   그리고 BR = {kind: 보관함 코드의 디자인 종류, wrongCode: [다른 종류 코드일 때 안내(한), (영)], summary(): 주문 요약 한 줄}
   (선택) orderKind: 서버에 보내는 주문 종류(기본 bracelet), mk: 가격 이름표, closedKey: 주문 닫힘 값 이름(기본 closedBr), nounEn: 영어 안내의 물건 이름, saveKo·saveEn: 저장 이름 기본값 */
/* 제작 요청 창의 요청 버튼: 회색, 마우스를 올리면 민트 (페이지 버튼과 같게) */
(function(){var st=document.createElement('style');st.textContent='.btn.primary.req{background:#efefef;color:#111;border-color:#efefef;transition:background .15s,border-color .15s}.btn.primary.req:hover:not(:disabled),.btn.primary.req:focus-visible{background:#b1f2d6;border-color:#b1f2d6;color:#111}@media (hover:none){.btn.primary.req:not(:disabled){background:#b1f2d6;border-color:#b1f2d6;color:#111}}';document.head.appendChild(st)})();
function modal(){var box=document.createElement('div');box.className='dlg';box.innerHTML='<div class="box"></div>';document.body.appendChild(box);
 var kd=function(e){if(e.key==='Escape')close()},close=function(){document.removeEventListener('keydown',kd);box.remove()};
 document.addEventListener('keydown',kd);box.addEventListener('mousedown',function(e){if(e.target===box)close()});return {B:box.firstChild,close:close}}
function fmtT(t){var d=new Date(t);return d.getFullYear()+'.'+String(d.getMonth()+1).padStart(2,'0')+'.'+String(d.getDate()).padStart(2,'0')}
function copyTxt(t){return navigator.clipboard.writeText(t).then(function(){return true},function(){return false})}
function libRead(){try{var a=JSON.parse(localStorage.getItem(LIBK)||'[]');return Array.isArray(a)?a:[]}catch(e){return []}}
function libWrite(a){try{localStorage.setItem(LIBK,JSON.stringify(a));return true}catch(e){return false}}
function postJ(o){return fetch(ORDER_URL,{method:'POST',body:JSON.stringify(o)}).then(function(r){return r.json()})}
function askYN(text,no,yes){return new Promise(function(res){var m=modal(),B=m.B;B.appendChild(mk('p',text));var a=mk('div',null,'acts'),n=mk('button',no,'btn'),y=mk('button',yes,'btn primary');a.append(n,y);B.appendChild(a);n.onclick=function(){m.close();res(false)};y.onclick=function(){m.close();res(true)};y.focus()})}
function loadDesign(data,reopen){askYN(X2('지금 작업 중인 내용은 사라져요. 불러올까요?','Your current work will be replaced. Load this design?'),X2('취소','Cancel'),X2('불러오기','Load')).then(function(yes){
 if(!yes){if(reopen)reopen();return}
 if(!restore(data))askYN(X2('이 디자인은 불러올 수 없어요.','This design cannot be loaded.'),X2('닫기','Close'),X2('확인','OK'))})}
/* 주문이 접수되면 그 디자인을 이 기기의 내 보관함에 저장하고, 불러오기 코드도 만들어 둔다 (실패해도 주문에는 영향 없음) */
function autoSaveOrder(oid){try{
 var data=snap(),item={id:Date.now().toString(36)+Math.random().toString(36).slice(2,6),name:X2('주문 ','Order ')+oid,t:Date.now(),thumb:thumbUrl(),data:data,code:''};
 if(!libWrite([item].concat(libRead()).slice(0,30)))return;
 postJ({action:'libSave',data:JSON.stringify(data)}).then(function(j){if(j&&j.ok&&j.code){var a=libRead(),x=a.filter(function(y){return y.id===item.id})[0];if(x){x.code=j.code;libWrite(a)}}}).catch(function(){});
}catch(e){}}
function openSave(){var m=modal(),B=m.B,close=m.close;
 B.append(mk('h3',X2('디자인 저장','Save design')),mk('p',X2('이 기기의 내 보관함에 저장하고, 다른 기기에서 불러올 수 있는 6자리 코드도 만들어 드려요. 이름·연락처·주소는 저장되지 않아요.','Saved to My library on this device, plus a 6-character code to open it on another device. Name, contact and address are not stored.'),'st'));
 var lab=mk('label',null,'fld');lab.appendChild(mk('span',X2('저장 이름','Name')));var nm=mk('input');nm.maxLength=30;nm.value=X2((BR.saveKo||'내 팔찌')+' ',(BR.saveEn||'My bracelet')+' ')+(libRead().length+1);lab.appendChild(nm);B.appendChild(lab);
 var msg=mk('p',null,'st');B.appendChild(msg);var a=mk('div',null,'acts'),c=mk('button',X2('취소','Cancel'),'btn'),g=mk('button',X2('저장','Save'),'btn primary');a.append(c,g);B.appendChild(a);c.onclick=close;nm.focus();nm.select();
 function go(){var name=nm.value.trim().slice(0,30)||X2(BR.saveKo||'내 팔찌',BR.saveEn||'My bracelet');g.disabled=true;msg.textContent=X2('저장하는 중이에요…','Saving…');
  var data=snap(),item={id:Date.now().toString(36)+Math.random().toString(36).slice(2,6),name:name,t:Date.now(),thumb:thumbUrl(),data:data,code:''};
  if(!libWrite([item].concat(libRead()).slice(0,30))){msg.textContent=X2('이 기기에 저장하지 못했어요. 브라우저 저장 공간이 가득 찼거나 막혀 있어요. 보관함에서 안 쓰는 디자인을 지워 주세요.','Could not save on this device. Browser storage is full or blocked. Delete unused designs in My library.');g.disabled=false;return}
  postJ({action:'libSave',data:JSON.stringify(data)}).then(function(j){return j&&j.ok&&j.code?j.code:''},function(){return ''}).then(function(code){
   if(code){var cur=libRead(),it=cur.filter(function(x){return x.id===item.id})[0];if(it){it.code=code;libWrite(cur)}}
   B.innerHTML='';B.appendChild(mk('h3',X2('저장했어요','Saved')));
   if(code){B.appendChild(mk('p',X2('다른 기기에서는 「내 보관함 > 코드로 불러오기」에 아래 코드를 입력하세요.','On another device, enter this code in My library > Open by code.'),'st'));var cd=mk('div',code);cd.style.cssText='font-size:30px;font-weight:700;letter-spacing:.25em;margin:4px 0 14px';B.appendChild(cd)}
   else B.appendChild(mk('p',X2('이 기기에는 저장됐어요. 코드는 지금 만들지 못했어요. 내 보관함에서 「코드 만들기」를 눌러 다시 시도할 수 있어요.','Saved on this device. The code could not be created right now. You can retry with "Get code" in My library.'),'st'));
   var a2=mk('div',null,'acts');if(code){var cp=mk('button',X2('코드 복사','Copy code'),'btn');cp.onclick=function(){copyTxt(code).then(function(ok){cp.textContent=ok?X2('복사했어요','Copied'):code})};a2.appendChild(cp)}
   var lb=mk('button',X2('내 보관함 열기','Open My library'),'btn'),ok=mk('button',X2('닫기','Close'),'btn primary');a2.append(lb,ok);B.appendChild(a2);ok.onclick=close;lb.onclick=function(){close();openLib()}})}
 g.onclick=go;nm.onkeydown=function(e){if(e.key==='Enter')go()}}
function openLib(){var m=modal(),B=m.B,close=m.close;
 function draw(){B.innerHTML='';B.appendChild(mk('h3',X2('내 보관함','My library')));var arr=libRead();
  B.appendChild(mk('p',arr.length?X2('이 기기에 저장된 디자인이에요. 브라우저 데이터를 지우면 사라지니, 코드를 따로 적어 두면 안전해요.','Designs saved on this device. Clearing browser data removes them, so note down the code to be safe.'):X2('아직 저장한 디자인이 없어요. 상단 「저장하기」로 지금 작업을 저장해 보세요.','Nothing saved yet. Use "Save" at the top to keep your current work.'),'st'));
  arr.forEach(function(it){var row=mk('div');row.style.cssText='display:flex;gap:10px;padding:10px 0;border-top:1px solid var(--line)';
   var im=mk('img');im.alt='';im.style.cssText='width:64px;height:64px;object-fit:contain;background:var(--stage);flex:none';if(typeof it.thumb==='string'&&it.thumb.indexOf('data:image/')===0)im.src=it.thumb;row.appendChild(im);
   var col=mk('div');col.style.cssText='flex:1;min-width:0';var head=mk('div');head.style.cssText='display:flex;align-items:baseline;justify-content:space-between;gap:10px';
   var ttl=mk('span',String(it.name||''));ttl.style.cssText='font-size:13px;font-weight:600;overflow:hidden;text-overflow:ellipsis;white-space:nowrap;min-width:0';head.appendChild(ttl);
   if(it.code){var cc=mk('span',it.code);cc.style.cssText='font-size:14px;font-weight:700;letter-spacing:.14em;color:var(--red);flex:none';head.appendChild(cc)}
   var sub=mk('div',fmtT(it.t),'st');sub.style.margin='2px 0 8px';col.append(head,sub);var bt=mk('div');bt.style.cssText='display:flex;gap:6px;flex-wrap:wrap';
   var bl=mk('button',X2('불러오기','Load'),'btn primary');bl.onclick=function(){close();loadDesign(it.data,openLib)};
   var br=mk('button',X2('이름 변경','Rename'),'btn');br.onclick=function(){var inp=mk('input');inp.value=it.name;inp.maxLength=30;inp.style.cssText='width:100%;padding:6px;font:inherit;font-size:13px;color:var(--ink);background:var(--bg);border:1px solid var(--line)';ttl.replaceWith(inp);inp.focus();inp.select();
    var done=function(){var a2=libRead(),x=a2.filter(function(y){return y.id===it.id})[0];if(x){x.name=inp.value.trim().slice(0,30)||x.name;libWrite(a2)}draw()};inp.onblur=done;inp.onkeydown=function(e){if(e.key==='Enter')inp.blur()}};
   bt.append(bl,br);
   if(it.code){var bc=mk('button',X2('코드 복사','Copy code'),'btn');bc.onclick=function(){copyTxt(it.code).then(function(ok){bc.textContent=ok?X2('복사했어요','Copied'):it.code})};bt.appendChild(bc)}
   else{var bc2=mk('button',X2('코드 만들기','Get code'),'btn');bc2.onclick=function(){bc2.disabled=true;postJ({action:'libSave',data:JSON.stringify(it.data)}).then(function(j){if(j&&j.ok&&j.code){var a2=libRead(),x=a2.filter(function(y){return y.id===it.id})[0];if(x){x.code=j.code;libWrite(a2)}draw();return}throw 0}).catch(function(){bc2.disabled=false;bc2.textContent=X2('다시 시도','Retry');sub.textContent=fmtT(it.t)+' · '+X2('지금은 코드를 만들지 못했어요. 잠시 후 다시 시도해 주세요.','Could not create a code right now. Please try again shortly.')})};bt.appendChild(bc2)}
   var bd=mk('button',X2('삭제','Delete'),'btn'),armed=0;bd.onclick=function(){if(!armed){armed=1;bd.textContent=X2('정말 삭제?','Really delete?');setTimeout(function(){armed=0;bd.textContent=X2('삭제','Delete')},3000);return}libWrite(libRead().filter(function(y){return y.id!==it.id}));draw()};bt.appendChild(bd);
   col.appendChild(bt);row.appendChild(col);B.appendChild(row)});
  var sec=mk('div');sec.style.cssText='border-top:1px solid var(--line);margin-top:6px;padding-top:12px';var lab=mk('label',null,'fld');lab.appendChild(mk('span',X2('코드로 불러오기','Open by code')));var ci=mk('input');ci.maxLength=6;ci.placeholder='K7M2QX';ci.autocapitalize='characters';ci.autocomplete='off';ci.style.textTransform='uppercase';lab.appendChild(ci);sec.appendChild(lab);
  var m2=mk('p',null,'st');sec.appendChild(m2);var go=mk('button',X2('불러오기','Load'),'btn');sec.appendChild(go);B.appendChild(sec);
  var a=mk('div',null,'acts');a.style.marginTop='14px';var cl=mk('button',X2('닫기','Close'),'btn');a.appendChild(cl);B.appendChild(a);cl.onclick=close;
  function run(){var code=ci.value.toUpperCase().replace(/[^A-Z0-9]/g,'');if(code.length!==6){m2.textContent=X2('코드는 6자리예요.','The code has 6 characters.');return}
   go.disabled=true;m2.textContent=X2('찾는 중이에요…','Looking up…');
   fetch(ORDER_URL+'?action=libGet&code='+encodeURIComponent(code)).then(function(r){return r.json()}).then(function(j){
    if(j&&j.ok){var d=null;try{d=JSON.parse(j.data)}catch(e){}if(d&&d.kind===BR.kind){close();loadDesign(d,openLib);return}m2.textContent=d?X2(BR.wrongCode[0],BR.wrongCode[1]):X2('이 코드의 디자인을 읽지 못했어요.','Could not read this design.')}
    else m2.textContent=j&&j.err==='busy'?X2('잠시 후 다시 시도해 주세요.','Please try again shortly.'):X2('이 코드의 디자인을 찾지 못했어요. 코드를 다시 확인해 주세요.','No design found for this code. Please check it.');go.disabled=false}).catch(function(){m2.textContent=X2('연결하지 못했어요. 잠시 후 다시 시도해 주세요.','Could not connect. Please try again shortly.');go.disabled=false})}
  go.onclick=run;ci.onkeydown=function(e){if(e.key==='Enter')run()}}
 draw()}
function colorName(){var c=COLORS.filter(function(x){return x[1]===ST.color})[0];return (c?c[2]+' ('+c[0]+') · ':'')+ST.color.toUpperCase()}
function thumbB64(){return thumbUrl().split(',')[1]}
function openOrder(){
 var run=function(){if(CLOSED){showClosed();return}orderForm()};
 if(ORDER_URL){Promise.race([fetch(ORDER_URL+'?action=config').then(function(x){return x.json()}),new Promise(function(_,rj){setTimeout(rj,4000)})]).then(function(r){if(r&&r.ok){var ck=BR.closedKey||'closedBr';CLOSED=!!(r[ck]!==undefined?r[ck]:r.closed)}}).catch(function(){}).then(run)}else run()}
var ORD=null;
function ordBox(){if(!ORD||!ORD.B.isConnected){ORD=modal()}ORD.B.innerHTML='';return ORD}
function showClosed(){var m=ordBox(),B=m.B;B.append(mk('h3',X2('지금은 주문이 어려워요','Orders are unavailable right now')),mk('p',X2('주문이 많아서 지금은 주문을 받을 수 없어요. 작품을 저장해 두시고, 다음 주문을 기다려 주세요. 저장한 작품은 「내 보관함」에서 언제든 다시 불러올 수 있어요.','We have too many orders right now and cannot take more. Please save your design and wait for the next opening. You can reload it any time from "My library".'),'st'));
 var a=mk('div',null,'acts'),ok=mk('button',X2('닫기','Close'),'btn'),sv=mk('button',X2('작품 저장하기','Save my design'),'btn primary');a.append(ok,sv);B.appendChild(a);ok.onclick=m.close;sv.onclick=function(){m.close();openSave()}}
function orderForm(){var m=ordBox(),B=m.B,keep=OF||{};
 var NOUN=BR.nounEn||'bracelet';B.append(mk('h3',X2('제작 요청하기','Request this '+NOUN)),mk('p',X2('주문 정보를 적어 요청하면 바로 입금 계좌와 금액을 알려 드려요. 무통장입금이 확인되면 제작해서 보내 드려요.','Fill in your details and request — we will show you the bank account and amount right away. We make and ship the '+NOUN+' once your bank transfer is confirmed.'),'st'));
 var oc=mk('div',null,'ocol'),chip=mk('span',null,'ochip');chip.style.background=ST.color;oc.append(chip,mk('span',X2('선택한 색상: ','Selected color: ')+colorName()));B.appendChild(oc);
 function fld(lbl,tag,key,ph,ac){var l=mk('label',null,'fld');l.appendChild(mk('span',lbl));var e=mk(tag);if(tag==='textarea'){e.maxLength=500;e.rows=3}if(ph)e.placeholder=ph;if(ac)e.autocomplete=ac;e.value=keep[key]||'';l.appendChild(e);B.appendChild(l);return e}
 var n1=fld(X2('이름 *','Name *'),'input','name',null,'name'),n2=fld(X2('연락처 (전화번호) *','Phone *'),'input','contact',null,'tel'),n3=fld(X2('배송지 (상세주소까지 적어 주세요) *','Shipping address (include apartment / unit number) *'),'input','addr',X2('도로명 주소, 동·호수까지','Street address, apt / unit no.'),'street-address'),n4=fld(X2('요청사항 (선택)','Notes (optional)'),'textarea','note',X2('제작 시 참고할 내용이 있으면 적어 주세요','Anything we should know when making your '+NOUN));
 B.appendChild(mk('p',X2('입금자명과 주문자 이름이 같아야 입금 확인이 가능해요. 다르면 확인이 늦어질 수 있어요.','The depositor name must match the name on the order, otherwise we cannot confirm your payment.'),'onote'));
 var st=mk('p',X2('「제작 요청하기」를 누르면 적은 내용을 한 번 더 확인할 수 있어요.','Press Request to review your details once more.'),'st');B.appendChild(st);
 var a=mk('div',null,'acts'),cl=mk('button',X2('닫기','Close'),'btn'),go=mk('button',X2('제작 요청하기','Request this '+NOUN),'btn primary req');a.append(cl,go);B.appendChild(a);
 function rd(){OF={name:n1.value.trim(),contact:n2.value.trim(),addr:n3.value.trim(),note:n4.value.trim()};return OF}
 cl.onclick=function(){rd();m.close()};
 go.onclick=function(){var f=rd();if(!(f.name&&f.contact&&f.addr)){st.textContent=X2('이름, 연락처, 배송지를 모두 입력해 주세요.','Please fill in your name, phone and shipping address.');return}confirmOrder(f)}}
function confirmOrder(f){var m=ordBox(),B=m.B;B.append(mk('h3',X2('주문 정보를 확인해 주세요','Please check your order')),mk('p',X2('아래 내용이 맞으면 「이대로 요청하기」를 눌러 주세요. 요청한 뒤에는 수정할 수 없어요.','If everything is correct, press "Confirm & request". You cannot edit it after sending.'),'st'));
 var oc=mk('div',null,'ocol'),chip=mk('span',null,'ochip');chip.style.background=ST.color;oc.append(chip,mk('span',X2('선택한 색상: ','Selected color: ')+colorName()));B.appendChild(oc);
 var Lb=mk('div');Lb.style.cssText='border:1px solid var(--line);padding:4px 12px;margin:0 0 12px';
 [[X2('이름','Name'),f.name],[X2('연락처','Phone'),f.contact],[X2('배송지','Shipping address'),f.addr],[X2('요청사항','Notes'),f.note||X2('없음','None')]].forEach(function(kv,i){var r=mk('div');r.style.cssText='padding:9px 0;'+(i?'border-top:1px solid var(--line)':'');var a=mk('div',kv[0],'st');a.style.margin='0 0 2px';var b=mk('div',kv[1]);b.style.cssText='font-size:13px;line-height:1.5;white-space:pre-wrap;word-break:break-word';r.append(a,b);Lb.appendChild(r)});B.appendChild(Lb);
 var amt=mk('p',null,'onote');amt.style.fontWeight='700';var MKID=BR.mk||(BR.kind==='bracelet1'?'br1':'br2'),sa=function(){amt.textContent=MULLE.quoteText(MKID,X2('ko','en'))};sa();if(!MULLE.cfg)MULLE.getCfg().then(sa,function(){});B.appendChild(amt); /* 예상 입금 금액 */
 B.appendChild(mk('p',X2('입금자명과 주문자 이름이 같아야 입금 확인이 가능해요. 다르면 확인이 늦어질 수 있어요.','The depositor name must match the name on the order, otherwise we cannot confirm your payment.'),'onote'));
 var msg=mk('p',null,'st');B.appendChild(msg);var a=mk('div',null,'acts'),bk=mk('button',X2('수정하기','Edit'),'btn'),go=mk('button',X2('이대로 요청하기','Confirm & request'),'btn primary req');a.append(bk,go);B.appendChild(a);bk.onclick=orderForm;go.focus();
 go.onclick=function(){go.disabled=true;bk.disabled=true;msg.textContent=X2('주문서를 만들어 보내는 중이에요… (잠시 걸릴 수 있어요)','Preparing and sending your order… (this may take a moment)');
  setTimeout(function(){var b64Promise=Promise.resolve().then(stlBlob).then(function(blob){return new Promise(function(res,rej){var r=new FileReader();r.onload=function(){res(String(r.result).split(',')[1])};r.onerror=rej;r.readAsDataURL(blob)})}); /* stlBlob은 바로 파일을 주거나, 만드는 데 시간이 걸리면 Promise를 줘요 */
   b64Promise.then(function(b64){return postJ({kind:BR.orderKind||'bracelet',mk:BR.mk||(BR.kind==='bracelet1'?'br1':'br2'),thumb:thumbB64(),orderId:orderId,name:f.name,contact:f.contact,addr:f.addr,note:f.note,color:ST.color,summary:BR.summary(),text:orderText(f),stl:b64,imgs:orderImages()})}).then(function(j){
    if(!j.ok){if(j.err==='closed'){CLOSED=true;showClosed();return}throw new Error('server')}
    var oid=String(j.orderId||orderId);autoSaveOrder(oid);
    OF=null;orderId=orderId+'x';var mm=ordBox(),BB=mm.B,dn=mk('p',X2('주문번호: '+oid+'\n\n주문서가 접수됐어요. 아래 계좌로 입금해 주시면 확인 후 제작을 시작해요.\n주문한 디자인은 「내 보관함」에 자동으로 저장했어요.','Order number: '+oid+'\n\nYour order has been received. Please send the payment to the account below — we start making it once payment is confirmed.\nYour design has been saved to "My library" automatically.'),'st');dn.style.whiteSpace='pre-line';BB.append(mk('h3',X2('접수됐어요','Order received')),dn,MULLE.payBox(j,f.name,X2('ko','en')));
    var a2=mk('div',null,'acts'),ok=mk('button',X2('확인','OK'),'btn primary');a2.appendChild(ok);BB.appendChild(a2);ok.onclick=mm.close}).catch(function(){go.disabled=false;bk.disabled=false;msg.textContent=X2('보내지 못했어요. 잠시 후 다시 시도하거나 '+ORDER_MAIL+' 로 문의해 주세요.','Could not send. Please try again, or contact '+ORDER_MAIL+'.')})},30)}}
var IS_IOS=/iPhone|iPad|iPod/i.test(navigator.userAgent)||(navigator.maxTouchPoints>1&&/Macintosh/.test(navigator.userAgent)),IN_APP=/Instagram|FBAN|FBAV|KAKAOTALK|NAVER|Line\/|DaumApps|wv\)/i.test(navigator.userAgent);
function IS_MOB(){return matchMedia('(max-width:819px)').matches||/Android|iPhone|iPad|iPod/i.test(navigator.userAgent)||IS_IOS}
function capView(url){var o=document.createElement('div');o.setAttribute('role','dialog');o.setAttribute('aria-modal','true');o.style.cssText='position:fixed;inset:0;z-index:100;background:rgba(0,0,0,.82);display:flex;flex-direction:column;align-items:center;justify-content:center;gap:14px;padding:20px;box-sizing:border-box';
 var im=document.createElement('img');im.src=url;im.alt='bracelet';im.style.cssText='max-width:100%;max-height:70vh;display:block;background:#fff;-webkit-touch-callout:default;user-select:auto';
 var p2=document.createElement('p');p2.textContent=T[L].capHold;p2.style.cssText='margin:0;color:#fff;font-size:13px;text-align:center';
 var b=document.createElement('button');b.type='button';b.className='btn primary';b.textContent=X2('닫기','Close');b.addEventListener('click',function(){o.remove()});o.addEventListener('click',function(e){if(e.target===o)o.remove()});o.append(im,p2,b);document.body.appendChild(o);b.focus()}
