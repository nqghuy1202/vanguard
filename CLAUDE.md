# CLAUDE.md — vanguard (plugin Claude Code + bộ ai-simple)

> Repo này chứa HAI thứ sống chung:
> 1. **Plugin vanguard** — thứ Claude Code nạp khi cài plugin: luật ngắn đầu phiên, năm skill làm việc, một reviewer chỉ đọc, một agent chê giao diện, một agent cài CI/CD, một agent quay video hướng dẫn, hook giữ mục tiêu và giữ context gọn.
> 2. **Bộ ai-simple** — phương pháp + máy thực thi được gộp vào đây: 15 nguyên tắc, năm skill nghiệp vụ, CLI `ai-simple`, hook template cài xuống project tiêu thụ.
>
> Sản phẩm là PHƯƠNG PHÁP + MÁY THỰC THI — không phải app. Project tiêu thụ thật: <repo tiêu thụ>.

## Tech Stack
- Plugin: Markdown + POSIX sh (`hooks/*.sh`), khai trong `.claude-plugin/plugin.json` và `hooks/hooks.json`
- CLI: Node ≥ 18, zero-dependency (`bin/ai-simple.js`); gói npm vẫn tên `ai-simple`
- Gate/verify: POSIX sh (chạy qua Git Bash trên Windows) — `templates/pre-commit.hook.template`, `skills/*/**.sh`
- Docs: Markdown tiếng Việt

## Cấu trúc
```
vanguard/
├── .claude-plugin/         plugin.json (phiên bản plugin) + marketplace.json
├── luat.md                 luật vanguard, hook nạp vào đầu mỗi phiên — mỗi byte ở đây là context của MỌI phiên
├── hooks/                  hooks.json · nap.sh (nạp luật + .vanguard/viec.md) · gon.sh (bọc lệnh in nhiều)
├── agents/                 soi.md (reviewer chỉ đọc) · che.md (chê giao diện) · cicd.md (cài CI/CD cho dự án) · quay-huong-dan.md (quay video hướng dẫn)
├── che/                    chup.cjs: máy chụp ba khổ và đo màn thật cho agent che
├── cicd/                   mẫu mà agent cicd điền: vercel.yml, docker.yml, deploy.sh, compose.yaml
├── quay-huong-dan/         bộ máy mà agent quay-huong-dan chép ra thư mục làm việc: may.cjs, lop.js, doc.py, kich-ban/ mẫu
├── skills/                 bộ vanguard: hoi, chia, code, go-loi, giao-dien
│                           bộ ai-simple: ai-simple-product-dev (foundation), ba-flow-logic, ui-design-logic, ui-ux-triage, security-logic
├── bin/ai-simple.js        CLI: init/doctor/self-test/update/parallel...
├── lib/                    module của CLI
├── methodology/01..15      15 nguyên tắc (nguồn lý lẽ — không phải nơi cất luật load-bearing)
├── templates/              thứ `init` cài vào project tiêu thụ (hook, CLAUDE.md, router, vai agent...)
├── scripts/                gate: dogfood-gate, ship-gate, stranger-path, doc-health, rule-enforcer
├── docs/                   adr/, scoring.md
├── README.md               README của plugin vanguard
└── README.ai-simple.md     README của bộ ai-simple
```

## Hai bộ skill trong một thư mục
- `system-manifest.json` → `vanguardSkills` liệt kê skill của plugin. Mọi thư mục còn lại trong `skills/` là skill ai-simple.
- Skill ai-simple: tính vào số bản sắc, phải có `agents/openai.yaml` (gate skills-yaml), được `init`/`update` cài xuống project bằng junction.
- Skill vanguard: plugin tự nạp, KHÔNG cài xuống project, không qua gate skills-yaml. Thêm skill vanguard mới → thêm tên vào `vanguardSkills` CÙNG COMMIT (thiếu thì identity-manifest đỏ).
- Chỗ duy nhất phân biệt hai bộ là hàm `aiSimpleSkills()` trong `bin/ai-simple.js` — cần liệt kê skill ai-simple thì gọi nó, đừng tự `readdir`.

## Riêng phần plugin vanguard
- Sửa `luat.md`, `hooks/`, `agents/`, `che/`, `cicd/`, `quay-huong-dan/` hoặc skill vanguard → nâng `version` trong `.claude-plugin/plugin.json` cùng commit. Bản đang cài là bản sao trong cache: phải `claude plugin update vanguard@vanguard` rồi mở phiên mới mới thấy thay đổi.
- `luat.md` giữ 9 luật: thêm ý mới thì gộp vào luật cũ hoặc bỏ một luật, không thêm luật thứ 10.
- `hooks/nap.sh` và `hooks/gon.sh` chưa có test tự động — sửa thì chạy tay các ca: có/không có `.vanguard/viec.md`, tệp quá 4000 byte, lệnh xanh, lệnh đỏ (giữ mã thoát).
- `cicd/deploy.sh` cũng chưa có test tự động — sửa thì chạy tay với Docker: bản đầu, bản tốt, bản lỗi (phải tự về bản cũ), `lui`. Hai tệp `.yml` có chung job `kiem` và `migration`: sửa một bên thì sửa bên kia, rồi chạy actionlint.
- `che/chup.cjs` chưa có test tự động — sửa thì chạy tay: một tệp HTML tĩnh, một trang trống, thiếu tham số, tệp không tồn tại (hai ca cuối thoát mã 2).
- Skill vanguard viết lại ý từ nguồn ngoài (bảng nguồn ở README.md) — cùng luật "chỉ nội hoá ý tưởng" bên dưới.

## Quy tắc viết code (nguyên tắc 15)
1. **Leo thang trước khi viết**, dừng ở bậc đầu tiên đủ dùng: (1) việc này có cần tồn tại không — không có dòng nào trong spec đòi thì bỏ · (2) repo đã có helper/type/pattern chưa · (3) thư viện chuẩn của ngôn ngữ · (4) nền tảng có sẵn (HTML/CSS/ràng buộc DB) — trừ các component đã chốt trong [STACK], chúng thắng bậc 4 · (5) dependency ĐÃ CÀI, cấm thêm dep mới cho việc vài dòng · (6) gói 1 dòng · (7) code tối thiểu chạy được. Không interface cho 1 implementation, không factory cho 1 sản phẩm, không wrapper chỉ để gọi tiếp; "để mở rộng sau" không phải lý do. Leo thang SAU khi đã đọc code bị chạm và lần đúng luồng thật.
2. Bậc 1 chỉ áp cho thứ AI tự nghĩ ra thêm. CẤM dùng nó để cắt thứ ba-spec/AC/design-spec đã ghi — đó là định nghĩa duy nhất của "được yêu cầu tường minh".
3. Sửa bug = sửa gốc: grep MỌI nơi gọi hàm đó trước, đặt guard ở hàm dùng chung, không vá từng caller. Trước khi thêm một hàm export mới: grep tên nó và grep việc nó làm — trùng nghĩa thì dùng lại hoặc gộp.
4. **KHÔNG cắt, dù thang bảo gì**: validate input ở ranh giới tin cậy · error handling chống mất dữ liệu · biện pháp bảo mật · ĐỦ MA TRẬN TRẠNG THÁI TRONG CODE (chưa login / role / trống / đang tải / lỗi / dữ liệu cực đoan) · touch target 44/48 · contrast 4.5:1 + dark mode · focus ring không bị huỷ trắng · hover không phải đường duy nhất · action → expectation (tạo xong thấy cái vừa tạo, xoá xong có Undo).
5. Gặp hành vi chưa có trong spec: CẤM bỏ qua im lặng. Trạng thái thuộc ma trận mục 4 → làm mặc định an toàn nhất + ghi `## Assumptions` + bổ sung 1 dòng vào spec CÙNG COMMIT; hành vi nghiệp vụ → handoff ngược BA; HOW-nhìn → handoff design.
6. Vùng miễn test giữ đúng 3 ca của nguyên tắc 04 (pure UI tweak / config-only / doc-only). "Sửa 1 dòng nên khỏi test" KHÔNG phải một ca.
7. Cắt góc có trần biết trước → để lại `// nợ: <trần là gì>, <điều kiện nâng cấp>`. Thiếu vế thứ hai thì nợ sẽ mục. **Cấm comment biện minh** (v1.42.0): không viết chú thích giải thích vì sao được lách cách làm đúng ("tạm dùng X vì…", "bỏ kiểm vì…") — comment không ép được ai và thành mẫu cho agent sau chép; khó làm đúng thì dừng, báo trạm trên, hoặc ghi `// nợ:` đủ hai vế. User sửa một lỗi lặp lại được → ưu tiên luật lint/test/script chặn nó, văn xuôi trong bộ nhớ là bậc cuối (giao thức `docs/agent-memory/README.md`).
8. Riêng phần ai-simple: mọi script gate mới PHẢI có `--self-test`. **Auto-discover chỉ áp cho `skills/*/*-verify.sh|*-lane.sh`** — script trong `scripts/` phải được THÊM TAY vào mảng `jobs` của `cmdSelfTest` (audit độc lập 2026-08-16 bắt lỗi over-claim "auto-discover" ở đây; 4 script gate hiện chạy qua `npm run gates` chứ không qua `npm test`). Sửa `templates/pre-commit.hook.template` thì `.githooks/pre-commit` đồng bộ CÙNG COMMIT (dogfood-gate so nội dung sau khi bỏ version-stamp); văn bản load-bearing ship xuống project (`templates/*.command.md.template`) sửa thì bản cài `.claude/commands/*.md` đồng bộ CÙNG COMMIT + `update` tự refresh. Số bản sắc (15 nguyên tắc / 6 lớp / 5-skill) chỉ đổi kèm identity-manifest guard trong `bin/ai-simple.js` + `system-manifest.json`.

## Commit convention
```
<type>: <subject tiếng Việt, present tense>   — types: feat, fix, refactor, test, docs, chore
Thân commit ghi rõ hội đồng/án lệ nếu quyết định đến từ đó.
```

## Risk tiers (nguyên tắc 06)
- 🟢 GREEN (reversible bằng git: code/doc/test/template): đi thẳng, không hỏi
- 🟡 YELLOW (đổi hành vi gate — có thể chặn oan project tiêu thụ): tự làm + fixture chống-oan + ghi `## Assumptions`
- 🔴 RED (đổi format spec/frontmatter mà project tiêu thụ đã dùng, xoá gate đang chạy, đổi số bản sắc): đúng 1 câu confirm gộp

## KHÔNG ĐƯỢC phép
- Hardcode secret / API key (secret-scan của chính hook sẽ chặn — fixture secret phải lắp lúc chạy)
- Thêm gate mà không có fixture chống-BLOCK-oan (bài học: design-verify từng BLOCK oan chính dogfood)
- Copy nội dung từ skill/tool ngoài (Hallmark/Impeccable/Ponytail...) — chỉ nội hoá Ý TƯỞNG, viết lại, ghi nguồn + người ép (xem NOTICE.md + `scripts/rule-enforcer-gate.js`)
- WARN kéo `FAIL=1` trong hook (WARN là WARN)
- Đổi luật trong skills/ mà không sync evals + references trỏ chéo

## BẮT BUỘC phải
- `npm test` + `node scripts/dogfood-gate.js` xanh trước khi coi là xong
- Sửa gate → chạy thử trên project tiêu thụ thật (dự án A) trước khi land
- Luật mới trong skills/ mang nhãn [INV]/[DEF]/[STACK] + dòng "ép bởi <enforcer>"

## Bảo trì — self-optimization (nguyên tắc 12 v2)
| Trigger | Việc | Ai |
|---|---|---|
| Mỗi commit | hook: covers-sync, secret-scan, encoding, budget | Máy |
| Mỗi PR | `npm run gates` (self-test + dogfood + ship + rule-enforcer) | Máy/CI |
| Quý | `/audit` ở project tiêu thụ; so NOTICE.md với HEAD các nguồn (1 dòng kết luận) | AI + user duyệt |

## Quick commands
```bash
npm run test:fast              # tier NHANH cho vòng lặp sửa-chạy (bỏ hook self-test + mutation full)
npm test                       # FULL — bắt buộc trước khi land (hook, report, verify/lane, identity, mutation)
npm run gates                  # test + ship + dogfood + rule-enforcer (đúng thứ CI chạy)
node scripts/dogfood-gate.js   # hook tự cài + template đồng bộ + docs không over-claim
node scripts/ship-gate.js      # require-coverage + link-check trên tarball
node bin/ai-simple.js doctor   # sức khoẻ setup (chạy được ở cả đây lẫn project tiêu thụ)
```

## Memory (cross-session preferences)
- Trả lời user bằng tiếng Việt; văn bản repo bằng tiếng Việt
- Mọi claim về hành vi công cụ ngoài phải đo bằng máy trước khi ghi vào docs (án lệ hội đồng 2026-08-13/14)

## Context window management
- File này < 6000 tokens; chi tiết ở methodology/ + skills/, tham chiếu thay vì paste

---

**Last Updated**: 2026-12-29
