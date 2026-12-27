---
name: go-loi
description: Tìm đúng nguyên nhân rồi mới sửa lỗi. Dùng khi có lỗi, chạy sai, lúc được lúc không, hoặc chạy chậm mà nguyên nhân chưa hiển nhiên.
---

# Gỡ lỗi

Che mọi bí mật (khoá, token, mật khẩu) trước khi in log hay lệnh. Dữ liệu production chỉ đọc.

## 1. Có một lệnh báo đỏ

Trước khi đoán nguyên nhân, phải có **một lệnh đã chạy** báo đỏ đúng triệu chứng người dùng tả. Lệnh đó cần chạy vài giây, lần nào cũng cho cùng kết quả, và bạn tự chạy được. Thử theo thứ tự: test ở chỗ chạm tới lỗi; gọi API bằng curl; chạy lệnh với dữ liệu mẫu; trình duyệt tự động; phát lại request hay log đã lưu; `git bisect` khi biết lúc nào còn đúng.

Lỗi lúc có lúc không thì tăng tỉ lệ xảy ra: lặp nhiều lần, chạy đồng thời, chèn độ trễ. Không dựng được lệnh thì dừng, nói đã thử gì và xin đúng thứ còn thiếu (môi trường, tệp log, video).

Lỗi mà thông báo chỉ thẳng một dòng sai hiển nhiên thì vẫn chạy lại cho thấy đỏ, rồi sang bước 4.

## 2. Thu nhỏ

Bỏ dần từng dữ liệu, bước, cấu hình, mỗi lần một thứ, chạy lại sau mỗi lần. Dừng khi bỏ thêm thứ nào cũng làm lỗi biến mất.

## 3. Giả thuyết và phép thử

Viết 3–5 nguyên nhân có thể, xếp theo khả năng. Mỗi cái kèm dự đoán kiểm được: "nếu do X thì đổi Y lỗi sẽ hết". Cho người dùng thấy danh sách nhưng không dừng chờ. Mỗi phép thử chỉ đổi một thứ. Log tạm gắn chung một nhãn, vd `[DEBUG-a4f2]`. Lỗi chậm thì đo mốc trước, rồi mới khoanh vùng.

## 4. Sửa

Biến trường hợp thu nhỏ thành test, thấy đỏ, sửa ở gốc, thấy xanh, rồi chạy lại lệnh ở bước 1 với tình huống ban đầu. Không có chỗ nào đặt được test tái hiện đúng lỗi thì nói rõ điều đó, đừng viết test cho có.

Tìm nơi khác có cùng nguyên nhân: nằm trong triệu chứng đã báo thì sửa, ngoài thì ghi lại để báo cuối. Xoá hết log tạm bằng cách tìm nhãn. Báo nguyên nhân thật trong một câu.
