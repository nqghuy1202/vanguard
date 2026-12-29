#!/bin/sh
# Nạp luật vanguard, rồi nạp lại việc đang làm dở nếu repo có .vanguard/viec.md.
# Chạy ở SessionStart (startup, clear, compact): những gì in ra đi vào context của phiên.

goc=$(dirname "$0")/..
cat "$goc/luat.md"
printf '\nLệnh `gon` của luật 6 trong phiên này: `sh "%s/hooks/gon.sh" <lệnh>`\n' "$(cd "$goc" && pwd)"

viec="${CLAUDE_PROJECT_DIR:-.}/.vanguard/viec.md"
[ -f "$viec" ] || exit 0

# Trần 4000 byte: tệp trạng thái phình to thì chính nó làm đầy context.
tran=4000
co=$(wc -c < "$viec" | tr -d ' ')

printf '\n\n# Việc đang làm dở (nạp từ .vanguard/viec.md)\n\n'
printf 'Đây là trạng thái đã ghi của việc đang làm trong repo này. Làm tiếp từ "Bước kế tiếp", không hỏi lại điều đã chốt. Lời giao mới của người dùng không liên quan thì theo lời giao mới và báo một dòng rằng việc này còn dở.\n\n'
head -c "$tran" "$viec"
if [ "$co" -gt "$tran" ]; then
  printf '\n\n[Tệp dài %s byte, chỉ nạp %s byte đầu. Rút gọn tệp: bỏ chi tiết đã xong, giữ quyết định và bước kế tiếp.]\n' "$co" "$tran"
fi
exit 0
