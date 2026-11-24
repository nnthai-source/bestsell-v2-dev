(function () {
'use strict';
const $ = id => document.getElementById(id);
const money = value => Math.round(Number(value) || 0).toLocaleString('vi-VN') + ' ₫';
const safe = value => String(value ?? '').replace(/[&<>"']/g,ch=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[ch]));
const C = window.AnNhienConfig;
const loaded = C.loadForStorefront();
const cfg = loaded.config;
if (loaded.mode === 'preview' && window.self === window.top) $('previewBar').hidden = false;
const theme = C.THEMES[cfg.brand.theme] || C.THEMES.sage;
Object.entries({ '--ink': theme.ink, '--green': theme.green, '--sand': theme.sand, '--cream': theme.cream, '--paper': theme.paper }).forEach(([k, v]) => document.documentElement.style.setProperty(k, v));
document.title = cfg.brand.name + ' · Liệu trình và đặt lịch';
$('brandNameText').textContent = cfg.brand.name;
$('heroEyebrow').textContent = cfg.brand.eyebrow;
$('heroTitle').innerHTML = safe(cfg.brand.heroTitle).replace(/\r?\n/g, '<br>');
$('heroDesc').textContent = cfg.brand.heroDesc;
$('needQuestion').textContent = cfg.brand.needQuestion;
$('footerNote').textContent = cfg.brand.name + (cfg.brand.hotline ? ' · Hotline ' + cfg.brand.hotline : '') + ' · Giờ mở cửa ' + C.formatTime(cfg.schedule.openMinutes) + '–' + C.formatTime(cfg.schedule.closeMinutes) + ' · Dữ liệu và lịch trống dùng để trải nghiệm mẫu.';
$('faqList').innerHTML = cfg.faqs.map(f => '<details><summary>' + safe(f.q) + '</summary><p>' + safe(f.a) + '</p></details>').join('');

const needs = cfg.needs;
const categories = cfg.categories;
const services = cfg.services.filter(s => s.active !== false).map(s => [s.name, s.cat, s.minutes, s.price, s.couple ? 3 : s.need, s.desc, s.rating, Boolean(s.couple)]);
const activeStaff = cfg.staff.filter(s => s.active !== false);
const staff = activeStaff.map(s => ({
  name: s.name,
  skills: Array.isArray(s.skills) && s.skills.length ? s.skills : [0,1,2,3],
  specialty: s.specialty || '',
  years: s.years || 3,
  color: s.color || '#b9c8ac',
  days: Array.isArray(s.days) && s.days.length ? s.days : [0,1,2,3,4,5,6],
  branches: Array.isArray(s.branches) && s.branches.length ? s.branches : cfg.schedule.branches.map((_, bi) => bi)
}));
const products = cfg.products.map(p => [p.name, p.isVoucher ? cfg.pricing.voucherPrice : p.price, p.mode, Boolean(p.isVoucher)]);
const voucherIdx = Math.max(0, products.findIndex(p => p[3]));
const branches = cfg.schedule.branches;
const branchNames = branches.map(b => b.name);
const schedule = cfg.schedule;
const pricing = cfg.pricing;
const formatTime = minutes => String(Math.floor(minutes/60)).padStart(2,'0')+':'+String(minutes%60).padStart(2,'0');
const localDay = (d = new Date()) => [d.getFullYear(),String(d.getMonth()+1).padStart(2,'0'),String(d.getDate()).padStart(2,'0')].join('-');
const options = array => array.map((v,i)=>'<option value="'+i+'">'+safe(v)+'</option>').join('');
const key = C.BOOKING_KEY;
function read(){try{return JSON.parse(localStorage.getItem(key))||{}}catch{return {}}}

const prior=read();
let selected=new Map((Array.isArray(prior.selected)?prior.selected:[]).filter(([i,p])=>services[i]&&[1,5,10].includes(p)));
let extras=new Set((Array.isArray(prior.extras)?prior.extras:[]).filter(i=>products[i]));
let history=Array.isArray(prior.history)?prior.history:[];
let vouchers=Array.isArray(prior.vouchers)?prior.vouchers:[],roomForTwo=false, redemption=null, cartBackup=null;
function persist(){const clean={selected:[...(cartBackup?.selected||selected)],extras:[...(cartBackup?.extras||extras)],history,vouchers};try{localStorage.setItem(key,JSON.stringify(clean))}catch{}}
let tab=-1,need=-1,plan=1,preferred=-1,preferredBranch=0,start=null;
function discountRate(n){return n===5?(1-pricing.pack5Discount/100):n===10?(1-pricing.pack10Discount/100):1}
function packagePrice(i,n){return Math.round(services[i][3]*n*discountRate(n))}
function linePrice(i,p){return redemption?0:packagePrice(i,p)*(roomForTwo && !services[i][7]?2:1)}
function total(){return [...selected].reduce((n,[i,p])=>n+linePrice(i,p),0)+[...extras].reduce((n,i)=>n+products[i][1],0)}
function duration(){return [...selected.keys()].reduce((n,i)=>n+services[i][2],0)}
function isCouple(){return [...selected.keys()].some(i=>services[i][7])}
function requiredCats(){return [...new Set([...selected.keys()].map(i=>services[i][1]))]}
function staffQualified(staffIdx, branchIdx, reqCats){
 const s = staff[staffIdx];
 if(!s) return false;
 if(!s.branches.includes(branchIdx)) return false;
 return reqCats.every(c => s.skills.includes(c));
}
function update(){persist();$('open').textContent='Lịch hẹn của tôi ('+selected.size+')';$('stickyTotal').textContent=selected.size+' dịch vụ · '+money(total())}
function wire(root,attr,fn){root.querySelectorAll('['+attr+']').forEach(el=>el.onclick=()=>fn(Number(el.getAttribute(attr))))}
function serviceCard(i){const [name,cat,time,base,_,desc,rating,couple]=services[i],cost=packagePrice(i,plan);
return '<article class="card service"><small>'+safe(categories[cat]||categories[0])+' · '+time+' phút · ★ '+safe(rating)+'</small><h3>'+safe(name)+'</h3><p>'+safe(desc)+'</p><strong class="money">'+money(cost)+'</strong><small>'+money(cost/plan)+'/buổi'+(couple?' · cho 2 người':'')+' · tiết kiệm '+money(base*plan-cost)+'</small><button data-add="'+i+'" '+(selected.get(i)===plan?'aria-pressed="true"':'')+'>'+(selected.get(i)===plan?'✓ Bỏ khỏi lịch':'+ Chọn vào lịch')+'</button></article>'}
function menu(){
 $('tabs').innerHTML=['Tất cả',...categories].map((t,i)=>'<button data-tab="'+(i-1)+'" aria-pressed="'+(tab===i-1&&need<0)+'">'+safe(t)+'</button>').join('');
 $('plans').innerHTML=[1,5,10].map(p=>'<button data-plan="'+p+'" aria-pressed="'+(plan===p)+'">'+(p===1?'Buổi lẻ':p+' buổi · giảm '+(p===5?pricing.pack5Discount:pricing.pack10Discount)+'%')+'</button>').join('');
 $('services').innerHTML=services.map((s,i)=>(need<0||s[4]===need)&&(tab<0||s[1]===tab)?serviceCard(i):'').join('')||'<p>Chưa có liệu trình phù hợp bộ lọc này.</p>';
 $('filterHint').textContent=need>=0?'Gợi ý cho nhu cầu “'+needs[need]+'”':'Giá theo gói đã chọn. Mỗi lịch hẹn giữ giờ cho một buổi.';
 document.querySelectorAll('[data-need]').forEach(b=>b.setAttribute('aria-pressed',Number(b.dataset.need)===need));
 wire($('tabs'),'data-tab',i=>{tab=i;need=-1;menu()});wire($('plans'),'data-plan',p=>{plan=p;menu()});
 wire($('services'),'data-add',i=>{if(selected.get(i)===plan)selected.delete(i);else selected.set(i,plan);menu();update()})
}
const motif = '<svg aria-hidden="true" viewBox="0 0 40 40" fill="none" stroke="currentColor" stroke-width="1.5"><path d="M6 32C8 12 19 6 34 5C35 23 23 35 6 32ZM8 30L29 10M14 24L15 15M19 20L27 19"/></svg>';
$('quickNeed').innerHTML=options(needs);$('needCards').innerHTML=needs.map((t,i)=>'<button class="choice" data-need="'+i+'">'+motif+safe(t)+'</button>').join('');
wire($('needCards'),'data-need',i=>{need=i;tab=-1;menu();$('menu').scrollIntoView()});
function formatDutyDays(days){if(!Array.isArray(days)||days.length===7)return '';const labels={1:'T2',2:'T3',3:'T4',4:'T5',5:'T6',6:'T7',0:'CN'};return '<br><small>Lịch trực: '+days.map(d=>labels[d]).join(', ')+'</small>'}
function formatBranchNote(bList){if(!Array.isArray(bList)||bList.length===branches.length)return '';return '<br><small>Chi nhánh: '+bList.map(bi=>safe(branchNames[bi]||'')).filter(Boolean).join(', ')+'</small>'}
$('staffCards').innerHTML=staff.map((s,i)=>'<article class="card"><svg aria-hidden="true" viewBox="0 0 60 60"><circle cx="30" cy="30" r="30" fill="'+safe(s.color)+'"/><path d="M9 54Q12 36 30 36Q48 36 51 54" fill="#436053"/><ellipse cx="30" cy="24" rx="11" ry="14" fill="#f0c5a5"/><path d="M17 25Q15 7 31 9Q45 9 43 28Q34 23 28 15Q24 23 17 25" fill="#503d34"/></svg><h3>'+safe(s.name)+'</h3><div class="skill-tags">'+s.skills.map(sk=>'<span class="skill-tag">'+safe(categories[sk]||'')+'</span>').join('')+'</div><p>'+(s.specialty?safe(s.specialty)+'<br>':'')+s.years+' năm kinh nghiệm'+formatBranchNote(s.branches)+formatDutyDays(s.days)+'</p><button data-staff="'+i+'">Đặt với '+safe(s.name)+'</button></article>').join('');
wire($('staffCards'),'data-staff',i=>{
 preferred=i;
 preferredBranch=staff[i]?.branches?.[0] ?? 0;
 if(!selected.size && services.length){
  const matchIdx = services.findIndex(sv => staff[i].skills.includes(sv[1]));
  selected.set(matchIdx >= 0 ? matchIdx : 0, 1);
 }
 menu();update();booking();
});
function goods(){ $('goods').innerHTML=products.map(([name,price,mode,isV],i)=>'<article class="card"><span class="goodicon">'+(isV?'<svg width="44" height="28" viewBox="0 0 44 28" aria-hidden="true"><rect x="1" y="2" width="42" height="24" rx="4" fill="var(--green)"/><path d="M13 2v24M1 11h42" stroke="#e7c68e" stroke-width="2"/></svg>':motif.replace('viewBox','width="34" height="34" viewBox'))+'</span><h3>'+safe(name)+'</h3><p>'+money(price)+'</p><label><input type="checkbox" data-good="'+i+'" '+(extras.has(i)?'checked':'')+'>'+safe(mode)+'</label>'+(isV?'<button id="giftNow" class="primary">Mua E-Voucher làm quà</button>':'')+'</article>').join('');if($('giftNow'))$('giftNow').onclick=giftView;wire($('goods'),'data-good',i=>{if(extras.has(i))extras.delete(i);else extras.add(i);update()})}
function openDialog(){if(!$('drawer').open)$('drawer').showModal()}
function summary(){return '<div class="summary">'+[...selected].map(([i,p])=>'<div>'+safe(services[i][0])+' · '+p+' buổi · '+money(linePrice(i,p))+' <button type="button" aria-label="Bỏ '+safe(services[i][0])+'" data-remove="'+i+'">×</button></div>').join('')+[...extras].map(i=>'<div>'+safe(products[i][0])+' · '+money(products[i][1])+'</div>').join('')+'<strong>'+duration()+' phút buổi này · Tổng '+money(total())+'</strong></div>'}
function slotMinutesList(){const list=[];for(let t=schedule.openMinutes;t<schedule.closeMinutes;t+=schedule.stepMinutes)list.push(t);return list}
function populateTechOptions(branchIdx, keepVal){
 const reqCats = requiredCats();
 const sel = $('tech');
 if(!sel) return;
 const opts = ['<option value="-1">Để spa sắp xếp (đúng chuyên môn)</option>'];
 let keepValid = false;
 staff.forEach((s, i) => {
  const ok = staffQualified(i, branchIdx, reqCats);
  const label = s.name + (ok ? '' : (!s.branches.includes(branchIdx) ? ' · không trực chi nhánh này' : ' · chưa có chuyên môn này'));
  if(ok && String(i) === String(keepVal)) keepValid = true;
  opts.push('<option value="'+i+'" '+(ok?'':'disabled')+'>'+safe(label)+'</option>');
 });
 sel.innerHTML = opts.join('');
 sel.value = keepValid ? String(keepVal) : '-1';
}
function booking(){
 start=null;roomForTwo=isCouple()||Boolean(redemption?.two);openDialog();
 const hoursLabel = formatTime(schedule.openMinutes)+'–'+formatTime(schedule.closeMinutes)+(schedule.breakEnabled?' (nghỉ trưa '+formatTime(schedule.breakStart)+'–'+formatTime(schedule.breakEnd)+')':'');
 $('screen').innerHTML='<h2>Lịch hẹn của tôi</h2><div id="basket">'+summary()+'</div>'+(selected.size?'<form id="reserve"><div class="fields"><label>Chi nhánh<select id="branch">'+options(branchNames)+'</select></label><label>Loại phòng<select id="room"><option '+(isCouple()?'disabled':'')+'>Phòng đơn</option><option '+(isCouple()?'selected':'')+'>Phòng đôi Couple</option></select></label><label>Chuyên viên<select id="tech"></select></label><label>Ngày hẹn<input type="date" required id="day" min="'+localDay()+'" value="'+localDay()+'"></label></div><p id="crewNote" aria-live="polite"></p><fieldset id="bookingExtras"><legend>Lấy kèm khi đến spa</legend></fieldset><p id="dayNote"></p><p>Chọn giờ còn trống · '+safe(hoursLabel)+'</p><div id="slots" class="time"></div><p id="alert" role="status"></p><div class="fields"><label>Tên khách<input required id="client" maxlength="60" autocomplete="off"></label><label>Số điện thoại<input required type="tel" id="phone" pattern="(0[0-9]{9}|[+]84[0-9]{9})" title="Nhập 10 chữ số bắt đầu bằng 0 hoặc +84 và 9 chữ số"></label><label class="wide">Ghi chú<textarea id="note" maxlength="200" placeholder="Lực tay nhẹ, hương sả chanh…"></textarea></label></div><p><small>Hãy dùng thông tin giả khi thử. Chỉ mã hẹn và lịch dịch vụ được lưu trên thiết bị.</small></p><button class="primary" type="submit">Xác nhận lịch mẫu</button></form>':'<p>Chọn ít nhất một liệu trình để xem giờ trống.</p><button id="pick">Chọn liệu trình</button>')+(history.length?'<details><summary>Các lịch mẫu đã lưu ('+history.length+')</summary>'+history.map((r,i)=>'<p><button data-ticket="'+i+'">'+safe(r.code)+' · '+safe(r.day)+' · '+formatTime(r.start)+'</button></p>').join('')+'</details>':'');
 wire($('screen'),'data-ticket',i=>receipt(history[i]));
 renderBasket();if(!selected.size){if(extras.has(voucherIdx)){const giftButton=document.createElement('button');giftButton.textContent='Mua thẳng E-Voucher';giftButton.onclick=giftView;$('pick').after(giftButton)}$('pick').onclick=()=>{$('drawer').close();$('menu').scrollIntoView()};return}
 if(branches[preferredBranch]) $('branch').value = String(preferredBranch);
 populateTechOptions(Number($('branch').value), preferred);
 if(redemption){$('room').value=redemption.two?'Phòng đôi Couple':'Phòng đơn';$('room').disabled=true}
 function refreshRoom(){
  const bObj = branches[Number($('branch').value)] || { singleRooms: 3, coupleRooms: 2 };
  roomForTwo=$('room').value==='Phòng đôi Couple';
  const roomInfo = roomForTwo
    ? (bObj.coupleRooms > 0 ? 'Giá dịch vụ cho 2 người ('+bObj.coupleRooms+' phòng đôi). '+(Number($('tech').value)>=0?'KTV thứ 2 sẽ do spa sắp xếp.':'Spa sắp xếp hai chuyên viên cùng chuyên môn.') : 'Chi nhánh này hiện chưa có Phòng đôi Couple.')
    : 'Giá dịch vụ cho 1 người ('+bObj.singleRooms+' phòng đơn).';
  $('crewNote').textContent=roomInfo;
  renderBasket();update();
 }
 refreshRoom();
 $('bookingExtras').innerHTML+=products.map(([name,price],i)=>'<label><input type="checkbox" data-extra="'+i+'" '+(extras.has(i)?'checked':'')+'>'+safe(name)+' · '+money(price)+'</label>').join('');
 wire($('bookingExtras'),'data-extra',i=>{if(extras.has(i))extras.delete(i);else extras.add(i);renderBasket();goods();update()});
 const allSlots = slotMinutesList();
 if(!allSlots.some(t=>resources(t))){
  const probe=new Date();
  for(let offset=1;offset<=14;offset++){
   probe.setDate(probe.getDate()+1);
   $('day').value=localDay(probe);
   if(allSlots.some(t=>resources(t))){$('dayNote').textContent=offset===1?'Hôm nay đã hết giờ phù hợp. Đang hiển thị ngày mai.':'Hôm nay không có lịch trống. Đang hiển thị ngày mở cửa gần nhất ('+$('day').value+').';break}
  }
 }
 $('branch').onchange=()=>{start=null;$('dayNote').textContent='';populateTechOptions(Number($('branch').value), $('tech').value);refreshRoom();slots()};
 ['room','tech','day'].forEach(id=>$(id).onchange=()=>{start=null;$('dayNote').textContent='';refreshRoom();slots()});
 $('reserve').onsubmit=confirmBooking;slots()
}
function renderBasket(){$('basket').innerHTML=summary();if(redemption){$('basket').querySelector('[data-remove]')?.remove()}else wire($('basket'),'data-remove',i=>{selected.delete(i);menu();update();booking()})}
function resources(minute){
 const day=$('day').value,branch=Number($('branch').value),end=minute+duration(),room=$('room').value,choice=Number($('tech').value);
 if(!day||day<localDay()||minute<schedule.openMinutes||end>schedule.closeMinutes||new Date(day+'T'+formatTime(minute)).getTime()<=Date.now())return null;
 const weekday=new Date(day+'T12:00:00').getDay();
 if(!schedule.openDays.includes(weekday))return null;
 const overlap=(a,b)=>minute<b&&end>a;
 if(schedule.breakEnabled && overlap(schedule.breakStart,schedule.breakEnd))return null;
 const conflicts=history.filter(r=>r.status!=='cancelled'&&r.day===day&&overlap(r.start,r.end));
 const bObj = branches[branch] || { singleRooms: 3, coupleRooms: 2 };
 const roomLimit = room === 'Phòng đôi Couple' ? bObj.coupleRooms : bObj.singleRooms;
 const roomUsed = conflicts.filter(r=>r.branch===branch&&r.room===room).length;
 if(roomLimit<=0 || roomUsed>=roomLimit)return null;
 const reqCats = requiredCats();
 const seed=Number(day.slice(-2))+branch;
 const span=Math.max(1,Math.floor((schedule.closeMinutes-schedule.openMinutes)/schedule.stepMinutes)-2);
 const available=staff.map((_,i)=>i).filter(i=>{
  if(!staffQualified(i, branch, reqCats))return false;
  if(!staff[i].days.includes(weekday))return false;
  const busy=schedule.openMinutes+((seed+i*3)%span)*schedule.stepMinutes;
  return !overlap(busy,busy+schedule.stepMinutes)&&!conflicts.some(r=>Array.isArray(r.crew)&&r.crew.includes(i))
 });
 if(choice>=0&&!available.includes(choice))return null;
 const ordered=choice<0?available:[choice,...available.filter(i=>i!==choice)];
 const required=room==='Phòng đôi Couple'?2:1;
 return ordered.length>=required?ordered.slice(0,required):null
}
function slots(){
 let count=0;
 $('slots').innerHTML=slotMinutesList().map(t=>{const free=!!resources(t);if(free)count++;return '<button type="button" data-time="'+t+'" aria-pressed="'+(start===t)+'" '+(free?'':'disabled')+'>'+formatTime(t)+(free?'':' · kín')+'</button>'}).join('');
 wire($('slots'),'data-time',t=>{start=t;slots()});
 $('alert').textContent=start!==null?'Dự kiến kết thúc '+formatTime(start+duration())+'.':count?'Chọn giờ bắt đầu.':'Không còn giờ phù hợp (kiểm tra ngày trực, chuyên môn hoặc số phòng).'
}
function confirmBooking(e){
 e.preventDefault();const latest=read();if(Array.isArray(latest.history))history=latest.history;
 const crew=start===null?null:resources(start);
 if(!crew){start=null;slots();$('alert').textContent='Hãy chọn lại giờ còn đủ thời gian, phòng và chuyên viên.';return}
 if(redemption && left(redemption.code,redemption.i)<=0){$('alert').textContent='Gói đã hết lượt đặt.';return}
 let code;do{code='AN-'+String(Math.floor(Math.random()*10000)).padStart(4,'0')}while(history.some(r=>r.code===code));
 const bIdx=Number($('branch').value);
 const r={code,status:'pending',day:$('day').value,start,end:start+duration(),branch:bIdx,branchName:branchNames[bIdx]||'',room:$('room').value,crew,crewNames:crew.map(i=>staff[i]?staff[i].name:''),items:[...selected].map(([i,p])=>services[i][0]+' · '+p+' buổi · '+money(linePrice(i,p))),packages:redemption?[]:[...selected].filter(([,p])=>p>1),redeems:redemption,goods:[...extras].map(i=>products[i][0]+' · '+products[i][2]),total:total()};
 const client=$('client').value.trim(),note=$('note').value.trim();if(!client){$('client').focus();return}
 history.unshift(r);selected.clear();extras.clear();restoreCart();preferred=-1;preferredBranch=0;wallet();menu();goods();update();receipt(r,client,note)
}
function receipt(r,client='',note=''){
 const bName = r.branchName || branchNames[r.branch] || 'Chi nhánh chính';
 const cNames = Array.isArray(r.crewNames)&&r.crewNames.length ? r.crewNames : (Array.isArray(r.crew)?r.crew.map(i=>staff[i]?staff[i].name:'KTV'):[]);
 $('screen').innerHTML='<article class="receipt"><small>PHIẾU HẸN MINH HỌA</small><h2>'+safe(r.code)+'</h2><svg aria-label="QR minh họa" viewBox="0 0 64 64"><rect width="64" height="64" fill="white"/><path d="M4 4h18v18H4zM42 4h18v18H42zM4 42h18v18H4zM30 6h5v18h-5zM25 28h16v7H25zM44 29h8v10h-8zM29 42h7v17h-7zM39 46h18v7H39z" fill="var(--green)"/></svg><p>'+safe(client)+' · '+safe(bName)+' · '+safe(r.room)+'</p><p><strong>'+safe(r.day)+' · '+formatTime(r.start)+' – '+formatTime(r.end)+'</strong><br>'+cNames.map(safe).join(' & ')+'</p><ul>'+[...r.items,...r.goods].map(t=>'<li>'+safe(t)+'</li>').join('')+'</ul><strong>'+money(r.total)+'</strong>'+(note?'<p>Ghi chú: '+safe(note)+'</p>':'')+'<p>QR minh họa · Lịch thử trên thiết bị</p><button class="primary" id="again">Đặt lịch mới</button></article>';
 $('again').onclick=()=>{$('drawer').close();$('menu').scrollIntoView()}
}
$('quickBook').onclick=()=>{need=Number($('quickNeed').value);tab=-1;const idx=services.findIndex(s=>s[4]===need);selected.set(idx>=0?idx:0,plan);menu();update();booking()};
$('open').onclick=booking;$('mobileBook').onclick=booking;$('drawer').onclose=()=>{restoreCart();roomForTwo=false;menu();goods();update()};document.querySelector('.close').onclick=()=>$('drawer').close();menu();goods();update();wallet();
function restoreCart(){if(cartBackup){selected=cartBackup.selected;extras=cartBackup.extras;cartBackup=null}redemption=null;roomForTwo=false}
function left(code,i){const p=history.find(r=>r.code===code)?.packages?.find(([id])=>id===i);return p?Math.max(0,p[1]-1-history.filter(r=>r.status!=='cancelled'&&r.redeems?.code===code&&r.redeems.i===i).length):0}
function wallet(){
 const rows=[];
 for(const r of history)if(r.status!=='cancelled')for(const [i,n] of r.packages||[]){if(!services[i])continue;const remaining=left(r.code,i);rows.push({code:r.code,i,n,remaining,two:r.room==='Phòng đôi Couple'})}
 $('wallet').hidden=!rows.length;
 $('passes').innerHTML=rows.map((p,k)=>'<article class="card"><h3>'+safe(services[p.i][0])+'</h3><p>'+safe(p.code)+' · Đã đặt '+(p.n-p.remaining)+'/'+p.n+' buổi · Còn '+p.remaining+' lượt đặt</p>'+(p.remaining?'<button data-next="'+k+'">Đặt buổi tiếp theo</button>':'')+'</article>').join('');
 wire($('passes'),'data-next',k=>{const p=rows[k];cartBackup={selected,extras};selected=new Map([[p.i,1]]);extras=new Set();redemption={code:p.code,i:p.i,two:p.two};booking()})
}
function giftView(){
 openDialog();$('screen').innerHTML='<h2>E-Voucher quà tặng</h2><p>Thẻ quà tặng '+money(pricing.voucherPrice)+' · Bản trải nghiệm</p><form id="giftForm"><label>Tên người nhận<input required maxlength="60"></label><label>Email hoặc số điện thoại người nhận<input required maxlength="120"></label><label>Lời chúc (tùy chọn)<textarea maxlength="200"></textarea></label><p>Dùng thông tin mẫu. Thẻ chỉ lưu trên thiết bị. Thông tin liên hệ không được lưu.</p><button class="primary">Tạo thẻ quà tặng mẫu</button></form><div id="savedGifts"></div>';
 $('savedGifts').innerHTML=vouchers.map((v,i)=>'<button data-gift="'+i+'">'+safe(v.code)+'</button>').join('');
 wire($('savedGifts'),'data-gift',i=>giftReceipt(vouchers[i]));
 $('giftForm').onsubmit=e=>{e.preventDefault();const fields=e.target.elements;const contact=fields[1];if(!fields[0].value.trim()||!(/^[^@\s]+@[^@\s]+\.[^@\s]+$/.test(contact.value.trim())||/^(0|\+84)\d{9}$/.test(contact.value.trim()))){contact.setCustomValidity('Kiểm tra tên, email hoặc số điện thoại.');contact.reportValidity();contact.setCustomValidity('');return}const v={code:'QUA-'+Date.now().toString(36).toUpperCase(),amount:pricing.voucherPrice,status:'pending'};vouchers.unshift(v);persist();giftReceipt(v,fields[0].value,fields[2].value)}
}
function giftReceipt(v,name='',wish=''){$('screen').innerHTML='<article class="receipt"><h2>E-Voucher '+safe(cfg.brand.name)+'</h2><p>'+safe(name)+'</p><strong>'+money(v.amount||pricing.voucherPrice)+'</strong><p>'+safe(wish)+'</p><svg viewBox="0 0 50 50" aria-label="QR minh họa"><path fill="currentColor" d="M2 2h16v16H2zM32 2h16v16H32zM2 32h16v16H2zM23 5h5v21h-5zM32 24h9v8h-9zM23 37h20v6H23z"/></svg><p>'+safe(v.code)+'</p><p>Thẻ mẫu · QR minh họa · Không có giá trị thanh toán.</p></article>'}
window.addEventListener('storage', e => {
 if (loaded.mode === 'live' && e.key === C.LIVE_KEY) location.reload();
 if (loaded.mode === 'preview' && e.key === C.DRAFT_KEY) location.reload();
});

})();
