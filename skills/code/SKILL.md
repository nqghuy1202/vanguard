---
name: code
description: Cách viết code và test của vanguard, gồm vòng test đỏ rồi xanh, chọn chỗ đặt test, thiết kế module gọn. Dùng khi thêm hoặc đổi hành vi, kể cả việc nhỏ như một nút, một hàm, một API, hoặc khi tái cấu trúc.
---

# Viết code

## Trước khi viết

Tìm trong repo thứ đã làm việc tương tự: dùng lại hàm, kiểu, cách xử lý lỗi, cách viết test đang có. Repo thắng sở thích của bạn.

Chọn **chỗ đặt test**: mặt ngoài cao nhất mà từ đó quan sát được hành vi (hàm công khai, API, màn hình). Ưu tiên chỗ repo đã có test, càng ít chỗ càng tốt. Repo không có hạ tầng test thì kiểm bằng lệnh hoặc chạy thật và nói rõ như vậy; dựng hạ tầng test là việc ngoài mục tiêu.

## Vòng làm

Mỗi vòng một hành vi:

1. Viết một test cho hành vi đó, chạy, thấy nó đỏ đúng lý do.
2. Viết lượng code vừa đủ để xanh.
3. Chạy test liên quan và kiểm kiểu, rồi sang hành vi tiếp theo.

Viết hết test rồi mới viết code sẽ cho ra test của hành vi tưởng tượng. Dọn code để sau khi xanh, ở lượt đọc lại cuối. Việc thuần giao diện, cấu hình, đổi chữ thì kiểm bằng mắt hoặc lệnh, không cần vòng này.

## Test đáng giữ

- Tên test đọc như một câu mô tả: "khách huỷ đơn đã giao một phần thì chỉ hoàn phần chưa giao".
- Giá trị mong đợi lấy từ nguồn độc lập (ví dụ tính tay, yêu cầu), không tính lại theo cách code tính.
- Chỉ giả lập thứ nằm ngoài hệ thống: dịch vụ ngoài, thời gian, ngẫu nhiên. Bản giả phải trả đúng dạng dữ liệu thật. Cơ sở dữ liệu thì ưu tiên bản test.
- Đổi cấu trúc bên trong mà test vỡ dù hành vi giữ nguyên thì test đang đặt sai chỗ.

## Hình dạng code

- Module **sâu**: nhiều việc sau một mặt ngoài nhỏ. Thử tưởng tượng xoá nó đi: sự phức tạp biến mất thì nó thừa, dồn sang nhiều nơi gọi thì nó đáng giữ.
- Nhận phụ thuộc từ ngoài vào, trả kết quả thay vì âm thầm đổi trạng thái.
- Chỉ tách lớp trừu tượng khi đã có hai cách dùng thật. Không thêm tham số, tuỳ chọn cho nhu cầu chưa có.
- Mặt ngoài của một module quan trọng còn nhiều hướng thì phác hai cách khác hẳn nhau, chọn cách nơi gọi phải biết ít hơn.
