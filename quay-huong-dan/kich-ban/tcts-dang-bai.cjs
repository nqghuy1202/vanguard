// Hướng dẫn đăng bài trên Trang thông tin điện tử Cục Thủy sản và Kiểm ngư (bản Vercel).
// Quay thật thì CÓ đăng một bài thử lên trang công khai rồi gỡ ngay ở donDep; ảnh thử nằm lại trong Thư viện.
// Tài khoản: `admin` (đủ quyền soạn và duyệt nên có nút Đăng bài), mật khẩu đọc từ .env.test.local của repo, không in ra.
const fs = require("fs"), path = require("path"), { execFileSync } = require("child_process");
const { quetCho, REPO } = require("./tcts-chung.cjs");
const G = "https://tongcucthuysan.vercel.app";
const TIEU_DE = "Bài đăng thử: Nuôi biển bằng lồng nhựa HDPE";
const TOM_TAT = "Bài đăng thử để hướng dẫn cách soạn và đăng bài trên trang.";
const TAM = path.join(__dirname, "..", "ra", "tam-tcts"); fs.mkdirSync(TAM, { recursive: true });
let E = {}, tenAnh = "", baiQT = "";
const dangNhap = async (h, tk, mk) => {
  const p = h.trang;
  await h.dien(p.locator('input[name="email"]'), tk); await h.matKhau(p.locator('input[name="password"]'), mk);
  await h.chi(p.locator('button[type="submit"]'), { bam: false });
  await Promise.all([p.waitForURL((u) => !u.pathname.startsWith("/dang-nhap"), { timeout: 90000 }), p.locator('button[type="submit"]').click()]);
  await p.waitForLoadState("networkidle").catch(() => {}); await h.cho(700);
};
const menu = (h, ten) => h.trang.getByRole("navigation").getByRole("link", { name: ten }).first();
const xemTruoc = (h) => h.trang.frameLocator('iframe[title="Xem trước như trang công khai"]');

module.exports = {
  ma: "tcts-dang-bai", tieuDe: "Đăng bài lên Trang thông tin", heThong: "Trang thông tin điện tử Cục Thủy sản và Kiểm ngư", giong: "Thái Sơn",
  logo: `${REPO}/public/quoc-huy.png`,
  async moDau(h) {
    E = h.docEnv(`${REPO}/.env.test.local`);
    if (!E.TEST_ADMIN_PASSWORD) throw new Error("thiếu mật khẩu thử trong .env.test.local");
    // Quay thật: ảnh mới (cắt lệch vài điểm ảnh để kho không coi là ảnh đã có), nhờ vậy quay được bước ghi nguồn ở Thư viện.
    tenAnh = h.thu ? "anh-thu-an-thoi.jpg" : `long-nuoi-bien-${Date.now().toString(36)}.jpg`;
    if (h.thu) fs.copyFileSync(`${REPO}/public/cong/an-thoi.jpg`, path.join(TAM, tenAnh));
    else execFileSync("ffmpeg", ["-y", "-loglevel", "error", "-i", `${REPO}/public/cong/long-hdpe.jpg`, "-vf", `crop=iw-${2 + (Date.now() % 7) * 2}:ih-2`, "-q:v", "3", path.join(TAM, tenAnh)]);
    await h.moPhien("bien-tap", G + "/dang-nhap");
  },
  buoc: [
    { bia: { nhan: "Hướng dẫn sử dụng", tieuDe: "Đăng bài lên Trang thông tin", phu: "Trang thông tin điện tử Cục Thủy sản và Kiểm ngư", muc: ["Đăng nhập", "Mở màn soạn tin", "Tiêu đề và tóm tắt", "Ảnh đại diện", "Nội dung", "Chuyên mục, nguồn ảnh", "Xem trước", "Đăng bài"] },
      doc: "Chào anh chị. Bữa nay mình hướng dẫn cách đăng một bài lên trang thông tin điện tử của Cục Thủy sản và Kiểm ngư nghen. Làm có tám bước, soạn với đăng nằm chung trên một màn hình, dễ lắm." },
    { buoc: "Đăng nhập", phu: "Gõ tài khoản và mật khẩu được cấp, bấm Đăng nhập", doc: "Đầu tiên, mình mở trang đăng nhập, gõ tài khoản với mật khẩu được cấp, rồi bấm Đăng nhập.",
      lam: (h) => dangNhap(h, "admin", E.TEST_ADMIN_PASSWORD) },
    { buoc: "Mở màn soạn tin", phu: "Vào mục Bài viết, bấm Soạn tin", doc: "Vô được rồi, mình bấm qua mục Bài viết, rồi bấm nút Soạn tin ở góc trên bên phải.",
      lam: async (h) => { const p = h.trang; await h.cho(900); await h.chi(menu(h, "Bài viết")); await p.waitForURL(/quan-tri-cong\/bai$/); await p.waitForLoadState("networkidle").catch(() => {}); await h.cho(800);
        await h.chi(p.getByRole("link", { name: "Soạn tin", exact: true }).first()); await p.waitForURL(/bai\/moi/); await p.locator("#o-tieu_de").waitFor(); await h.cho(600); } },
    { buoc: "Tiêu đề và tóm tắt", phu: "Nhập tiêu đề và tóm tắt. Bài tự lưu, không cần bấm lưu", doc: "Mình gõ tiêu đề bài, rồi gõ tóm tắt chừng một hai câu. Khỏi cần bấm lưu nghen, ngừng gõ vài giây là bài tự lưu, coi ở góc trên bên trái là thấy.",
      lam: async (h) => { const p = h.trang; await h.dien(p.locator("#o-tieu_de"), TIEU_DE, { sai: true }); await h.dien(p.locator("#o-sapo"), TOM_TAT);
        await p.getByText(/Đã lưu \d/).first().waitFor({ timeout: 40000 }); await h.soi(p.getByText(/Đã lưu \d/).first(), 1800); } },
    { buoc: "Ảnh đại diện", phu: "Bấm ô Ảnh đại diện, rồi Tải lên để lấy ảnh trong máy", doc: "Tới ảnh đại diện. Mình bấm vô ô Ảnh đại diện bên phải, bấm Tải lên rồi lấy tấm hình trong máy. Hình nào có sẵn trong thư viện thì bấm chọn luôn cũng được.",
      lam: async (h) => { const p = h.trang; await h.chi(p.locator(".q-bia").first()); const hop = p.locator("dialog[open]"); await hop.waitFor(); await h.cho(1500);
        const tl = hop.getByRole("button", { name: "Tải lên" }); await h.chi(tl, { bam: false }); const fc = p.waitForEvent("filechooser"); await tl.click(); await (await fc).setFiles(path.join(TAM, tenAnh));
        await hop.waitFor({ state: "hidden", timeout: 90000 }); await p.locator(".q-bia img").first().waitFor({ timeout: 60000 }); await h.cho(1500); } },
    // Tệp mới phải qua máy quét mã độc rồi mới đăng được. Quét ngay bằng ClamAV, mở lại bài, không quay đoạn chờ.
    { an: true, lam: async (h) => { const p = h.trang; await p.getByText(/Đã lưu \d/).first().waitFor({ timeout: 40000 }); await h.cho(3000);
        const id = new URL(p.url()).hash.slice(1); if (!/^[0-9a-f-]{36}$/.test(id)) throw new Error("chưa thấy mã bài trên địa chỉ"); baiQT = "/quan-tri-cong/bai/" + id;
        h.log("quét:", JSON.stringify(await quetCho(TAM))); await p.goto(G + baiQT, { waitUntil: "networkidle" }); await p.locator("#o-than").waitFor(); await h.cho(800); } },
    { buoc: "Nội dung", phu: "Nhập nội dung, dùng thanh công cụ để trình bày", doc: "Kế đó mình gõ nội dung bài. Ở trên có thanh công cụ, muốn in đậm, làm tiêu đề mục, gạch đầu dòng, chèn hình hay đính kèm tệp thì bấm vô đó.",
      lam: async (h) => { const p = h.trang; await h.chi(p.locator("#o-than")); await h.go("Đây là bài đăng thử để hướng dẫn sử dụng. Nội dung bài viết được nhập ở ô này."); await p.keyboard.press("Enter");
        await h.chi(p.getByRole("button", { name: "Tiêu đề mục", exact: true })); await h.go("Nội dung chính"); await p.keyboard.press("Enter");
        await h.chi(p.getByRole("button", { name: "Danh sách", exact: true })); await h.go("Soạn bài"); await p.keyboard.press("Enter"); await h.go("Xem trước"); await p.keyboard.press("Enter"); await h.go("Đăng bài"); await h.cho(600);
        await h.soi(p.getByRole("toolbar", { name: "Định dạng" }), 2200); await h.chupBia(); } },
    { buoc: "Chuyên mục, nguồn ảnh", phu: "Chọn chuyên mục. Ảnh không phải của Cục thì chọn Nguồn khác và ghi nguồn", doc: "Qua cột bên phải, mình chọn chuyên mục cho bài, ở đây là Hoạt động của Cục. Hình mà hổng phải của Cục chụp thì ở ô Nguồn ảnh mình chọn Nguồn khác, rồi ghi tên nguồn vô.",
      lam: async (h) => { const p = h.trang, cm = p.locator("#o-chuyen_muc_id"); await h.chi(cm, { bam: false, nghi: 1200 }); await cm.selectOption({ label: "Hoạt động của Cục" }); await h.soi(cm, 1500);
        const ng = p.locator("select").filter({ hasText: "Nguồn khác" }); if (await ng.count()) { await h.chi(ng, { bam: false }); await h.soi(ng, 2600); } } },
    { phu: "Thời điểm đăng: đăng ngay, hoặc chọn Hẹn giờ", doc: "Ô Thời điểm đăng, để Ngay bây giờ là bấm đăng thì lên trang liền. Còn muốn hẹn giờ thì chọn Hẹn giờ rồi chọn ngày giờ.",
      lam: async (h) => { const tg = h.trang.locator("select").filter({ hasText: "Hẹn giờ" }); await h.chi(tg, { bam: false }); await h.soi(tg, 3000); } },
    { buoc: "Xem trước", phu: "Bấm Xem trước để xem bài sẽ hiện ra thế nào", doc: "Trước khi đăng, mình bấm Xem trước để coi bài hiện ra ngoài trang làm sao.",
      lam: async (h) => { const p = h.trang; await h.chi(p.getByRole("button", { name: "Xem trước", exact: true })); await xemTruoc(h).getByText(TIEU_DE).first().waitFor({ timeout: 60000 }); await h.cho(2200); } },
    { phu: "Xem thử trên Điện thoại, rồi bấm Soạn tiếp để quay lại", doc: "Bấm Điện thoại để coi thử trên màn hình điện thoại. Còn chỗ nào muốn sửa thì bấm Soạn tiếp để quay lại sửa.",
      lam: async (h) => { const p = h.trang; await h.chi(p.getByRole("button", { name: "Điện thoại", exact: true })); await h.cho(2200); await h.chi(p.getByRole("button", { name: "Máy tính", exact: true })); await h.cho(1200);
        await h.chi(p.getByRole("button", { name: "Soạn tiếp", exact: true })); await p.locator("#o-than").waitFor(); await h.cho(700); } },
    { chiThat: true, buoc: "Đăng bài", phu: "Bấm Đăng bài để đưa bài lên trang", doc: "Coi thấy ổn hết rồi thì bấm Đăng bài. Chờ chút xíu, hiện câu Đã đăng lên trang là xong.",
      lam: async (h) => { const p = h.trang; await h.chi(p.getByRole("button", { name: "Đăng bài", exact: true }), { nghi: 1200 }); await p.getByText("Đã đăng lên trang.").waitFor({ timeout: 90000 }); await h.cho(600); await h.soi(p.getByText("Đã đăng lên trang.").first(), 2000); } },
    { chiThat: true, phu: "Bấm Xem trên trang để mở bài vừa đăng", doc: "Mình bấm Xem trên trang để coi bài ở ngoài trang công khai.",
      lam: async (h) => { const p = h.trang, lk = p.getByRole("link", { name: "Xem trên trang" }).first(); await h.chi(lk, { bam: false, nghi: 1400 }); const href = await lk.getAttribute("href"); h.log("bài công khai:", href);
        await p.goto(new URL(href, G).href, { waitUntil: "networkidle" }); await h.cho(800); } },
    { chiThat: true, phu: "Bài vừa đăng trên trang công khai", doc: "Đây, bài mới đăng nằm ở đây, có đủ tiêu đề, hình với nội dung.",
      lam: async (h) => { await h.cho(1500); await h.luot(760, 520); await h.cuon(420); await h.cho(1800); await h.cuon(-420); } },
    { bia: { nhan: "Lưu ý", tieuDe: "Tài khoản chỉ có quyền soạn", phu: "Nút Đăng bài đổi thành Gửi duyệt. Người phê duyệt mở bài ở Việc hôm nay rồi bấm Duyệt và đăng.", muc: ["Người soạn: bấm Gửi duyệt", "Người duyệt: mở Việc hôm nay, bấm vào bài", "Đạt thì bấm Duyệt và đăng", "Chưa đạt thì bấm Trả lại, ghi lý do"] },
      doc: "Anh chị lưu ý nghen. Tài khoản nào chỉ có quyền soạn thì hổng có nút Đăng bài, mà là nút Gửi duyệt. Gửi xong, người phê duyệt vô Việc hôm nay, mở bài ra coi. Được thì bấm Duyệt và đăng, chưa được thì bấm Trả lại rồi ghi lý do." },
    { bia: { nhan: "Tóm lại", tieuDe: "Bốn việc cần nhớ", muc: ["Bài viết, Soạn tin", "Nhập tiêu đề, ảnh, nội dung, chuyên mục", "Xem trước", "Đăng bài"] },
      doc: "Tóm lại có bốn việc: vô Bài viết bấm Soạn tin, nhập tiêu đề, hình, nội dung với chuyên mục, bấm Xem trước, rồi bấm Đăng bài. Bài đăng rồi mà cần sửa thì mở bài ra, bấm Sửa bài. Cảm ơn anh chị đã theo dõi nghen." },
  ],
  /** Gỡ bài thử khỏi trang công khai (quay thật) hoặc xoá bản nháp (chạy thử). Xoá ở đây là chuyển trạng thái, khôi phục được. */
  async donDep(h) {
    if (!baiQT) return;
    const p = h.trang; await p.goto(G + baiQT, { waitUntil: "networkidle" });
    const go = p.getByRole("button", { name: "Gỡ", exact: true }), xoa = p.getByRole("button", { name: /^Xoá/ });
    if (await go.count()) { await go.click(); await p.locator("#o-ly-do").fill("Bài đăng thử để quay video hướng dẫn, gỡ sau khi quay."); await p.getByRole("button", { name: "Gỡ khỏi trang" }).click(); await p.getByRole("button", { name: "Đăng lại" }).waitFor({ timeout: 60000 }); h.log("đã gỡ bài thử"); }
    else if (await xoa.count()) { await xoa.click(); await p.getByRole("button", { name: "Khôi phục" }).waitFor({ timeout: 60000 }); h.log("đã xoá bản nháp thử"); }
    else h.log("KHÔNG thấy nút Gỡ hay Xoá ở", baiQT);
  },
};
