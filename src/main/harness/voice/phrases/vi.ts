import type { PhraseTable } from './index';

/**
 * Vietnamese, with both placements of a tone mark where speech recognition writes either ("hủy",
 * "huỷ"). Never "gửi", "nộp", "xác nhận", "hoàn tất" or "hoàn thành" outside `WHERE_IS_SUBMIT`.
 */
export default {
  YES: ['có', 'vâng', 'dạ', 'ừ', 'được', 'ok', 'đồng ý', 'làm đi', 'tiếp tục'],
  NO: ['không', 'không phải bây giờ', 'để sau', 'thôi'],
  CANCEL: ['hủy', 'huỷ', 'hủy bỏ', 'huỷ bỏ', 'dừng', 'dừng lại', 'bỏ đi'],
  CANCEL_EDIT: [
    'dừng chỉnh sửa',
    'hủy chỉnh sửa',
    'huỷ chỉnh sửa',
    'dừng thay đổi',
    'hủy thay đổi',
  ],
  UNDO: ['hoàn tác', 'hoàn tác đi', 'hoàn tác thay đổi'],
  REDO: ['làm lại', 'làm lại đi', 'khôi phục thay đổi'],
  PAUSE: ['tạm dừng', 'tạm dừng hàng đợi', 'dừng hàng đợi'],
  RESUME: ['tiếp tục hàng đợi', 'chạy lại hàng đợi', 'tiếp tục chạy hàng đợi'],
  NEXT: ['tiếp theo', 'trang tiếp theo', 'sang trang tiếp theo', 'trang sau'],
  LIST_REMAINING: ['còn gì nữa', 'còn lại gì', 'còn phải điền gì', 'còn thiếu gì'],
  WHERE_IS_SUBMIT: ['nút gửi ở đâu', 'nút nộp ở đâu', 'cho tôi xem nút gửi'],
  TAKE_OVER: ['phần này để tôi', 'để tôi làm phần này', 'từ đây tôi làm', 'dừng lại để tôi làm'],
  SKIP_OPTIONAL: [
    'bỏ qua các câu hỏi không bắt buộc',
    'bỏ qua câu hỏi không bắt buộc',
    'bỏ qua các ô không bắt buộc',
    'bỏ qua các trường tùy chọn',
  ],
  RESUME_FILL: ['tiếp tục', 'tiếp đi', 'làm tiếp', 'cứ tiếp tục'],
  FILL_REST: ['điền phần còn lại', 'điền nốt phần còn lại', 'làm nốt phần còn lại'],
  FILL_CONTACT: [
    'điền thông tin liên hệ của tôi',
    'điền thông tin liên lạc của tôi',
    'điền liên hệ của tôi',
  ],
  READ_ALOUD: ['nhắc lại', 'nói lại', 'đọc đi', 'đọc lại', 'đọc cho tôi nghe'],
  SHOW_CHANGES: ['cho xem thay đổi', 'hiện thay đổi', 'đã thay đổi gì', 'cái gì đã thay đổi'],
  APPROVE_DOCUMENTS: ['duyệt cả hai', 'duyệt tài liệu', 'duyệt các tài liệu'],
  HELP: ['trợ giúp', 'giúp tôi', 'tôi có thể nói gì', 'bạn làm được gì'],
  STOP_LISTENING: ['ngừng nghe', 'dừng nghe', 'tắt chế độ giọng nói'],
  POLITE: ['làm ơn', 'vui lòng'],
} satisfies PhraseTable;
