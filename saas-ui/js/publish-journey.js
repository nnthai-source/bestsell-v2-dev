(function(){
'use strict';
window.BestSellJourney={mount(host,adapter){
 const sessions=new Map();let live;
 const labels=['Chọn mẫu','Sửa nội dung','Lưu nháp','Xem trước','Xuất bản'];
 function session(){const key=adapter.key();if(!sessions.has(key))sessions.set(key,{saved:null,preview:null,published:null,initial:JSON.stringify(adapter.content())});return sessions.get(key);}
 function signature(){return JSON.stringify(adapter.content());}
 function render(){
  const s=session(),sig=signature();live={key:adapter.key(),sig};
  const chosen=adapter.ready(),saved=s.saved===sig,preview=s.preview===sig,published=s.published===sig;
  const done=[chosen,saved||published,saved,preview,published];
  let next=!chosen?0:published?5:!saved?1:!preview?3:4;
  const current=next===1 && sig!==s.initial?2:next;
  host.replaceChildren();host.className='publish-journey';
  const header=document.createElement('div');header.className='pj-heading';
  const title=document.createElement('h2');title.textContent='Từ ý tưởng đến website của bạn';
  const position=document.createElement('span');position.className='pj-position';position.textContent=next===5?'Trang đã xuất bản trong phiên này':'Bước '+(current+1)+'/5 · '+labels[current];header.append(title,position);host.append(header);
  const steps=document.createElement('ol');steps.className='pj-steps';steps.setAttribute('aria-label','Các bước tạo và xuất bản website');
  labels.forEach((label,i)=>{const li=document.createElement('li');li.className='pj-step';li.dataset.state=done[i]?'done':'pending';if(i===current&&next!==5)li.setAttribute('aria-current','step');const icon=document.createElement('span');icon.className='pj-number';icon.textContent=done[i]?'✓':String(i+1);icon.setAttribute('aria-hidden','true');const text=document.createElement('div');text.textContent=label;const status=document.createElement('small');status.textContent=done[i]?(i===3?'Đã mở xem trước':'Đã xong trong phiên này'):i===current?'Đang thực hiện':'Chưa hoàn tất';text.append(status);li.append(icon,text);steps.append(li);});host.append(steps);
  const row=document.createElement('div');row.className='pj-next';const hint=document.createElement('p');hint.setAttribute('role','status');
  hint.textContent=next===0?'Chọn mẫu để bắt đầu, sau đó thay nội dung bằng thông tin của bạn.':next===1?'Sửa nội dung bên dưới rồi lưu nháp. Lưu nháp chưa làm thay đổi trang khách đang xem.':next===3?'Đã lưu bản nháp. Mở xem trước để kiểm tra hình ảnh, nội dung và nút liên hệ.':next===4?'Đã mở xem trước. Khi nội dung đã đúng, bấm xuất bản để khách truy cập được.':'Đã có bản xuất bản. Nếu bạn sửa tiếp, hãy lưu và xuất bản lại để cập nhật cho khách.';
  const button=document.createElement('button');button.type='button';button.className='btn btn-primary btn-sm';button.textContent=next===0?'Chọn mẫu':next===1?'Lưu bản nháp':next===3?'Mở xem trước':next===4?'Xuất bản trang':'Mở trang đã xuất bản';button.addEventListener('click',async()=>{button.disabled=true;try{await adapter.action(next===0?'choose':next===1?'save':next===3?'preview':next===4?'publish':'public');}finally{button.disabled=false;}});row.append(hint,button);host.append(row);
  const note=document.createElement('p');note.className='pj-note';note.textContent='Tiến độ tính cho nội dung đang sửa trong phiên này. Tên miền riêng là bước tùy chọn sau xuất bản; chưa tự kết nối DNS.';host.append(note);
 }
 function mark(kind,token){if(!token||!sessions.has(token.key))return; sessions.get(token.key)[kind]=token.sig;render();}
 render();return {refresh:render,capture:()=>{session();return {key:adapter.key(),sig:signature()};},mark};
}};
})();