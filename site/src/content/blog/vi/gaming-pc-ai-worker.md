---
title: Biến PC chơi game thành trợ thủ AI miễn phí cho Alex
description: Ollama và LM Studio chạy mô hình AI miễn phí ngay trên máy tính của bạn. Cách cài trên PC chơi game cho Alex dùng, tại chỗ hoặc qua mạng trong nhà.
date: 2026-12-15
author: Quanhex
tags:
  - quyền riêng tư
translationKey: gaming-pc-ai-worker
translatedFrom:
  language: en
  hash: d27174a2ebfa8dd5
draft: false
---

Alex cần một mô hình AI để điều chỉnh CV và viết thư xin việc cho bạn. Bạn có thể dùng các mô hình miễn phí của OpenRouter với giới hạn mỗi ngày, hoặc tự chạy mô hình. Nếu bạn có một chiếc PC chơi game, bạn đã sở hữu phần quan trọng nhất: một card đồ họa được tạo ra để thực hiện một lượng phép tính khổng lồ cùng lúc, đúng thứ mà các mô hình AI cần.

Hai chương trình miễn phí, Ollama và LM Studio, biến chiếc PC đó thành một máy chủ mô hình. Alex làm việc được với cả hai. Không mất phí cho mỗi lần dùng, không có giới hạn mỗi ngày, và khi Alex chạy trên cùng máy tính, không có gì bạn viết rời khỏi máy đó. Bài viết này hướng dẫn cách thiết lập, trước hết với Alex trên chính chiếc PC chơi game, sau đó với Alex trên laptop của bạn còn PC chơi game làm phần việc AI từ phía bên kia căn phòng.

## Vì sao PC chơi game rất hợp

Mô hình AI là những tệp lớn chứa các con số. Để viết một câu, mô hình đọc qua các con số đó hết lần này đến lần khác, và bộ nhớ riêng của card đồ họa là nơi việc này diễn ra nhanh nhất. Một mô hình vừa với bộ nhớ card đồ họa sẽ chạy nhanh; mô hình không vừa sẽ tràn sang bộ nhớ chính của máy tính và chậm đi rất nhiều.

Đó là điều cần cân nhắc: mô hình lớn hơn thường viết tốt hơn nhưng chạy chậm hơn, và cần nhiều bộ nhớ hơn. Cả hai chương trình đều hiển thị dung lượng tải về của từng mô hình, và Alex gợi ý những mô hình vừa với máy tính của bạn. Mô hình nhỏ là cách tốt để bắt đầu, nhưng mắc nhiều lỗi hơn. Các bước kiểm tra của Alex bắt được nhiều lỗi, chẳng hạn một cái tên hay con số không có trong CV của bạn, và trả lại để làm lại, nên một mô hình mạnh hơn sẽ giúp bạn tiết kiệm thời gian.

## Bước 1: Cài Ollama hoặc LM Studio

Bạn chỉ cần một trong hai. Cả hai đều miễn phí.

- **[Ollama](https://ollama.com/download)** chạy ngầm, không có cửa sổ riêng. Đây là lựa chọn đơn giản nhất nếu bạn chỉ muốn Alex hoạt động: Alex có thể tải mô hình vào Ollama giúp bạn.
- **[LM Studio](https://lmstudio.ai)** là một ứng dụng có cửa sổ, nơi bạn có thể duyệt các mô hình, thử chúng trong khung trò chuyện và xem chúng chạy nhanh đến đâu. Đây là lựa chọn tốt nếu bạn thích tự so sánh các mô hình.

Cài chương trình bạn thích cho Windows, macOS hoặc Linux, và mở nó một lần.

## Bước 2: Lấy một mô hình

**Với Ollama,** hãy để Alex làm. Trong Alex, mở Cài đặt, rồi **Mô hình trên máy tính của bạn**, và chọn **Dùng mô hình trên máy tính của tôi**. Alex tìm thấy Ollama, liệt kê các mô hình vừa với máy tính của bạn trong **Tải mô hình về**, và hiển thị dung lượng của từng bản tải trước khi bắt đầu. Chọn một mô hình và đợi tải xong.

**Với LM Studio,** tải mô hình bằng chức năng tìm kiếm của chính LM Studio, rồi nạp mô hình đó. Alex liệt kê các mô hình LM Studio đang có.

Dù dùng chương trình nào, hãy bấm **Kiểm tra** bên cạnh một mô hình trong Alex. Bài kiểm tra xem mô hình làm được gì, chẳng hạn trả lời đúng định dạng mà Alex cần, và Alex dùng kết quả để quyết định mô hình có thể đảm nhận những nhiệm vụ nào.

## Bước 3: Để Alex sử dụng

Nếu Alex nằm trên PC chơi game, bạn gần như đã xong. Alex tìm Ollama và LM Studio ở địa chỉ quen thuộc của chúng trên cùng máy tính và đề nghị dùng chương trình nào đang chạy. Sau đó mở **Mô hình AI** trong Cài đặt: các mô hình chạy ở đó được đánh dấu “Trên máy tính của bạn, miễn phí và riêng tư”, và bạn có thể chọn một mô hình cho từng nhiệm vụ, hoặc để Alex chọn.

LM Studio cần thêm một bước: máy chủ cục bộ của LM Studio phải đang chạy. Bật nó trong phần cài đặt dành cho nhà phát triển của LM Studio, như [hướng dẫn máy chủ của LM Studio](https://lmstudio.ai/docs/developer/core/server) giải thích.

## Dùng PC chơi game từ laptop của bạn

Có thể bạn muốn ứng tuyển từ laptop trên ghế sofa trong khi PC chơi game gánh phần nặng. Alex có thể dùng máy chủ mô hình trên một máy tính khác trong mạng gia đình của bạn.

1. **Cho phép máy chủ nhận kết nối từ mạng của bạn.** Mặc định, cả hai chương trình chỉ trả lời chính máy tính chúng đang chạy. Trong LM Studio, bật **Serve on Local Network** trong phần cài đặt máy chủ. Với Ollama, đặt thiết lập `OLLAMA_HOST` thành `0.0.0.0`, như [Câu hỏi thường gặp của Ollama](https://docs.ollama.com/faq) giải thích cho Windows, macOS và Linux, rồi khởi động lại Ollama. Tường lửa của hệ thống có thể hỏi bạn có cho phép việc này không; chỉ cho phép với mạng gia đình riêng tư của bạn.
2. **Tìm địa chỉ của PC chơi game** trong mạng của bạn. Địa chỉ thường trông giống `192.168.1.20`.
3. **Kết nối Alex trên laptop.** Trong Cài đặt, **Mô hình trên máy tính của bạn**, chọn chương trình, rồi nhập địa chỉ kèm cổng của chương trình: `http://192.168.1.20:11434` cho Ollama, hoặc `http://192.168.1.20:1234` cho LM Studio. Chọn **Kết nối**.

Hãy để PC chơi game bật và không ngủ trong khi Alex làm việc. Nếu PC chuyển sang chế độ ngủ, Alex sẽ báo rằng chương trình không trả lời và chờ; hãy đánh thức PC, mở chương trình nếu cần, rồi tiếp tục.

## Điều gì được giữ riêng tư

Khi Alex và mô hình chạy trên cùng một máy tính, CV của bạn và tin tuyển dụng không bao giờ rời khỏi máy đó. Đó là cách thiết lập duy nhất mà Alex gọi là riêng tư.

Khi mô hình chạy trên một máy tính khác, Alex nói rõ điều đó: “Đây là một máy tính khác trong mạng của bạn. CV của bạn và mô tả công việc sẽ được gửi đến máy đó.” Trong mạng gia đình của bạn, máy tính đó là của bạn, nhưng kết nối không được mã hóa, nên chỉ dùng trên mạng bạn tin tưởng, đừng bao giờ dùng trên Wi-Fi công cộng. Alex không bao giờ gửi CV qua internet tới một địa chỉ không có `https://`.

Dù theo cách nào, thông tin liên hệ, địa chỉ và các câu trả lời về cơ hội bình đẳng trong Thông tin của bạn cũng được thay bằng ký hiệu giữ chỗ trước khi bất kỳ mô hình nào thấy yêu cầu, và Alex điền giá trị thật trên máy tính mà Alex đang chạy.

Một điều cần để ý với Ollama: Ollama cũng có các mô hình đám mây, chạy trên máy chủ của Ollama thay vì PC của bạn. Alex đánh dấu chúng là “Chạy trên internet, thông qua chương trình trên máy tính của bạn”, để bạn phân biệt được. Nếu quyền riêng tư là lý do bạn thiết lập PC chơi game, hãy chọn các mô hình không có nhãn đó.

## Dùng thử

Một chiếc PC chơi game nằm không giữa các trận đấu có thể viết lá thư xin việc tiếp theo của bạn miễn phí. [Tải Alex về](/download), cài Ollama hoặc LM Studio, và thử xem. Để biết chính xác Alex gửi gì đi đâu, hãy đọc [trang riêng tư từ thiết kế](/privacy-by-design).
