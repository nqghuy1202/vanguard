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

## Một phiên một lát

Hội thoại càng dài thì càng dễ bị nén và càng dễ lệch mục tiêu, nên trạng thái của việc nằm trong tệp, không nằm trong hội thoại.

Ghi bảng lát vào `.vanguard/viec.md` (luật 4), mỗi lát một dòng trong mục `Đã xong` hoặc `Bước kế tiếp`: tên lát, làm được gì, kiểm bằng gì. Phần chưa đủ rõ để chia thì ghi vào mục "Chưa rõ", đừng đoán.

Ở ranh giới giữa hai lát, làm đủ bốn việc theo thứ tự:

1. Chạy test liên quan của lát vừa xong và báo một dòng cách xem.
2. Cập nhật tệp: chuyển lát sang `Đã xong`, ghi quyết định mới kèm lý do vào `Đã chốt`, ghi lát kế tiếp vào `Bước kế tiếp` đủ rõ để một phiên chưa biết gì đọc là làm được.
3. Đề nghị người dùng commit lát vừa xong. Không tự commit.
4. Phiên đã làm xong từ hai lát, hoặc một lát phải đọc và sửa nhiều tệp, thì dừng ở đây: báo ngắn và đề nghị người dùng gõ `/clear` rồi nhắn "làm tiếp". Lát nhỏ thì làm tiếp luôn.

Không dừng và không đề nghị `/clear` ở giữa lát. Xong lát cuối thì xoá tệp.
