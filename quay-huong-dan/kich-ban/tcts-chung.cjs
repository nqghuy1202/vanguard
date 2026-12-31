// Dùng riêng cho các kịch bản của Trang thông tin Cục Thủy sản và Kiểm ngư: CSDL bằng khoá dịch vụ (đọc từ .env.local
// của repo, không in ra), và quét tệp đang chờ bằng ClamAV thật vì máy quét thường trực của hệ thống chưa chạy.
const fs = require("fs"), path = require("path"), crypto = require("crypto"), { execFileSync } = require("child_process");
const REPO = process.env.TCTS_REPO || path.join(require("os").homedir(), "Documents/tongcucthuysan");
const { createClient } = require(`${REPO}/node_modules/@supabase/supabase-js`);
function env(tep) { const o = {}; if (!fs.existsSync(tep)) return o; for (const d of fs.readFileSync(tep, "utf8").split("\n")) { const i = d.indexOf("="); if (i > 0 && !d.startsWith("#")) o[d.slice(0, i).trim()] = d.slice(i + 1).trim().replace(/^"|"$/g, ""); } return o; }
const E = { ...env(`${REPO}/.env.local`), ...env(`${REPO}/.env.test.local`) };
const sb = () => createClient(E.NEXT_PUBLIC_SUPABASE_URL, E.SUPABASE_SERVICE_ROLE_KEY, { auth: { persistSession: false, autoRefreshToken: false } });
/** Quét các tệp đang chờ: tải về, kiểm SHA-256, clamscan, ghi kết quả qua hàm của CSDL. Tệp nhiễm thì KHÔNG ghi. */
async function quetCho(thuMuc) {
  const c = sb();
  const { data, error } = await c.from("cong_tep").select("id,dau_van_tay,dau_van_tay_nho,duong_dan,duong_dan_nho,quet").eq("quet", "cho_quet").order("tao_luc").limit(20);
  if (error) throw new Error(error.message);
  const kq = [];
  for (const t of data) {
    let sach = true;
    for (const [p, bam] of [[t.duong_dan, t.dau_van_tay], [t.duong_dan_nho, t.dau_van_tay_nho]]) {
      if (!p) continue;
      const tai = await c.storage.from("cong").download(p);
      if (tai.error) throw new Error("tải: " + tai.error.message);
      const b = Buffer.from(await tai.data.arrayBuffer());
      if (bam && crypto.createHash("sha256").update(b).digest("hex") !== bam) throw new Error("SHA-256 không khớp " + t.id);
      const f = path.join(thuMuc, "quet-" + crypto.randomBytes(6).toString("hex")); fs.writeFileSync(f, b);
      try { execFileSync("/opt/homebrew/bin/clamscan", ["--no-summary", f], { stdio: "pipe" }); }
      catch (e) { if (e.status === 1) sach = false; else throw e; }
      finally { fs.unlinkSync(f); }
    }
    if (!sach) { kq.push([t.id.slice(0, 8), "NHIỄM, không ghi"]); continue; }
    const r = await c.rpc("cong_ghi_quet", { p_id: t.id, p_dau_van_tay: t.dau_van_tay, p_ket_qua: "sach", p_ghi_chu: null, p_dau_van_tay_nho: t.dau_van_tay_nho, p_duong_dan: null });
    kq.push([t.id.slice(0, 8), r.error ? "LỖI " + r.error.message : "sạch"]);
  }
  return kq;
}
module.exports = { E, sb, quetCho, REPO };
