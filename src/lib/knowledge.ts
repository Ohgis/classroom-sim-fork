import { KnowledgeDocument, KnowledgeSection } from '@/types';

function randomId(): string {
    return Math.random().toString(36).substring(2, 9);
}

// eslint-disable-next-line @typescript-eslint/no-explicit-any
declare global {
    interface Window {
        // eslint-disable-next-line @typescript-eslint/no-explicit-any
        pdfjsLib: any;
    }
}

const PDFJS_CDN = 'https://cdnjs.cloudflare.com/ajax/libs/pdf.js/3.11.174';

/**
 * layout.tsxで事前ロード済みのpdf.jsを取得する（ポーリングで待機）
 */
// eslint-disable-next-line @typescript-eslint/no-explicit-any
async function loadPdfJs(): Promise<any> {
    // 既にロード済みならすぐ返す
    if (typeof window !== 'undefined' && window.pdfjsLib) {
        window.pdfjsLib.GlobalWorkerOptions.workerSrc = `${PDFJS_CDN}/pdf.worker.min.js`;
        return window.pdfjsLib;
    }

    // lazyOnloadでロードされるので少し待つ
    return new Promise((resolve, reject) => {
        let attempts = 0;
        const maxAttempts = 50; // 5秒まで待機

        const check = () => {
            attempts++;
            if (typeof window !== 'undefined' && window.pdfjsLib) {
                window.pdfjsLib.GlobalWorkerOptions.workerSrc = `${PDFJS_CDN}/pdf.worker.min.js`;
                resolve(window.pdfjsLib);
            } else if (attempts >= maxAttempts) {
                // 最終手段：直接scriptタグを追加
                const script = document.createElement('script');
                script.src = `${PDFJS_CDN}/pdf.min.js`;
                script.onload = () => {
                    if (window.pdfjsLib) {
                        window.pdfjsLib.GlobalWorkerOptions.workerSrc = `${PDFJS_CDN}/pdf.worker.min.js`;
                        resolve(window.pdfjsLib);
                    } else {
                        reject(new Error('pdf.jsのロードに失敗しました'));
                    }
                };
                script.onerror = () => reject(new Error('pdf.jsのロードに失敗しました'));
                document.head.appendChild(script);
            } else {
                setTimeout(check, 100);
            }
        };
        check();
    });
}

/**
 * PDFファイルからテキストを抽出する
 */
export async function extractTextFromPDF(file: File): Promise<string> {
    const pdfjsLib = await loadPdfJs();

    const arrayBuffer = await file.arrayBuffer();
    const pdf = await pdfjsLib.getDocument({ data: arrayBuffer }).promise;

    const textParts: string[] = [];

    for (let i = 1; i <= pdf.numPages; i++) {
        const page = await pdf.getPage(i);
        const textContent = await page.getTextContent();
        const pageText = textContent.items
            // eslint-disable-next-line @typescript-eslint/no-explicit-any
            .map((item: any) => ('str' in item ? item.str : ''))
            .join(' ');
        textParts.push(pageText);
    }

    return textParts.join('\n\n');
}

/**
 * 抽出したテキストをセクションに分割する
 */
function parseIntoSections(text: string): KnowledgeSection[] {
    const sections: KnowledgeSection[] = [];

    // 段落で分割（空行2つ以上、またはページ区切り）
    const paragraphs = text.split(/\n{2,}/).filter(p => p.trim().length > 20);

    paragraphs.forEach((paragraph, index) => {
        const trimmed = paragraph.trim();
        // 最初の行をタイトルとして使用
        const lines = trimmed.split('\n');
        const title = lines[0].substring(0, 60).trim() || `セクション ${index + 1}`;
        const content = trimmed;

        // キーワード抽出（簡易版：頻出の教育関連キーワードをマッチ）
        const educationKeywords = [
            'いじめ', '不登校', 'トラブル', '対応', '指導', '保護者', '相談',
            '発達', '支援', '配慮', 'エンゲージメント', '学級経営', '生徒指導',
            '問題行動', 'カウンセリング', '連携', 'チーム', '観察', 'アセスメント',
            '予防', '早期発見', '関係', '信頼', 'コミュニケーション', '声かけ',
            '居場所', '安心', '自己肯定感', 'ソーシャルスキル', '規範意識',
            '暴力', '暴言', '喧嘩', 'ケンカ', 'SNS', 'ネット', '盗難', '紛失',
            '孤立', '友人関係', 'グループ', '仲間はずれ', '無視',
            '学習意欲', '集中', '授業', 'クラス', '学級',
            '多動', '不注意', 'ADHD', 'ASD', 'LD', '特別支援',
            '養護教諭', '学年主任', 'スクールカウンセラー', '管理職',
        ];

        const keywords = educationKeywords.filter(kw =>
            content.includes(kw)
        );

        if (content.length > 10) {
            sections.push({
                id: `section-${index}-${randomId()}`,
                title,
                content,
                keywords,
            });
        }
    });

    return sections;
}

/**
 * PDFファイルからKnowledgeDocumentを作成する
 */
export async function createKnowledgeDocument(file: File): Promise<KnowledgeDocument> {
    const content = await extractTextFromPDF(file);
    const sections = parseIntoSections(content);

    return {
        id: `doc-${randomId()}`,
        fileName: file.name,
        content,
        sections,
        uploadedAt: new Date(),
    };
}

/**
 * チャットメッセージとイベントに関連するセクションを検索する
 */
export function searchKnowledgeBase(
    documents: KnowledgeDocument[],
    query: string,
    eventTitle?: string
): KnowledgeSection[] {
    if (documents.length === 0) return [];

    const searchTerms = [
        ...query.split(/\s+/),
        ...(eventTitle ? eventTitle.split(/\s+/) : []),
    ].filter(t => t.length >= 2);

    const scored: { section: KnowledgeSection; score: number; docName: string }[] = [];

    documents.forEach(doc => {
        doc.sections.forEach(section => {
            let score = 0;

            // キーワードマッチ
            searchTerms.forEach(term => {
                if (section.content.includes(term)) score += 2;
                if (section.keywords.some(kw => kw.includes(term) || term.includes(kw))) score += 3;
            });

            // 一般的な教育指導関連は少しスコアを加える
            if (section.keywords.length > 3) score += 1;

            if (score > 0) {
                scored.push({ section, score, docName: doc.fileName });
            }
        });
    });

    // スコア順に並べて上位3件を返す
    scored.sort((a, b) => b.score - a.score);
    return scored.slice(0, 3).map(s => s.section);
}
