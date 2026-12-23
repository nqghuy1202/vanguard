# vanguard

Plugin Claude Code giữ AI đúng mục tiêu khi bạn prompt bình thường. Không có lệnh phải nhớ, không có bước phải theo.

## Gồm những gì

- `luat.md`: 9 luật ngắn, tự nạp khi mở phiên mới, sau `/clear` và sau khi hội thoại bị nén.
- `agents/soi.md`: reviewer chỉ đọc, AI gọi một lần ở cuối khi việc lớn hoặc rủi ro.

Các luật là lời dặn, không phải khoá cứng: AI vẫn có thể bỏ sót. Điều gì bắt buộc tuyệt đối thì đặt vào hook của repo.

## Cài

```sh
claude plugin marketplace add ~/Documents/vanguard
claude plugin install vanguard@vanguard
```

Mở phiên mới để luật có hiệu lực. Tạm tắt: `claude plugin disable vanguard@vanguard`.

## Thử trên 3 việc thật

| Việc | Phút tới khi có thứ để xem | Số lần phải nhắc sửa | Thay đổi ngoài mục tiêu | Lỗi thấy sau khi báo xong |
|---|---|---|---|---|
| 1 | | | | |
| 2 | | | | |
| 3 | | | | |

Không hơn prompt thường thì gỡ, không vá thêm luật. Muốn thêm một luật thì bỏ hoặc gộp một luật cũ.
