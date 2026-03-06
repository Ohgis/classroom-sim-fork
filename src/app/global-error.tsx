'use client';

export default function GlobalError({
    error,
    reset,
}: {
    error: Error & { digest?: string };
    reset: () => void;
}) {
    return (
        <html lang="ja">
            <body>
                <div className="p-4 bg-red-50 text-red-900 absolute inset-0 flex flex-col items-center justify-center z-50">
                    <h2 className="text-xl font-bold mb-4">致命的なエラーが発生しました</h2>
                    <pre className="p-4 bg-white rounded border border-red-200 overflow-auto max-w-full text-sm mb-4">
                        {error.message}
                    </pre>
                    <button
                        className="px-4 py-2 bg-red-600 text-white rounded hover:bg-red-700"
                        onClick={() => reset()}
                    >
                        もう一度試す / Try again
                    </button>
                </div>
            </body>
        </html>
    );
}
