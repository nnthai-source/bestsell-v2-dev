const form = document.getElementById('booking');
const day = document.getElementById('day');
const today = new Date();
day.min = [today.getFullYear(), String(today.getMonth()+1).padStart(2,'0'), String(today.getDate()).padStart(2,'0')].join('-');
const result = document.getElementById('booking-result');
form.addEventListener('input', () => { result.textContent = ''; });
form.addEventListener('submit', event => {
    event.preventDefault();
    result.textContent = 'Lịch mẫu: ' + document.getElementById('service').value + ' · ' + day.value.split('-').reverse().join('/') + ' · ' + document.getElementById('slot').value + '. Chưa gửi yêu cầu đặt lịch.';
});

document.querySelectorAll('[data-treatment]').forEach(button => {
    button.addEventListener('click', () => {
        document.getElementById('service').selectedIndex = Number(button.dataset.treatment);
        result.textContent = '';
        document.getElementById('dat-lich').scrollIntoView();
        day.focus({preventScroll: true});
    });
});
