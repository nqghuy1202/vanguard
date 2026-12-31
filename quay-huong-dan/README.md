# Quay video hướng dẫn

Bộ máy của agent `quay-huong-dan`: quay thao tác thật trên trình duyệt, thêm bìa nền sáng, khung rọi, phụ đề, số bước và giọng đọc VieNeu-TTS, ra MP4 1920×1080 kèm ảnh bìa.

Thư mục này là mẫu. Agent chép nó ra thư mục làm việc (mặc định `~/Documents/quay-huong-dan`) rồi cài ở đó, vì mô hình giọng và video nặng hơn 1 GB.

## Cần có
Node ≥ 18, Google Chrome, `ffmpeg`, `uv`, `git`.

## Cài (một lần, trong thư mục làm việc)
```
npm install
git clone --depth 1 https://github.com/pnnbao97/VieNeu-TTS
uv sync --project VieNeu-TTS
```

## Chạy
- Chạy thử (không tiếng, bỏ các bước `chiThat`): `node may.cjs kich-ban/<mã>.cjs --thu`
- Quay thật: `node may.cjs kich-ban/<mã>.cjs`
- Kết quả: `ra/<mã>/<mã>.mp4`, `<mã>-bia.png`, `to-kiem.jpg` (tờ khung hình để soát), `loi.png` khi có lỗi

## Tệp
- `may.cjs`: máy quay và ghép. `lop.js`: lớp phủ trong trang. `doc.py`, `giong.py`: đọc lời bằng VieNeu-TTS.
- `kich-ban/thu-may.cjs`: kịch bản ngắn nhất, chỉ xem trang công khai.
- `kich-ban/tcts-dang-bai.cjs`, `tcts-chung.cjs`: kịch bản đầy đủ có đăng nhập, tải tệp, đăng rồi dọn; đường dẫn repo của hệ thống đó lấy từ biến `TCTS_REPO`.
