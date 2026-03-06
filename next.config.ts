import type { NextConfig } from "next";

const nextConfig: NextConfig = {
    output: 'export',     // 静的HTMLとして出力（Node.jsサーバー不要）
    trailingSlash: true,  // 静的ファイルのパス互換性
};

export default nextConfig;

