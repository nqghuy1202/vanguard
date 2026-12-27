---
name: chia
description: Chia việc lớn thành các lát chạy được, xếp thứ tự và quyết định phần nào làm song song. Dùng khi việc có từ 3 phần, dài hơn một phiên, hoặc người dùng nhờ lập kế hoạch.
---

# Chia việc

Cần khối mục tiêu trước. Chưa có thì gọi `vanguard:hoi`.

## Cắt lát

Mỗi lát là một đường mỏng đi hết các lớp (dữ liệu, xử lý, giao diện, test), chạy và xem được riêng. Cắt theo việc người dùng làm được, không cắt theo lớp: "tạo đơn với một món" là một lát, "viết xong bảng dữ liệu" thì không.

- Lát đầu tiên chọn phần rủi ro nhất hoặc phần cho người dùng thấy sớm nhất.
- Cần dọn code để việc chính dễ hơn thì dọn trước, thành lát riêng, không đổi hành vi.
- Đổi một thứ dùng khắp nơi (tên cột, kiểu chung) thì không cắt dọc được: thêm dạng mới cạnh dạng cũ, chuyển dần từng nhóm nơi gọi, cuối cùng xoá dạng cũ. Sau mỗi bước code vẫn xanh.

Trình bày một bảng: lát, làm được gì, phải chờ lát nào, kiểm bằng gì. Đưa bảng rồi làm luôn; chỉ chờ duyệt khi người dùng nhờ lập kế hoạch để xem trước.

## Làm tuần tự hay song song

Mặc định phiên chính làm tuần tự. Giao agent song song khi đủ cả ba điều:

1. có ít nhất hai lát không chờ nhau, mỗi lát đủ lớn để bù công giao việc;
2. hai lát không sửa chung tệp;
3. phần dùng chung (kiểu dữ liệu, chữ ký hàm, API) đã viết xong trong code.

Lời giao cho mỗi agent gồm: mục tiêu của lát, điều kiện xong, tệp được sửa, tệp chung chỉ được đọc, lệnh test liên quan, và đường dẫn tài liệu cần đọc. Dặn gọi `vanguard:code` khi viết logic, không commit, không chạy lệnh git làm đổi cây làm việc.

Chạy chung một cây làm việc khi các tệp tách rời. Dùng worktree riêng khi repo đã quen làm vậy hoặc người dùng cho commit, vì worktree không thấy thay đổi chưa commit. Trong lúc agent chạy, phiên chính làm lát khác, không làm lại lát đã giao. Nhận về thì tự đọc diff và chạy test liên quan, từng lát một.

## Việc dài hơn một phiên

Lưu khối mục tiêu và bảng lát vào nơi repo vẫn để kế hoạch; chưa có thì `.scratch/<tên-việc>/ke-hoach.md`. Sau mỗi lát, cập nhật trạng thái, quyết định mới và lý do, để phiên sau đọc một tệp là làm tiếp được. Phần chưa đủ rõ để chia thì ghi vào mục "Chưa rõ", đừng đoán.

Nên dừng hay sang phiên mới ở ranh giới giữa hai lát, không ở giữa lát.
