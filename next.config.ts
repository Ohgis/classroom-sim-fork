import type { NextConfig } from "next";

const nextConfig: NextConfig = {
    // VercelでMiddleware(Basic認証)やAPI Route(Gemini)を使うため、
    // output: 'export' は削除またはコメントアウトします。
    trailingSlash: true,
};

export default nextConfig;

