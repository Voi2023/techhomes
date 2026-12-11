/* Prototype Techhomes — dữ liệu mẫu dùng chung cho website (web.js) và quản trị (admin.js).
   Tên, mã, giá, ảnh sản phẩm lấy từ techhomes.vn (11/2026) để minh hoạ. Bản thật là component Nuxt Shop*. */

const LOGO = 'assets/logo.svg';
const COMPANY = {
  name: 'Techhomes', slogan: 'Home Solutions',
  phone: '0988 128 302', tel: '0988128302', phone2: '0908 523 234', email: 'thamnguyen@techhomes.vn',
  legal: 'Tên pháp nhân & MST: chờ Techhomes cung cấp',
};
const STORES = [
  { name: 'Showroom Phú Nhuận', short: 'Phú Nhuận', note: 'Trụ sở', addr: '132 Nguyễn Trọng Tuyển, phường Phú Nhuận, TP.HCM' },
  { name: 'Showroom Hòa Hưng', short: 'Hòa Hưng', note: 'Showroom', addr: '283/57 Cách Mạng Tháng Tám, phường Hòa Hưng, TP.HCM' },
  { name: 'Kho Quận 9', short: 'Quận 9', note: 'Kho giao nhận', kho: true, addr: 'Số 17 Đường B3, KĐT Đông Tăng Long, phường Long Phước, TP.HCM' },
];

const CATS = [
  { key: 'bep', name: 'Thiết bị bếp', types: ['Bếp từ', 'Máy hút mùi', 'Máy rửa chén', 'Lò nướng & vi sóng', 'Chậu & vòi rửa', 'Tủ lạnh & tủ rượu', 'Máy lọc nước'], brands: ['Hafele', 'Bosch', 'Smeg', 'Teka', 'Malloca', 'Miele'] },
  { key: 'blum', name: 'Phụ kiện Blum', types: ['Tay nâng AVENTOS', 'Bản lề CLIP top', 'Ray hộp LEGRABOX', 'Ray hộp TANDEMBOX', 'Tủ đồ khô SPACE TOWER', 'Hệ điện SERVO-DRIVE'], brands: ['Blum'] },
  { key: 'noithat', name: 'Phụ kiện tủ bếp', types: ['Giá bát nâng hạ', 'Rổ góc', 'Giá xoong nồi', 'Thùng gạo', 'Thùng rác âm tủ', 'Phụ kiện tủ áo'], brands: ['Hafele', 'Kesseböhmer', 'Garis', 'Eurogold'] },
  { key: 'cua', name: 'Phụ kiện cửa', types: ['Tay nắm cửa', 'Ruột & thân khóa', 'Bản lề sàn', 'Tay đẩy hơi', 'Cửa trượt Slido', 'Phụ kiện cửa kính'], brands: ['Hafele', 'GEZE', 'Yale', 'Bauma'] },
  { key: 'khoa', name: 'Khóa điện tử', types: ['Khóa Face ID', 'Khóa vân tay', 'Khóa thẻ từ', 'Khóa cửa kính', 'Khóa cửa nhôm', 'Chuông cửa màn hình'], brands: ['Hafele', 'Yale', 'Philips', 'Samsung', 'Kaadas'] },
  { key: 'vesinh', name: 'Thiết bị vệ sinh', types: ['Bồn cầu', 'Bồn tắm', 'Sen vòi', 'Lavabo', 'Phụ kiện phòng tắm'], brands: ['Hafele', 'Hansgrohe', 'Duravit', 'TOTO'] },
];

/* id = số ảnh trong assets/img/p/ · giá niêm yết (old) và giá bán lấy từ techhomes.vn */
const P = (id, cat, type, brand, name, code, price, old, tags = []) => ({ id, cat, type, brand, name, code, price, old, tags, img: `assets/img/p/${id}.jpg` });
const PRODUCTS = [
  P(5, 'bep', 'Bếp từ', 'Hafele', 'Bếp từ 2 vùng nấu HC-I7326B', '533.09.989', 18472999, 26389999, ['Bán chạy']),
  P(11, 'bep', 'Bếp từ', 'Hafele', 'Bếp từ 2 vùng nấu HC-I73242B', '536.61.857', 13852999, 19789999),
  P(4, 'bep', 'Máy rửa chén', 'Hafele', 'Máy rửa chén độc lập Free-standing', '535.29.700', 21273000, 30390000),
  P(6, 'bep', 'Máy rửa chén', 'Hafele', 'Máy rửa chén độc lập HDW-F60EB', '538.21.310', 17374000, 24820000, ['Mới']),
  P(12, 'bep', 'Lò nướng & vi sóng', 'Hafele', 'Lò vi sóng âm tủ HM-B38C', '538.01.111', 12123999, 17319999),
  P(21, 'bep', 'Máy hút mùi', 'Hafele', 'Máy hút mùi HH-SG70A', '533.89.021', 8322999, 11889999),
  P(26, 'bep', 'Máy hút mùi', 'Hafele', 'Máy hút mùi HH-TG60E', '539.81.073', 6687800, 9554000),
  P(17, 'bep', 'Chậu & vòi rửa', 'Hafele', 'Chậu đá đơn HS-GS7545', '570.30.800', 10241770, 14631100),
  P(61, 'bep', 'Chậu & vòi rửa', 'Hafele', 'Vòi bếp Hydros HT-C456', '570.82.230', 11257329, 16081899),
  P(63, 'bep', 'Chậu & vòi rửa', 'Hafele', 'Vòi bếp HT21-CH1P254', '577.55.200', 2864889, 4092699),
  P(19, 'bep', 'Máy lọc nước', 'Hafele', 'Máy lọc nước HWP-UNT400D', '577.95.700', 9731260, 13901800),
  P(38, 'bep', 'Tủ lạnh & tủ rượu', 'Hafele', 'Tủ lạnh mini cửa kính HC-M48G', '568.30.301', 4204200, 5605600),
  P(44, 'blum', 'Tay nâng AVENTOS', 'Blum', 'Bộ tay nâng AVENTOS HF top 22F1809', '22F1809', 3454920, 4935600, ['Bán chạy']),
  P(50, 'blum', 'Tay nâng AVENTOS', 'Blum', 'Bộ tay nâng AVENTOS HL top 22L1509', '22L1509', 3801923, 5431320),
  P(9, 'blum', 'Tủ đồ khô SPACE TOWER', 'Blum', 'Tủ đồ khô SPACE TOWER LEGRABOX, xám', '1766107', 14208264, 20297520),
  P(35, 'blum', 'Ray hộp LEGRABOX', 'Blum', 'Kệ gia vị SPACE TWIN LEGRABOX 200–300mm', '6400298', 4710636, 6729480),
  P(25, 'blum', 'Hệ điện SERVO-DRIVE', 'Blum', 'Bộ đẩy điện SERVO-DRIVE cho 3 ngăn kéo', '7841868', 6990732, 9986760),
  P(42, 'blum', 'Bản lề CLIP top', 'Blum', 'Bản lề nối cánh giữa CLIP top 134°', '78ZT5500T', 103125, 137500),
  P(7, 'cua', 'Bản lề sàn', 'GEZE', 'Bản lề sàn TS 550NV tải 300kg', '932.10.061', 16927400, 24182000),
  P(34, 'cua', 'Bản lề sàn', 'Hafele', 'Bản lề sàn tải 150kg', '932.84.046', 4741800, 6774000),
  P(39, 'cua', 'Tay đẩy hơi', 'Hafele', 'Cơ cấu đóng cửa âm', '931.84.269', 4143999, 5919999),
  P(56, 'cua', 'Cửa trượt Slido', 'Hafele', 'Cửa trượt đồng bộ Slido Telescopic 80kg', '940.81.140', 2439500, 3485000),
  P(60, 'cua', 'Phụ kiện cửa kính', 'Hafele', 'Tay nắm phòng tắm kính', '903.02.250', 1168999, 1669999),
  P(3, 'cua', 'Cửa trượt Slido', 'Hafele', 'Bộ cửa trượt tự động SL300D', '935.11.022', 24882200, 35546000, ['Mới']),
  P(8, 'khoa', 'Khóa Face ID', 'Hafele', 'Khóa điện tử PP9100 3D Face ID', '912.20.697', 15799699, 22570999, ['Bán chạy']),
  P(20, 'khoa', 'Khóa vân tay', 'Hafele', 'Khóa điện tử PP8100 BLE, màu đen', '912.20.286', 9400000, 14472000),
  P(32, 'khoa', 'Khóa thẻ từ', 'Hafele', 'Khóa điện tử DL6100', '912.20.582', 5386500, 7695000),
  P(83, 'khoa', 'Khóa vân tay', 'Hafele', 'Khóa điện tử Horizon PP2501W', '499.21.224', 15717100, 22453000, ['Mới']),
  P(29, 'khoa', 'Khóa cửa nhôm', 'Hafele', 'Khóa điện tử cho cửa nhôm', '912.20.145', 6078100, 8683000),
  P(77, 'noithat', 'Giá bát nâng hạ', 'Hafele', 'Giá bát nâng hạ Lento', '504.76.010', 7198799, 10283999),
  P(71, 'noithat', 'Thùng gạo', 'Hafele', 'Thùng gạo âm tủ', '549.32.758', 3173099, 4532999),
  P(22, 'noithat', 'Rổ góc', 'Hafele', 'Rổ góc Kosmo Olla', '595.50.804', 7103600, 10148000),
  P(74, 'noithat', 'Giá xoong nồi', 'Hafele', 'Giá xoong nồi inox Cappella', '549.08.034', 2486400, 3552000),
  P(72, 'noithat', 'Thùng rác âm tủ', 'Hafele', 'Thùng rác Viola 400mm 14 lít', '502.24.006', 965300, 1379000),
  P(99, 'vesinh', 'Bồn tắm', 'Hafele', 'Bồn tắm độc lập Nagoya 1700', '588.99.600', 22548539, 32212199),
  P(100, 'vesinh', 'Bồn cầu', 'Hafele', 'Bồn cầu treo tường Sapporo', '588.79.410', 5989549, 8556499),
  P(103, 'vesinh', 'Sen vòi', 'Hafele', 'Thanh sen kết hợp kệ Intensity', '589.23.155', 5064429, 7234899),
  P(105, 'vesinh', 'Phụ kiện phòng tắm', 'Hafele', 'Kệ treo khăn Kyoto', '580.57.210', 3854270, 5506100),
];
const byId = id => PRODUCTS.find(p => p.id === id);

const fmt = v => v.toLocaleString('vi-VN') + 'đ';
const sku = p => p.code;   // mã hàng = mã hãng (Hafele 533.09.989, Blum 22F1809) = mã bên MISA

function toast(msg) {
  const t = document.createElement('div'); t.className = 'toast'; t.textContent = msg;
  document.body.appendChild(t); setTimeout(() => t.remove(), 2600);
}
