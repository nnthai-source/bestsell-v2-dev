const services = [
 ['Khám nha tổng quát',0,30,'150.000–300.000','Một buổi thăm khám'],
 ['Tư vấn răng khôn',0,45,'200.000–400.000','Một buổi đánh giá ban đầu'],
 ['Tư vấn chỉnh nha',0,45,'200.000–500.000','Một buổi tư vấn kế hoạch'],
 ['Tư vấn Implant',0,60,'300.000–600.000','Một buổi đánh giá ban đầu'],
 ['Khám da tổng quát',1,30,'200.000–400.000','Một buổi thăm khám'],
 ['Tư vấn da mụn',1,30,'250.000–450.000','Một buổi khám ban đầu'],
 ['Tư vấn sắc tố da',1,45,'300.000–500.000','Một buổi tư vấn'],
 ['Tái khám da',1,20,'150.000–250.000','Một buổi theo hẹn']
];
const doctors=[['ThS.BS An Minh',0,'Chỉnh nha',12,[1,3,5]],['BS CKI Lâm Hà',0,'Nha tổng quát',9,[2,4,6]],['ThS.BS Mai Anh',1,'Da liễu',10,[1,4,6]],['BS CKI Hoài Nam',1,'Da liễu thẩm mỹ',8,[2,3,5]]];
const plans=[['Niềng răng mắc cài sứ',32000000],['Khay chỉnh nha trong suốt',65000000],['Implant Hàn Quốc',24000000],['Gói laser da',9000000]];
const byId=id=>document.getElementById(id);
const money=n=>n.toLocaleString('vi-VN')+' ₫';
const option=(label,i)=>'<option value="'+i+'">'+label+'</option>';
const weekdays=days=>days.map(x=>'T'+(x+1)).join(', ');
const key='bestsell-clinic-receipts-v1';
function records(){try{const list=JSON.parse(localStorage.getItem(key)||'[]');return Array.isArray(list)?list:[]}catch{return []}}
function show(content){byId('body').innerHTML=content;if(!byId('dialog').open)byId('dialog').showModal()}
byId('dialog').querySelector('.close').onclick=()=>byId('dialog').close();
byId('quick').innerHTML=services.map((s,i)=>option(s[0],i)).join('');
byId('serviceCards').innerHTML=services.map((s,i)=>'<article><small>'+['NHA KHOA','DA LIỄU'][s[1]]+'</small><h3>'+s[0]+'</h3><p>'+s[4]+' · '+s[2]+' phút</p><strong>'+s[3]+' ₫</strong><p><button data-service="'+i+'">Đặt tư vấn</button></p></article>').join('');
byId('doctors').innerHTML=doctors.map((d,i)=>'<article><small>'+d[2]+'</small><h3>'+d[0]+'</h3><p>'+d[3]+' năm kinh nghiệm<br>Lịch trực '+weekdays(d[4])+'</p><button data-doctor="'+i+'">Chọn bác sĩ</button></article>').join('');
byId('plan').innerHTML=plans.map((p,i)=>option(p[0],i)).join('');
function estimate(){const price=plans[byId('plan').value][1],down=byId('down').valueAsNumber,term=Number(byId('term').value);byId('down').max=price;byId('cost').textContent=!Number.isFinite(down)||down<0||down>price?'Nhập số tiền trả trước từ 0 đến '+money(price):'Tổng '+money(price)+' · Còn lại '+money(price-down)+' · Khoảng '+money(Math.round((price-down)/term))+'/tháng'}
['plan','down','term'].forEach(id=>byId(id).oninput=estimate);estimate();
function localDay(date){return [date.getFullYear(),String(date.getMonth()+1).padStart(2,'0'),String(date.getDate()).padStart(2,'0')].join('-')}
function available(day,doc,duration){const start=new Date(day+'T00:00:00');if(!doctors[doc][4].includes(start.getDay()))return [];const result=[];const existing=records().filter(r=>r.day===day&&r.doc===doc);for(let t=480;t+duration<=1020;t+=30){if(t<780&&t+duration>720)continue;if(start.getTime()+t*60000<=Date.now())continue;if(!existing.some(r=>r.time<t+duration&&r.time+r.duration>t))result.push(t)}return result}
const clock=t=>String(Math.floor(t/60)).padStart(2,'0')+':'+String(t%60).padStart(2,'0');
function receipt(r){if(!r||!Number.isInteger(r.doc)||!Number.isInteger(r.service)||!Number.isInteger(r.time)||!Number.isInteger(r.duration)||!services[r.service]||!doctors[r.doc]||!/^MT-[A-F0-9]{8}$/.test(r.code)||!/^\d{4}-\d{2}-\d{2}$/.test(r.day))return;show('<small>PHIẾU HẸN MINH HỌA</small><h2>'+r.code+'</h2><p>'+services[r.service][0]+' · '+doctors[r.doc][0]+'</p><p>'+r.day.split('-').reverse().join('/')+' · '+clock(+r.time)+'–'+clock(+r.time+r.duration)+' · Phòng '+(101+r.doc)+'</p><p>Đến trước 10 phút và mang theo hồ sơ khám trước đây nếu có.</p><button id="print">In / lưu PDF</button>');byId('print').onclick=()=>window.print()}
function booking(service=0,preferred){show('<h2>Đặt lịch khám</h2><p>Hãy dùng thông tin giả để thử luồng tiếp nhận.</p><form id="form"><label>Hình thức<select id="visit"><option>Khám lần đầu</option><option>Tái khám</option></select></label><label id="old" hidden>Mã hồ sơ cũ<input id="oldCode"></label><label>Dịch vụ<select id="svc">'+services.map((s,i)=>option(s[0],i)).join('')+'</select></label><label>Bác sĩ<select id="doc"></select></label><div class="two"><label>Ngày khám<input type="date" id="day" required></label><label>Giờ còn trống<select id="time" required></select></label></div><p id="hint" aria-live="polite"></p><label>Họ tên<input required maxlength="80"></label><div class="two"><label>Năm sinh<input required type="number" min="1900" max="'+new Date().getFullYear()+'"></label><label>Điện thoại<input required type="tel" pattern="[0-9+ ]{9,15}"></label></div><label>Lý do khám<textarea maxlength="400"></textarea></label><label class="check"><input type="checkbox"> Có lưu ý về dị ứng hoặc bệnh nền</label><button id="confirm">Xác nhận lịch mẫu</button></form>');byId('old').style.display='none';byId('visit').onchange=()=>{const returning=byId('visit').selectedIndex===1;byId('old').style.display=returning?'grid':'none';byId('oldCode').required=returning};
byId('svc').value=service;byId('day').min=localDay(new Date());
function slots(){const hours=available(byId('day').value,+byId('doc').value,services[byId('svc').value][2]);byId('time').innerHTML=hours.map(t=>option(clock(t),t)).join('');byId('hint').textContent=hours.length?'Lịch trực '+weekdays(doctors[byId('doc').value][4]):'Ngày này hết giờ phù hợp. Hãy chọn ngày khác.';byId('confirm').disabled=!hours.length}
function nextDay(){const day=new Date();for(let i=0;i<15;i++){if(available(localDay(day),+byId('doc').value,services[byId('svc').value][2]).length)break;day.setDate(day.getDate()+1)}byId('day').value=localDay(day);slots()}
function chooseDocs(){byId('doc').innerHTML=doctors.map((d,i)=>d[1]===services[byId('svc').value][1]?option(d[0],i):'').join('');if(preferred!==undefined){byId('doc').value=preferred;preferred=undefined}nextDay()}
chooseDocs();byId('svc').onchange=chooseDocs;byId('doc').onchange=nextDay;byId('day').onchange=slots;byId('form').onsubmit=e=>{e.preventDefault();const service=+byId('svc').value,doc=+byId('doc').value,day=byId('day').value,time=+byId('time').value,duration=services[service][2];if(!available(day,doc,duration).includes(time)){slots();return}const code='MT-'+Array.from(crypto.getRandomValues(new Uint8Array(4)),x=>x.toString(16).padStart(2,'0')).join('').toUpperCase();const r={code,service,doc,day,time,duration};try{localStorage.setItem(key,JSON.stringify([...records(),r]))}catch{}receipt(r)}}
document.querySelectorAll('[data-book]').forEach(b=>b.onclick=()=>booking());document.querySelector('[data-quick]').onclick=()=>booking(+byId('quick').value);
document.querySelectorAll('[data-service]').forEach(b=>b.onclick=()=>booking(+b.dataset.service));document.querySelectorAll('[data-doctor]').forEach(b=>b.onclick=()=>booking(services.findIndex(s=>s[1]===doctors[b.dataset.doctor][1]),+b.dataset.doctor));
document.querySelectorAll('[data-call]').forEach(button=>button.onclick=()=>show('<h2>Tư vấn tại quầy</h2><p>Đường dây tư vấn minh họa hoạt động 08:00–17:00, từ thứ Hai đến thứ Bảy. Demo không kết nối cuộc gọi.</p>'));
const prior=document.createElement('button');prior.className='prior';prior.textContent='Xem phiếu hẹn gần nhất';prior.onclick=()=>{const r=records().at(-1);if(r)receipt(r);else show('<h2>Lịch hẹn của bạn</h2><p>Thiết bị này chưa lưu phiếu hẹn nào.</p>')};document.querySelector('.hero>div').append(prior);
