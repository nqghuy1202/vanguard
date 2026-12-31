#!/usr/bin/env node
// Chụp và đo một màn cho agent `che`: ảnh ở ba khổ 390, 768, 1280 kèm số đo lấy từ trang thật.
// Dùng: node chup.cjs <url | tệp.html>... [--ra <thư mục>] [--buoc <tệp.cjs>] [--toi]
//   --buoc  module { truoc(page), sau(page, url) }: `truoc` chạy một lần (đăng nhập),
//           `sau` chạy sau mỗi lần tải trang (mở hộp thoại, chuyển tab) rồi mới chụp.
//   --toi   chụp ở nền tối.
const fs = require("fs");
const os = require("os");
const path = require("path");

const KHO = [
  { rong: 390, cao: 844, tiLe: 2, diDong: true },
  { rong: 768, cao: 1024, tiLe: 1 },
  { rong: 1280, cao: 800, tiLe: 1 },
];
const CAO_TOI_DA = 6000;

function docThamSo(argv) {
  const ts = { diaChi: [], ra: null, buoc: null, toi: false };
  for (let i = 0; i < argv.length; i++) {
    const a = argv[i];
    if (a === "--ra") ts.ra = argv[++i];
    else if (a === "--buoc") ts.buoc = argv[++i];
    else if (a === "--toi") ts.toi = true;
    else ts.diaChi.push(a);
  }
  return ts;
}

function napPlaywright() {
  const noi = [
    process.cwd(),
    __dirname,
    process.env.QUAY_HUONG_DAN || path.join(os.homedir(), "Documents", "quay-huong-dan"),
    path.join(os.homedir(), ".cache", "vanguard-che"),
  ];
  for (const ten of ["playwright-core", "playwright"]) {
    try {
      return require(require.resolve(ten, { paths: noi }));
    } catch {}
  }
  console.error(
    "Thiếu playwright-core. Cài một lần: npm i --prefix ~/.cache/vanguard-che playwright-core"
  );
  process.exit(2);
}

function thanhUrl(d) {
  if (/^[a-z]+:\/\//i.test(d)) return d;
  const p = path.resolve(d);
  if (!fs.existsSync(p)) {
    console.error(`Không thấy tệp: ${p}`);
    process.exit(2);
  }
  return "file://" + p;
}

function tenTep(url, i) {
  const u = url.replace(/^[a-z]+:\/\//i, "").replace(/[?#].*$/, "");
  const duoi = u.split("/").filter(Boolean).slice(-2).join("-").replace(/[^\w.-]+/g, "-").slice(-40);
  return `${i + 1}-${duoi || "trang"}`;
}

// Chạy trong trang. Trả số đo mà mắt nhìn ảnh dễ đoán sai.
function doTrang() {
  const W = innerWidth, H = innerHeight;
  const cv = document.createElement("canvas");
  cv.width = cv.height = 1;
  const cx = cv.getContext("2d", { willReadFrequently: true });
  const nhoMau = new Map();
  const rgba = (s) => {
    if (nhoMau.has(s)) return nhoMau.get(s);
    cx.clearRect(0, 0, 1, 1);
    cx.fillStyle = "#000";
    cx.fillStyle = s;
    cx.fillRect(0, 0, 1, 1);
    const d = cx.getImageData(0, 0, 1, 1).data;
    const v = [d[0], d[1], d[2], d[3] / 255];
    nhoMau.set(s, v);
    return v;
  };
  const sang = ([r, g, b]) => {
    const f = (c) => ((c /= 255) <= 0.03928 ? c / 12.92 : ((c + 0.055) / 1.055) ** 2.4);
    return 0.2126 * f(r) + 0.7152 * f(g) + 0.0722 * f(b);
  };
  const tron = (tren, duoi) => {
    const a = tren[3];
    return [0, 1, 2].map((i) => tren[i] * a + duoi[i] * (1 - a)).concat(1);
  };
  // Nền thật sau chữ: gộp các lớp màu từ trong ra ngoài. Gặp ảnh nền hay gradient thì chịu.
  const nenCua = (el) => {
    const lop = [];
    for (let e = el; e; e = e.parentElement) {
      const cs = getComputedStyle(e);
      if (cs.backgroundImage !== "none") return null;
      const m = rgba(cs.backgroundColor);
      if (m[3] > 0) lop.push(m);
      if (m[3] === 1) break;
    }
    let nen = [255, 255, 255, 1];
    for (let i = lop.length - 1; i >= 0; i--) nen = tron(lop[i], nen);
    return nen;
  };
  const hienRa = (el) => {
    const r = el.getBoundingClientRect();
    if (r.width < 1 || r.height < 1) return null;
    const cs = getComputedStyle(el);
    if (cs.visibility === "hidden" || cs.display === "none" || +cs.opacity === 0) return null;
    return r;
  };
  const moTa = (el) => {
    const chu = (el.innerText || el.getAttribute("aria-label") || el.getAttribute("placeholder") || "")
      .trim().replace(/\s+/g, " ").slice(0, 40);
    return `<${el.tagName.toLowerCase()}> "${chu}"`;
  };
  const hex = (m) => "#" + m.slice(0, 3).map((c) => Math.round(c).toString(16).padStart(2, "0")).join("");
  const xep = (map, n) => [...map.entries()].sort((a, b) => b[1] - a[1]).slice(0, n);

  const coChu = new Map(), kieuChu = new Map(), mauChu = new Map();
  const chuNho = [], tuongPhan = [], catChu = [];
  let soTu = 0, soTuManDau = 0;
  const daXet = new Set();
  const tw = document.createTreeWalker(document.body, NodeFilter.SHOW_TEXT);
  for (let n = tw.nextNode(); n; n = tw.nextNode()) {
    const chu = n.nodeValue.trim();
    const el = n.parentElement;
    if (!chu || !el || /^(SCRIPT|STYLE|NOSCRIPT)$/.test(el.tagName)) continue;
    const r = hienRa(el);
    if (!r) continue;
    const cs = getComputedStyle(el);
    const tu = chu.split(/\s+/).length;
    soTu += tu;
    const y = r.top + scrollY;
    if (y < H) soTuManDau += tu;
    const co = Math.round(parseFloat(cs.fontSize) * 10) / 10;
    coChu.set(co, (coChu.get(co) || 0) + chu.length);
    const kieu = cs.fontFamily.split(",")[0].replace(/["']/g, "").trim();
    kieuChu.set(kieu, (kieuChu.get(kieu) || 0) + chu.length);
    const mau = rgba(cs.color);
    mauChu.set(hex(mau), (mauChu.get(hex(mau)) || 0) + chu.length);
    if (daXet.has(el)) continue;
    daXet.add(el);
    if (co < 12) chuNho.push(`${co}px ${moTa(el)}`);
    if (el.scrollWidth > el.clientWidth + 1 && cs.overflow !== "visible" && cs.whiteSpace === "nowrap")
      catChu.push(moTa(el));
    const nen = nenCua(el);
    if (nen) {
      const m = tron(mau, nen);
      const a = sang(m), b = sang(nen);
      const ti = (Math.max(a, b) + 0.05) / (Math.min(a, b) + 0.05);
      const to = co >= 24 || (co >= 18.66 && +cs.fontWeight >= 700);
      if (ti < (to ? 3 : 4.5))
        tuongPhan.push({ ti: Math.round(ti * 100) / 100, o: `${hex(m)} trên ${hex(nen)}, ${co}px ${moTa(el)}` });
    }
  }

  const chamNho = [], manDau = { nut: 0, lienKet: 0, oNhap: 0 };
  const boChon = "a[href],button,input:not([type=hidden]),select,textarea,[role=button],[role=tab],[role=link],[onclick]";
  for (const el of document.querySelectorAll(boChon)) {
    const r = hienRa(el);
    if (!r) continue;
    const y = r.top + scrollY;
    if (y < H) {
      if (el.matches("a[href],[role=link]")) manDau.lienKet++;
      else if (el.matches("input,select,textarea")) manDau.oNhap++;
      else manDau.nut++;
    }
    const trongDong = el.tagName === "A" && getComputedStyle(el).display === "inline" &&
      el.parentElement && el.parentElement.innerText.trim().length > el.innerText.trim().length + 20;
    // Ô chọn và nút radio thường được nhãn bọc ngoài nới vùng chạm.
    const coNhan = el.matches("input[type=checkbox],input[type=radio]") && el.closest("label");
    if (!trongDong && !coNhan && (r.width < 44 || r.height < 44) && r.width < W * 0.9)
      chamNho.push(`${Math.round(r.width)}×${Math.round(r.height)} ${moTa(el)}`);
  }

  const tran = [];
  const rongTrang = document.documentElement.scrollWidth;
  if (rongTrang > W + 1)
    for (const el of document.body.querySelectorAll("*")) {
      const r = hienRa(el);
      if (r && r.right > W + 1 && r.left < W && tran.length < 5) tran.push(`${moTa(el)} dư ${Math.round(r.right - W)}px`);
    }

  const cuonTrong = [];
  for (const el of document.body.querySelectorAll("*")) {
    if (el.scrollWidth <= el.clientWidth + 8) continue;
    const r = hienRa(el);
    if (r && /auto|scroll/.test(getComputedStyle(el).overflowX))
      cuonTrong.push(`<${el.tagName.toLowerCase()}> rộng ${el.scrollWidth}px trong khung ${el.clientWidth}px`);
  }

  const tieuDe = [...document.querySelectorAll("h1,h2,h3,h4,h5,h6")].filter(hienRa)
    .map((h) => `${h.tagName.toLowerCase()}: ${h.innerText.trim().replace(/\s+/g, " ").slice(0, 50)}`);
  const anh = [...document.images].filter(hienRa);

  return {
    tieuDeTrang: document.title,
    soManCuon: Math.round((document.documentElement.scrollHeight / H) * 10) / 10,
    tranNgang: rongTrang > W + 1 ? { du: rongTrang - W, o: tran } : null,
    cuonTrong: cuonTrong.slice(0, 5),
    soTu, soTuManDau, manDau,
    coChu: xep(coChu, 12).map(([k, v]) => `${k}px (${v} ký tự)`),
    soCoChu: coChu.size,
    kieuChu: xep(kieuChu, 5).map(([k]) => k),
    mauChu: xep(mauChu, 10).map(([k, v]) => `${k} (${v} ký tự)`),
    soMauChu: mauChu.size,
    chuNho: { so: chuNho.length, o: [...new Set(chuNho)].slice(0, 6) },
    tuongPhanThap: { so: tuongPhan.length, o: [...new Set(tuongPhan.sort((a, b) => a.ti - b.ti).map((t) => `${t.ti}:1 ${t.o}`))].slice(0, 8) },
    chamNho: { so: chamNho.length, o: [...new Set(chamNho)].slice(0, 8) },
    chuBiCat: { so: catChu.length, o: [...new Set(catChu)].slice(0, 6) },
    tieuDe: tieuDe.slice(0, 15),
    anh: { so: anh.length, thieuAlt: anh.filter((i) => !i.hasAttribute("alt")).length, hong: anh.filter((i) => i.complete && !i.naturalWidth).length },
  };
}

(async () => {
  const ts = docThamSo(process.argv.slice(2));
  if (!ts.diaChi.length) {
    console.error("Dùng: node chup.cjs <url | tệp.html>... [--ra <thư mục>] [--buoc <tệp.cjs>] [--toi]");
    process.exit(2);
  }
  const { chromium } = napPlaywright();
  const ra = path.resolve(ts.ra || fs.mkdtempSync(path.join(os.tmpdir(), "che-")));
  fs.mkdirSync(ra, { recursive: true });
  const buoc = ts.buoc ? require(path.resolve(ts.buoc)) : {};
  const br = await chromium.launch({ headless: true, channel: "chrome" }).catch(() => chromium.launch({ headless: true }));
  const ketQua = [];
  let phien;
  try {
    for (const k of KHO) {
      const ctx = await br.newContext({
        viewport: { width: k.rong, height: k.cao },
        deviceScaleFactor: k.tiLe,
        isMobile: !!k.diDong,
        hasTouch: !!k.diDong,
        colorScheme: ts.toi ? "dark" : "light",
        storageState: phien,
      });
      const page = await ctx.newPage();
      const loi = [];
      page.on("console", (m) => m.type() === "error" && loi.push(m.text().slice(0, 160)));
      page.on("pageerror", (e) => loi.push(String(e).slice(0, 160)));
      page.on("requestfailed", (r) => loi.push(`tải hỏng: ${r.url().slice(0, 120)}`));
      if (!phien && buoc.truoc) {
        await buoc.truoc(page);
        phien = await ctx.storageState();
      }
      for (const [i, d] of ts.diaChi.entries()) {
        const url = thanhUrl(d);
        loi.length = 0;
        await page.goto(url, { waitUntil: "load", timeout: 45000 });
        await page.waitForLoadState("networkidle", { timeout: 8000 }).catch(() => {});
        if (buoc.sau) await buoc.sau(page, url);
        await page.waitForTimeout(400);
        const goc = path.join(ra, `${tenTep(url, i)}-${k.rong}${ts.toi ? "-toi" : ""}`);
        await page.screenshot({ path: `${goc}-dau.png` });
        const cao = await page.evaluate(() => document.documentElement.scrollHeight);
        if (cao > k.cao + 40) {
          // Ảnh quá dài thì model đọc không rõ chữ, nên cắt ở CAO_TOI_DA.
          if (cao > CAO_TOI_DA) await page.setViewportSize({ width: k.rong, height: Math.round(CAO_TOI_DA / k.tiLe) });
          await page.screenshot({ path: `${goc}-ca.png`, fullPage: cao <= CAO_TOI_DA });
          await page.setViewportSize({ width: k.rong, height: k.cao });
        }
        const do_ = await page.evaluate(doTrang);
        ketQua.push({ url, kho: k.rong, nen: ts.toi ? "tối" : "sáng", anhDau: `${goc}-dau.png`, anhCa: cao > k.cao + 40 ? `${goc}-ca.png` : null, biCat: cao > CAO_TOI_DA, ...do_, loiTrang: [...new Set(loi)].slice(0, 8) });
      }
      await ctx.close();
    }
  } finally {
    await br.close();
  }
  const tepSoDo = path.join(ra, ts.toi ? "so-do-toi.json" : "so-do.json");
  fs.writeFileSync(tepSoDo, JSON.stringify(ketQua, null, 2));

  for (const r of ketQua) {
    const dong = [
      `\n== ${r.url} · khổ ${r.kho} · nền ${r.nen}`,
      `ảnh màn đầu: ${r.anhDau}`,
      r.soTu ? null : "TRANG TRỐNG: không có chữ nào. Trang chưa dựng xong, cần đăng nhập, hoặc phải mở qua máy chủ dev.",
      r.anhCa ? `ảnh cả trang: ${r.anhCa}${r.biCat ? ` (cắt ở ${CAO_TOI_DA}px)` : ""}` : "cả trang vừa một màn",
      `dài ${r.soManCuon} màn cuộn · ${r.soTu} từ, màn đầu ${r.soTuManDau} từ · màn đầu có ${r.manDau.nut} nút, ${r.manDau.lienKet} liên kết, ${r.manDau.oNhap} ô nhập`,
      `${r.soCoChu} cỡ chữ: ${r.coChu.join(", ")}`,
      `kiểu chữ: ${r.kieuChu.join(", ")} · ${r.soMauChu} màu chữ: ${r.mauChu.join(", ")}`,
      r.tranNgang ? `TRÀN NGANG ${r.tranNgang.du}px: ${r.tranNgang.o.join(" | ")}` : null,
      r.cuonTrong.length ? `phải kéo ngang bên trong mới thấy hết: ${r.cuonTrong.join(" | ")}` : null,
      r.tuongPhanThap.so ? `tương phản thấp ${r.tuongPhanThap.so} chỗ: ${r.tuongPhanThap.o.join(" | ")}` : null,
      r.chuNho.so ? `chữ dưới 12px ${r.chuNho.so} chỗ: ${r.chuNho.o.join(" | ")}` : null,
      r.chamNho.so ? `chỗ chạm dưới 44px ${r.chamNho.so} chỗ: ${r.chamNho.o.join(" | ")}` : null,
      r.chuBiCat.so ? `chữ bị cắt ${r.chuBiCat.so} chỗ: ${r.chuBiCat.o.join(" | ")}` : null,
      r.anh.hong || r.anh.thieuAlt ? `ảnh: ${r.anh.hong} hỏng, ${r.anh.thieuAlt} thiếu alt trên ${r.anh.so}` : null,
      r.tieuDe.length ? `tiêu đề: ${r.tieuDe.join(" · ")}` : "không có thẻ tiêu đề h1–h6",
      r.loiTrang.length ? `lỗi trang: ${r.loiTrang.join(" | ")}` : null,
    ];
    console.log(dong.filter(Boolean).join("\n"));
  }
  console.log(`\nSố đo đầy đủ: ${tepSoDo}`);
})().catch((e) => {
  console.error("Chụp hỏng:", e.message);
  process.exit(1);
});
