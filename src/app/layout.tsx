import type { Metadata } from "next";
import Script from "next/script";
import { ClerkProvider } from '@clerk/nextjs';
import { jaJP } from "@clerk/localizations";
import "./globals.css";

export const metadata: Metadata = {
    title: "学級シミュレーション＆トラブル対応トレーニング",
    description: "教育志望者・若手教員向けの学級シミュレーション＆トラブル対応トレーニングアプリ",
};

export default function RootLayout({
    children,
}: Readonly<{
    children: React.ReactNode;
}>) {
    return (
        <ClerkProvider localization={jaJP}>
            <html lang="ja">
                <head>
                    <link
                        href="https://fonts.googleapis.com/css2?family=Inter:wght@400;500;600;700&family=Noto+Sans+JP:wght@400;500;600;700&display=swap"
                        rel="stylesheet"
                    />
                </head>
                <body>
                    {children}
                    <Script
                        src="https://cdnjs.cloudflare.com/ajax/libs/pdf.js/3.11.174/pdf.min.js"
                        strategy="lazyOnload"
                    />
                </body>
            </html>
        </ClerkProvider>
    );
}

