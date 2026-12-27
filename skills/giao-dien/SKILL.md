---
name: giao-dien
description: Điều phối impeccable, ui-ux-pro-max, apple-design và astryx khi thiết kế hoặc sửa giao diện. Dùng khi tạo màn mới, làm lại màn cũ, chỉnh bố cục, màu, chữ, chuyển động, hoặc bản điện thoại.
---

# Giao diện

Bốn skill thiết kế có chỗ chỉ dẫn ngược nhau, nên mỗi cái giữ một vai. Khi mâu thuẫn, thứ tự thắng là: lời người dùng, `DESIGN.md` và giao diện đang có của repo, impeccable, rồi tới các skill còn lại.

| Vai | Skill | Dùng khi |
|---|---|---|
| Dẫn hướng thiết kế và kiểm cuối | `impeccable` | mọi việc giao diện |
| Thành phần, khung màn, token | `astryx` | repo đã dùng `@astryxdesign/*`, hoặc dự án React mới chưa có thư viện giao diện |
| Tra cứu: màu, cặp chữ, biểu đồ, quy tắc UX | `ui-ux-pro-max` | còn thiếu một dữ kiện cụ thể |
| Chuẩn chạm, điều hướng, chữ, chuyển động | `apple-design` | điện thoại, máy tính bảng, app iOS/macOS, hoặc người dùng muốn kiểu Apple |

Repo đang dùng thư viện khác thì giữ thư viện đó, không thêm astryx. Skill nào không có trong phiên thì báo một dòng, làm tiếp bằng các skill còn lại; cách cài nằm trong README của vanguard.

## Việc nhỏ

Sửa một chỗ trên màn đang có: chỉ nạp `impeccable`, theo phần sửa nhỏ của nó, giữ nguyên phong cách, xem lại màn thật. Dừng ở đây.

## Màn mới hoặc làm lại

1. **Hỏi một lần.** Impeccable cũng có vòng hỏi riêng. Đọc nó trước, gộp câu của nó vào vòng hỏi của `vanguard:hoi`, rồi dùng lại câu trả lời; đã trả lời thì không hỏi lại.
2. **Chọn hướng.** Theo luồng `shape` hoặc màn mới của impeccable. Hướng nhìn còn mở thì cho người dùng xem 2–3 phương án khác nhau về bố cục, đặt trong khung thật của app với dữ liệu giống thật; khác mỗi màu thì chưa phải phương án. Repo đã có phong cách thì theo phong cách đó, chỉ mở phần bố cục.
3. **Tra cái còn thiếu.** `ui-ux-pro-max`: 1–3 lượt tìm hẹp, mỗi lượt một ý, bỏ kết quả lạc đề. Kết quả là gợi ý, không thay hướng đã chọn. `search.py` nằm trong thư mục của skill đó.
4. **Dựng.** Có astryx thì bắt đầu từ `astryx build "<ý>"` và khung mẫu, đọc `astryx component <Tên>` trước khi dùng. Astryx lo thành phần và token, impeccable lo thứ bậc và bố cục. Làm đủ trạng thái: đang tải, trống, lỗi, dữ liệu dài, không có quyền.
5. **Bản điện thoại** thiết kế riêng cho ngón tay và màn hẹp, không chỉ co bản máy tính lại. Người dùng có nhắc điện thoại hay máy tính bảng thì nạp `apple-design` trước khi dựng, chỉ đọc các trang hợp với thứ có trên màn.

## Kiểm

Mở màn thật và chụp ở khoảng 390, 768 và 1280 px, cả nền tối nếu app có. Tự nhìn ảnh: tràn chữ, lệch hàng, chỗ chạm nhỏ, tương phản, trạng thái trống và lỗi. Với màn mới, chạy bước kiểm cuối của impeccable một lần, gộp các lỗi lại sửa một lượt, chụp lại chỗ đã sửa. Không mở được màn thì nói rõ là chưa xem thật.
