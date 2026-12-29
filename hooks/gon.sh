#!/bin/sh
# gon: chạy một lệnh in nhiều (test, build, lint) mà chỉ đưa vài dòng vào context.
# Toàn bộ đầu ra nằm trong tệp log; xanh thì in 5 dòng cuối, đỏ thì in các dòng có lỗi và 30 dòng cuối.
# Dùng: sh gon.sh <lệnh> [tham số...]     Lệnh có ống dẫn: sh gon.sh sh -c '<lệnh>'
# Mã thoát là mã thoát của lệnh được bọc.

if [ $# -eq 0 ]; then
  echo "Dùng: sh gon.sh <lệnh> [tham số...]" >&2
  exit 2
fi

thu_muc="${TMPDIR:-/tmp}/vanguard-gon"
mkdir -p "$thu_muc" || exit 2
log="$thu_muc/$(date +%Y%m%d-%H%M%S)-$$.log"

bat_dau=$(date +%s)
"$@" > "$log" 2>&1
ma=$?
giay=$(( $(date +%s) - bat_dau ))
dong=$(wc -l < "$log" | tr -d ' ')

# Cắt mỗi dòng ở 300 ký tự: một dòng minified không được phép lấp đầy context.
if [ "$ma" -eq 0 ]; then
  echo "XANH (${giay}s, $dong dòng): $*"
  tail -n 5 "$log" | cut -c1-300
else
  echo "ĐỎ, mã thoát $ma (${giay}s, $dong dòng): $*"
  # Dòng báo lỗi hay nằm giữa log, không nằm ở cuối: nhặt chúng ra trước.
  loi=$(grep -n -i -E 'fail|error|not ok' "$log" | head -n 20 | cut -c1-300)
  if [ -n "$loi" ]; then
    echo "--- dòng có lỗi (số dòng trong log, tối đa 20) ---"
    echo "$loi"
  fi
  echo "--- 30 dòng cuối ---"
  tail -n 30 "$log" | cut -c1-300
fi
echo "Log đầy đủ: $log (cần thêm thì grep tệp này, đừng chạy lại lệnh)"
exit "$ma"
