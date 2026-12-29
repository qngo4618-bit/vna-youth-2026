// Dữ liệu chính thức từ Báo cáo thành tích Số 51B-BC/ĐTN (08/12/2026)
// Đoàn Cơ sở Đoàn Tiếp viên – Đoàn Tổng Công ty Hàng không Việt Nam

const VNA_ROSTER_DEFAULTS = [
  {
    id: 1,
    code: '01',
    name: 'Phạm Thị Thanh Huyền 44',
    voice: 'Phạm Thị Thanh Huyền',
    aliases: ['thanh huyen', 'pham thanh huyen', 'huyen 44'],
    role: 'Bí thư Đoàn cơ sở',
    unit: 'Ban Chấp hành Đoàn cơ sở ĐTV',
    img3d: 'assets/chars/huyen44_3d.jpg',
    portrait: 'assets/portraits/huyen44.png',
    has3d: true
  },
  {
    id: 2,
    code: '02',
    name: 'Nguyễn Thị Minh Trâm 34',
    voice: 'Nguyễn Thị Minh Trâm',
    aliases: ['minh tram', 'nguyen minh tram', 'tram 34'],
    role: 'Phó Bí thư Đoàn cơ sở',
    unit: 'Ban Chấp hành Đoàn cơ sở ĐTV',
    img3d: 'assets/chars/tram34_3d.jpg',
    portrait: 'assets/portraits/tram34.png',
    has3d: true
  },
  {
    id: 3,
    code: '03',
    name: 'Nguyễn Xuân Phong 17',
    voice: 'Nguyễn Xuân Phong',
    aliases: ['xuan phong', 'nguyen phong', 'phong 17'],
    role: 'Phó Bí thư Đoàn cơ sở, Bí thư Chi đoàn Liên đội 1',
    unit: 'Chi đoàn Liên đội Tiếp viên 1',
    img3d: 'assets/chars/phong17_3d.jpg',
    portrait: 'assets/portraits/phong17.png',
    has3d: true
  },
  {
    id: 4,
    code: '04',
    name: 'Văn Thụy Trâm Anh 328',
    voice: 'Văn Thụy Trâm Anh',
    aliases: ['tram anh', 'van tram anh', 'anh 328'],
    role: 'Ủy viên BCH Đoàn cơ sở ĐTV, Bí thư Chi đoàn LĐTV2',
    unit: 'Chi đoàn Liên đội Tiếp viên 2',
    img3d: 'assets/chars/anh328_3d.jpg',
    portrait: 'assets/portraits/anh328.png',
    has3d: true
  },
  {
    id: 5,
    code: '05',
    name: 'Nguyễn Thị Ngọc Hà 110',
    voice: 'Nguyễn Thị Ngọc Hà',
    aliases: ['ngoc ha', 'nguyen ngoc ha', 'ha 110'],
    role: 'Ủy viên BCH Đoàn cơ sở ĐTV, Bí thư Chi đoàn LĐTV3',
    unit: 'Chi đoàn Liên đội Tiếp viên 3',
    img3d: 'assets/chars/ha110_3d.jpg',
    portrait: 'assets/portraits/ha110.png',
    has3d: true
  },
  {
    id: 6,
    code: '06',
    name: 'Phạm Trà My 29',
    voice: 'Phạm Trà My',
    aliases: ['tra my', 'my 29'],
    role: 'Ủy viên BCH Đoàn cơ sở ĐTV, Bí thư Chi đoàn LĐTV4',
    unit: 'Chi đoàn Liên đội Tiếp viên 4',
    img3d: 'assets/chars/my29_3d.jpg',
    portrait: 'assets/portraits/my29.png',
    has3d: true
  },
  {
    id: 7,
    code: '07',
    name: 'Trần Nhật Linh 138',
    voice: 'Trần Nhật Linh',
    aliases: ['nhat linh', 'linh 138'],
    role: 'Ủy viên BCH Đoàn cơ sở ĐTV, Bí thư Chi đoàn LĐTV5',
    unit: 'Chi đoàn Liên đội Tiếp viên 5',
    img3d: 'assets/chars/linh138_3d.jpg',
    portrait: 'assets/portraits/linh138.png',
    has3d: true
  },
  {
    id: 8,
    code: '08',
    name: 'Lê Minh Ngọc 98',
    voice: 'Lê Minh Ngọc',
    aliases: ['minh ngoc', 'ngoc 98'],
    role: 'Ủy viên BCH Đoàn cơ sở ĐTV, Bí thư Chi đoàn LĐTV6',
    unit: 'Chi đoàn Liên đội Tiếp viên 6',
    img3d: 'assets/chars/ngoc98_3d.jpg?v=2',
    portrait: 'assets/portraits/ngoc98.jpg',
    has3d: true
  },
  {
    id: 9,
    code: '09',
    name: 'Ngô Thị Xuân Phương',
    voice: 'Ngô Thị Xuân Phương',
    aliases: ['xuan phuong', 'ngo xuan phuong'],
    role: 'Ủy viên BCH Đoàn cơ sở ĐTV, Bí thư Chi đoàn Khối văn phòng',
    unit: 'Chi đoàn Khối Văn phòng',
    img3d: 'assets/chars/phuong_3d.jpg',
    portrait: 'assets/portraits/phuong.png',
    has3d: true
  }
];

const REPORT_METRICS = [
  { value: '1.601', label: 'Đoàn viên thanh niên', sub: 'Đoàn Cơ sở Đoàn Tiếp viên' },
  { value: '160+ Tr', label: 'Kinh phí thiện nguyện', sub: 'Trực tiếp tại 6 tỉnh, thành' },
  { value: '300+', label: 'Thiếu nhi tham gia', sub: 'Ngày hội Gia đình & Trăng rằm' },
  { value: '12', label: 'Đoàn viên ưu tú', sub: 'Học lớp bồi dưỡng nhận thức Đảng' },
  { value: '03 năm', label: 'Khen thưởng liên tiếp', sub: 'TW Đoàn · ĐTN Chính phủ · TCT' }
];

const EDUCATION_PILLARS = [
  {
    tag: 'Về nguồn · Lịch sử cách mạng',
    title: 'Theo dấu chân nữ anh hùng Võ Thị Sáu',
    image: 'assets/report/edu_vothisau.jpg',
    summary: 'Tổ chức và phối hợp triển khai các chương trình về nguồn tại Bảo tàng Lịch sử Quân sự Việt Nam, Bến Nhà Rồng và Vũng Tàu, giúp đoàn viên tìm hiểu lịch sử đấu tranh cách mạng hào hùng của dân tộc.',
    highlights: ['Bảo tàng Lịch sử Quân sự Việt Nam', 'Bến Nhà Rồng & Vũng Tàu', 'Bồi đắp niềm tự hào dân tộc']
  },
  {
    tag: 'Đền ơn đáp nghĩa · Uống nước nhớ nguồn',
    title: 'Tri ân Mẹ Việt Nam Anh hùng & Anh hùng Liệt sĩ',
    image: 'assets/report/edu_mevnah.jpg',
    gallery: ['assets/report/edu_mevnah.jpg', 'assets/report/edu_nghiatrang.jpg', 'assets/report/edu_nguoicaotuoi.jpg'],
    summary: 'Thăm hỏi, tặng quà Mẹ Việt Nam Anh hùng Huỳnh Thị Sè (Hóc Môn); dâng hương tại Nghĩa trang Liệt sĩ TP.HCM, Nghĩa trang Liệt sĩ Yên Viên; thăm hỏi, tặng quà người cao tuổi tại Trung tâm dưỡng lão Thị Nghè.',
    highlights: ['Mẹ VNAH Huỳnh Thị Sè – Hóc Môn', 'Nghĩa trang Liệt sĩ TP.HCM & Yên Viên', 'Trung tâm dưỡng lão Thị Nghè']
  },
  {
    tag: 'Chủ quyền biên giới · Tổ quốc',
    title: 'Thắp sáng đường biên – Đường cờ Tổ quốc',
    image: 'assets/report/edu_duongbien_1.jpg',
    gallery: ['assets/report/edu_duongbien_1.jpg', 'assets/report/edu_duongbien_2.jpg'],
    summary: 'Hưởng ứng chương trình tại Cao Bằng cùng Đoàn Thanh niên Chính phủ; tổ chức hành trình về nguồn tại huyện Mèo Vạc (Hà Giang), dâng hương tưởng nhớ các anh hùng liệt sĩ, thanh niên xung phong trên con đường Hạnh Phúc.',
    highlights: ['Cao Bằng – cùng ĐTN Chính phủ', 'Con đường Hạnh Phúc – Mèo Vạc, Hà Giang', 'Lan tỏa trách nhiệm chủ quyền']
  },
  {
    tag: 'Văn hóa doanh nghiệp · Hình ảnh 5 sao',
    title: 'Xây dựng hình ảnh Tiếp viên thanh lịch, bản sắc',
    image: 'assets/report/edu_vanhoa.jpg',
    summary: 'Tuyên truyền sâu rộng về văn hóa doanh nghiệp, văn hóa ứng xử trên không gian mạng, bình đẳng giới và giao lưu văn hóa quốc tế; khẳng định tác phong chuyên nghiệp của tuổi trẻ Vietnam Airlines.',
    highlights: ['Văn hóa doanh nghiệp VNA', 'Ứng xử văn minh & Bình đẳng giới', 'Giao lưu văn hóa quốc tế']
  }
];

const VOLUNTEER_PROJECTS = [
  {
    unit: 'Chi đoàn LĐTV 4 · 5 · 6',
    location: 'Tuyên Quang & Đồn Biên phòng Lũng Cú',
    budget: '55 triệu đồng',
    title: 'Ước mơ cho em & Con nuôi Đồn Biên phòng',
    image: 'assets/report/vol_tuyenquang_1.jpg',
    imageAlt: 'assets/report/vol_tuyenquang_2.jpg',
    desc: 'Trao tặng 40 phần quà và 5 bộ trống Đội tại Tuyên Quang (40 triệu đồng); đồng thời trao tặng 15 triệu đồng hỗ trợ các em nhỏ là con nuôi tại Đồn Biên phòng Lũng Cú.'
  },
  {
    unit: 'Chi đoàn LĐTV 3',
    location: 'Đồng Tháp & Mèo Vạc (Hà Giang)',
    budget: '65 triệu đồng',
    title: 'Nuôi heo đất, gieo nhân ái – Hành trình yêu thương',
    image: 'assets/report/vol_heodat.jpg',
    desc: 'Tại Chùa Kim Bửu (Đồng Tháp): trao tặng 23 triệu đồng nhu yếu phẩm & tiền mặt cho 20 cụ già neo đơn và 27 em nhỏ. Tại Mèo Vạc (Hà Giang): trao sách vở, áo ấm và nấu ăn cho 220 em nhỏ với kinh phí 42 triệu đồng.'
  },
  {
    unit: 'Chi đoàn LĐTV 1',
    location: 'Phan Thiết & Hóc Môn (TP.HCM)',
    budget: '40 triệu đồng',
    title: 'Trao gửi nghĩa tình, lan tỏa yêu thương',
    image: 'assets/report/vol_phanthiet_1.jpg',
    imageAlt: 'assets/report/vol_phanthiet_2.jpg',
    desc: 'Tại Làng Thiếu nhi Mẹ Hiền (Phan Thiết): 20 triệu đồng tiền mặt + 5 triệu đồng sữa, bánh kẹo, dụng cụ học tập cho 30 em nhỏ mồ côi, trực tiếp dọn dẹp & nấu ăn. Tổ chức Giáng sinh tại Trung tâm Bảo trợ Bông Huệ (Hóc Môn) trị giá 15 triệu đồng.'
  }
];

const CREATIVE_AND_SHOCK = {
  creative: [
    {
      badge: 'VNA AI Hackathon 2026',
      title: '02 giải pháp Trí tuệ nhân tạo đạt yêu cầu',
      image: 'assets/report/cre_hackathon_1.jpg',
      desc: 'Xây dựng 02 giải pháp ứng dụng AI hỗ trợ tiếp viên thực hiện nhiệm vụ chuyên môn và hỗ trợ công tác quản lý tiếp viên, đều được Ban Giám khảo đánh giá đạt yêu cầu.'
    },
    {
      badge: 'Truyền thông số ứng dụng AI',
      title: 'Video AI Phòng chống khói thuốc lá',
      image: 'assets/report/cre_antismoking.jpg',
      desc: 'Sáng tạo video ứng dụng công nghệ AI tham dự cuộc thi Phòng chống khói thuốc lá, đổi mới hình thức tuyên truyền, nâng cao nhận thức về sức khỏe và an toàn bay.'
    },
    {
      badge: 'Sáng tạo nghệ thuật',
      title: 'Sáng tác ca khúc & Biểu diễn văn nghệ Đoàn TN VNA',
      image: 'assets/report/cre_vannghe.jpg',
      desc: 'Hưởng ứng phong trào sáng tạo nghệ thuật với các ca khúc về Đoàn Thanh niên Vietnam Airlines cùng nhiều tiết mục văn hóa, văn nghệ và ấn phẩm truyền thông đặc sắc.'
    }
  ],
  shockPoints: [
    {
      label: 'Giọt hồng VNA 2026',
      image: 'assets/report/shock_giothong.jpg',
      detail: 'Tích cực hiến máu nhân đạo tại khu vực Tân Sơn Nhất và Bồ Đề, lan tỏa nghĩa cử cao đẹp vì cộng đồng.'
    },
    {
      label: 'Thiện nguyện Bệnh viện & Gói bánh chưng',
      image: 'assets/report/shock_banhchung.jpg',
      detail: 'Gói bánh chưng, phát cơm từ thiện, thăm hỏi và tặng quà bệnh nhi tại BV Bạch Mai, BV ĐH Y Hà Nội và BV Nhi đồng 2.'
    },
    {
      label: 'Ngày hội Gia đình & Vui hội Trăng rằm',
      image: 'assets/report/shock_giadinh.jpg',
      detail: 'Tổ chức thành công tháng 6 & tháng 9/2026, mang sân chơi và quà tặng đến hơn 300 con em CBNV, tiếp viên ĐTV.'
    },
    {
      label: 'Trại hè năng động & Xung kích sự kiện lớn',
      image: 'assets/report/shock_traihe.jpg',
      detail: 'Điều phối, văn nghệ, lễ tân, MC tại Tháng Công nhân 2026, Trại hè năng động, Hội thao, Run for Love; tổng vệ sinh cảnh quan & nghĩa trang liệt sĩ.'
    }
  ]
};

const COMPANION_ITEMS = [
  {
    tag: 'Học tập & Ngoại ngữ · LĐTV 2',
    stat: '50+ đoàn viên',
    title: 'Workshop Phát thanh Tiếng Anh & Hội thảo Văn hóa 5 sao',
    image: 'assets/report/com_workshop_1.jpg',
    desc: 'Chi đoàn LĐTV 2 tổ chức Workshop nâng cao chất lượng phát thanh tiếng Anh, nâng cao điểm TOEIC và hội thảo văn hóa Ấn Độ, Nhật Bản, Hàn Quốc theo định hướng dịch vụ 5 sao.'
  },
  {
    tag: 'Năng khiếu Toàn quốc 2026',
    stat: 'Giải Nhất toàn quốc',
    title: 'Giọng hát hay Ngoại ngữ dành cho Cán bộ Đoàn',
    image: 'assets/report/com_gionghat.jpg',
    desc: 'Thí sinh Nguyễn Thị Thùy An 40 xuất sắc giành Giải Nhất, đồng chí Lưu Minh Phương đạt Giải Khuyến khích — khẳng định bản lĩnh và tài năng ngoại ngữ của tuổi trẻ VNA.'
  },
  {
    tag: 'Thể chất & Môi trường làm việc',
    stat: 'Kết nối toàn diện',
    title: 'Giải Bóng rổ mùa hè, Pickleball & Hành trình chạm cảm xúc',
    image: 'assets/report/com_bongro.jpg',
    desc: 'Tổ chức thành công giải “Bóng rổ mùa hè” (09/2026), duy trì Pickleball, Hội thao ĐTV & TCT; đồng hành Ngày hội việc làm, tham quan Hangar, “Chuyến bay màu xanh” và “Hành trình chạm cảm xúc”.'
  }
];

const AWARDS_LIST = [
  {
    year: '2024',
    title: 'Bằng khen Trung ương Đoàn TNCS Hồ Chí Minh',
    desc: 'Dành cho tập thể có thành tích xuất sắc trong công tác Đoàn và phong trào thanh niên năm 2024.',
    decision: 'QĐ số 1253-QĐKT/TWĐTN-VP · Ban hành ngày 20/12/2024'
  },
  {
    year: '2025',
    title: 'Bằng khen Đoàn Thanh niên Chính phủ',
    desc: 'Dành cho tập thể có thành tích xuất sắc trong công tác Đoàn và phong trào thanh niên năm 2025.',
    decision: 'QĐ số 226-QĐ/ĐTNCP · Ban hành ngày 30/12/2025'
  },
  {
    year: '2026',
    title: 'Giấy khen Đoàn Tổng Công ty Hàng không Việt Nam',
    desc: 'Dành cho cơ sở đoàn có thành tích xuất sắc trong công tác Đoàn và phong trào thanh niên 6 tháng đầu năm 2026.',
    decision: 'QĐ số 202-QĐ/TCTHK-ĐTN · Ban hành ngày 26/06/2026'
  }
];

const GALLERY_ITEMS = [
  { unit: 'ld1', unitLabel: 'Chi đoàn LĐTV 1', category: 'Công tác Giáo dục – Đảng', src: 'assets/gallery/ld1_1.jpg' },
  { unit: 'ld1', unitLabel: 'Chi đoàn LĐTV 1', category: 'Công tác Giáo dục – Đảng', src: 'assets/gallery/ld1_2.jpg' },
  { unit: 'ld1', unitLabel: 'Chi đoàn LĐTV 1', category: 'Thiện nguyện', src: 'assets/gallery/ld1_3.jpg' },
  { unit: 'ld1', unitLabel: 'Chi đoàn LĐTV 1', category: 'Thiện nguyện', src: 'assets/gallery/ld1_4.jpg' },
  { unit: 'ld2', unitLabel: 'Chi đoàn LĐTV 2', category: 'Tuổi trẻ Xung kích', src: 'assets/gallery/ld2_1.jpg' },
  { unit: 'ld2', unitLabel: 'Chi đoàn LĐTV 2', category: 'Tuổi trẻ Xung kích', src: 'assets/gallery/ld2_2.jpg' },
  { unit: 'ld3', unitLabel: 'Chi đoàn LĐTV 3', category: 'Công tác Giáo dục – Đảng', src: 'assets/gallery/ld3_1.jpg' },
  { unit: 'ld3', unitLabel: 'Chi đoàn LĐTV 3', category: 'Thiện nguyện', src: 'assets/gallery/ld3_2.jpg' },
  { unit: 'ld3', unitLabel: 'Chi đoàn LĐTV 3', category: 'Thiện nguyện', src: 'assets/gallery/ld3_3.jpg' },
  { unit: 'ld3', unitLabel: 'Chi đoàn LĐTV 3', category: 'Tuổi trẻ Xung kích', src: 'assets/gallery/ld3_4.jpg' },
  { unit: 'ld4', unitLabel: 'Chi đoàn LĐTV 4', category: 'Công tác Giáo dục – Đảng', src: 'assets/gallery/ld4_1.jpg' },
  { unit: 'ld4', unitLabel: 'Chi đoàn LĐTV 4', category: 'Công tác Giáo dục – Đảng', src: 'assets/gallery/ld4_2.jpg' },
  { unit: 'ld4', unitLabel: 'Chi đoàn LĐTV 4', category: 'Tuổi trẻ Xung kích', src: 'assets/gallery/ld4_3.jpg' },
  { unit: 'ld4', unitLabel: 'Chi đoàn LĐTV 4', category: 'Tuổi trẻ Xung kích', src: 'assets/gallery/ld4_4.jpg' },
  { unit: 'ld5', unitLabel: 'Chi đoàn LĐTV 5', category: 'Thiện nguyện', src: 'assets/gallery/ld5_1.jpg' },
  { unit: 'ld5', unitLabel: 'Chi đoàn LĐTV 5', category: 'Tuổi trẻ Xung kích', src: 'assets/gallery/ld5_2.jpg' },
  { unit: 'ld5', unitLabel: 'Chi đoàn LĐTV 5', category: 'Tuổi trẻ Xung kích', src: 'assets/gallery/ld5_3.jpg' },
  { unit: 'ld6', unitLabel: 'Chi đoàn LĐTV 6', category: 'Công tác Giáo dục – Đảng', src: 'assets/gallery/ld6_1.jpg' },
  { unit: 'ld6', unitLabel: 'Chi đoàn LĐTV 6', category: 'Công tác Giáo dục – Đảng', src: 'assets/gallery/ld6_2.jpg' },
  { unit: 'ld6', unitLabel: 'Chi đoàn LĐTV 6', category: 'Thiện nguyện', src: 'assets/gallery/ld6_3.jpg' },
  { unit: 'ld6', unitLabel: 'Chi đoàn LĐTV 6', category: 'Thiện nguyện', src: 'assets/gallery/ld6_4.jpg' },
  { unit: 'vp', unitLabel: 'Chi đoàn Khối Văn phòng', category: 'Công tác Giáo dục – Đảng', src: 'assets/gallery/vp_1.jpg' },
  { unit: 'vp', unitLabel: 'Chi đoàn Khối Văn phòng', category: 'Tuổi trẻ Xung kích', src: 'assets/gallery/vp_2.jpg' },
  { unit: 'vp', unitLabel: 'Chi đoàn Khối Văn phòng', category: 'Tuổi trẻ Xung kích', src: 'assets/gallery/vp_3.jpg' }
];
