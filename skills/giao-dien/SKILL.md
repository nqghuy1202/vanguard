---
name: giao-dien
description: Điều phối impeccable, ui-ux-pro-max, apple-design và astryx khi thiết kế hoặc sửa giao diện. Dùng khi tạo màn mới, làm lại màn cũ, chỉnh bố cục, màu, chữ, chuyển động, hoặc bản điện thoại. Repo dùng ai-simple thì nhường quyền cho ui-design-logic.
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

Repo dùng ai-simple thì đọc mục ngay dưới trước; các mục sau chỉ áp dụng trong phạm vi mục đó cho phép.

## Repo dùng ai-simple

Nhận biết: `.githooks/pre-commit` có dòng `ai-simple-version`, hoặc có `docs/app-map/*design-spec*.md`. Ở repo đó skill `ui-design-logic` dẫn việc thay cho impeccable, và thứ tự thắng là: lời người dùng, design-spec (cả mục Sổ đã chốt) và giao diện đang có, luật của `ui-design-logic`, rồi mới tới bốn skill ở bảng trên.

1. **Nạp `ui-design-logic` trước** và đi theo pipeline của nó. Việc là lỗi trên app đang chạy thì nạp `ui-ux-triage`. Không thấy hai skill này trong phiên thì báo một dòng và đọc `SKILL.md` trong thư mục skill: `.claude/skills/ui-design-logic/` của repo, không có thì `~/.claude/skills/ui-design-logic/`.
2. **Xem cột Type của màn** trong screen map của design-spec; không khai thì coi là `product`.
   - `product`, `read`: không nạp skill nào ở bảng trên, kể cả khi người dùng nói "làm cho đẹp". Dựng và soát bằng `ui-design-logic`.
   - `marketing-public`: `ui-design-logic` quyết có màn nào, mỗi màn chứa gì; bốn skill ở bảng trên chỉ lo phần nhìn, theo đúng vai. Xong thì ghi mục "Ngôn ngữ hình" của màn đó vào design-spec, kèm commit của skill ngoài đã dùng.
3. **Skill ngoài chỉ gợi ý.** Chúng không đặt bộ token riêng, không hỏi lại điều ba-spec hay design-spec đã trả lời. Đổi token chung của app phải hỏi người dùng trước.
4. **Không cài hay cập nhật skill ngoài** khi người dùng chưa cho phép đúng lần đó. Chạy impeccable thì đặt `IMPECCABLE_NO_TELEMETRY=1` và không bật chế độ auto.
5. **Giữ các điểm dừng của ai-simple.** Chưa có design-spec thì chưa viết code giao diện. Việc có giao diện phải có bản xin duyệt HTML được chủ duyệt rồi mới dựng. Commit bị hook chặn thì sửa cho qua, không dùng `--no-verify`.
6. **Kiểm theo ai-simple** thay cho mục Kiểm bên dưới: chụp ở 1440, 768, 375 và soi thêm 320; chạy `design-verify.sh` trong thư mục skill đó. Bước kiểm cuối của impeccable chỉ chạy cho màn `marketing-public`.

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

Màn mới hoặc làm lại, sau khi đã tự kiểm: gọi agent `vanguard:che` một lần. Đưa nó địa chỉ màn, người dùng của màn, việc chính của họ và gốc repo; không đưa lý do thiết kế của mình. Tự xét từng phát hiện, sửa cái đúng từ mức nặng xuống, chụp lại. Kết luận là "Làm lại bố cục" thì sửa xong gọi chê lại đúng một lần, kèm báo cáo cũ. Phát hiện không sửa thì nêu lý do ở báo cáo cuối.
