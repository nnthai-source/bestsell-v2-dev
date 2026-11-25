const books=[
['Mùa gió qua hiên','Lam Khê','Văn học','#9e4937',216,89000,'Mẹ bảo gió tháng ba có tiếng riêng. Năm ấy, tôi về sớm một ngày và nghe thấy nó trước cả tiếng cổng mở.','Mười hai lá thư / Căn nhà bên sông / Mùa trở lại'],
['Những vườn rau trên mái','An Mộc','Đời sống','#4f6943',144,76000,'Tôi bắt đầu khu vườn bằng một chiếc thùng cũ. Buổi sáng đầu tiên, công việc duy nhất là xem nắng dừng ở đâu.','Tìm nắng / Gieo hạt / Vụ thu đầu tiên'],
['Bản đồ của đom đóm','Miên Chi','Thiếu nhi','#384f72',96,68000,'Đêm đầu tiên ra khỏi tổ lá, Đốm tưởng mỗi vì sao là một người bạn đi lạc. Em chớp đèn ba lần. Bờ tre đáp lại.','Chiếc đèn nhỏ / Qua bờ tre / Về nhà'],
['Một phố nhiều cửa sổ','Minh Du','Văn học','#805075',184,82000,'Từ ô cửa tầng ba, bà Năm nhìn thấy cả phố thức dậy. Hôm ấy cửa hàng hoa mở sớm hơn mọi ngày.','Tầng ba / Hàng hoa / Phố lên đèn'],
["Chợ sáng bên sông","Hạ An","Văn học","#3f7774",208,92000,"Từ chuyến đò sớm, mùi bánh nướng đã theo tôi lên bờ.","Bến đò / Chợ sớm / Bếp nhà"],
["Trạm thư Mặt Trăng","Tú Linh","Thiếu nhi","#64476c",112,74000,"Tối thứ ba, Sóc nhận một phong thư có dấu chân thỏ.","Lá thư / Đường sao / Hộp thư"],
["Bếp nhỏ theo mùa","Bình Minh","Đời sống","#9a5338",176,105000,"Tháng tư bắt đầu bằng rổ cà chua chín trên thành cửa.","Rau mùa nắng / Mâm cơm / Hũ dành đông"],
["Vệt chân trong vườn","Trà Mi","Thiếu nhi","#566755",88,62000,"Mai tìm được ba dấu chân nhỏ cạnh luống bạc hà.","Dấu chân / Vườn sau / Bạn mới"],
["Sổ tay làm giấy","Khánh Lâm","Đời sống","#575987",128,84000,"Nhúng khung vào chậu rồi nhấc thật chậm, một trang giấy thành hình.","Chuẩn bị / Xeo giấy / Đóng sổ"],
["Những chiều nước nổi","Lâm Giang","Văn học","#4c607a",232,96000,"Nước ghé qua bậc cửa trước khi thư cha về tới.","Con nước / Lá thư / Mùa sau"]
];
const $=id=>document.getElementById(id), money=n=>n.toLocaleString('vi-VN')+' ₫', sku=(i,v)=>'HIEN-'+(i+1)+(v?'C':'M'), price=(i,v)=>books[i][5]+v*35000, stock=v=>v?3:10;
const fold=s=>s.toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g,'').replace(/đ/g,'d');

const shops={
 'hien':{name:'Hiên Sách Bestsell',feature:0,pair:[0,3],title:'Hai câu chuyện để đọc chậm',desc:'Một cuốn để về thăm nhà, một cuốn để dạo qua những ô cửa phố.',shelf:'Kệ sách của Hiên',rank:'Văn học'},
 'gia-dinh':{name:'Tủ sách gia đình',feature:2,pair:[2,5],title:'Hai tối đọc cùng con',desc:'Theo Đốm qua bờ tre, rồi cùng Sóc bóc lá thư có dấu chân thỏ.',shelf:'Kệ đọc cùng con',rank:'Thiếu nhi'},
 'thuc-hanh':{name:'Nhà sách thực hành',feature:1,pair:[1,6],title:'Từ vườn rau đến căn bếp',desc:'Gieo một luống rau rồi chọn món ăn theo mùa với hai cuốn thực hành tại nhà.',shelf:'Kệ sách để bắt tay làm',rank:'Đời sống'}
};
const requested=new URLSearchParams(location.search).get('mau');
const mode=Object.hasOwn(shops,requested)?requested:'hien',shop=shops[mode];
const storageKey=mode==='hien'?'hien-sach-cart':'hien-sach-cart-'+mode;
document.body.dataset.shop=mode;document.title=shop.name;
document.querySelector('header strong').textContent=shop.name;
document.querySelector('.hero h1').textContent=books[shop.feature][0];
document.querySelector('.hero p').textContent=books[shop.feature][6];
document.querySelector('#ke h2').textContent=shop.shelf;
const listPrice=(i,v)=>price(i,v)+(i%3===0?16000:0);
const prices=(i,v)=>money(price(i,v))+(listPrice(i,v)>price(i,v)?' <del>'+money(listPrice(i,v))+'</del>':'');
const art=[
 '<path d="M4 43Q38 5 80 35T155 17M4 53Q55 23 92 46T155 32"/>',
 '<path d="M78 60V18m0 24Q44 40 40 12q34 3 38 30Zm0-8q7-27 40-27-2 24-40 27Z"/>',
 '<circle cx="80" cy="32" r="14"/><path d="m35 12 2 6 6 2-6 2-2 6-2-6-6-2 6-2zm89 20 2 5 5 2-5 2-2 5-2-5-5-2 5-2z"/>',
 '<path d="M27 55V12h27v43m15 0V6h27v49m15 0V18h23v37M27 32h27m15-5h27m15 10h23"/>',
 '<path d="m12 38 23 15h85l26-15ZM52 36l27-31v31Zm33 0V12l27 24"/>'
];

const cover=b=>'<span class="cover" data-art="'+books.indexOf(b)+'" style="--ink:'+b[3]+'"><small>'+b[1]+'</small><b>'+b[0]+'</b><svg class="cover-art" viewBox="0 0 160 65" aria-hidden="true" fill="none" stroke="currentColor" stroke-width="2">'+art[books.indexOf(b)%art.length]+'</svg><small>ẤN PHẨM CỦA HIÊN</small></span>';
$('jacket').innerHTML=cover(books[shop.feature]);for(const g of new Set(books.map(b=>b[2])))$('genre').add(new Option(g,g));
function shelf(){const grid=$('grid');grid.replaceChildren();books.map((b,i)=>({b,i})).sort((a,b)=>Number(b.b[2]===shop.rank)-Number(a.b[2]===shop.rank)).forEach(({b,i})=>{if(($('genre').value&&$('genre').value!==b[2])||!fold([b[0],b[1],sku(i,0),sku(i,1)].join(' ')).includes(fold($('search').value.trim())))return;const btn=document.createElement('button');btn.className='item';btn.innerHTML=cover(b)+'<h3>'+b[0]+'</h3>'+b[1]+'<span class="price">Từ '+prices(i,0)+'</span>';btn.onclick=()=>detail(i);const entry=document.createElement('article');entry.className='book-entry';const buy=document.createElement('button');buy.textContent='Mua nhanh · Bìa mềm';buy.onclick=()=>addBooks([i]);entry.append(btn,buy);grid.append(entry)});if(!grid.children.length)grid.textContent='Chưa tìm thấy sách. Hãy đổi từ khóa hoặc thể loại.'}
let cart={};try{const saved=JSON.parse(localStorage.getItem(storageKey)||'{}');books.forEach((_,i)=>[0,1].forEach(v=>{const n=saved?.[sku(i,v)];if(Number.isInteger(n)&&n>0)cart[sku(i,v)]=Math.min(n,stock(v))}))}catch{}
function sync(){try{localStorage.setItem(storageKey,JSON.stringify(cart))}catch{}$('basket').textContent='Giỏ sách ('+Object.values(cart).reduce((a,b)=>a+b,0)+')'}
function show(html){$('inside').innerHTML=html;if(!$('panel').open)$('panel').showModal()}
function detail(i,v=0,read=false){$('panel').classList.remove('drawer');const b=books[i],key=sku(i,v);show('<small>'+b[2]+'</small><h2>'+b[0]+'</h2><p>'+b[1]+'</p><label>Bản in <select id="edition"><option>Bìa mềm</option><option>Bìa cứng</option></select></label><p class="price">'+prices(i,v)+' · Còn '+stock(v)+' bản mẫu</p><details '+(read?'open':'')+'><summary>Đọc thử</summary><p>'+b[6]+'</p></details><details><summary>Mục lục và thông tin sách</summary><p>'+b[7]+'</p><dl>'+Object.entries({'Mã phiên bản':key,'ISBN':'Chưa cấp (sách mẫu)','Đơn vị xuất bản':'Hiên sách (minh họa)','Bản in':'Lần đầu · 2026','Ngôn ngữ':'Tiếng Việt','Số trang':b[4],'Khổ sách':'14 × 20 cm','Trọng lượng':(b[4]+50+v*100)+' g','Độc giả':b[2]==='Thiếu nhi'?'7–10 tuổi':'Bạn đọc trưởng thành'}).map(([k,x])=>'<dt>'+k+'</dt><dd>'+x+'</dd>').join('')+'</dl></details><button class="primary" id="add">Thêm vào giỏ sách</button>');$('edition').selectedIndex=v;$('edition').onchange=e=>detail(i,e.target.selectedIndex,read);$('add').disabled=(cart[key]||0)>=stock(v);$('add').onclick=()=>{cart[key]=(cart[key]||0)+1;sync();basket()}}
let wrapping='none';
const wrapOptions={none:['Không bọc',0],protect:['Bọc bảo vệ cả đơn',10000],gift:['Gói quà cả đơn',20000]};
function addBooks(ids){if(ids.some(i=>(cart[sku(i,0)]||0)>=stock(0))){show('<h2>Đã đủ số bản có sẵn</h2><button id="viewCart">Xem giỏ sách</button>');$('viewCart').onclick=basket;return}
 for(const i of ids){const key=sku(i,0);cart[key]=(cart[key]||0)+1}sync();basket()}
$('pairTitle').textContent=shop.title;$('pairInfo').textContent=shop.desc+' '+shop.pair.map(i=>books[i][0]).join(' + ')+' · '+money(shop.pair.reduce((sum,i)=>sum+price(i,0),0));$('pairBuy').onclick=()=>addBooks(shop.pair);
function basket(){$('panel').classList.add('drawer');let total=0,rows='';books.forEach((b,i)=>[0,1].forEach(v=>{const k=sku(i,v),n=cart[k];if(!n)return;total+=price(i,v)*n;rows+='<p><b>'+b[0]+'</b><br>'+['Bìa mềm','Bìa cứng'][v]+' · '+money(price(i,v))+'<br><button data-key="'+k+'" data-d="-1" aria-label="Giảm số lượng">−</button> '+n+' <button data-key="'+k+'" data-d="1" aria-label="Tăng số lượng" '+(n>=stock(v)?'disabled':'')+'>+</button></p>'}));show('<h2>Giỏ sách</h2>'+(rows||'<p>Giỏ sách còn trống.</p>')+(total?'<p>Tổng tiền sách <strong>'+money(total)+'</strong></p><button class="primary" id="order">Đặt thử đơn sách</button>':''));$('inside').querySelectorAll('[data-key]').forEach(btn=>btn.onclick=()=>{cart[btn.dataset.key]+=Number(btn.dataset.d);if(!cart[btn.dataset.key])delete cart[btn.dataset.key];sync();basket()});if(!total){wrapping='none';return}
 const order=$('order');order.insertAdjacentHTML('beforebegin','<label>Chuẩn bị sách<select id="wrap">'+Object.entries(wrapOptions).map(([k,[label,fee]])=>'<option value="'+k+'">'+label+(fee?' · '+money(fee):'')+'</option>').join('')+'</select></label><p>Tổng đơn <strong id="due"></strong></p>');
 $('wrap').value=wrapping;const updateDue=()=>{$('due').textContent=money(total+wrapOptions[wrapping][1])};updateDue();$('wrap').onchange=e=>{wrapping=e.target.value;updateDue()};
 order.textContent='Tiếp tục đặt thử';order.onclick=()=>{const [label,fee]=wrapOptions[wrapping];show('<h2>Thông tin nhận sách</h2><form id="checkout"><label>Tên người nhận<input required maxlength="80"></label><label>Địa chỉ giao sách mẫu<textarea required maxlength="200"></textarea></label><p>'+label+' · '+money(fee)+'</p><strong>Tổng đơn '+money(total+fee)+'</strong><p>Đơn minh họa. Dùng thông tin thử nghiệm.</p><button type="button" id="backCart">Quay lại giỏ</button> <button class="primary">Xác nhận đơn mẫu</button></form>');$('backCart').onclick=basket;$('checkout').onsubmit=e=>{e.preventDefault();cart={};wrapping='none';sync();show('<h2>Đã đặt thử thành công</h2>'+rows.replace(/<button[^>]*>.*?<\/button>/g,'')+'<p>'+label+' · '+money(fee)+'</p><strong>Tổng đơn '+money(total+fee)+'</strong><p>Đơn minh họa · Không thu tiền hoặc giao hàng.</p>')}}}

$('featured').onclick=()=>detail(shop.feature,0,true);$('basket').onclick=basket;$('search').oninput=shelf;$('genre').onchange=shelf;document.querySelector('.close').onclick=()=>$('panel').close();shelf();sync()
document.querySelectorAll('[data-genre]').forEach(button => {
  button.onclick = () => {
    $('genre').value = button.dataset.genre;
    $('search').value = '';
    shelf();
    $('ke').scrollIntoView();
    $('genre').focus({preventScroll:true});
  };
});
document.querySelectorAll('[data-read]').forEach(button => {
  button.onclick = () => detail(Number(button.dataset.read),0,true);
});