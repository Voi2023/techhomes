/* Nội dung trang chính sách, trang thông tin, dự án — chép nguyên từ bản demo của khách (docs/data/web/01_WEBSITE_BAN_HANG_DEMO, v3 đối chiếu luật 09/11/2026).
   Mỗi trang: {title, law?, body:[[kiểu, giá trị]…], changed?}. Kiểu khối: lead, h, p, note, warn, quote, ul, ol, logos, stats, cols, cards, steps, timeline, table.
   ⟦…⟧ = Techhomes cần điền (tô vàng) · ⟦Đề xuất …⟧ = cam kết mới cần duyệt (tô xanh). Bản thật: soạn ở Quản trị · Banner, bài viết. */
const CONTENT = {
 "pages": {
  "gioi-thieu": {
   "title": "Giới thiệu Techhomes",
   "body": [
    [
     "lead",
     "Techhomes Việt Nam phân phối phụ kiện và thiết bị nội thất chính hãng từ năm 2018, và thiết kế, thi công nội thất cho nhà ở, nhà hàng, văn phòng."
    ],
    [
     "h",
     "Nhà phân phối ủy quyền"
    ],
    [
     "p",
     "Techhomes là nhà phân phối ủy quyền của Häfele, Blum, Bosch, Malloca, Mitsubishi Cleansui, Duravit, Smeg và Thermomix (Vorwerk)."
    ],
    [
     "logos",
     [
      "Häfele",
      "Blum",
      "Bosch",
      "Malloca",
      "Cleansui",
      "Duravit",
      "Smeg",
      "Thermomix"
     ]
    ],
    [
     "note",
     "⟦Chèn logo hãng + đường dẫn tới giấy chứng nhận ủy quyền (ảnh scan).⟧"
    ],
    [
     "h",
     "Con số"
    ],
    [
     "stats",
     [
      [
       "2018",
       "năm thành lập"
      ],
      [
       "⟦…⟧",
       "dự án đã thi công"
      ],
      [
       "⟦…⟧",
       "mã hàng đang bán"
      ],
      [
       "2",
       "showroom tại TP.HCM"
      ]
     ]
    ],
    [
     "h",
     "Chúng tôi làm gì"
    ],
    [
     "cols",
     [
      [
       "Phân phối",
       [
        "Phụ kiện và thiết bị nội thất",
        "Giải pháp nội thất thông minh",
        "Thiết bị cho không gian sống và làm việc"
       ]
      ],
      [
       "Dịch vụ",
       [
        "Tư vấn, thiết kế, thi công nội thất",
        "Lắp đặt thiết bị",
        "Bảo trì, hỗ trợ bảo hành"
       ]
      ]
     ]
    ],
    [
     "h",
     "Vì sao khách chọn Techhomes"
    ],
    [
     "ol",
     [
      "Hàng chính hãng ⟦đề xuất: có CO/CQ khi khách yêu cầu⟧.",
      "Xem và thử sản phẩm thật tại 2 showroom trước khi mua.",
      "Tư vấn theo bản vẽ và kích thước thực tế của công trình.",
      "Một đầu mối cho cả mua hàng, lắp đặt và hỗ trợ bảo hành."
     ]
    ],
    [
     "h",
     "Định hướng"
    ],
    [
     "quote",
     "Kiến tạo không gian, nâng tầm cuộc sống. Tận tâm · Chất lượng · Chuyên nghiệp."
    ],
    [
     "h",
     "Ghé thăm"
    ],
    [
     "ul",
     [
      "Showroom Phú Nhuận: 132 Nguyễn Trọng Tuyển, phường Phú Nhuận, TP.HCM",
      "Showroom Hòa Hưng: 283/57 Cách Mạng Tháng Tám, phường Hòa Hưng, TP.HCM",
      "Kho Quận 9: Số 17 Đường B3, Khu đô thị mới Đông Tăng Long, phường Long Phước, TP.HCM",
      "Hotline: 0988 128 302 · 0908 523 234"
     ]
    ]
   ]
  },
  "cam-ket": {
   "title": "Cam kết chất lượng",
   "body": [
    [
     "lead",
     "Bốn điều Techhomes cam kết với mọi đơn hàng. Nếu chúng tôi làm sai, Quý khách có quyền yêu cầu sửa."
    ],
    [
     "h",
     "1. Hàng chính hãng"
    ],
    [
     "p",
     "Sản phẩm nhập từ hãng hoặc nhà phân phối chính thức. Thông tin kỹ thuật lấy từ catalog của hãng. ⟦Đề xuất: Quý khách có thể yêu cầu CO/CQ cho đơn hàng.⟧"
    ],
    [
     "note",
     "⟦Nếu Techhomes muốn mạnh hơn: thêm cam kết bồi thường khi phát hiện hàng không chính hãng, ví dụ hoàn tiền ⟦X⟧ lần.⟧"
    ],
    [
     "h",
     "2. Kiểm trước khi giao"
    ],
    [
     "ol",
     [
      "Đối chiếu mã hàng và số lượng với đơn đã xác nhận.",
      "Kiểm tình trạng bên ngoài và phụ kiện đi kèm.",
      "⟦Đề xuất: chụp ảnh kiện hàng trước khi giao cho đơn vị vận chuyển⟧."
     ]
    ],
    [
     "h",
     "3. Giá và điều kiện rõ trước khi mua"
    ],
    [
     "p",
     "Giá, phí giao hàng, phí lắp đặt và điều kiện bảo hành được báo trước khi Quý khách xác nhận đơn. Không phát sinh khoản nào chưa báo."
    ],
    [
     "h",
     "4. Đi cùng sau khi bán"
    ],
    [
     "p",
     "Techhomes tiếp nhận mọi yêu cầu bảo hành, kể cả khi sản phẩm được bảo hành tại trung tâm của hãng. Xem Chính sách bảo hành và Chính sách đổi trả."
    ],
    [
     "h",
     "Phản hồi"
    ],
    [
     "p",
     "Mọi góp ý gửi về hotline 0988 128 302 · 0908 523 234 hoặc ⟦email chung, vd. cskh@techhomes.vn⟧. Techhomes phản hồi trong ⟦…⟧ giờ làm việc."
    ]
   ]
  },
  "cua-hang": {
   "title": "Hệ thống showroom và kho",
   "body": [
    [
     "lead",
     "Hai showroom để xem và thử sản phẩm. Một kho để giao hàng."
    ],
    [
     "cards",
     [
      [
       "Showroom Phú Nhuận",
       [
        "132 Nguyễn Trọng Tuyển, phường Phú Nhuận, TP.HCM",
        "⟦Thứ 2 – Thứ 7⟧ · 08:30 – 17:30",
        "Trưng bày: ⟦Häfele, Blum…⟧",
        "⟦Điện thoại riêng nếu có⟧"
       ],
       "Chỉ đường"
      ],
      [
       "Showroom Hòa Hưng",
       [
        "283/57 Cách Mạng Tháng Tám, phường Hòa Hưng, TP.HCM",
        "⟦Thứ 2 – Thứ 7⟧ · 08:30 – 17:30",
        "Trưng bày: ⟦…⟧",
        "⟦Điện thoại riêng nếu có⟧"
       ],
       "Chỉ đường"
      ]
     ]
    ],
    [
     "h",
     "Kho"
    ],
    [
     "p",
     "Kho Quận 9 (Đông Tăng Long): Số 17 Đường B3, Khu đô thị mới Đông Tăng Long, phường Long Phước, TP.HCM. Kho phục vụ giao nhận, ⟦không tiếp khách tham quan⟧."
    ],
    [
     "h",
     "Gọi chung"
    ],
    [
     "p",
     "Hotline 0988 128 302 · 0908 523 234. Gọi trước khi ghé để được tư vấn viên đúng nhóm sản phẩm."
    ],
    [
     "note",
     "⟦Thêm ảnh mặt tiền, bản đồ nhúng Google Maps, chỗ đỗ xe.⟧"
    ]
   ]
  },
  "doi-ngu": {
   "title": "Đội ngũ",
   "body": [
    [
     "lead",
     "Những người Quý khách sẽ gặp khi làm việc với Techhomes."
    ],
    [
     "cards",
     [
      [
       "⟦Họ tên⟧",
       [
        "⟦Chức danh, vd. Trưởng phòng kinh doanh⟧",
        "⟦Số năm kinh nghiệm · nhóm sản phẩm phụ trách⟧"
       ],
       ""
      ],
      [
       "⟦Họ tên⟧",
       [
        "⟦Chức danh, vd. Kỹ sư thiết kế⟧",
        "⟦Dự án tiêu biểu⟧"
       ],
       ""
      ],
      [
       "⟦Họ tên⟧",
       [
        "⟦Chức danh, vd. Trưởng nhóm lắp đặt⟧",
        "⟦Chứng chỉ đào tạo của hãng nếu có⟧"
       ],
       ""
      ]
     ]
    ],
    [
     "note",
     "Ảnh chân dung cùng nền, cùng ánh sáng, cùng tỷ lệ khung (luật L8). Nếu chưa có ảnh, gỡ trang khỏi menu thay vì đăng trang trống."
    ]
   ]
  },
  "tuyen-dung": {
   "title": "Tuyển dụng",
   "body": [
    [
     "lead",
     "Làm việc với sản phẩm của Häfele, Blum, Bosch mỗi ngày, ở một đội nhỏ nơi mỗi người thấy rõ việc mình làm ra."
    ],
    [
     "h",
     "Quyền lợi"
    ],
    [
     "ul",
     [
      "⟦Lương, thưởng theo doanh số / dự án⟧",
      "Đào tạo sản phẩm trực tiếp từ hãng ⟦xác nhận⟧",
      "⟦Bảo hiểm, nghỉ phép, du lịch…⟧"
     ]
    ],
    [
     "h",
     "Vị trí đang tuyển"
    ],
    [
     "table",
     [
      [
       "Vị trí",
       "Nơi làm",
       "Hạn nộp"
      ],
      [
       "⟦Nhân viên kinh doanh showroom⟧",
       "⟦Phú Nhuận⟧",
       "⟦…⟧"
      ],
      [
       "⟦Kỹ thuật lắp đặt⟧",
       "⟦Kho Đông Tăng Long⟧",
       "⟦…⟧"
      ]
     ]
    ],
    [
     "p",
     "Khi chưa có vị trí: “Hiện Techhomes chưa tuyển. Gửi CV, chúng tôi liên hệ khi có vị trí phù hợp.”"
    ],
    [
     "h",
     "Ứng tuyển"
    ],
    [
     "p",
     "Gửi CV về ⟦email tuyển dụng⟧, tiêu đề: Vị trí – Họ tên. Techhomes phản hồi trong ⟦…⟧ ngày làm việc."
    ]
   ]
  },
  "huong-dan": {
   "title": "Hướng dẫn mua hàng",
   "body": [
    [
     "lead",
     "Hai cách mua: tại showroom hoặc trên website. Cả hai đều được gọi xác nhận trước khi giao."
    ],
    [
     "h",
     "Tại showroom · 4 bước"
    ],
    [
     "ol",
     [
      "Xem, thử sản phẩm và trao đổi với tư vấn viên.",
      "Nhân viên xác nhận mã hàng, số lượng, giá, dịch vụ giao và lắp.",
      "Trả đủ hoặc đặt cọc 30%.",
      "Hẹn ngày giao và lắp đặt."
     ]
    ],
    [
     "ul",
     [
      "Showroom Phú Nhuận: 132 Nguyễn Trọng Tuyển, phường Phú Nhuận, TP.HCM",
      "Showroom Hòa Hưng: 283/57 Cách Mạng Tháng Tám, phường Hòa Hưng, TP.HCM",
      "Kho Quận 9: Số 17 Đường B3, Khu đô thị mới Đông Tăng Long, phường Long Phước, TP.HCM (giao nhận, gọi trước khi ghé)"
     ]
    ],
    [
     "h",
     "Trên website · 4 bước"
    ],
    [
     "steps",
     [
      [
       "Tìm sản phẩm",
       "Theo danh mục, theo hãng hoặc ô tìm kiếm. Chưa rõ giá: bấm ⟦“Nhận báo giá”⟧."
      ],
      [
       "Thêm vào giỏ",
       "Chọn số lượng, bấm ⟦“Thêm vào giỏ hàng”⟧. Sửa số lượng trong giỏ."
      ],
      [
       "Điền thông tin",
       "Họ tên, số điện thoại, địa chỉ. Chọn tiền mặt, chuyển khoản QR hoặc trả góp Payoo."
      ],
      [
       "Đặt hàng",
       "Bấm ⟦“Đặt hàng”⟧. Techhomes gọi xác nhận trong ⟦…⟧ giờ làm việc."
      ]
     ]
    ],
    [
     "note",
     "⟦Mỗi bước kèm 1 ảnh chụp màn hình web thật. Nhãn nút trong ngoặc phải trùng chữ trên web.⟧"
    ],
    [
     "p",
     "Cần hỗ trợ: 0988 128 302 · 0908 523 234 · ⟦email chung, vd. cskh@techhomes.vn⟧"
    ]
   ]
  },
  "du-an-1": {
   "title": "Dự án: Nhà hàng Ringer Hut 3 · AEON Mall Tân Phú",
   "body": [
    [
     "stats",
     [
      [
       "162,7 m²",
       "diện tích"
      ],
      [
       "86",
       "chỗ ngồi"
      ],
      [
       "⟦60 / 70⟧",
       "ngày thiết kế – thi công"
      ],
      [
       "16/08/2020",
       "khai trương"
      ]
     ]
    ],
    [
     "lead",
     "Thiết kế và thi công trọn gói nhà hàng Nhật Bản cho Acecook Việt Nam, đơn vị nhượng quyền Ringer Hut tại Việt Nam."
    ],
    [
     "table",
     [
      [
       "Hạng mục",
       "Nội dung"
      ],
      [
       "Chủ đầu tư",
       "Acecook Việt Nam"
      ],
      [
       "Địa điểm",
       "Lô T37, tầng 3, AEON Mall Tân Phú Celadon"
      ],
      [
       "Phạm vi",
       "Thiết kế 3D, hồ sơ 2D, xây dựng, MEP, điện lạnh, gas, PCCC, nội thất"
      ]
     ]
    ],
    [
     "h",
     "Tiến độ"
    ],
    [
     "timeline",
     [
      [
       "Thiết kế",
       "15 ngày"
      ],
      [
       "Chuẩn bị, duyệt mẫu",
       "15 ngày"
      ],
      [
       "Thi công phần thô",
       "30 ngày"
      ],
      [
       "Sản xuất nội thất",
       "20 ngày, song song phần thô"
      ],
      [
       "Lắp đặt",
       "5 ngày"
      ],
      [
       "Kiểm tra, vận hành thử",
       "5 ngày"
      ]
     ]
    ],
    [
     "note",
     "⟦Cộng tuần tự = 70 ngày. Nếu tổng thật là 60 ngày, ghi rõ giai đoạn nào chồng lên nhau.⟧"
    ],
    [
     "h",
     "Sản phẩm sử dụng"
    ],
    [
     "p",
     "⟦Danh sách thiết bị, phụ kiện Häfele/Blum… đã dùng, có link tới trang sản phẩm.⟧"
    ],
    [
     "h",
     "Tư vấn dự án tương tự"
    ],
    [
     "p",
     "Ms. Ngọc, phụ trách dự án · 0917 712 638 · Hotline 0988 128 302"
    ]
   ]
  },
  "du-an-2": {
   "title": "Dự án: Bếp căn hộ Orchard Parkview",
   "body": [
    [
     "lead",
     "Bếp căn hộ nhỏ tại Orchard Parkview (Novaland, đường Phổ Quang): gọn đồ, tối ưu lưu trữ, tông nâu điểm màu đồng."
    ],
    [
     "stats",
     [
      [
       "⟦…⟧ m²",
       "diện tích bếp"
      ],
      [
       "⟦…⟧",
       "ngày thi công"
      ],
      [
       "⟦…⟧",
       "hãng phụ kiện"
      ]
     ]
    ],
    [
     "h",
     "Bài toán"
    ],
    [
     "p",
     "Diện tích hạn chế, cần đủ chỗ nấu và lưu trữ mà không chật."
    ],
    [
     "h",
     "Giải pháp"
    ],
    [
     "ul",
     [
      "⟦Loại tủ, kích thước, cách bố trí⟧",
      "⟦Phụ kiện: ray, tay nâng, rổ kéo (hãng, mã)⟧",
      "Tông nâu chủ đạo, điểm nhấn màu đồng tạo chiều sâu."
     ]
    ],
    [
     "h",
     "Tư vấn bếp căn hộ"
    ],
    [
     "p",
     "Ms. Ngọc · 0917 712 638 · Hotline 0988 128 302"
    ]
   ]
  },
  "du-an-3": {
   "title": "Dự án: Bếp căn hộ Đảo Kim Cương",
   "body": [
    [
     "lead",
     "Bếp và khu bàn ăn tại Đảo Kim Cương (Diamond Island, khu Quận 2 cũ, TP.HCM): tông trắng sáng, hệ tủ mở âm tường kết hợp gỗ và kính cường lực."
    ],
    [
     "stats",
     [
      [
       "⟦…⟧ m²",
       "diện tích"
      ],
      [
       "⟦…⟧",
       "ngày thi công"
      ],
      [
       "⟦…⟧",
       "hãng phụ kiện"
      ]
     ]
    ],
    [
     "h",
     "Giải pháp"
    ],
    [
     "ul",
     [
      "Tận dụng một mảng tường lớn làm hệ tủ mở âm tường ở khu bàn ăn, thay cho tủ rời.",
      "Gỗ cho cảm giác ấm, kính cường lực làm hệ tủ nhẹ mắt.",
      "Tông trắng sáng giúp căn hộ thoáng hơn.",
      "⟦Tên vật liệu, phụ kiện cụ thể (hãng, mã)⟧"
     ]
    ],
    [
     "h",
     "Tư vấn bếp căn hộ"
    ],
    [
     "p",
     "Ms. Ngọc · 0917 712 638 · Hotline 0988 128 302"
    ]
   ]
  }
 },
 "pols": {
  "kiem-hang": {
   "title": "Chính sách kiểm hàng",
   "law": "Luật BVQLNTD 2023 Đ37 (thông tin giao dịch từ xa)",
   "body": [
    [
     "lead",
     "Quý khách được mở hộp, kiểm hàng trước khi trả tiền."
    ],
    [
     "h",
     "Sau khi đặt hàng"
    ],
    [
     "p",
     "Techhomes gọi xác nhận đơn trong ⟦…⟧ giờ làm việc, báo tổng tiền, phí giao, thời gian giao trước khi gửi hàng."
    ],
    [
     "h",
     "Đồng kiểm khi nhận"
    ],
    [
     "ul",
     [
      "Mở hộp, đối chiếu mẫu mã, chủng loại, số lượng, phụ kiện với đơn đã xác nhận.",
      "Giao nhầm, thiếu hàng, móp vỡ: ghi vào biên bản giao nhận và gọi Techhomes ngay.",
      "Quý khách có quyền từ chối nhận và không thanh toán nếu hàng không đúng đơn."
     ]
    ],
    [
     "h",
     "Lỗi không thấy được khi nhận"
    ],
    [
     "p",
     "Lỗi kỹ thuật bên trong, chỉ lộ ra khi lắp đặt hoặc dùng, được xử lý theo Chính sách đổi trả và Chính sách bảo hành. Việc ký nhận hàng không làm mất quyền này."
    ],
    [
     "h",
     "Từ chối nhận vì lý do cá nhân"
    ],
    [
     "p",
     "Hàng đúng đơn nhưng Quý khách không nhận nữa: Quý khách trả phí giao ⟦cách tính, vd. đúng mức phí đã báo khi xác nhận đơn⟧."
    ],
    [
     "h",
     "Mở kiện an toàn"
    ],
    [
     "ul",
     [
      "Không dùng dao rọc giấy hay vật nhọn đâm sâu vào thùng.",
      "Thấy hư hại: chụp ảnh, báo nhân viên giao, gọi 0988 128 302 · 0908 523 234."
     ]
    ]
   ],
   "changed": [
    "Thêm thời hạn gọi xác nhận đơn.",
    "Thay câu “theo quy định áp dụng riêng” bằng cách tính phí cụ thể.",
    "Phân biệt lỗi thấy được khi nhận (ghi biên bản) với lỗi ẩn (xử lý theo bảo hành), để không làm mất quyền của khách."
   ]
  },
  "doi-tra": {
   "title": "Chính sách đổi trả, hoàn tiền",
   "law": "Luật BVQLNTD 2023 Đ38 (giao dịch từ xa)",
   "body": [
    [
     "lead",
     "Tóm tắt: hàng lỗi kỹ thuật đổi mới trong 72 giờ kể từ khi ký nhận. Đổi rồi vẫn lỗi thì hoàn tiền. Quyền theo luật của Quý khách luôn được giữ nguyên."
    ],
    [
     "table",
     [
      [
       "Trường hợp",
       "Thời hạn",
       "Kết quả"
      ],
      [
       "Lỗi kỹ thuật, hãng xác nhận",
       "72 giờ từ khi ký nhận",
       "Đổi sản phẩm mới cùng loại"
      ],
      [
       "Đã đổi mới, vẫn lỗi",
       "—",
       "Hoàn tiền"
      ],
      [
       "Giao sai, thiếu, hư hại khi giao",
       "Ngay khi nhận",
       "Từ chối nhận (xem Chính sách kiểm hàng)"
      ],
      [
       "Thông tin Techhomes cung cấp thiếu hoặc sai so với hàng thực tế",
       "30 ngày từ ngày giao kết",
       "Chấm dứt hợp đồng, hoàn tiền phần chưa sử dụng"
      ],
      [
       "Đổi ý, đặt nhầm mẫu / kích thước",
       "⟦…⟧",
       "⟦Có / không áp dụng; phí nếu có⟧"
      ],
      [
       "Hàng đặt riêng theo yêu cầu",
       "—",
       "⟦Không áp dụng đổi ý⟧"
      ]
     ]
    ],
    [
     "h",
     "Điều kiện sản phẩm khi đổi"
    ],
    [
     "ul",
     [
      "Còn hộp, vật liệu chèn lót (nếu có).",
      "Còn hóa đơn, phiếu bảo hành, hướng dẫn sử dụng.",
      "Đủ linh kiện, phụ kiện, quà tặng kèm (nếu có).",
      "Với hàng đổi ý: chưa lắp đặt, không trầy xước."
     ]
    ],
    [
     "p",
     "Thiếu điều kiện nào, Techhomes vẫn kiểm tình trạng thực tế và báo phương án bằng văn bản."
    ],
    [
     "h",
     "Hoàn tiền"
    ],
    [
     "p",
     "Hoàn về đúng phương thức Quý khách đã trả (chuyển khoản, thẻ, hoặc qua Payoo với đơn trả góp) trong ⟦…⟧ ngày làm việc. Với trường hợp chấm dứt hợp đồng do thông tin sai, thiếu: không quá 30 ngày kể từ khi Quý khách báo chấm dứt (Luật BVQLNTD 2023, Đ38)."
    ],
    [
     "h",
     "Chi phí"
    ],
    [
     "p",
     "⟦Đề xuất, cần duyệt: lỗi do sản phẩm hoặc do Techhomes thì Techhomes chịu phí vận chuyển, tháo lắp; đổi ý thì Quý khách chịu phí theo báo giá.⟧"
    ],
    [
     "h",
     "Cách yêu cầu"
    ],
    [
     "p",
     "Gọi 0988 128 302 · 0908 523 234 hoặc gửi biểu mẫu Khiếu nại trên website, kèm mã đơn và ảnh sản phẩm. Techhomes xác nhận đã nhận trong 03 ngày làm việc."
    ]
   ],
   "changed": [
    "Thêm quyền luật định: thông tin Techhomes cung cấp thiếu hoặc sai thì Quý khách được chấm dứt hợp đồng trong 30 ngày; hoàn tiền trong 30 ngày (Luật BVQLNTD 2023, Đ38).",
    "Bỏ câu “không chịu trách nhiệm sau khi ký nhận”: điều khoản loại trừ quyền của người tiêu dùng không có giá trị.",
    "Giữ 72 giờ là chính sách riêng của Techhomes, cộng thêm vào quyền luật định chứ không thay thế."
   ]
  },
  "bao-hanh": {
   "title": "Chính sách bảo hành",
   "law": "Luật BVQLNTD 2023 Đ30",
   "body": [
    [
     "lead",
     "Sản phẩm được bảo hành theo phiếu bảo hành của hãng. Techhomes tiếp nhận mọi yêu cầu và theo đến khi xong."
    ],
    [
     "table",
     [
      [
       "Hãng",
       "Thời hạn",
       "Nơi bảo hành"
      ],
      [
       "Häfele",
       "⟦…⟧",
       "⟦…⟧"
      ],
      [
       "Blum",
       "⟦…⟧",
       "⟦…⟧"
      ],
      [
       "Bosch",
       "⟦…⟧",
       "⟦…⟧"
      ],
      [
       "Các hãng khác",
       "Theo phiếu bảo hành",
       "⟦…⟧"
      ]
     ]
    ],
    [
     "h",
     "Quyền của Quý khách khi bảo hành"
    ],
    [
     "ul",
     [
      "Thời gian sửa chữa không tính vào thời hạn bảo hành.",
      "Trong thời gian sửa, Quý khách được dùng tạm sản phẩm tương tự, hoặc giải pháp khác hai bên thỏa thuận.",
      "Linh kiện được thay mới có thời hạn bảo hành tính lại từ lúc thay. Đổi sản phẩm mới thì thời hạn tính lại từ lúc đổi.",
      "Sửa từ 03 lần trở lên trong thời hạn bảo hành mà lỗi vẫn còn, hoặc hết thời hạn sửa đã hẹn mà không sửa được: đổi sản phẩm mới cùng loại hoặc hoàn tiền."
     ]
    ],
    [
     "h",
     "Được bảo hành khi"
    ],
    [
     "ul",
     [
      "Còn hạn bảo hành, tính từ ngày trên hóa đơn.",
      "Lỗi thuộc phạm vi bảo hành của hãng.",
      "Mã sản phẩm, tem bảo hành còn nguyên, đọc được.",
      "Có hóa đơn hoặc thông tin đơn hàng để đối chiếu."
     ]
    ],
    [
     "h",
     "Không được bảo hành khi"
    ],
    [
     "ul",
     [
      "Hết hạn bảo hành.",
      "Trầy, móp, nứt vỡ do va đập hoặc lắp đặt sai kỹ thuật ⟦đề xuất: trừ khi do Techhomes lắp đặt⟧.",
      "Hư hỏng do thiên tai: lũ lụt, hỏa hoạn.",
      "Hư hỏng do sự cố điện: điện áp không ổn định, sai điện áp.",
      "Tự tháo, sửa, thay đổi kết cấu ở nơi không được ủy quyền.",
      "Ẩm mốc, gỉ sét, chất lỏng xâm nhập.",
      "Tem, mã sản phẩm bị rách, tẩy xóa."
     ]
    ],
    [
     "h",
     "Quy trình"
    ],
    [
     "ol",
     [
      "Gọi 0988 128 302 · 0908 523 234 hoặc gửi biểu mẫu Khiếu nại, kèm mã đơn và ảnh lỗi.",
      "Techhomes xác nhận đã nhận trong 03 ngày làm việc, hẹn lịch kiểm tra.",
      "Techhomes ⟦nhận sản phẩm tại nhà / hướng dẫn gửi⟧ tới trung tâm bảo hành của hãng.",
      "Báo kết quả, thời gian sửa, phương án dùng tạm."
     ]
    ]
   ],
   "changed": [
    "Thêm 4 nghĩa vụ luật định: thời gian sửa không tính vào thời hạn; sản phẩm dùng tạm hoặc giải pháp thay thế; đổi mới hoặc hoàn tiền khi sửa từ 3 lần chưa xong; linh kiện thay mới được tính lại thời hạn (Luật BVQLNTD 2023, Đ30).",
    "Techhomes là đầu mối chịu trách nhiệm với Quý khách, kể cả khi sản phẩm được sửa tại trung tâm của hãng."
   ]
  },
  "van-chuyen": {
   "title": "Chính sách vận chuyển và giao nhận",
   "law": "Luật TMĐT 2025 (công khai chính sách giao hàng)",
   "body": [
    [
     "lead",
     "Trong TP.HCM: Techhomes tự giao và lắp. Tỉnh khác: gửi qua đơn vị vận chuyển sau khi nhận đủ thanh toán."
    ],
    [
     "table",
     [
      [
       "Khu vực",
       "Thời gian dự kiến",
       "Phí"
      ],
      [
       "⟦Khu vực 1, vd. các phường trung tâm TP.HCM⟧",
       "1 ngày",
       "⟦…⟧"
      ],
      [
       "⟦Khu vực 2, phường/xã còn lại của TP.HCM⟧",
       "1–2 ngày",
       "⟦…⟧"
      ],
      [
       "Tỉnh, thành khác",
       "2–3 ngày",
       "Báo trước khi xác nhận đơn"
      ]
     ]
    ],
    [
     "p",
     "Giao gấp trong ngày hoặc giờ riêng: gọi 0988 128 302."
    ],
    [
     "h",
     "Khi hàng hư hỏng trong lúc vận chuyển"
    ],
    [
     "ol",
     [
      "⟦Đề xuất, cần duyệt: Techhomes chịu trách nhiệm với Quý khách, kể cả khi dùng đơn vị vận chuyển ngoài.⟧",
      "Quý khách ghi vào biên bản giao nhận và báo ngay, kèm ảnh.",
      "Techhomes đổi hàng mới hoặc hoàn tiền phần hư hỏng trong ⟦…⟧ ngày."
     ]
    ],
    [
     "h",
     "Quý khách giúp chúng tôi giao đúng"
    ],
    [
     "ul",
     [
      "Ghi đúng địa chỉ, số điện thoại người nhận.",
      "Báo trước nếu tòa nhà cần đăng ký xe, thang hàng."
     ]
    ]
   ],
   "changed": [
    "Bỏ điều khoản luật vận chuyển giữa “bên vận chuyển – bên thuê vận chuyển” (là quan hệ giữa Techhomes và hãng xe, không phải với khách).",
    "Định nghĩa khu vực giao theo địa giới TP.HCM mới (sau 01/07/2025)."
   ]
  },
  "thanh-toan": {
   "title": "Chính sách thanh toán",
   "law": "Luật TMĐT 2025 · Luật BVQLNTD 2023 Đ37",
   "body": [
    [
     "lead",
     "Trong TP.HCM: kiểm hàng rồi mới trả. Ngoài TP.HCM: chuyển khoản trước khi gửi. Mọi phí được báo trước khi Quý khách xác nhận đơn."
    ],
    [
     "table",
     [
      [
       "Phương thức",
       "Áp dụng",
       "Ghi chú"
      ],
      [
       "Tiền mặt khi nhận",
       "TP.HCM",
       "Sau khi kiểm hàng"
      ],
      [
       "Chuyển khoản QR",
       "Toàn quốc",
       "Quét mã VietQR, số tiền và nội dung điền sẵn"
      ],
      [
       "Trả góp qua Payoo",
       "Đơn từ ⟦3.000.000 ₫⟧",
       "Qua cổng Payoo; phí chuyển đổi theo ngân hàng"
      ]
     ]
    ],
    [
     "h",
     "Mua tại showroom"
    ],
    [
     "p",
     "Trả đủ, hoặc đặt cọc 30% và trả phần còn lại khi giao. Giao và lắp đặt: ⟦điều kiện miễn phí, áp dụng như nhau cho trả đủ và đặt cọc⟧."
    ],
    [
     "h",
     "Trả góp qua Payoo"
    ],
    [
     "ul",
     [
      "Chọn ngân hàng phát hành thẻ và kỳ hạn ⟦3, 6, 9, 12⟧ tháng.",
      "Website hiện số tiền góp mỗi tháng, phí chuyển đổi và tổng phải trả trước khi đặt.",
      "Số thẻ nhập trên trang thanh toán của Payoo. Techhomes không xem và không lưu số thẻ.",
      "Ngân hàng chuyển giao dịch sang trả góp theo điều kiện của ngân hàng."
     ]
    ],
    [
     "h",
     "Tài khoản chính thức duy nhất"
    ],
    [
     "p",
     "Techcombank · Số tài khoản 19038610457019 · Chủ tài khoản: CONG TY TNHH TECHHOMES VIET NAM"
    ],
    [
     "warn",
     "Chỉ chuyển tiền vào tài khoản trên. Nghi ngờ yêu cầu chuyển tiền nào, gọi 0988 128 302 để kiểm tra."
    ],
    [
     "h",
     "Hóa đơn"
    ],
    [
     "p",
     "Techhomes xuất hóa đơn điện tử cho mọi đơn. Cần hóa đơn công ty: điền tên, mã số thuế, địa chỉ khi đặt hàng."
    ]
   ],
   "changed": [
    "Thêm trả góp 0% qua cổng Payoo, ghi rõ phí chuyển đổi do ngân hàng thu và được hiện trước khi đặt.",
    "Thêm hóa đơn điện tử; chỉ dùng một tài khoản đứng tên công ty."
   ]
  },
  "bao-mat": {
   "title": "Chính sách bảo vệ dữ liệu cá nhân",
   "law": "Luật BVDLCN 2025 · Nghị định 356/2025 · Luật BVQLNTD 2023 Đ17–18",
   "body": [
    [
     "lead",
     "Techhomes không bán dữ liệu cá nhân của Quý khách. Trang này nói rõ thu gì, để làm gì, giữ bao lâu và cách Quý khách rút lại đồng ý."
    ],
    [
     "h",
     "1. Dữ liệu thu thập"
    ],
    [
     "ul",
     [
      "Họ tên, số điện thoại, email, địa chỉ nhận hàng.",
      "Đơn hàng, sản phẩm quan tâm, nội dung tư vấn, khiếu nại.",
      "Thông tin xuất hóa đơn công ty (nếu Quý khách yêu cầu).",
      "Cookie đo lường và quảng cáo: chỉ khi Quý khách đồng ý trên thanh thông báo cookie."
     ]
    ],
    [
     "p",
     "Techhomes không thu số thẻ ngân hàng. Thẻ được nhập trên trang của Payoo."
    ],
    [
     "h",
     "2. Mục đích"
    ],
    [
     "ul",
     [
      "Xử lý, giao, lắp đặt đơn hàng; xuất hóa đơn.",
      "Tư vấn, bảo hành, giải quyết khiếu nại.",
      "Gửi khuyến mãi: chỉ khi Quý khách đánh dấu đồng ý riêng."
     ]
    ],
    [
     "h",
     "3. Chia sẻ"
    ],
    [
     "p",
     "Chỉ trong phạm vi cần thiết với đơn vị giao hàng, lắp đặt, trung tâm bảo hành của hãng, cổng thanh toán Payoo, và cơ quan nhà nước khi pháp luật yêu cầu."
    ],
    [
     "h",
     "4. Thời gian lưu"
    ],
    [
     "p",
     "⟦Thời hạn theo từng loại, vd. dữ liệu đơn hàng và hóa đơn theo thời hạn lưu chứng từ kế toán; dữ liệu tư vấn ⟦…⟧ tháng⟧. Hết hạn thì xóa hoặc hủy."
    ],
    [
     "h",
     "5. Quyền của Quý khách và thời hạn Techhomes trả lời"
    ],
    [
     "table",
     [
      [
       "Yêu cầu",
       "Phản hồi",
       "Hoàn tất"
      ],
      [
       "Rút lại đồng ý, hạn chế, phản đối xử lý",
       "2 ngày làm việc",
       "15 ngày"
      ],
      [
       "Xem, sửa, nhận bản sao dữ liệu",
       "10 ngày",
       "15 ngày"
      ],
      [
       "Xóa dữ liệu",
       "20 ngày",
       "30 ngày"
      ]
     ]
    ],
    [
     "p",
     "Theo Nghị định 356/2025/NĐ-CP; mỗi loại được gia hạn một lần khi cần, có thông báo. Gửi yêu cầu qua ⟦email chung, vd. cskh@techhomes.vn⟧ hoặc hotline."
    ],
    [
     "h",
     "6. Cookie"
    ],
    [
     "p",
     "Cookie cần thiết (giỏ hàng, ghi nhớ lựa chọn cookie) luôn bật. Cookie đo lường, quảng cáo chỉ bật khi Quý khách bấm “Đồng ý”. Đổi lựa chọn bất cứ lúc nào ở chân trang."
    ],
    [
     "h",
     "7. Đơn vị kiểm soát dữ liệu"
    ],
    [
     "p",
     "Công ty TNHH Techhomes Việt Nam · MST 0315289804 · 132 Nguyễn Trọng Tuyển, phường Phú Nhuận, TP.HCM · ⟦email chung, vd. cskh@techhomes.vn⟧"
    ],
    [
     "note",
     "⟦Nhờ luật sư xác nhận Techhomes thuộc diện doanh nghiệp nhỏ được miễn hồ sơ đánh giá tác động và người phụ trách bảo vệ dữ liệu trong 5 năm đầu, theo Nghị định 356/2025.⟧"
    ]
   ],
   "changed": [
    "Đổi tên thành “bảo vệ dữ liệu cá nhân” theo Luật 91/2025/QH15 (hiệu lực 01/01/2026); bỏ dẫn chiếu Nghị định 13/2023 đã bị thay thế.",
    "Thêm thời hạn phản hồi từng loại yêu cầu theo Nghị định 356/2025.",
    "Thêm mục cookie: dữ liệu theo dõi hành vi duyệt web được xếp là dữ liệu nhạy cảm, nên chỉ bật khi Quý khách đồng ý.",
    "Đồng ý phải là hành động chủ động: không có ô đánh dấu sẵn."
   ]
  },
  "khieu-nai": {
   "title": "Chính sách giải quyết khiếu nại",
   "law": "Luật BVQLNTD 2023 Đ31, Đ57",
   "body": [
    [
     "lead",
     "Gửi khiếu nại một lần, theo dõi đến khi xong. Hai mốc thời gian dưới đây là cam kết theo luật."
    ],
    [
     "steps",
     [
      [
       "Gửi khiếu nại",
       "Qua biểu mẫu trên website, hotline 0988 128 302 · 0908 523 234, email, hoặc tại showroom."
      ],
      [
       "Xác nhận tiếp nhận",
       "Trong 03 ngày làm việc, kèm mã khiếu nại và người phụ trách."
      ],
      [
       "Thương lượng",
       "Trong 07 ngày làm việc kể từ khi nhận yêu cầu. Nếu Techhomes từ chối, trả lời bằng văn bản và nêu lý do."
      ],
      [
       "Kết quả",
       "Thống nhất phương án bằng văn bản: sửa, đổi, hoàn tiền hoặc bồi thường."
      ]
     ]
    ],
    [
     "h",
     "Nếu chưa đồng ý với kết quả"
    ],
    [
     "p",
     "Quý khách có thể nhờ hòa giải, yêu cầu tổ chức xã hội bảo vệ người tiêu dùng hỗ trợ, gửi cơ quan quản lý nhà nước về bảo vệ người tiêu dùng, hoặc khởi kiện tại Tòa án theo pháp luật Việt Nam."
    ],
    [
     "h",
     "Liên hệ"
    ],
    [
     "ul",
     [
      "Hotline: 0988 128 302 · 0908 523 234",
      "Email: ⟦email chung, vd. cskh@techhomes.vn⟧",
      "Showroom Phú Nhuận: 132 Nguyễn Trọng Tuyển, phường Phú Nhuận, TP.HCM",
      "Showroom Hòa Hưng: 283/57 Cách Mạng Tháng Tám, phường Hòa Hưng, TP.HCM",
      "Kho Quận 9: Số 17 Đường B3, Khu đô thị mới Đông Tăng Long, phường Long Phước, TP.HCM (giao nhận, gọi trước khi ghé)"
     ]
    ]
   ],
   "changed": [
    "Trang mới. Luật BVQLNTD 2023 yêu cầu công khai quy trình tiếp nhận, giải quyết khiếu nại trên website.",
    "Hai mốc luật định: xác nhận tiếp nhận trong 03 ngày làm việc; bắt đầu thương lượng trong 07 ngày làm việc."
   ]
  },
  "dieu-khoan": {
   "title": "Thông tin người bán",
   "law": "Luật TMĐT 2025 · Nghị định 248/2026",
   "body": [
    [
     "table",
     [
      [
       "",
       ""
      ],
      [
       "Tên doanh nghiệp",
       "Công ty TNHH Techhomes Việt Nam"
      ],
      [
       "Mã số thuế",
       "0315289804"
      ],
      [
       "Giấy chứng nhận ĐKDN",
       "⟦số, ngày cấp, nơi cấp⟧"
      ],
      [
       "Người đại diện",
       "⟦…⟧"
      ],
      [
       "Trụ sở",
       "⟦địa chỉ trụ sở theo ĐKDN⟧"
      ],
      [
       "Hotline",
       "0988 128 302 · 0908 523 234"
      ],
      [
       "Email",
       "⟦email chung, vd. cskh@techhomes.vn⟧"
      ],
      [
       "Thông báo website TMĐT",
       "⟦Đã thông báo Bộ Công Thương ngày … · gắn biểu tượng được cấp⟧"
      ]
     ]
    ],
    [
     "p",
     "Website dùng để giới thiệu và bán sản phẩm của các thương hiệu Techhomes phân phối ủy quyền. Giá hiển thị đã gồm VAT."
    ]
   ],
   "changed": [
    "Trang mới: gom thông tin người bán bắt buộc công khai trên website bán hàng."
   ]
  }
 }
};
