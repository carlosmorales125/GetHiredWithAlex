---
title: 'Alex đã ra mắt: miễn phí, mã nguồn mở và riêng tư'
description: Alex, ứng dụng máy tính miễn phí dùng AI điều chỉnh CV và thư xin việc của bạn, đã có cho Windows, macOS và Linux. Alex làm gì và được xây dựng ra sao.
date: 2026-12-14
author: Quanhex
tags:
  - quyền riêng tư
  - CV
translationKey: alex-is-live
translatedFrom:
  language: en
  hash: 5b2c458f09ddafcf
draft: false
---

Đi xin việc nghĩa là phải gõ đi gõ lại rất nhiều. Mỗi tin tuyển dụng muốn một bản CV hơi khác một chút, một lá thư xin việc viết riêng cho công ty đó, và một biểu mẫu hỏi địa chỉ của bạn lần thứ mười trong tuần. Các công cụ AI có thể giúp, nhưng phần lớn đòi một tài khoản, một khoản phí hằng tháng và một bản sao toàn bộ quá trình làm việc của bạn trên máy chủ của họ.

Alex là câu trả lời của chúng tôi cho chuyện đó. Alex là ứng dụng máy tính cho Windows, macOS và Linux, dùng AI để điều chỉnh CV và thư xin việc của bạn cho từng công việc, và có thể điền biểu mẫu ứng tuyển giúp bạn trong một trình duyệt thật, dừng lại trước khi gửi bất cứ thứ gì. Từ hôm nay, ai cũng có thể tải Alex về. Bài viết này giải thích Alex làm gì, vì sao Alex không tốn tiền, cách Alex giữ thông tin của bạn trên máy tính của bạn, và Alex được xây dựng bằng những gì.

## Alex làm gì

- **Đọc tin tuyển dụng.** Dán đường liên kết hoặc nội dung tin tuyển dụng, Alex sẽ lấy ra chức danh, công ty và những gì công việc yêu cầu.
- **Kiểm tra mức phù hợp trước.** Trước khi viết bất cứ điều gì, Alex so sánh các yêu cầu được nêu trong tin tuyển dụng với CV của bạn. Nếu thiếu một yêu cầu bắt buộc, chẳng hạn một giấy phép hay một bằng cấp, Alex sẽ báo cho bạn và để bạn chọn CV khác hoặc dừng lại.
- **Điều chỉnh CV và viết thư xin việc.** Alex diễn đạt lại, sắp xếp lại và làm nổi bật những gì đã có trong CV của bạn. Alex không bao giờ bịa ra nhà tuyển dụng, chức danh, ngày tháng, bằng cấp, kỹ năng hay con số: các bước kiểm tra trong mã bảo đảm rằng tên và con số Alex viết ra đều đến từ CV của bạn hoặc tin tuyển dụng, và trả lại để làm lại khi không phải vậy.
- **Để bạn xem lại mọi thứ.** Bạn có thể sửa bất kỳ phần nào, yêu cầu viết lại theo mong muốn (“ngắn hơn”, “nói thêm về khả năng lãnh đạo”) rồi phê duyệt. Sau đó Alex lưu tài liệu thành tệp PDF và Word.
- **Điền đơn ứng tuyển, nếu bạn muốn.** Với “Điền giúp tôi”, Alex mở biểu mẫu ứng tuyển của công việc trong trình duyệt và điền những gì có câu trả lời rõ ràng. Alex không bao giờ nhấn Gửi: bạn xem lại từng giá trị và tự gửi đơn. Nếu bạn muốn tự ứng tuyển, mọi tính năng khác vẫn hoạt động mà không cần phần này.
- **Theo dõi mọi thứ.** Một hàng đợi xử lý lần lượt từng công việc bạn thêm vào, và Lịch sử hiển thị mọi đơn ứng tuyển cùng trạng thái và chi phí.

Alex hoạt động bằng 18 ngôn ngữ, gồm cả tiếng Ả Rập và tiếng Urdu viết từ phải sang trái, có chế độ sáng và tối, hỗ trợ trình đọc màn hình và việc chỉ dùng bàn phím.

## Vì sao Alex miễn phí

Không có gói thuê bao, không tài khoản và không cần đăng nhập. Bạn tải Alex về và dùng. Phần việc AI chạy ở một trong hai nơi, và bạn là người chọn:

- **Trên chính máy tính của bạn**, với một chương trình miễn phí như [Ollama](https://ollama.com/download) hoặc [LM Studio](https://lmstudio.ai). Không mất phí cho mỗi lần dùng. Bài viết tiếp theo của chúng tôi giải thích cách một chiếc PC chơi game có thể làm việc này.
- **Qua OpenRouter**, với khóa của riêng bạn. [OpenRouter](https://openrouter.ai) cung cấp các mô hình miễn phí với [giới hạn mỗi ngày](https://openrouter.ai/docs/api/reference/limits), và Alex chọn mô hình miễn phí trừ khi bạn chọn mô hình khác. Nếu bạn chọn một mô hình trả phí, Alex hiển thị chi phí ước tính theo giá hiện tại của OpenRouter khi bạn chọn.

Alex là mã nguồn mở theo [giấy phép AGPL-3.0](https://github.com/carlosmorales125/GetHiredWithAlex/blob/main/LICENSE), và mã của Alex [có trên GitHub](https://github.com/carlosmorales125/GetHiredWithAlex). Nếu Alex giúp được bạn và bạn muốn đáp lại, bạn sẽ sớm có thể ủng hộ Alex bằng một khoản tiền tip trên [trang ủng hộ](/support). Tiền tip sẽ không bao giờ là bắt buộc và không mở khóa thêm gì cả.

## Cách Alex giữ thông tin của bạn riêng tư

CV, thông tin và các đơn ứng tuyển của bạn được giữ trên máy tính của bạn, trong một cơ sở dữ liệu mà Alex mã hóa bằng một khóa lưu trong kho khóa (keychain) của hệ thống (trên Linux, việc này cần một keyring; nếu không có, Alex sẽ cho bạn biết dữ liệu của Alex không được mã hóa). Không có máy chủ Alex nào giữ dữ liệu của bạn.

Khi Alex nhờ một mô hình AI viết, mô hình nhận những gì nhiệm vụ cần: CV của bạn và tin tuyển dụng. Thông tin liên hệ, địa chỉ và các câu trả lời về cơ hội bình đẳng được lưu trong Thông tin của bạn sẽ được thay bằng ký hiệu giữ chỗ trước khi gửi bất cứ thứ gì, và Alex đặt lại giá trị thật trên máy tính của bạn. Thông tin liên hệ nằm trong nội dung CV được tìm bằng quy tắc, có thể bỏ sót một số, nên bạn nên kiểm tra CV trước khi bắt đầu.

Có những thứ Alex không bao giờ lưu: số giấy tờ tùy thân do nhà nước cấp, ngày sinh của bạn, thông tin thanh toán và mật khẩu. Khi một biểu mẫu hỏi một trong những thứ đó, Alex để trống ô và liệt kê ra để bạn tự điền.

Alex không có dữ liệu đo từ xa (telemetry) và không theo dõi. Alex chỉ kết nối tới dịch vụ AI bạn đã chọn, các trang tuyển dụng bạn mở, việc kiểm tra cập nhật trên GitHub, một lần tải trình duyệt nếu bạn đồng ý, và danh sách email của chúng tôi, chỉ khi bạn đăng ký. [Trang riêng tư từ thiết kế](/privacy-by-design) giải thích từng kết nối bằng ngôn ngữ dễ hiểu.

## Alex được xây dựng bằng gì

Dành cho ai tò mò về kỹ thuật, đây là những gì bên trong Alex:

- **[Electron](https://www.electronjs.org)**, **React** và **TypeScript** cho ứng dụng máy tính, để một bộ mã chạy được trên Windows, macOS và Linux.
- **[LangGraph.js](https://langchain-ai.github.io/langgraphjs/)** cho phần việc AI. Mỗi công việc chạy như một đồ thị các bước rõ ràng, được lưu xuống ổ đĩa sau mỗi bước, nên Alex có thể tạm dừng để hỏi bạn rồi tiếp tục sau, kể cả sau khi khởi động lại.
- **SQLite**, được mã hóa, cho dữ liệu của bạn và cho các bước đã lưu đó.
- **[Playwright MCP](https://github.com/microsoft/playwright-mcp)** để điền biểu mẫu trong một trình duyệt thật, sau một bước kiểm tra trong mã chặn mọi cú nhấp có thể gửi đơn ứng tuyển.
- **OpenRouter, Ollama và LM Studio** là các nhà cung cấp AI có thể thay thế cho nhau: mọi tính năng đều hoạt động với bất kỳ nhà cung cấp nào, hoặc kết hợp chúng.
- **Astro** cho trang web này, cũng có 18 ngôn ngữ, được phục vụ bởi Cloudflare Pages. Bản cập nhật được tải từ GitHub Releases.

Những quy tắc quan trọng cho quyền riêng tư của bạn và cho tính trung thực của tài liệu nằm trong mã, không phải trong câu lệnh (prompt): những gì được gửi tới mô hình, những gì được gõ vào biểu mẫu, và những gì được tính là sự thật.

## Bản phát hành đầu tiên

Đây là bản phát hành công khai đầu tiên của Alex, và nói thật thì vẫn còn vài chỗ chưa hoàn thiện:

- Các bộ cài đặt chưa được ký, nên Windows và macOS sẽ hiện cảnh báo lần đầu bạn mở Alex. [Trang tải xuống](/download) giải thích cách vượt qua cảnh báo này.
- Tính năng điền biểu mẫu được xây dựng trước hết cho các đơn ứng tuyển ở Hoa Kỳ. Các quốc gia khác sẽ lần lượt được hỗ trợ, mỗi nước có một bài viết riêng trên blog này.
- Mô hình AI nhỏ mắc nhiều lỗi hơn mô hình lớn. Các bước kiểm tra của Alex bắt được nhiều lỗi và trả lại để làm lại, nhưng hãy đọc mọi tài liệu trước khi gửi.

Nếu có gì không hoạt động như bạn mong đợi, hãy cho chúng tôi biết qua [trang ủng hộ](/support).

## Dùng thử

Alex giúp bạn ứng tuyển; Alex không thể hứa hẹn cho bạn một công việc. Điều Alex làm được là gỡ bỏ việc gõ đi gõ lại khỏi tay bạn, để bạn dành thời gian cho những đơn ứng tuyển quan trọng. [Tải Alex về](/download) cho Windows, macOS hoặc Linux, và đọc cách Alex giữ thông tin của bạn trên máy tính của bạn tại [trang riêng tư từ thiết kế](/privacy-by-design).
