#!/usr/bin/env bash
# Chạy trên máy chủ, do job deploy gọi hoặc gọi tay:
#   UNG_DUNG=<tên> deploy.sh <thẻ>       kéo ảnh → chạy → thử DUONG_KIEM; không đạt thì quay về bản trước
#   UNG_DUNG=<tên> deploy.sh lui         quay về bản trước
#   UNG_DUNG=<tên> deploy.sh trang-thai
# Thư mục ứng dụng (mặc định ~/<UNG_DUNG>) có sẵn .env, chmod 600, có dòng CONG=<cổng trên máy chủ>.
set -euo pipefail
GOC="$(cd "$(dirname "$0")" && pwd)"
: "${UNG_DUNG:?đặt UNG_DUNG}"
TM="${THU_MUC:-$HOME/$UNG_DUNG}"
DUONG_KIEM="${DUONG_KIEM:-/}"
SO_LAN="${SO_LAN:-40}"
GIU=3

[ -f "$TM/.env" ] || { echo "Thiếu $TM/.env"; exit 1; }
CONG="$(sed -n 's/^CONG=//p' "$TM/.env" | head -n 1)"
[ -n "$CONG" ] || { echo "$TM/.env thiếu dòng CONG="; exit 1; }
export CONG
mkdir -p "$TM/ban"
doc() { cat "$TM/$1" 2>/dev/null || true; }
dc() { local the="$1"; shift; THE="$the" docker compose -p "$UNG_DUNG" --env-file "$TM/.env" -f "$TM/ban/$the.yaml" "$@"; }

khoe() {
  local ma i
  for ((i = 0; i < SO_LAN; i++)); do
    ma="$(curl -s -o /dev/null -m 5 -w '%{http_code}' "http://127.0.0.1:$CONG$DUONG_KIEM" || true)"
    [ "$ma" = 200 ] && return 0
    sleep 3
  done
  echo "Không trả 200 ở $DUONG_KIEM (lần cuối: $ma)."
  return 1
}
len() { dc "$1" up -d --remove-orphans && khoe; }

# Giữ GIU bản mới nhất cùng bản đang chạy và bản trước; chỉ xoá ảnh mang đúng thẻ cũ.
don() {
  local the anh
  # shellcheck disable=SC2012  # tên tệp là thẻ commit do script tự đặt
  ls -1t "$TM/ban" | sed -n 's/\.yaml$//p' | tail -n +$((GIU + 1)) | while read -r the; do
    if [ "$the" = "$(doc hien-tai)" ] || [ "$the" = "$(doc truoc)" ]; then continue; fi
    dc "$the" config --images 2>/dev/null < /dev/null | while read -r anh; do
      case "$anh" in *":$the") docker image rm "$anh" >/dev/null 2>&1 < /dev/null || true ;; esac
    done
    rm -f "$TM/ban/$the.yaml"
  done
}

if [ "${1:-}" != trang-thai ] && command -v flock >/dev/null; then
  exec 9> "$TM/.khoa"
  flock -n 9 || { echo "Đang có lần deploy khác chạy."; exit 1; }
fi

case "${1:-}" in
  trang-thai)
    echo "Đang chạy: $(doc hien-tai) · bản trước: $(doc truoc)"
    [ -z "$(doc hien-tai)" ] || dc "$(doc hien-tai)" ps
    ;;
  lui)
    cu="$(doc truoc)"; nay="$(doc hien-tai)"
    [ -n "$cu" ] || { echo "Không có bản trước."; exit 1; }
    len "$cu" || { echo "Bản trước $cu cũng không đạt."; exit 1; }
    echo "$nay" > "$TM/truoc"; echo "$cu" > "$TM/hien-tai"
    echo "Đã quay về $cu."
    ;;
  "" | *[!A-Za-z0-9._-]*) echo "Dùng: deploy.sh <thẻ> | lui | trang-thai"; exit 64 ;;
  *)
    the="$1"; nay="$(doc hien-tai)"
    cp "$GOC/compose.yaml" "$TM/ban/$the.yaml"
    dc "$the" pull || { echo "Không kéo được ảnh $the. Bản đang chạy giữ nguyên."; exit 1; }
    if len "$the"; then
      [ "$nay" = "$the" ] || echo "$nay" > "$TM/truoc"
      echo "$the" > "$TM/hien-tai"
      don
      echo "Xong: đang chạy $the."
    else
      echo "Bản $the không đạt. Nhật ký:"; dc "$the" logs --tail 60 || true
      if [ -z "$nay" ]; then echo "Chưa có bản trước để quay về."
      elif len "$nay"; then echo "Đã quay về $nay."
      else echo "NGUY CẤP: bản cũ $nay cũng không chạy lại được."; fi
      exit 1
    fi
    ;;
esac
