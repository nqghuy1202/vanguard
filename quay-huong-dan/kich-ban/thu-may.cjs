// Kịch bản thử máy: chỉ xem trang công khai, không ghi gì.
const G = "https://tongcucthuysan.vercel.app";
module.exports = {
  ma: "thu-may", tieuDe: "Xem tin tức", heThong: "Trang thông tin điện tử Cục Thủy sản và Kiểm ngư", giong: "Thái Sơn",
  async moDau(h) { await h.moPhien("khach", G + "/cong"); await h.chupBia(); },
  buoc: [
    { bia: { nhan: "Hướng dẫn sử dụng", tieuDe: "Xem tin tức", phu: "Trang thông tin điện tử Cục Thủy sản và Kiểm ngư", muc: ["Mở trang chủ", "Vô mục Tin tức"] }, doc: "Chào bà con. Bữa nay mình coi thử cách xem tin tức trên trang của Cục nghen." },
    { buoc: "Mở trang chủ", phu: "Đây là trang chủ", doc: "Đây là trang chủ. Mình kéo xuống là thấy tin mới liền.", lam: async (h) => { await h.cho(1200); await h.cuon(500); await h.cho(600); await h.cuon(-500); } },
    { buoc: "Vô mục Tin tức", phu: "Bấm vô mục Tin tức", doc: "Muốn coi hết tin, mình bấm vô mục Tin tức ở trên.", lam: async (h) => { await h.chi(h.trang.getByRole("link", { name: "Tin tức" }).first()); await h.trang.waitForLoadState("networkidle").catch(() => {}); } },
  ],
};
