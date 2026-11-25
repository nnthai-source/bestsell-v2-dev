function goCorp(id) {
            document.querySelectorAll('.view').forEach(v => v.classList.remove('active'));
            document.querySelectorAll('.corp-nav button').forEach(b => b.classList.toggle('active', b.dataset.v === id));
            document.getElementById('corp-' + id).classList.add('active');
            window.scrollTo({ top: 0, behavior: 'smooth' });
        }
        function showOffice(city, btn) {
            document.querySelectorAll('#officeTabs button').forEach(b => b.classList.toggle('active', b.dataset.office === city));
            const m = {
                hcm: '<strong>Trụ sở TP.HCM:</strong> Kết nối cảng Cát Lái &amp; KCN Tân Thuận • Bộ phận vận hành FCL, Kho lạnh và Tư vấn RFP.',
                hp: '<strong>Chi nhánh Hải Phòng:</strong> Phụ trách tuyến hàng hóa khu vực phía Bắc, thông quan cảng Đình Vũ &amp; Lạch Huyện.',
                dn: '<strong>Trung tâm Đà Nẵng:</strong> Điều phối trung chuyển hành lang kinh tế miền Trung.'
            };
            document.getElementById('officeBox').innerHTML = m[city];
        }
        function selectSvc(k, btn) {
            document.querySelectorAll('#svcTabs button').forEach(b => b.classList.toggle('active', b.dataset.svc === k));
            const m = {
                cold: '<h2>Chuỗi cung ứng lạnh (Cold-Chain Logistics)</h2><p style="color:var(--slate);margin-top:8px;">Duy trì nhiệt độ ổn định từ kho bảo quản tới xe tải đông lạnh, theo dõi nhật ký nhiệt độ theo từng chuyến hàng minh họa.</p>',
                ind: '<h2>Vận chuyển Máy móc &amp; Thiết bị Công nghiệp</h2><p style="color:var(--slate);margin-top:8px;">Giải pháp hàng siêu trường siêu trọng, đóng kiện gỗ tiêu chuẩn xuất khẩu và bảo hiểm hàng hóa.</p>',
                ecom: '<h2>Kho Fulfillment cho Thương mại Điện tử</h2><p style="color:var(--slate);margin-top:8px;">Lưu trữ theo mã SKU biến thể, đóng gói đơn hàng theo ngày và bàn giao đơn vị vận chuyển chặng cuối.</p>'
            };
            document.getElementById('svcDetailBox').innerHTML = m[k];
        }
        const CORP_MODAL_DATA = {
            brochure: {
                title: 'Hồ sơ năng lực minh họa — Việt An Logistics (Company Profile)',
                body: '<p style="margin-bottom:10px;"><strong>Phạm vi dịch vụ B2B:</strong> Vận tải đường biển FCL/LCL, Kho ngoại quan &amp; Kho lạnh đa nhiệt độ, Khai báo hải quan điện tử, và Giao nhận chặng cuối 3 miền.</p><p style="margin-bottom:10px;"><strong>Quy trình tiếp nhận RFP 3 bước:</strong> (1) Khảo sát tuyến đường &amp; sản lượng → (2) Đề xuất phương án tối ưu chi phí &amp; cam kết SLA → (3) Triển khai thử nghiệm và báo cáo KPI định kỳ.</p><p style="font-size:0.82rem;color:#64748b;"><em>Lưu ý: Đây là bản xem trước tài liệu tĩnh minh họa trong Demo BestSell V2; doanh nghiệp có thể đính kèm tệp PDF thật trong trang quản trị.</em></p>'
            },
            news1: {
                title: 'Hướng dẫn chuẩn bị bộ chứng từ xuất khẩu hàng nông sản chế biến',
                body: '<p style="margin-bottom:10px;">Để hạn chế phát sinh phí lưu container tại cảng, doanh nghiệp xuất khẩu nông sản chế biến nên hoàn thiện đồng bộ bộ chứng từ trước ngày tàu cắt máng ít nhất 48 giờ.</p><p style="margin-bottom:10px;"><strong>4 nhóm chứng từ trọng yếu:</strong> Hợp đồng thương mại &amp; Commercial Invoice, Packing List chi tiết theo lô, Giấy chứng nhận xuất xứ (C/O Form D/E/EUR.1 tùy thị trường) và Giấy kiểm dịch thực vật/an toàn thực phẩm.</p><p style="font-size:0.82rem;color:#64748b;"><em>Bài viết minh họa bố cục bản tin chuyên ngành B2B chuẩn SEO trên BestSell V2.</em></p>'
            },
            news2: {
                title: 'Tối ưu chi phí container ghép hàng LCL cho doanh nghiệp vừa và nhỏ',
                body: '<p style="margin-bottom:10px;">Với các lô hàng dưới 15 CBM, phương thức ghép container LCL giúp doanh nghiệp tiết kiệm đáng kể chi phí cố định so với thuê nguyên container 20ft mà vẫn duy trì lịch xuất hàng đều đặn hàng tuần.</p><p style="margin-bottom:10px;"><strong>Mẹo đóng gói tối ưu CBM:</strong> Sử dụng kích thước thùng carton tiêu chuẩn xếp khít pallet, cân đối giữa trọng lượng thực và thể tích tính cước (W/M), đồng thời đặt chỗ trước 5–7 ngày.</p><p style="font-size:0.82rem;color:#64748b;"><em>Bài viết minh họa bố cục bản tin chuyên ngành B2B chuẩn SEO trên BestSell V2.</em></p>'
            }
        };
        function openCorpModal(key) {
            const item = CORP_MODAL_DATA[key];
            if (!item) return;
            document.getElementById('corpModalTitle').textContent = item.title;
            document.getElementById('corpModalBody').innerHTML = item.body;
            document.getElementById('corpModal').classList.add('open');
        }
        function closeCorpModal() {
            document.getElementById('corpModal').classList.remove('open');
        }
        document.addEventListener('keydown', (e) => {
            if (e.key === 'Escape') closeCorpModal();
        });
        function isValidRfpContact(raw) {
            const val = String(raw || '').trim();
            if (!val) return false;
            const isEmail = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(val);
            const isVnPhone = /^(?:\+?84|0)[1-9]\d{8,9}$/.test(val.replace(/[\s.-]/g, ''));
            return isEmail || isVnPhone;
        }
        function submitRfp() {
            const c = document.getElementById('rfpCompany').value.trim();
            const ct = document.getElementById('rfpContact').value.trim();
            const box = document.getElementById('rfpConfirm');
            if (!c) {
                box.style.display = 'none';
                document.getElementById('rfpCompany').reportValidity();
                return;
            }
            if (!isValidRfpContact(ct)) {
                box.style.display = 'none';
                document.getElementById('rfpContact').reportValidity();
                return;
            }
            box.style.display = 'block';
            box.textContent = `Đã ghi nhận yêu cầu báo giá mô phỏng cho "${c}" (${document.getElementById('rfpScope').value}).`;
        }
    
document.querySelectorAll('[data-ui-click="go-corp-home-link"]').forEach(control => {
    control.addEventListener('click', event => { goCorp('home');event.preventDefault(); });
});

document.querySelectorAll('[data-ui-click="go-corp-home"]').forEach(control => {
    control.addEventListener('click', event => { goCorp('home'); });
});

document.querySelectorAll('[data-ui-click="go-corp-about"]').forEach(control => {
    control.addEventListener('click', event => { goCorp('about'); });
});

document.querySelectorAll('[data-ui-click="go-corp-services"]').forEach(control => {
    control.addEventListener('click', event => { goCorp('services'); });
});

document.querySelectorAll('[data-ui-click="go-corp-projects"]').forEach(control => {
    control.addEventListener('click', event => { goCorp('projects'); });
});

document.querySelectorAll('[data-ui-click="go-corp-news"]').forEach(control => {
    control.addEventListener('click', event => { goCorp('news'); });
});

document.querySelectorAll('[data-ui-click="go-corp-rfp"]').forEach(control => {
    control.addEventListener('click', event => { goCorp('rfp'); });
});

document.querySelectorAll('[data-ui-click="show-office-hcm"]').forEach(control => {
    control.addEventListener('click', event => { showOffice('hcm', control); });
});

document.querySelectorAll('[data-ui-click="show-office-hp"]').forEach(control => {
    control.addEventListener('click', event => { showOffice('hp', control); });
});

document.querySelectorAll('[data-ui-click="show-office-dn"]').forEach(control => {
    control.addEventListener('click', event => { showOffice('dn', control); });
});

document.querySelectorAll('[data-ui-click="select-svc-cold"]').forEach(control => {
    control.addEventListener('click', event => { selectSvc('cold', control); });
});

document.querySelectorAll('[data-ui-click="select-svc-ind"]').forEach(control => {
    control.addEventListener('click', event => { selectSvc('ind', control); });
});

document.querySelectorAll('[data-ui-click="select-svc-ecom"]').forEach(control => {
    control.addEventListener('click', event => { selectSvc('ecom', control); });
});

document.querySelectorAll('[data-ui-click="open-corp-modal-brochure"]').forEach(control => {
    control.addEventListener('click', event => { openCorpModal('brochure'); });
});

document.querySelectorAll('[data-ui-click="open-corp-modal-news1"]').forEach(control => {
    control.addEventListener('click', event => { openCorpModal('news1'); });
});

document.querySelectorAll('[data-ui-click="open-corp-modal-news2"]').forEach(control => {
    control.addEventListener('click', event => { openCorpModal('news2'); });
});

document.querySelectorAll('[data-ui-submit="submit-rfp"]').forEach(control => {
    control.addEventListener('submit', event => { event.preventDefault();submitRfp(); });
});

document.querySelectorAll('[data-ui-click="close-corp-modal-backdrop"]').forEach(control => {
    control.addEventListener('click', event => { if(event.target===control) closeCorpModal(); });
});

document.querySelectorAll('[data-ui-click="close-corp-modal"]').forEach(control => {
    control.addEventListener('click', event => { closeCorpModal(); });
});
