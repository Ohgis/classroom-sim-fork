// 学校種
export type SchoolType = '小学校' | '中学校';

// 学年（小学校1-6年、中学校1-3年）
export type GradeLevel = 1 | 2 | 3 | 4 | 5 | 6;

// 生徒モデル
export interface Student {
    id: string;
    name: string;
    gradeLabel: string; // 表示用: 例「小3」「中1」
    academicStrength: string;
    weakSubject: string;
    skill: string;
    hobby: string;
    afterSchoolActivity: string;
    familyEnvironment: string;
    clubActivity: string;
    futureDream: string;
    developmentalTrait: string;
    // 氷山モデル（水面下パラメータ）
    devSupportStatus: 'なし' | 'グレーゾーン（未支援）' | '診断・支援あり';
    devBehaviorHints: string[];   // 授業中に観察される行動例（水面上）
    devUnderlyingCause: string;   // 背景にある認知・感覚特性（水面下）
    devRippleResistance: number;  // 0.0〜1.0: 周囲の影響を受けにくさ
    attendanceStatus: '通常' | '保健室' | '不登校';
    engagement: {
        emotional: number;
        behavioral: number;
        cognitive: number;
        social: number;
    };
    traits: {
        // Big Fiveパーソナリティ (1-5のスケール)
        openness: number;         // 開放性
        conscientiousness: number; // 誠実性（学業成績と相関）
        extraversion: number;     // 外向性（SNSや交友のスピード）
        agreeableness: number;    // 調和性（同調するかどうかに影響）
        neuroticism: number;      // 情緒不安定性/神経症傾向

        // 愛着スタイル（安全基地の活用度合い）
        attachmentStyle: '安定型' | '不安・とらわれ型' | '回避・拒絶型' | '恐れ・未解決型';

        // スクールカースト（集団力学の階層）
        schoolCaste: '1軍（リーダー・人気者）' | '2軍（中間層）' | '3軍（目立たない層）';

        // 「固定した関係欲求（排他性）」と「内面共有欲求（親密さ）」のバランス (1-5)
        // 学年ごとに基本ステージが推移する
        fixedRelationshipDesire: number;
        innerSharingDesire: number;
    };
}

// 人間関係モデル
export interface Relationship {
    sourceId: string;
    targetId: string;
    type: 'Normal' | 'Friendship' | 'Conflict' | 'Aid';
}

// 学級モデル
export type ClassroomType =
    | '標準的なクラス'
    | '落ち着いたクラス'
    | '少し慣れている学級'
    | '荒れ始めの学級'
    | '孤立傾向の子がいる学級'
    | '不登校の子がいる学級'
    | '暴力が起きている学級'
    | '器物破損が多い学級';

// 月次スナップショット（推移グラフ用）
export interface MonthSnapshot {
    month: number;
    avgEmotional: number;
    avgBehavioral: number;
    avgCognitive: number;
    avgSocial: number;
    isolatedCount: number;
    conflictCount: number;
    friendshipCount: number;
    absentCount: number;
    nurseCount: number;
}

export interface Classroom {
    id: string;
    schoolType: SchoolType;
    grade: GradeLevel;
    type: ClassroomType;
    studentCount: number;
    students: Student[];
    relationships: Relationship[];
    isolatedStudentIds: string[];
    pinnedStudentIds?: string[]; // ピン留めされた生徒のID
    vision?: string; // 学級ビジョン
    policy?: string; // 指導方針
    currentMonth: number; // 4〜3（4月〜翌3月）
    monthHistory: MonthSnapshot[];
}

// イベント（トラブル）モデル
export interface Event {
    id: string;
    templateId?: string;
    title: string;
    description: string;
    severity: 1 | 2 | 3 | 4 | 5;
    involvedStudentIds: string[];
    isResolved: boolean;
    suggestedActions: SuggestedAction[];
    isFollowUp?: boolean;
}

export interface SuggestedAction {
    label: string;
    description: string;
    priority: 'high' | 'medium' | 'low';
}

// チャットメッセージモデル
export interface ChatMessage {
    id: string;
    role: 'user' | 'ai';
    content: string;
    timestamp: Date;
    isStreaming?: boolean;
}

// AIプロバイダー設定モデル
export type AIProvider = 'builtin' | 'ollama' | 'gemini';

export interface AIConfig {
    provider: AIProvider;
    userName: string;
    ollamaEndpoint: string;
    ollamaModel: string;
}

// 知識ベースドキュメント
export interface KnowledgeDocument {
    id: string;
    fileName: string;
    content: string; // 抽出されたテキスト全文
    sections: KnowledgeSection[]; // テキストの段落/セクション分割
    uploadedAt: Date;
}

export interface KnowledgeSection {
    id: string;
    title: string;
    content: string;
    keywords: string[];
}
