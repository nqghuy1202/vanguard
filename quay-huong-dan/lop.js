// Lớp phủ chạy TRONG trang đang quay: con trỏ, vòng bấm, khung rọi, phụ đề, số bước, thanh tiến độ, bìa chương.
// Nạp bằng addInitScript nên có ở mọi trang; trạng thái giữ trong sessionStorage để qua trang không mất.
// Nằm ở "top layer" (popover) nên luôn trên hộp thoại của trang. Không nhận chuột, không đổi gì của trang.
(() => {
  if (window.top !== window || window.__hd) return;
  const MAU = window.__hdMau || { dam: "#0b2f66", nhan: "#1f5fd0", nen: "#eef3fa" };
  const CSS = `
#hd-lop{position:fixed;inset:0;width:100vw;height:100vh;max-width:none;max-height:none;margin:0;padding:0;border:0;background:transparent;overflow:visible;pointer-events:none}
#hd-lop,#hd-lop *{box-sizing:border-box;font-family:-apple-system,BlinkMacSystemFont,"Helvetica Neue","Segoe UI",Roboto,sans-serif;letter-spacing:0}
#hd-soi{position:fixed;z-index:2;border-radius:10px;opacity:0;transition:opacity .28s ease,left .3s ease,top .3s ease,width .3s ease,height .3s ease;
 box-shadow:0 0 0 9999px rgba(9,20,45,.34),0 0 0 2px ${MAU.nhan},0 0 0 7px rgba(31,95,208,.22)}
#hd-phu{position:fixed;left:50%;bottom:44px;transform:translate(-50%,10px);z-index:5;max-width:1180px;opacity:0;transition:opacity .3s ease,transform .3s ease;
 background:rgba(11,28,60,.93);color:#fff;padding:13px 24px 14px 22px;border-radius:8px;border-left:5px solid ${MAU.nhan};font-size:25px;line-height:1.38;font-weight:500;text-align:left;
 box-shadow:0 10px 30px rgba(9,20,45,.28)}
#hd-phu.hien{opacity:1;transform:translate(-50%,0)}
#hd-so{position:fixed;right:26px;top:22px;z-index:5;opacity:0;transition:opacity .3s ease;background:#fff;color:${MAU.dam};border:1px solid #d5deec;border-radius:6px;
 padding:7px 14px;font-size:17px;font-weight:600;box-shadow:0 4px 14px rgba(9,20,45,.12)}
#hd-so.hien{opacity:1}
#hd-so b{color:${MAU.nhan};font-weight:700}
#hd-tien{position:fixed;left:0;bottom:0;height:5px;z-index:6;background:${MAU.nhan};width:0;transition:width .6s ease;opacity:.9}
#hd-tro{position:fixed;z-index:9;left:0;top:0;width:24px;height:24px;margin:-3px 0 0 -4px;filter:drop-shadow(0 2px 3px rgba(0,0,0,.35))}
.hd-gon{position:fixed;z-index:8;width:18px;height:18px;margin:-9px 0 0 -9px;border-radius:50%;border:3px solid ${MAU.nhan};animation:hdg .5s ease-out forwards}
@keyframes hdg{from{transform:scale(.6);opacity:.95}to{transform:scale(3.4);opacity:0}}
#hd-bia{position:fixed;inset:0;z-index:7;display:flex;flex-direction:column;align-items:flex-start;justify-content:center;gap:20px;padding:0 150px;opacity:0;visibility:hidden;
 transition:opacity .45s ease,visibility .45s;background:linear-gradient(120deg,#fff 0%,${MAU.nen} 62%,#dfe9f7 100%);color:${MAU.dam}}
#hd-bia.hien{opacity:1;visibility:visible}
#hd-bia::before{content:"";position:absolute;left:0;top:0;bottom:0;width:14px;background:${MAU.dam}}
#hd-bia .nhan{font-size:22px;font-weight:700;letter-spacing:.14em;text-transform:uppercase;color:${MAU.nhan}}
#hd-bia h1{font-size:74px;line-height:1.14;margin:0;font-weight:800;color:${MAU.dam};max-width:1250px}
#hd-bia p{font-size:30px;line-height:1.45;margin:0;max-width:1150px;color:#33466b}
#hd-bia .gach{width:120px;height:6px;background:${MAU.nhan};border-radius:3px}
#hd-bia.hien>*{animation:hdl .6s ease both}
#hd-bia.hien>*:nth-child(2){animation-delay:.08s}#hd-bia.hien>*:nth-child(3){animation-delay:.16s}#hd-bia.hien>*:nth-child(4){animation-delay:.24s}#hd-bia.hien>*:nth-child(5){animation-delay:.32s}
@keyframes hdl{from{opacity:0;transform:translateY(22px)}to{opacity:1;transform:none}}
#hd-bia ol{margin:6px 0 0;padding:0;list-style:none;display:grid;grid-template-columns:repeat(2,minmax(0,1fr));gap:12px 44px;font-size:27px;color:#22365f}
#hd-bia ol li{display:flex;gap:14px;align-items:baseline}#hd-bia ol b{color:${MAU.nhan};font-weight:800;min-width:30px}`;
  const lay = (k) => { try { return JSON.parse(sessionStorage.getItem(k) || "null"); } catch { return null; } };
  const dat = (k, v) => { try { sessionStorage.setItem(k, JSON.stringify(v)); } catch {} };
  const $ = (id) => document.getElementById(id);
  let biaDangHien = "";
  const ve = () => {
    if (!$("hd-lop")) return;
    const phu = lay("hd-phu"), so = lay("hd-so"), bia = lay("hd-bia"), tro = lay("hd-tro") || [innerWidth * 0.55, innerHeight * 0.5], tien = lay("hd-tien") || 0;
    $("hd-phu").textContent = phu || ""; $("hd-phu").classList.toggle("hien", Boolean(phu) && !bia);
    $("hd-so").innerHTML = so ? `Bước <b>${so[0]}</b>/${so[1]}${so[2] ? " · " + so[2].replace(/[<>&]/g, "") : ""}` : ""; $("hd-so").classList.toggle("hien", Boolean(so) && !bia);
    $("hd-tien").style.width = tien * 100 + "%";
    const khoa = JSON.stringify(bia || "");
    if (khoa !== biaDangHien) { biaDangHien = khoa; if (bia) $("hd-bia").innerHTML = bia; $("hd-bia").classList.toggle("hien", Boolean(bia)); }
    $("hd-tro").style.left = tro[0] + "px"; $("hd-tro").style.top = tro[1] + "px"; $("hd-tro").style.opacity = bia ? "0" : "1";
  };
  const dung = () => {
    if (!document.documentElement || $("hd-lop")) return;
    const l = document.createElement("div"); l.id = "hd-lop"; l.setAttribute("aria-hidden", "true"); l.setAttribute("popover", "manual");
    l.innerHTML = `<style>${CSS}</style><div id="hd-soi"></div><div id="hd-bia"></div><div id="hd-phu"></div><div id="hd-so"></div><div id="hd-tien"></div>
<svg id="hd-tro" viewBox="0 0 24 24"><path d="M4 2l15 11-6.5 1.2 3.8 7-2.7 1.4-3.8-7L5 20z" fill="#111" stroke="#fff" stroke-width="1.6" stroke-linejoin="round"/></svg>`;
    document.documentElement.appendChild(l); try { l.showPopover(); } catch {} biaDangHien = ""; ve();
  };
  // Hộp thoại của trang mở sau thì nằm trên: đưa lớp phủ lên lại.
  let soHop = 0;
  const nang = () => { dung(); const n = document.querySelectorAll("dialog[open]").length, l = $("hd-lop"); if (l && n !== soHop) { soHop = n; try { l.hidePopover(); l.showPopover(); } catch {} } };
  window.__hd = {
    dat(k, v) { dat("hd-" + k, v); ve(); },
    soi(r) { const s = $("hd-soi"); if (!s) return; if (!r) { s.style.opacity = "0"; return; } Object.assign(s.style, { left: r.x - 8 + "px", top: r.y - 8 + "px", width: r.width + 16 + "px", height: r.height + 16 + "px", opacity: "1" }); },
    an(co) { const l = $("hd-lop"); if (l) l.style.visibility = co ? "hidden" : "visible"; },
  };
  addEventListener("mousemove", (e) => { dat("hd-tro", [e.clientX, e.clientY]); const t = $("hd-tro"); if (t) { t.style.left = e.clientX + "px"; t.style.top = e.clientY + "px"; } }, true);
  addEventListener("mousedown", (e) => { const g = document.createElement("div"); g.className = "hd-gon"; g.style.left = e.clientX + "px"; g.style.top = e.clientY + "px"; ($("hd-lop") || document.documentElement).appendChild(g); setTimeout(() => g.remove(), 560); }, true);
  if (document.readyState === "loading") addEventListener("DOMContentLoaded", dung); else dung();
  setInterval(nang, 120);
})();
