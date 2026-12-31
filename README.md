# vanguard

Plugin Claude Code cho việc sửa code khi bạn prompt bình thường: **hỏi cho rõ → chốt mục tiêu → làm → kiểm**. Không có lệnh phải nhớ.

## Chạy thế nào

| Bạn giao | Vanguard làm |
|---|---|
| Việc rõ ("đổi nhãn X thành Y") | Nêu mục tiêu 1–3 dòng rồi làm luôn |
| Việc còn mở ("thêm chức năng huỷ đơn") | Đọc code, hỏi một vài câu kèm đề xuất, chốt mục tiêu theo câu trả lời, rồi làm luôn |
| Nói thêm "cứ làm, khỏi hỏi" | Tự chọn, ghi lại điều đã tự chọn |

## Gồm những gì

- `luat.md`: 9 luật ngắn, tự nạp khi mở phiên mới, sau `/clear` và sau khi hội thoại bị nén.
- `hooks/nap.sh`: nạp `luat.md`, rồi nạp lại việc đang làm dở nếu repo có `.vanguard/viec.md` (mục tiêu, xong khi, điều đã chốt, phần đã xong, bước kế tiếp). AI tự ghi tệp này cho việc dài. Nhờ vậy khi hội thoại đầy, bạn gõ `/clear` và AI làm tiếp từ tệp, không cần chờ nén. Tệp chỉ nạp tối đa 4000 byte.
- `hooks/gon.sh`: lệnh bọc cho test, build, lint. Ghi toàn bộ đầu ra vào tệp log, chỉ in 5 dòng cuối khi xanh, còn khi đỏ thì in tối đa 20 dòng có lỗi và 30 dòng cuối, giữ nguyên mã thoát. AI được dặn dùng nó để đầu ra công cụ không làm đầy hội thoại. Bạn cũng chạy tay được: `sh hooks/gon.sh npm test`.
- `skills/`: năm skill, AI tự nạp khi cần. Bạn cũng gọi tay được.
  - `/vanguard:hoi`: hỏi theo vòng, chốt mục tiêu
  - `/vanguard:chia`: chia việc lớn thành lát chạy được, quyết định làm song song, mỗi phiên một lát: xong lát thì cập nhật tệp trạng thái và sang phiên sạch
  - `/vanguard:code`: test đỏ rồi xanh, chỗ đặt test, module gọn
  - `/vanguard:go-loi`: có lệnh báo đỏ rồi mới đoán nguyên nhân
  - `/vanguard:giao-dien`: phân vai cho bốn skill thiết kế
- `agents/soi.md`: reviewer chỉ đọc, AI gọi một lần ở cuối khi việc lớn hoặc rủi ro.
- `agents/che.md`: người chê giao diện. Mở màn thật, chụp ở 390, 768, 1280, đo rồi trả tối đa 10 phát hiện theo ba mức Chặn, Vướng, Xấu, mỗi cái có chỗ, người dùng mất gì và hướng sửa. Skill `giao-dien` tự gọi sau khi dựng màn mới; gọi tay bằng câu thường: "chê màn X giúp tôi". Chỉ chê, không sửa code.
- `che/chup.cjs`: máy chụp và đo của agent trên (cỡ chữ, màu, tương phản, chỗ chạm, tràn ngang, lượng chữ). Cần `playwright-core`; chưa có thì `npm i --prefix ~/.cache/vanguard-che playwright-core`. Chạy tay được: `node che/chup.cjs <url hoặc tệp.html>`.
- `agents/cicd.md`: cài CI/CD cho một thư mục dự án: push `main` là kiểm rồi lên bản thật (Vercel, Docker trên máy chủ riêng, Render). Gọi bằng câu thường: "setup CI/CD cho thư mục X". Agent chỉ viết tệp trong repo; push, đặt khoá và bật công tắc `TU_DEPLOY` chờ bạn cho phép.
- `cicd/`: mẫu workflow, `deploy.sh` và `compose.yaml` mà agent trên điền vào dự án.
- `agents/quay-huong-dan.md`: quay video hướng dẫn sử dụng một hệ thống web: tự thao tác trên trình duyệt, thêm bìa, khung rọi, phụ đề, giọng đọc VieNeu-TTS. Gọi bằng câu thường: "quay video hướng dẫn đăng bài cho hệ thống X". Bước ghi dữ liệu thật phải được người dùng cho phép.
- `quay-huong-dan/`: bộ máy và kịch bản mẫu mà agent trên chép ra thư mục làm việc.

Các luật là lời dặn, không phải khoá cứng: AI vẫn có thể bỏ sót. Điều gì bắt buộc tuyệt đối thì đặt vào hook của repo.

## Cài

```sh
claude plugin marketplace add ~/Documents/vanguard
claude plugin install vanguard@vanguard
```

Mở phiên mới để có hiệu lực. Tạm tắt: `claude plugin disable vanguard@vanguard`.

Skill `giao-dien` cần bốn skill thiết kế; thiếu cái nào thì vẫn chạy bằng các cái còn lại:

```sh
npx impeccable install --providers=claude --scope=global
npx skills add nextlevelbuilder/ui-ux-pro-max-skill -g
npx skills add dickwu/apple-design-skill -g
npm i -g @astryxdesign/cli
```

Trong repo dùng [ai-simple](https://github.com/Long-Forfun/ai-simple-framework-for-coding), `giao-dien` nhường quyền cho skill `ui-design-logic` của ai-simple: design-spec và cổng kiểm của ai-simple thắng, bốn skill trên chỉ được dùng cho màn landing (`marketing-public`), không dùng cho màn sản phẩm.

## Lấy ý từ đâu

Các skill được viết lại ngắn bằng tiếng Việt, dựa trên [mattpocock/skills](https://github.com/mattpocock/skills) (MIT, © 2026 Matt Pocock), bản `688f28b`.

| Vanguard | Nguồn | Khác bản gốc |
|---|---|---|
| `hoi` | grilling, domain-modeling, to-spec | Chỉ hỏi câu làm đổi kết quả; khối mục tiêu ngắn thay cho spec dài; trả lời xong là làm |
| `chia` | to-tickets, implement-spec, wayfinder | Không cần issue tracker; mặc định tuần tự, chỉ song song khi các lát tách rời |
| `code` | tdd, codebase-design | Tự chọn chỗ đặt test thay vì hỏi duyệt từng chỗ |
| `go-loi` | diagnosing-bugs | Rút còn bốn bước |
| `giao-dien` | prototype (phần UI), impeccable `shape` | Thêm phân vai cho bốn skill thiết kế |
| `soi` | code-review | Một agent, tách hai nhóm Mục tiêu và Code |
| `che` | phép thử năm giây, phép nheo mắt, 10 heuristic của Nielsen, WCAG 2.2 | Chê trên ảnh và số đo của màn thật, không chê từ code; mỗi phát hiện phải nêu người dùng mất gì |
| Cách viết các tệp này | writing-for-agents | |

Không lấy: triage, setup, handoff, wizard, software-factory, teach và nhóm skill viết lách.

## Thử trên 3 việc thật

| Việc | Phút tới khi có thứ để xem | Số lần phải nhắc sửa | Thay đổi ngoài mục tiêu | Lỗi thấy sau khi báo xong |
|---|---|---|---|---|
| 1 | | | | |
| 2 | | | | |
| 3 | | | | |

Không hơn prompt thường thì gỡ, không vá thêm luật. Muốn thêm một luật thì bỏ hoặc gộp một luật cũ.
