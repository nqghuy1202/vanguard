#!/usr/bin/env node
// Máy quay video hướng dẫn. Đọc một kịch bản (kich-ban/<mã>.cjs), đọc lời thuyết minh bằng VieNeu-TTS, tự thao tác trên
// Chrome, thu hình màn trình duyệt, rồi ghép hình với tiếng thành MP4 1920x1080 kèm ảnh bìa.
//   node may.cjs kich-ban/<mã>.cjs          quay thật
//   node may.cjs kich-ban/<mã>.cjs --thu    chạy thử: không đọc tiếng, kịch bản tự bỏ bước không hoàn tác được (h.thu)
const fs = require("fs"), path = require("path"), { execFileSync } = require("child_process");
const { chromium } = require("playwright-core");

const GOC = __dirname, FFMPEG = process.env.FFMPEG || "ffmpeg";
const tepKb = path.resolve(process.argv[2] || ""), THU = process.argv.includes("--thu");
if (!fs.existsSync(tepKb)) { console.error("Dùng: node may.cjs kich-ban/<mã>.cjs [--thu]"); process.exit(2); }
const KB = require(tepKb);
const RA = path.join(GOC, "ra", KB.ma + (THU ? "-thu" : ""));
fs.rmSync(RA, { recursive: true, force: true }); fs.mkdirSync(RA + "/k", { recursive: true });
const KHUNG = { rong: 1600, cao: 900, ...(KB.khung || {}) };
const MAU = { dam: "#0b2f66", nhan: "#1f5fd0", nen: "#eef3fa", ...(KB.mau || {}) };
const ngu = (ms) => new Promise((r) => setTimeout(r, ms));
const rd = (a, b) => a + Math.random() * (b - a);
const thoat = (s) => String(s).replace(/[&<>"]/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" })[c]);

// ---------- 1. Lời đọc ----------
const BUOC = KB.buoc.map((b, i) => ({ ...b, k: String(i + 1).padStart(2, "0") }));
const coLoi = BUOC.filter((b) => b.doc && !b.an);
let thoiLuong = {};
if (THU) for (const b of coLoi) thoiLuong[b.k] = Math.max(1.5, b.doc.length * 0.062);
else {
  fs.writeFileSync(`${RA}/loi.json`, JSON.stringify(coLoi.map((b) => ({ k: b.k, doc: b.doc })), null, 1));
  console.log(`Đọc ${coLoi.length} câu bằng giọng ${KB.giong || "Thái Sơn"}...`);
  execFileSync("uv", ["run", "--project", path.join(GOC, "VieNeu-TTS"), "python", path.join(GOC, "doc.py"), `${RA}/loi.json`, `${RA}/am`, KB.giong || "Thái Sơn"], { stdio: ["ignore", "ignore", "inherit"] });
  thoiLuong = JSON.parse(fs.readFileSync(`${RA}/am/thoi-luong.json`, "utf8"));
}

// ---------- 2. Thu hình ----------
let br, trang = null, phien = {}, cdp = null, tam = 0, bu = 0, soKhung = 0, anhBia = null, vt = [KHUNG.rong * 0.55, KHUNG.cao * 0.5];
const khung = [], moc = [], ghi = [];
const dongHo = () => Date.now() - bu;
async function batThu(p) {
  if (cdp) { await cdp.send("Page.stopScreencast").catch(() => {}); await cdp.detach().catch(() => {}); }
  cdp = await p.context().newCDPSession(p);
  cdp.on("Page.screencastFrame", (f) => {
    cdp.send("Page.screencastFrameAck", { sessionId: f.sessionId }).catch(() => {});
    if (tam) return;
    const tep = `${RA}/k/${String(soKhung++).padStart(6, "0")}.jpg`;
    ghi.push(fs.promises.writeFile(tep, Buffer.from(f.data, "base64")));
    khung.push([tep, Math.round(f.metadata.timestamp * 1000) - bu]);
  });
  await cdp.send("Page.startScreencast", { format: "jpeg", quality: 90, everyNthFrame: 1 });
}
const hd = (ham, ...a) => trang.evaluate(([h, a]) => window.__hd && window.__hd[h](...a), [ham, a]).catch(() => {});
const trangThai = {};
const dat = async (k, v) => { trangThai[k] = v; await hd("dat", k, v); };
const datLai = async () => { for (const [k, v] of Object.entries(trangThai)) await hd("dat", k, v); };

async function luot(x, y) {
  const [x0, y0] = vt, d = Math.hypot(x - x0, y - y0) || 1, n = Math.max(12, Math.min(60, Math.round(d / 13)));
  const lech = rd(-1, 1) * Math.min(120, d * 0.25), mx = (x0 + x) / 2 - ((y - y0) / d) * lech, my = (y0 + y) / 2 + ((x - x0) / d) * lech;
  for (let i = 1; i <= n; i++) {
    let t = i / n; t = t < 0.5 ? 2 * t * t : 1 - Math.pow(-2 * t + 2, 2) / 2; const u = 1 - t;
    await trang.mouse.move(u * u * x0 + 2 * u * t * mx + t * t * x, u * u * y0 + 2 * u * t * my + t * t * y); await ngu(rd(7, 13));
  }
  vt = [x, y];
}
const h = {
  thu: THU, KHUNG, ngu, rd,
  get trang() { return trang; },
  /** Mở một phiên trình duyệt mới (một người dùng) và quay phiên đó. */
  async moPhien(ten, url) {
    const c = await br.newContext({ viewport: { width: KHUNG.rong, height: KHUNG.cao }, deviceScaleFactor: 1, locale: "vi-VN", timezoneId: "Asia/Ho_Chi_Minh" });
    await c.addInitScript(`window.__hdMau=${JSON.stringify(MAU)};`); await c.addInitScript({ path: path.join(GOC, "lop.js") });
    const p = await c.newPage(); p.setDefaultTimeout(60000); phien[ten] = p;
    if (url) await p.goto(url, { waitUntil: "networkidle" }).catch(() => {});
    await h.chuyen(ten); return p;
  },
  async chuyen(ten) { trang = phien[ten]; vt = [KHUNG.rong * rd(0.4, 0.6), KHUNG.cao * rd(0.4, 0.6)]; await trang.bringToFront().catch(() => {}); await batThu(trang); await datLai(); },
  async dongPhien(ten) { await phien[ten].context().close().catch(() => {}); delete phien[ten]; },
  cho: ngu,
  luot,
  /** Đưa chuột tới một ô, rọi sáng ô đó, rồi bấm. `bam: false` là chỉ rọi. */
  async chi(o, { bam = true, nghi = 650, soi = true } = {}) {
    await o.scrollIntoViewIfNeeded(); await ngu(rd(250, 420));
    const r = await o.boundingBox(); if (!r) throw new Error("không thấy ô để chỉ");
    const x = r.x + r.width * rd(0.35, 0.65), y = r.y + r.height * rd(0.38, 0.62);
    await luot(x, y); if (soi) await hd("soi", r); await ngu(nghi * rd(0.8, 1.2));
    if (bam) await trang.mouse.click(x, y);
    await ngu(rd(280, 420)); if (soi) await hd("soi", null);
  },
  /** Rọi sáng một ô trong `ms` mili giây, không bấm. */
  async soi(o, ms = 1800) { await o.scrollIntoViewIfNeeded(); await ngu(300); const r = await o.boundingBox(); if (!r) return; await luot(r.x + r.width * 0.5, r.y + r.height * 0.6); await hd("soi", r); await ngu(ms); await hd("soi", null); await ngu(250); },
  /** Gõ như người: lúc nhanh lúc chậm; `sai` thì gõ nhầm một phím rồi xoá. */
  async go(chuoi, { sai = false } = {}) {
    let con = sai;
    for (let i = 0; i < chuoi.length; i++) {
      const c = chuoi[i];
      if (con && i > 10 && c !== " " && Math.random() < 0.07) { con = false; await trang.keyboard.type("j"); await ngu(rd(220, 360)); await trang.keyboard.press("Backspace"); await ngu(rd(150, 240)); }
      await trang.keyboard.type(c); await ngu(c === " " ? rd(55, 150) : rd(28, 92) + (Math.random() < 0.03 ? rd(250, 480) : 0));
    }
  },
  async dien(o, chuoi, tuy) { await h.chi(o); await o.fill("").catch(() => {}); await h.go(chuoi, tuy); },
  /** Mật khẩu: điền một lượt, không gõ từng phím. */
  async matKhau(o, mk) { await h.chi(o); await o.fill(mk); await ngu(450); },
  async cuon(dy, buoc = 12) { for (let i = 0; i < buoc; i++) { await trang.mouse.wheel(0, dy / buoc); await ngu(28); } await ngu(350); },
  async cuonLenDau() { await trang.evaluate(() => scrollTo({ top: 0, behavior: "smooth" })); await ngu(900); },
  phu: (chu) => dat("phu", chu),
  /** Làm việc không quay (chờ máy, dọn dữ liệu...): hình dừng lại, tiếng không lệch. */
  async an(viec) { tam = Date.now(); try { return await viec(); } finally { await ngu(250); bu += Date.now() - tam; tam = 0; } },
  /** Chụp màn hiện tại (không lớp phủ) làm hình trong ảnh bìa. */
  async chupBia() { await hd("an", true); await ngu(120); anhBia = await trang.screenshot({ type: "png" }); await hd("an", false); },
  docEnv(tep) { const o = {}; if (!fs.existsSync(tep)) return o; for (const d of fs.readFileSync(tep, "utf8").split("\n")) { const i = d.indexOf("="); if (i > 0 && !d.startsWith("#")) o[d.slice(0, i).trim()] = d.slice(i + 1).trim().replace(/^"|"$/g, ""); } return o; },
  log: (...a) => console.log("  ·", ...a),
};
const bia = (b) => `${b.nhan ? `<div class="nhan">${thoat(b.nhan)}</div>` : ""}<h1>${thoat(b.tieuDe)}</h1><div class="gach"></div>${b.phu ? `<p>${thoat(b.phu)}</p>` : ""}${b.muc ? `<ol>${b.muc.map((m, i) => `<li><b>${i + 1}</b><span>${thoat(m)}</span></li>`).join("")}</ol>` : ""}`;

(async () => {
  br = await chromium.launch({ headless: true, channel: KB.trinhDuyet || "chrome" });
  let loi = null;
  const tongBuoc = BUOC.filter((b) => b.buoc).length; let soBuoc = 0, daDoc = 0;
  try {
    if (KB.moDau) await KB.moDau(h);
    if (!trang) throw new Error("kịch bản phải gọi h.moPhien(...) trong moDau");
    for (const b of BUOC) {
      if (b.chiThat && THU) continue;
      if (b.an) { await h.an(() => b.lam(h)); await datLai(); continue; }
      if (b.buoc) soBuoc++;
      const dai = thoiLuong[b.k] || 0;
      if (b.bia) { await hd("soi", null); await dat("bia", bia(b.bia)); await ngu(500); }
      else { await dat("bia", null); await dat("so", soBuoc ? [soBuoc, tongBuoc, b.buoc || BUOC.slice(0, BUOC.indexOf(b)).reverse().find((x) => x.buoc)?.buoc || ""] : null); await dat("phu", b.phu || null); }
      const t0 = dongHo() + 300; if (b.doc) moc.push({ k: b.k, t: t0, dai, doc: b.doc });
      console.log(`${b.k} ${b.bia ? "[bìa] " + b.bia.tieuDe : b.phu || b.buoc || ""}`);
      const xong = b.lam ? b.lam(h) : null;
      const [kq] = await Promise.allSettled([xong, ngu(300 + dai * 1000 + (b.bia ? 900 : 350))]);
      if (kq.status === "rejected") throw kq.reason;
      daDoc += dai; await dat("tien", coLoi.length ? daDoc / coLoi.reduce((s, x) => s + (thoiLuong[x.k] || 0), 0) : 0);
      if (b.bia) { await dat("bia", null); await ngu(550); }
    }
    await ngu(600);
  } catch (e) { loi = e; console.error("LỖI:", String(e.message).split("\n")[0]); if (trang) await trang.screenshot({ path: `${RA}/loi.png` }).catch(() => {}); }
  const tCuoi = dongHo();
  if (KB.donDep) { tam = Date.now(); await KB.donDep(h, { loi }).catch((e) => console.error("Dọn dẹp lỗi:", String(e.message).split("\n")[0])); }
  if (cdp) await cdp.send("Page.stopScreencast").catch(() => {});
  await Promise.all(ghi);

  // ---------- 3. Ảnh bìa ----------
  const tepBia = `${RA}/${KB.ma}-bia.png`;
  try {
    const c = await br.newContext({ viewport: { width: 1280, height: 720 }, deviceScaleFactor: 1 }); const p = await c.newPage();
    const hinh = anhBia || (khung.length ? fs.readFileSync(khung[Math.floor(khung.length / 2)][0]) : null);
    const logo = KB.logo && fs.existsSync(KB.logo) ? `data:image/png;base64,${fs.readFileSync(KB.logo).toString("base64")}` : null;
    await p.setContent(`<!doctype html><meta charset="utf-8"><style>
*{box-sizing:border-box;margin:0}body{width:1280px;height:720px;overflow:hidden;font-family:-apple-system,"Helvetica Neue",sans-serif;background:linear-gradient(118deg,#ffffff 0%,${MAU.nen} 55%,#d9e6f8 100%);color:${MAU.dam};position:relative}
.vach{position:absolute;left:0;top:0;bottom:0;width:16px;background:${MAU.dam}}
.trai{position:absolute;left:70px;top:0;bottom:0;width:560px;display:flex;flex-direction:column;justify-content:center;gap:22px}
.nhan{display:flex;align-items:center;gap:14px;font-size:22px;font-weight:700;letter-spacing:.13em;text-transform:uppercase;color:${MAU.nhan}}
.nhan img{height:58px}
h1{font-size:${(KB.tieuDe || "").length > 26 ? 66 : 80}px;line-height:1.1;font-weight:800;letter-spacing:-.01em}
.gach{width:110px;height:8px;background:${MAU.nhan};border-radius:4px}
p{font-size:28px;line-height:1.35;color:#33466b;font-weight:500}
.hinh{position:absolute;left:670px;top:96px;width:760px;border-radius:14px;overflow:hidden;box-shadow:0 30px 70px rgba(11,47,102,.28),0 0 0 1px rgba(11,47,102,.10);background:#fff}
.thanh{height:34px;background:#e9eef6;display:flex;align-items:center;gap:8px;padding:0 14px}.thanh i{width:11px;height:11px;border-radius:50%;background:#c3cde0;display:block}
.hinh img{display:block;width:100%}
</style><div class="vach"></div><div class="trai"><div class="nhan">${logo ? `<img src="${logo}">` : ""}<span>Hướng dẫn sử dụng</span></div><h1>${thoat(KB.tieuDe || KB.ma)}</h1><div class="gach"></div><p>${thoat(KB.heThong || "")}</p></div>
${hinh ? `<div class="hinh"><div class="thanh"><i></i><i></i><i></i></div><img src="data:image/${anhBia ? "png" : "jpeg"};base64,${hinh.toString("base64")}"></div>` : ""}`);
    await p.waitForLoadState("networkidle").catch(() => {}); await p.screenshot({ path: tepBia }); await c.close();
  } catch (e) { console.error("Không dựng được ảnh bìa:", e.message.split("\n")[0]); }
  await br.close();

  // ---------- 4. Ghép hình và tiếng ----------
  if (!khung.length) { console.error("Không thu được khung hình nào."); process.exit(1); }
  const t00 = khung[0][1], dong = [];
  for (let i = 0; i < khung.length; i++) { const d = Math.max(0.001, ((khung[i + 1] ? khung[i + 1][1] : Math.max(tCuoi, khung[i][1] + 400)) - khung[i][1]) / 1000); dong.push(`file '${khung[i][0]}'`, `duration ${d.toFixed(3)}`); }
  dong.push(`file '${khung[khung.length - 1][0]}'`); fs.writeFileSync(`${RA}/ds.txt`, dong.join("\n"));
  const tong = (Math.max(tCuoi, khung[khung.length - 1][1] + 400) - t00) / 1000;
  fs.writeFileSync(`${RA}/nhat-ky.json`, JSON.stringify({ tong, khung: khung.length, moc: moc.map((m) => ({ ...m, t: (m.t - t00) / 1000 })) }, null, 1));
  const mp4 = `${RA}/${KB.ma}.mp4`, tham = ["-y", "-loglevel", "error", "-f", "concat", "-safe", "0", "-i", `${RA}/ds.txt`];
  const coTieng = !THU && moc.length; const loc = [`[0:v]fps=30,scale=1920:1080:flags=lanczos,format=yuv420p,fade=t=in:st=0:d=0.5:color=white,fade=t=out:st=${Math.max(0, tong - 0.6).toFixed(2)}:d=0.6:color=white[v]`];
  if (coTieng) {
    moc.forEach((m) => tham.push("-i", `${RA}/am/${m.k}.wav`));
    moc.forEach((m, i) => { const ms = Math.max(0, Math.round(m.t - t00)); loc.push(`[${i + 1}:a]aresample=48000,adelay=${ms}|${ms}[a${i}]`); });
    loc.push(`${moc.map((_, i) => `[a${i}]`).join("")}amix=inputs=${moc.length}:normalize=0:dropout_transition=0,loudnorm=I=-16:TP=-1.5:LRA=11,apad[a]`);
  }
  tham.push("-filter_complex", loc.join(";"), "-map", "[v]"); if (coTieng) tham.push("-map", "[a]", "-c:a", "aac", "-b:a", "160k");
  tham.push("-c:v", "libx264", "-preset", "slow", "-crf", "18", "-t", tong.toFixed(2), "-movflags", "+faststart", `${RA}/tam.mp4`);
  execFileSync(FFMPEG, tham);
  // gắn ảnh bìa vào tệp để trình xem tệp hiện đúng bìa
  if (fs.existsSync(tepBia)) { execFileSync(FFMPEG, ["-y", "-loglevel", "error", "-i", `${RA}/tam.mp4`, "-i", tepBia, "-map", "0", "-map", "1", "-c", "copy", "-c:v:1", "png", "-disposition:v:1", "attached_pic", "-movflags", "+faststart", mp4]); fs.rmSync(`${RA}/tam.mp4`); }
  else fs.renameSync(`${RA}/tam.mp4`, mp4);
  // tờ kiểm: 12 khung trải đều để soát bằng mắt
  const cach = Math.max(1, Math.floor((tong * 30) / 12));
  execFileSync(FFMPEG, ["-y", "-loglevel", "error", "-i", mp4, "-map", "0:v:0", "-vf", `select='not(mod(n\\,${cach}))',scale=640:-1,tile=4x3`, "-frames:v", "1", "-q:v", "3", `${RA}/to-kiem.jpg`]);
  console.log(`${loi ? "CHƯA XONG (có lỗi)" : "XONG"}: ${mp4} · ${tong.toFixed(0)} giây · ${khung.length} khung · ${(fs.statSync(mp4).size / 1e6).toFixed(1)} MB · bìa: ${tepBia}`);
  process.exit(loi ? 1 : 0);
})();
