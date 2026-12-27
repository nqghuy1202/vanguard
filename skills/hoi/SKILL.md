---
name: hoi
description: Hỏi người dùng cho rõ rồi chốt mục tiêu trước khi làm. Dùng khi yêu cầu còn mở (tính năng mới, màn mới, làm lại giao diện, nhiều cách hiểu) hoặc khi người dùng muốn được hỏi kỹ, phản biện một ý tưởng.
---

# Hỏi, chốt mục tiêu

Kết quả của skill này là một khối mục tiêu mà người dùng đã góp quyết định. Chưa có nó thì chưa sửa tệp nào.

## 1. Tự tìm sự thật

Sự thật là việc của bạn, quyết định là việc của người dùng. Đọc code, tài liệu, lịch sử git ở vùng liên quan trước khi hỏi, đủ để mỗi câu hỏi bám vào thứ đang có. Repo có `GLOSSARY.md`, `CONTEXT.md`, ADR hay `DESIGN.md` thì đọc và dùng đúng từ trong đó. Cần quét rộng thì giao một agent chỉ đọc.

Lời người dùng trái với code thì đưa chỗ trái đó thành câu hỏi: "Code đang huỷ cả đơn, bạn lại nói huỷ từng món. Theo bên nào?"

## 2. Hỏi theo vòng

Coi các quyết định như một cây: có quyết định chỉ hỏi được sau khi quyết định khác đã xong. Mỗi vòng hỏi mọi câu đã đủ điều kiện hỏi, câu phụ thuộc thì để vòng sau.

- Có công cụ `AskUserQuestion` thì dùng nó, tối đa 4 câu một vòng, phương án đề xuất đứng đầu kèm lý do. Không có thì viết câu hỏi đánh số, mỗi câu kèm đề xuất để người dùng chỉ cần đáp "ok", rồi dừng chờ.
- Chỉ hỏi câu mà hai cách trả lời dẫn tới hai kết quả khác nhau. Phần còn lại tự chọn và ghi vào mục "Tự chọn".
- Hỏi bằng lời của người dùng và tình huống cụ thể ("khách huỷ sau khi đã giao một nửa thì sao?"), không hỏi tên hàm, thư viện hay giá trị CSS.
- Thường 1–2 vòng là đủ. Người dùng muốn hỏi kỹ hay phản biện thì hỏi tới khi không còn nhánh nào mở.

Những chỗ hay thiếu, chỉ hỏi chỗ chưa rõ: ai dùng và để làm gì; phạm vi, cái gì phải giữ nguyên; tình huống biên và khi lỗi; ai được xem, được sửa; dữ liệu cũ xử lý sao; nhìn vào đâu thì biết là xong.

Việc có giao diện thì hỏi thêm, trong cùng vòng: người dùng làm việc gì trên màn đó, trên máy nào, dữ liệu thật nhiều hay ít, điều gì sẽ khiến màn trông sai dù đẹp. Câu "trông thế nào" khó trả lời bằng lời, nên để bước thiết kế đưa phương án cho xem.

Câu chỉ trả lời được bằng cách chạy thử thì làm bản thử nhỏ, ghi rõ là bản thử, rồi hỏi lại trên bản đó.

## 3. Chốt mục tiêu rồi làm luôn

Viết khối này, ngắn nhất có thể, bỏ dòng trống nội dung:

```
Mục tiêu: <người dùng làm được gì sau việc này>
Xong khi:
- <điều kiểm được> (kiểm bằng: <test, lệnh, màn mở xem>)
Không làm: <phần đã loại>
Đã quyết: <câu trả lời của người dùng>
Tự chọn: <điều bạn chọn thay, người dùng có thể sửa>
```

Câu trả lời của người dùng chính là phê duyệt: viết khối xong thì làm luôn trong lượt đó, không xin duyệt lần nữa. Việc khó đảo ngược (xoá hay đổi dữ liệu thật, đẩy lên production) vẫn cần cho phép riêng.

Việc kéo qua nhiều phiên thì lưu khối này vào tệp kế hoạch của `vanguard:chia`. Giữa chừng mục tiêu đổi thì viết lại khối, đừng sửa ngầm.
