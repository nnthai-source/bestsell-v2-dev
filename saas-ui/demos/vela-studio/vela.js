'use strict';
const services = [
  {id:'cut', name:'Cắt layer & tạo phom', mins:45, price:250000, rank:true},
  {id:'perm', name:'Uốn sóng phục hồi', mins:120, price:850000},
  {id:'color', name:'Nhuộm balayage', mins:160, price:1450000},
  {id:'tone', name:'Phủ màu cân bằng sắc', mins:45, price:320000},
  {id:'care', name:'Ủ dưỡng liên kết tóc', mins:40, price:260000},
  {id:'wash', name:'Gội & massage da đầu', mins:30, price:140000},
  {id:'blow', name:'Sấy tạo kiểu mềm', mins:30, price:160000, rank:true},
  {id:'barber', name:'Cắt fade & tạo kiểu nam', mins:50, price:220000, rank:true},
  {id:'gel', name:'Sơn gel & sửa dáng móng', mins:55, price:230000},
  {id:'chrome', name:'Phủ chrome tráng gương', mins:25, price:120000},
  {id:'french', name:'Vẽ đầu móng French', mins:30, price:140000}
];
const looks = [
  {name:'Layer sóng lơi', category:'Tóc nữ', ids:['cut','perm']},
  {name:'Balayage khói', category:'Uốn-Nhuộm', ids:['color','tone']},
  {name:'Nail champagne', category:'Nail Box-Gel', ids:['gel','chrome']},
  {name:'Low fade gọn nét', category:'Barber', ids:['barber']},
  {name:'French bob', category:'Tóc nữ', ids:['cut','blow']},
  {name:'French sữa', category:'Nail Box-Gel', ids:['gel','french']}
];
const professionals = [
  {name:'Mai An',tier:'Stylist',extra:0,note:'Tóc layer, gel tự nhiên'},
  {name:'Diệp Chi',tier:'Senior',extra:80000,note:'Balayage, uốn phục hồi'},
  {name:'Khôi Minh',tier:'Senior',extra:80000,note:'Barber, tạo phom ngắn'},
  {name:'Tú Lâm',tier:'Art Director',extra:160000,note:'Thiết kế mẫu & phối màu'}
];
const money = n=>n.toLocaleString('vi-VN')+' ₫';
const duration = n=>n>=60 ? Math.floor(n/60)+' giờ'+(n%60?' '+(n%60)+' phút':'') : n+' phút';
const hour = n=>String(Math.floor(n/60)).padStart(2,'0')+':'+String(n%60).padStart(2,'0');
const dayKey = d=>[d.getFullYear(),String(d.getMonth()+1).padStart(2,'0'),String(d.getDate()).padStart(2,'0')].join('-');
const localDate = s=>new Date(s+'T12:00:00');
const tomorrow = new Date();tomorrow.setDate(tomorrow.getDate()+1);
const state={ids:[],look:null,staff:0,date:dayKey(tomorrow),start:null};
const $ = id=>document.getElementById(id);
const byId = id=>services.find(s=>s.id===id);
const storeKey='bestsell-vela-bookings-v1';
function bookings(){
  try{const rows=JSON.parse(localStorage.getItem(storeKey)||'[]');return Array.isArray(rows)?rows.filter(validReceipt):[];}catch{return [];}
}
function validReceipt(r){
  return r && /^VL-[A-Z0-9]{4}$/.test(r.code) && /^\d{4}-\d{2}-\d{2}$/.test(r.date) && Number.isInteger(r.start) && r.start>=540 && Number.isInteger(r.mins) && r.mins>0 && r.start+r.mins<=1260 && Number.isInteger(r.staff) && !!professionals[r.staff] && Array.isArray(r.ids) && r.ids.length>0 && r.ids.every(byId) && (r.look===null || (Number.isInteger(r.look)&&!!looks[r.look])) && Number.isFinite(r.total) && Number.isFinite(r.deposit);
}
function quote(ids=state.ids,staff=state.staff){
  const items=ids.map(byId);
  const base=items.reduce((n,s)=>n+s.price+(s.rank?professionals[staff].extra:0),0);
  const discount=items.length>=2 ? Math.round(base/10):0;
  return {mins:items.reduce((n,s)=>n+s.mins,0),base,discount,total:base-discount};
}
function slots(date,staff,mins,held=bookings(),now=new Date()){
  if(!date||!mins||date<dayKey(now))return [];
  const seed=localDate(date).getDate()+staff*3;
  const busy=[[660+seed%4*30,720+seed%4*30],[930+seed%3*30,990+seed%3*30]];
  held.filter(r=>r.date===date&&r.staff===staff).forEach(r=>busy.push([r.start,r.start+r.mins]));
  return Array.from({length:24},(_,i)=>540+i*30).map(start=>({start,available:start+mins<=1260 && !(date===dayKey(now)&&start<=now.getHours()*60+now.getMinutes()) && busy.every(([a,b])=>start+mins<=a||start>=b)}));
}
function weekend(date){return [0,6].includes(localDate(date).getDay());}
function feedback(message){$('notice').textContent=message;clearTimeout(feedback.timer);feedback.timer=setTimeout(()=>$('notice').textContent='',2400);}
function renderLooks(active='Tất cả'){
  const filters=['Tất cả','Tóc nữ','Uốn-Nhuộm','Nail Box-Gel','Barber'];
  $('lookFilters').innerHTML=filters.map((name,i)=>'<button aria-pressed="'+(name===active)+'" data-filter="'+i+'">'+name+'</button>').join('');
  $('lookFilters').querySelectorAll('button').forEach(b=>b.onclick=()=>renderLooks(filters[Number(b.dataset.filter)]));
  $('looks').innerHTML=looks.map((item,i)=>{
    if(active!=='Tất cả'&&item.category!==active)return '';
    const q=quote(item.ids,0);
    return '<article class="look"><div class="photo img'+i+'" role="img" aria-label="'+item.name+'"></div><h3>'+item.name+'</h3><p>'+item.category+' · '+duration(q.mins)+'<br>Từ '+money(q.total)+'</p><button data-look="'+i+'">Đặt làm mẫu này ↗</button></article>';
  }).join('');
  $('looks').querySelectorAll('[data-look]').forEach(b=>b.onclick=()=>{
    state.look=Number(b.dataset.look);state.ids=[...looks[state.look].ids];state.start=null;renderShop();openBooking(true);
  });
}
function renderShop(){
  const q=quote();
  document.querySelectorAll('[data-count]').forEach(el=>el.textContent=String(state.ids.length));
  $('barTotal').textContent=duration(q.mins)+' · '+money(q.total);
  $('servicesList').innerHTML=services.map(s=>'<button class="service" aria-pressed="'+state.ids.includes(s.id)+'" data-service="'+s.id+'"><span class="mark">'+(state.ids.includes(s.id)?'✓':'+')+'</span><span>'+s.name+'<small>'+duration(s.mins)+'</small></span><b>'+money(s.price+(s.rank?professionals[state.staff].extra:0))+'</b></button>').join('');
  $('servicesList').querySelectorAll('button').forEach(b=>b.onclick=()=>toggleService(b.dataset.service));
  $('staffList').innerHTML=professionals.map((p,i)=>'<article class="member" aria-current="'+(i===state.staff)+'"><small>'+p.tier+'</small><h3>'+p.name+'</h3><p>'+p.note+'<br>'+ (p.extra?'+'+money(p.extra)+' / dịch vụ cắt, tạo kiểu':'Giá cơ bản')+'</p><button class="quiet" data-staff="'+i+'">'+(i===state.staff?'Đã chọn':'Chọn thợ')+'</button></article>').join('');
  $('staffList').querySelectorAll('button').forEach(b=>b.onclick=()=>{state.staff=Number(b.dataset.staff);state.start=null;renderShop();feedback('Đã chọn '+professionals[state.staff].name);});
}
function toggleService(id){
  state.ids=state.ids.includes(id)?state.ids.filter(x=>x!==id):[...state.ids,id];
  state.look=null;state.start=null;renderShop();
}
const dialog=$('booking');
function openBooking(focusStaff=false){
  if(!dialog.open)dialog.showModal();
  renderBooking();if(focusStaff)$('stylist')?.focus();
}
function latestButton(){
  const latest=bookings().at(-1);
  if(!latest)return;
  const b=document.createElement('button');b.className='quiet';b.textContent='Xem phiếu gần nhất · '+latest.code;b.onclick=()=>showReceipt(latest);$('dialogBody').append(b);
}
function renderBooking(){
  $('bookingTitle').textContent='Lịch hẹn VELA';
  const host=$('dialogBody');
  const customer=dialog.open ? $('customer')?.value || '' : '';
  const phone=dialog.open ? $('phone')?.value || '' : '';
  if(!state.ids.length){
    host.innerHTML='<p>Bạn chưa chọn dịch vụ. Chọn một mẫu trong lookbook hoặc tự ghép các dịch vụ muốn làm.</p><p><button id="pickLook">Mở lookbook</button></p>';
    $('pickLook').onclick=()=>{dialog.close();location.hash='lookbook';};latestButton();return;
  }
  const q=quote();
  const rows=state.ids.map(id=>{const s=byId(id);return '<div class="summaryRow"><span>'+s.name+'<small>'+duration(s.mins)+' · '+money(s.price+(s.rank?professionals[state.staff].extra:0))+'</small></span><button class="quiet" data-remove="'+id+'" aria-label="Bỏ '+s.name+'">Bỏ</button></div>';}).join('');
  host.innerHTML=(state.look!==null?'<p>Mẫu đã chọn <b>'+looks[state.look].name+'</b></p>':'')+rows+'<form class="bookingForm" id="form"><label>Cấp bậc & thợ thực hiện<select id="stylist">'+professionals.map((p,i)=>'<option value="'+i+'">'+p.tier+' · '+p.name+'</option>').join('')+'</select></label><label>Ngày đến tiệm<input id="date" type="date" required></label><label>Giờ bắt đầu<select required id="time"></select></label><label>Tên khách<input id="customer" required maxlength="80" pattern=".*\\S.*" autocomplete="off"></label><label>Số điện thoại<input id="phone" required type="tel" maxlength="24" autocomplete="off" aria-describedby="contactHint"></label><small id="contactHint">Dùng tên và số điện thoại minh họa. Phiếu lưu trên thiết bị chỉ chứa thông tin lịch hẹn.</small><div id="summary"></div><div id="deposit"></div><button id="confirm">Xác nhận lịch mẫu</button></form>';
  host.querySelectorAll('[data-remove]').forEach(b=>b.onclick=()=>{toggleService(b.dataset.remove);renderBooking();});
  $('customer').value=customer;
  $('phone').value=phone;
  $('phone').oninput=()=> $('phone').setCustomValidity('');
  $('stylist').value=String(state.staff);
  $('date').value=state.date;$('date').min=dayKey(new Date());
  $('stylist').onchange=e=>{state.staff=Number(e.target.value);state.start=null;renderShop();renderBooking();$('stylist').focus();};
  $('date').onchange=e=>{state.date=e.target.value;state.start=null;updateTimes();};
  $('time').onchange=e=>{state.start=e.target.value===''?null:Number(e.target.value);updateSummary();};
  $('form').onsubmit=e=>{e.preventDefault();confirmBooking();};updateTimes();
}
function updateTimes(){
  const options=slots(state.date,state.staff,quote().mins);
  if(!options.some(s=>s.available&&s.start===state.start))state.start=null;
  $('time').innerHTML='<option value="">'+(options.some(s=>s.available)?'Chọn giờ còn trống':'Chưa có giờ phù hợp')+'</option>'+options.map(s=>'<option value="'+s.start+'" '+(s.available?'':'disabled')+'>'+hour(s.start)+(s.available?'':' · Không đủ giờ trống')+'</option>').join('');
  $('time').value=state.start===null?'':String(state.start);updateSummary();
}
function updateSummary(){
  const q=quote();
  $('summary').innerHTML='<div class="receiptline"><span>Thời lượng</span><b>'+duration(q.mins)+'</b></div>'+(state.start===null?'':'<div class="receiptline"><span>Dự kiến kết thúc</span><b>'+hour(state.start+q.mins)+'</b></div>')+(q.discount?'<div class="receiptline"><span>Ưu đãi combo 10%</span><b>−'+money(q.discount)+'</b></div>':'')+'<div class="receiptline"><strong>Tổng dịch vụ</strong><strong>'+money(q.total)+'</strong></div>';
  $('confirm').disabled=state.start===null;
  $('deposit').innerHTML=state.date&&weekend(state.date)?'<div class="deposit"><svg aria-label="Mẫu QR, không quét thanh toán" viewBox="0 0 40 40"><rect width="40" height="40" fill="white"/><path fill="none" stroke="#292428" stroke-width="3" d="M4 4h10v10H4z M26 4h10v10H26z M4 26h10v10H4z M20 5v13h11v5h5 M5 20h8v3h7v11h5v-8h8v10"/></svg><p><b>Cọc giữ chỗ cuối tuần · 100.000 ₫</b><br>Minh họa cách tính cọc. Không chuyển tiền hoặc quét mã.</p></div>':'';
}
function confirmBooking(){
  const phone=$('phone');
  const digits=phone.value.replace(/[\s.-]/g,'');
  phone.setCustomValidity(/^(?:0|\+84)[1-9]\d{8}$/.test(digits)?'':'Nhập số điện thoại Việt Nam bắt đầu bằng 0 hoặc +84.');
  if (!$('form').reportValidity()) return;
  const q=quote(),held=bookings();
  if(!slots(state.date,state.staff,q.mins,held).some(s=>s.start===state.start&&s.available)){state.start=null;updateTimes();feedback('Giờ vừa chọn đã kín. Vui lòng chọn giờ khác.');return;}
  let code;do{code='VL-'+Array.from(crypto.getRandomValues(new Uint8Array(4)),v=>'ABCDEFGHJKLMNPQRSTUVWXYZ23456789'[v%32]).join('');}while(held.some(r=>r.code===code));
  const r={code,ids:[...state.ids],look:state.look,staff:state.staff,date:state.date,start:state.start,mins:q.mins,total:q.total,deposit:weekend(state.date)?100000:0};
  let stored=true;try{localStorage.setItem(storeKey,JSON.stringify([...held,r]));}catch{stored=false;}
  state.ids=[];state.look=null;state.start=null;renderShop();showReceipt(r,stored);
}
function showReceipt(r,stored=true){
  $('bookingTitle').textContent='Phiếu hẹn salon';
  const lines=[['Mẫu',r.look===null?'Combo tự chọn':looks[r.look].name],['Dịch vụ',r.ids.map(id=>byId(id).name).join(' + ')],['Thợ',professionals[r.staff].name+' · '+professionals[r.staff].tier],['Ngày',localDate(r.date).toLocaleDateString('vi-VN')],['Khung giờ',hour(r.start)+' – '+hour(r.start+r.mins)],['Tổng',money(r.total)],['Cọc dự kiến',money(r.deposit)],['Còn lại nếu đã cọc',money(r.total-r.deposit)]];
  $('dialogBody').innerHTML='<div class="receipt"><small>PHIẾU MINH HỌA</small><h3>'+r.code+'</h3>'+lines.map(([k,v])=>'<div class="receiptline"><span>'+k+'</span><b>'+v+'</b></div>').join('')+'</div><p>'+(stored?'Đã lưu phiếu trên thiết bị này.':'Trình duyệt chưa cho phép lưu phiếu. Hãy ghi lại mã trên màn hình.')+' Không giữ chỗ hoặc thu cọc thật.</p><button id="done">Chọn mẫu khác</button>';
  $('done').onclick=()=>{dialog.close();location.hash='lookbook';};
}
document.querySelectorAll('[data-open]').forEach(b=>b.onclick=()=>openBooking());
document.querySelector('[data-close]').onclick=()=>dialog.close();
renderLooks();
renderShop();
