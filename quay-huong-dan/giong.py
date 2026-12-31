"""Nạp VieNeu-TTS chạy trên máy này. onnxruntime không nhận tệp mô hình nằm sau liên kết của kho đệm Hugging Face,
nên chép mô hình ra thư mục thật `mo-hinh/` một lần rồi đọc từ đó."""
import shutil
from pathlib import Path

GOC = Path(__file__).resolve().parent
MH = GOC / "mo-hinh"

def nap():
    from vieneu._v3_turbo_engine import onnx_runtime_lite as m
    goc = m.OnnxV3LiteEngine._fetch
    def lay(repo, files, subfolder):
        dich = MH / (repo.replace("/", "--") + (f"--{subfolder}" if subfolder else ""))
        if not dich.exists():
            shutil.copytree(goc(repo, files, subfolder), dich, symlinks=False)
        return dich
    m.OnnxV3LiteEngine._fetch = staticmethod(lay)
    from vieneu import Vieneu
    return Vieneu()
