"""Đọc lời thuyết minh thành tệp .wav bằng VieNeu-TTS.
   uv run --project VieNeu-TTS python doc.py <loi.json> <thư mục ra> [giọng]
   loi.json: [{"k": "01", "doc": "câu cần đọc"}, ...]. Câu đã đọc (cùng giọng, cùng chữ) thì dùng lại."""
import hashlib, json, sys, wave
from pathlib import Path
sys.path.insert(0, str(Path(__file__).resolve().parent))
from giong import nap

loi = json.loads(Path(sys.argv[1]).read_text(encoding="utf-8"))
ra = Path(sys.argv[2]); ra.mkdir(parents=True, exist_ok=True)
giong = sys.argv[3] if len(sys.argv) > 3 else "Thái Sơn"
kho = Path(__file__).resolve().parent / "am-da-doc"; kho.mkdir(exist_ok=True)
v = None
kq = {}
for d in loi:
    chu = d["doc"].strip()
    tep = kho / (hashlib.sha1(f"{giong}|{chu}".encode()).hexdigest()[:20] + ".wav")
    if not tep.exists():
        if v is None:
            v = nap()
            if giong not in [ma for _, ma in v.list_preset_voices()]:
                sys.exit(f"Không có giọng '{giong}'. Có: " + ", ".join(ma for _, ma in v.list_preset_voices()))
        v.save(v.infer(chu, voice=giong), str(tep))
    with wave.open(str(tep)) as w:
        giay = w.getnframes() / w.getframerate()
    dich = ra / f"{d['k']}.wav"; dich.write_bytes(tep.read_bytes())
    kq[d["k"]] = round(giay, 3)
    print(d["k"], f"{giay:.1f}s", chu[:60], flush=True)
(ra / "thoi-luong.json").write_text(json.dumps(kq, ensure_ascii=False, indent=1), encoding="utf-8")
