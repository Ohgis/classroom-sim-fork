#!/bin/zsh
# 学級シミュレーション アプリ起動スクリプト
# ダブルクリックで起動できます

# PATHを読み込む（Finderから起動時にnpmが見つからない問題を解消）
export PATH="/usr/local/bin:/opt/homebrew/bin:$HOME/.nvm/versions/node/$(ls $HOME/.nvm/versions/node 2>/dev/null | tail -1)/bin:$PATH"
source "$HOME/.zshrc" 2>/dev/null || true

# プロジェクトディレクトリに移動
SCRIPT_DIR="$(cd "$(dirname "$0")" && pwd)"
cd "$SCRIPT_DIR"

echo "🏫 学級シミュレーションを起動中..."

# npm が見つかるか確認
if ! command -v npm &> /dev/null; then
    echo "❌ エラー: npm が見つかりません。"
    echo "   Node.js がインストールされていることを確認してください。"
    read -n 1
    exit 1
fi

# npm run dev をバックグラウンドで起動
PORT=3001 npm run dev &
DEV_PID=$!

# サーバーが応答するまで待機（最大30秒）
echo "⏳ サーバーを起動しています..."
for i in {1..30}; do
    if curl -s -o /dev/null -w "%{http_code}" http://localhost:3001 2>/dev/null | grep -q "200"; then
        break
    fi
    sleep 1
    printf "."
done
echo ""

# ブラウザで開く
open "http://localhost:3001"

echo "✅ アプリが起動しました！"
echo "   ⚠️ 終了するには、このウィンドウを閉じるか Ctrl+C を押してください。"

trap "kill $DEV_PID 2>/dev/null; exit" INT TERM EXIT
wait $DEV_PID
