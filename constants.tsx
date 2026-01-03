
import { Palace, PalaceInfo } from './types';

export const PALACES: Record<Palace, PalaceInfo> = {
  [Palace.DAI_AN]: {
    id: Palace.DAI_AN,
    name: 'Đại An',
    status: 'Đại Cát',
    description: 'Vạn sự cát tường, vững như bàn thạch.',
    meaning: 'Tượng trưng cho sự ổn định tuyệt đối và thịnh vượng lâu dài. Đây là "Kim Giờ" để đặt nền móng cho những đại sự cần sự bền vững qua nhiều năm tháng.',
    color: 'bg-gradient-to-br from-emerald-600 via-teal-700 to-emerald-900',
    advise: 'Giờ Hoàng Đạo tốt nhất để khởi nghiệp, động thổ hoặc ký kết những thương vụ triệu đô. Mọi sự đều được quý nhân bảo hộ.'
  },
  [Palace.LUU_LIEN]: {
    id: Palace.LUU_LIEN,
    name: 'Lưu Liên',
    status: 'Hung',
    description: 'Dây dưa, chậm trễ, khó dứt điểm.',
    meaning: 'Việc đi hay ở đều khó khăn, lời nói dễ bị hiểu lầm. Thủ tục dễ rườm rà, đối tác có thể thay đổi ý định.',
    color: 'bg-slate-600',
    advise: 'Tránh ký kết vì dễ trì trệ. Xuất hành dễ gặp trở ngại hoặc phải quay lại nhiều lần.',
    mitigation: 'Nên kiên nhẫn, chuẩn bị kỹ hồ sơ, tránh nôn nóng giục giã đối tác. Nếu xuất hành, hãy đi sớm hơn dự định.'
  },
  [Palace.TOC_HY]: {
    id: Palace.TOC_HY,
    name: 'Tốc Hỷ',
    status: 'Cát',
    description: 'Đại Hỷ lâm môn, tin vui đến bất ngờ.',
    meaning: 'Mang lại năng lượng tích cực và sự đồng thuận cực cao. Niềm vui và lợi nhuận đến nhanh hơn mọi dự tính ban đầu.',
    color: 'bg-gradient-to-br from-orange-500 via-amber-600 to-red-700',
    advise: 'Thời điểm vàng để chốt sale nhanh, cầu hôn hoặc khai trương chi nhánh mới. Tin thắng lợi sẽ đến ngay trong ngày.'
  },
  [Palace.XICH_KHAU]: {
    id: Palace.XICH_KHAU,
    name: 'Xích Khẩu',
    status: 'Hung',
    description: 'Miệng tiếng, mâu thuẫn, thị phi.',
    meaning: 'Dễ xảy ra xung đột, cãi vã hoặc hợp đồng bị soi xét quá mức dẫn đến đổ vỡ.',
    color: 'bg-red-600',
    advise: 'Tuyệt đối tránh đàm phán gay gắt. Dễ dẫn đến bất đồng quan điểm. Phòng mất cắp khi xuất hành.',
    mitigation: 'Lắng nghe nhiều hơn nói, tránh tranh luận trực diện. Sử dụng lời lẽ mềm mỏng để hóa giải xung đột.'
  },
  [Palace.TIEU_CAT]: {
    id: Palace.TIEU_CAT,
    name: 'Tiểu Cát',
    status: 'Cát',
    description: 'May mắn nhỏ, quý nhân dẫn lối.',
    meaning: 'Thuận lợi cho các giao dịch vừa và nhỏ, mang tính chất dân sự hoặc nhờ vả người thân quen đạt được ý nguyện.',
    color: 'bg-sky-500',
    advise: 'Thích hợp giao dịch tài chính nhỏ, thu hồi nợ hoặc đi gặp người lớn tuổi để nhờ hỗ trợ.'
  },
  [Palace.KHONG_VONG]: {
    id: Palace.KHONG_VONG,
    name: 'Không Vong',
    status: 'Đại Hung',
    description: 'Trống rỗng, mất mát, thất bại.',
    meaning: 'Đây là giờ đại kỵ, mọi việc khó thành, dễ rơi vào bế tắc hoặc bị lừa gạt nặng nề.',
    color: 'bg-stone-900',
    advise: 'Ký kết dễ bị lừa hoặc không có lợi nhuận. Xuất hành dễ gặp rủi ro lớn. Tuyệt đối không khởi sự việc mới.',
    mitigation: 'Tốt nhất nên lùi lại lịch trình sang giờ khác. Nếu bắt buộc phải làm, hãy nhờ người có phúc đức đi cùng để gánh bớt vận hạn.'
  }
};
