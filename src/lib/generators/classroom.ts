import { Student, Relationship, Classroom, ClassroomType, SchoolType, GradeLevel } from '@/types';
import { ClassroomDynamics } from './dynamics';

// ======= 名前データ =======
const lastNames = [
    '佐藤', '鈴木', '高橋', '田中', '伊藤', '渡辺', '山本', '中村', '小林', '加藤',
    '吉田', '山田', '松本', '井上', '木村', '林', '斎藤', '清水', '山崎', '阿部',
    '森', '池田', '橋本', '山口', '石川', '前田', '藤田', '小川', '岡田', '後藤',
    '長谷川', '村上', '近藤', '石井', '坂本', '遠藤', '青木', '藤井', '西村', '福田',
    // 外国籍の児童生徒に見られる名字（ブラジル、中国、フィリピン、ペルー系など）
    'サントス', 'リム', 'チェン', 'ラモス', 'グエン',
];

const firstNamesMale = [
    '大翔', '蓮', '颯太', '陽太', '悠真', '湊', '朝陽', '蒼', '樹', '悠人',
    '翔', '陸', '新', '結翔', '海翔', '奏太', '颯', '大和', '晴', '瑛太',
];

const firstNamesFemale = [
    '陽菜', '凛', '詩', '結菜', '杏', '芽依', '結衣', '咲良', '莉子', '結月',
    'さくら', '美月', '花', '琴音', '彩花', '心春', 'ひなた', '美咲', '愛莉', '杏奈',
];

// ======= 学年別データテーブル =======
interface GradeData {
    academicStrengths: string[];
    skills: string[];
    hobbies: string[];
    relationshipModifiers: {
        friendshipMultiplier: number;
        conflictMultiplier: number;
        isolationMultiplier: number;
        aidMultiplier: number;
    };
}

function gradeKey(schoolType: SchoolType, grade: GradeLevel): string {
    return `${schoolType}-${grade}`;
}

const gradeDataMap: Record<string, GradeData> = {
    '小学校-1': {
        academicStrengths: ['国語', '算数', '生活', '体育', '音楽', '図工', '特になし'],
        skills: ['かけっこ', 'お絵描き', '音楽', '工作', '虫とり', 'ダンス', '特になし'],
        hobbies: ['外遊び', 'お絵描き', 'ブロック遊び', 'ゲーム', '虫とり', '折り紙', 'ぬりえ', 'なわとび', 'おままごと', 'テレビ'],
        relationshipModifiers: { friendshipMultiplier: 1.3, conflictMultiplier: 0.6, isolationMultiplier: 0.5, aidMultiplier: 0.8 },
    },
    '小学校-2': {
        academicStrengths: ['国語', '算数', '生活', '体育', '音楽', '図工', '特になし'],
        skills: ['かけっこ', 'お絵描き', '音楽', '工作', '読書', 'ダンス', '計算', '特になし'],
        hobbies: ['外遊び', 'お絵描き', 'ゲーム', '読書', 'なわとび', '折り紙', 'ドッジボール', '鬼ごっこ', 'テレビ', 'マンガ'],
        relationshipModifiers: { friendshipMultiplier: 1.2, conflictMultiplier: 0.7, isolationMultiplier: 0.5, aidMultiplier: 0.9 },
    },
    '小学校-3': {
        academicStrengths: ['国語', '算数', '理科', '社会', '体育', '音楽', '図工', '特になし'],
        skills: ['運動', '音楽', '絵を描く', '工作', '読書', '話し合い', 'リーダーシップ', '特になし'],
        hobbies: ['サッカー', '野球', 'ドッジボール', 'ゲーム', 'マンガ', '読書', '習い事', '外遊び', 'バスケ', 'なわとび'],
        relationshipModifiers: { friendshipMultiplier: 1.1, conflictMultiplier: 1.2, isolationMultiplier: 0.8, aidMultiplier: 1.0 },
    },
    '小学校-4': {
        academicStrengths: ['国語', '算数', '理科', '社会', '体育', '音楽', '図工', '特になし'],
        skills: ['運動', '音楽', '芸術', '読書', 'リーダーシップ', '話し合い', '工作', '特になし'],
        hobbies: ['サッカー', '野球', 'バスケ', 'ゲーム', 'マンガ', '読書', '習い事', '水泳', 'アニメ', 'ダンス'],
        relationshipModifiers: { friendshipMultiplier: 1.0, conflictMultiplier: 1.3, isolationMultiplier: 0.9, aidMultiplier: 1.0 },
    },
    '小学校-5': {
        academicStrengths: ['国語', '算数', '理科', '社会', '体育', '家庭科', '英語', '音楽', '図工', '特になし'],
        skills: ['運動', '音楽', '芸術', '読書', 'リーダーシップ', '話し合い', 'プログラミング', '料理', '特になし'],
        hobbies: ['サッカー', '野球', 'バスケ', '水泳', 'ゲーム', 'マンガ', '読書', 'YouTube', 'アニメ', 'ダンス', '音楽鑑賞', '料理'],
        relationshipModifiers: { friendshipMultiplier: 0.9, conflictMultiplier: 1.1, isolationMultiplier: 1.2, aidMultiplier: 1.1 },
    },
    '小学校-6': {
        academicStrengths: ['国語', '算数', '理科', '社会', '体育', '家庭科', '英語', '音楽', '図工', '特になし'],
        skills: ['運動', '音楽', '芸術', '読書', 'リーダーシップ', '話し合い', 'プログラミング', '料理', '特になし'],
        hobbies: ['サッカー', '野球', 'バスケ', '水泳', 'ゲーム', 'マンガ', '読書', 'YouTube', 'アニメ', 'ダンス', '音楽鑑賞', 'SNS', '料理'],
        relationshipModifiers: { friendshipMultiplier: 0.85, conflictMultiplier: 1.1, isolationMultiplier: 1.3, aidMultiplier: 1.1 },
    },
    '中学校-1': {
        academicStrengths: ['国語', '数学', '英語', '理科', '社会', '体育', '技術・家庭', '音楽', '美術', '特になし'],
        skills: ['運動', '音楽', '芸術', 'プログラミング', '読書', 'リーダーシップ', '話し合い', '料理', '特になし'],
        hobbies: ['部活動', 'ゲーム', 'マンガ', 'SNS', 'YouTube', 'アニメ', '音楽鑑賞', 'ダンス', '読書', '動画編集', 'サッカー', 'バスケ', '料理'],
        relationshipModifiers: { friendshipMultiplier: 0.9, conflictMultiplier: 1.0, isolationMultiplier: 1.4, aidMultiplier: 1.0 },
    },
    '中学校-2': {
        academicStrengths: ['国語', '数学', '英語', '理科', '社会', '体育', '技術・家庭', '音楽', '美術', '特になし'],
        skills: ['運動', '音楽', '芸術', 'プログラミング', '読書', 'リーダーシップ', '話し合い', '料理', '動画編集', '特になし'],
        hobbies: ['部活動', 'ゲーム', 'マンガ', 'SNS', 'YouTube', 'アニメ', '音楽鑑賞', 'ダンス', '読書', '動画編集', 'おしゃれ', '料理', 'プログラミング'],
        relationshipModifiers: { friendshipMultiplier: 0.8, conflictMultiplier: 1.4, isolationMultiplier: 1.3, aidMultiplier: 0.9 },
    },
    '中学校-3': {
        academicStrengths: ['国語', '数学', '英語', '理科', '社会', '体育', '技術・家庭', '音楽', '美術', '特になし'],
        skills: ['運動', '音楽', '芸術', 'プログラミング', '読書', 'リーダーシップ', '話し合い', '料理', '動画編集', '特になし'],
        hobbies: ['勉強', 'ゲーム', 'マンガ', 'SNS', 'YouTube', 'アニメ', '音楽鑑賞', '読書', '部活動', 'おしゃれ', '料理', 'プログラミング'],
        relationshipModifiers: { friendshipMultiplier: 0.9, conflictMultiplier: 1.0, isolationMultiplier: 1.1, aidMultiplier: 1.2 },
    },
};

// ======= 発達特性設定テーブル（エビデンスベース）=======
// 出典: 文部科学省2022年調査 / 学術研究
interface DevTraitConfig {
    trait: string;
    maleRate: number;    // 男子の基本発生率
    femaleRate: number;  // 女子の基本発生率
    // 学年補正係数（学年が上がるほど「隠れる/低下」傾向）
    gradeMultiplier: (schoolType: SchoolType, grade: GradeLevel) => number;
    behaviorHints: string[];    // 授業中に観察される行動（氷山の水面上）
    underlyingCause: string;    // 背景にある認知・感覚特性（氷山の水面下）
}

const devTraitConfigs: DevTraitConfig[] = [
    {
        trait: '多動傾向',
        maleRate: 0.028, femaleRate: 0.007,
        // 小学低学年で最大、中学で低下（外面化から内在化へ）
        gradeMultiplier: (s, g) => s === '小学校'
            ? (g <= 2 ? 1.5 : g <= 4 ? 1.2 : 1.0)
            : (g === 1 ? 0.8 : 0.6),
        behaviorHints: [
            '45分の授業のうち15分ほどで集中が切れ、席を立とうとする',
            '話し合いの場面で突然関係のない話題を話し始める',
            'ノートを書く途中で手が止まり、周囲をきょろきょろ見回す',
            '指示を聞いている途中で行動を始めてしまう',
        ],
        underlyingCause: '実行機能の弱さ（行動抑制・注意制御）と感覚刺激への過反応が背景にある可能性',
    },
    {
        trait: '不注意傾向',
        maleRate: 0.024, femaleRate: 0.016,
        gradeMultiplier: (s, g) => s === '小学校'
            ? (g <= 3 ? 1.2 : 1.0)
            : (g === 1 ? 0.9 : 0.8),
        behaviorHints: [
            '頻繁に消しゴムや定規など小物をなくし、授業の準備が遅れる',
            '問いかけに対して的外れな回答をする（指示を最後まで聞いていない）',
            'ノートがほぼ真っ白か、写す途中で止まっていることが多い',
            '板書の半分も写せないまま次の授業に進んでしまうことがある',
        ],
        underlyingCause: 'ワーキングメモリの容量不足と注意の選択・持続が困難な特性が背景にある可能性',
    },
    {
        trait: 'こだわり',
        maleRate: 0.013, femaleRate: 0.004,
        gradeMultiplier: (_s, _g) => 1.0,
        behaviorHints: [
            '班活動でルールの解釈をめぐり強く主張し、折り合いがつけられない',
            '比喩や冗談の表現を字義通りに受け取り、困惑した表情をする',
            '予定の変更（席替え・時間割の変更）に強い拒否感を示す',
            '特定の活動には驚異的な集中力を見せる一方、切り替えが難しい',
        ],
        underlyingCause: '社会的文脈の読み取りの困難と感覚・認知の単一焦点化特性が背景にある可能性',
    },
    {
        trait: '聴覚過敏',
        maleRate: 0.010, femaleRate: 0.006,
        gradeMultiplier: (_s, _g) => 1.0,
        behaviorHints: [
            '体育館など反響する場所でのイベント中に耳をふさぐ様子が見られる',
            '給食時間の騒音が続くと表情が硬くなり食事量が減る',
            'チャイムや突発的な音に過剰に驚くリアクションをする',
        ],
        underlyingCause: '感覚処理の過反応性（聴覚の閾値低下）が背景にある可能性。ASDやADHDと共存しやすい',
    },
    {
        trait: '書字困難',
        maleRate: 0.014, femaleRate: 0.008,
        gradeMultiplier: (s, g) => s === '小学校' ? 1.0 : 0.8,
        behaviorHints: [
            '漢字のテストで、読めているのに書くことができない漢字が多い',
            '板書をノートに写すだけで精一杯で、内容を考える余裕がない',
            '文字が極端に小さかったり、マス目や行からはみ出すことが多い',
        ],
        underlyingCause: '微細運動・視知覚の協調困難、または音韻処理の弱さが書字に影響している可能性',
    },
    {
        trait: '読みの困難',
        maleRate: 0.014, femaleRate: 0.008,
        gradeMultiplier: (s, g) => s === '小学校' ? 1.0 : 0.8,
        behaviorHints: [
            '音読の場面で、同学年の平均と比べて著しくスピードが遅い',
            '文章問題で答えがわかっているのに問題文を読むことに時間がかかる',
            '読んでいる行を指でなぞらないと、どこを読んでいるかわからなくなる',
        ],
        underlyingCause: '音韻処理・眼球運動の困難（ディスレクシア傾向）が背景にある可能性',
    },
    {
        trait: '通級指導',
        maleRate: 0.008, femaleRate: 0.005,
        gradeMultiplier: (_s, _g) => 1.0,
        behaviorHints: [
            '週に1〜2回、授業を中座して別室で指導を受けている',
            'クラスの活動から離れる時間があることを意識してか、少し距離を置いた様子がある',
        ],
        underlyingCause: '言語・コミュニケーション・学習面での個別支援が必要な状態。通常学級に在籍しながら特別指導を受けている',
    },
    {
        trait: '日本語指導が必要',
        maleRate: 0.008, femaleRate: 0.008,
        gradeMultiplier: (_s, _g) => 1.0,
        behaviorHints: [
            '指示の意味が分からず周囲の様子を見てから行動することが多い',
            '発表やグループ活動で言葉が出てこず、沈黙してしまう場面がある',
            '日常会話はできているが、教科書の文章になると理解が難しい',
        ],
        underlyingCause: '第一言語と日本語の差による言語処理負荷が高い状態。文化的背景の違いも関係している可能性',
    },
];

function getGradeData(schoolType: SchoolType, grade: GradeLevel): GradeData {
    const key = gradeKey(schoolType, grade);
    if (gradeDataMap[key]) return gradeDataMap[key];
    // 学年遷移中の不整合などに対するフォールバック
    return schoolType === '中学校' ? gradeDataMap['中学校-1'] : gradeDataMap['小学校-6'];
}

function makeGradeLabel(schoolType: SchoolType, grade: GradeLevel): string {
    return schoolType === '小学校' ? `小${grade}` : `中${grade}`;
}

export function randomId(): string {
    return Math.random().toString(36).substring(2, 9);
}

export function randomPick<T>(arr: T[]): T {
    return arr[Math.floor(Math.random() * arr.length)];
}

function clamp(val: number, min: number, max: number): number {
    return Math.max(min, Math.min(max, val));
}

function randomEngagement(base: number, variance: number): number {
    return clamp(Math.round(base + (Math.random() - 0.5) * 2 * variance), 1, 5);
}

function getSpecificLesson(schoolType: SchoolType, grade: GradeLevel, academicStrength: string, skill: string): string {
    const isHighGrade = schoolType === '中学校' || (schoolType === '小学校' && grade >= 4);

    // 強みやスキルから傾向を判定
    const sportsKeywords = ['体育', 'かけっこ', 'ダンス', '運動', 'サッカー', '野球', 'バスケ', '水泳'];
    const cultureKeywords = ['図工', '美術', '音楽', 'お絵描き', '芸術', '工作'];
    const academicKeywords = ['国語', '算数', '数学', '理科', '英語', 'プログラミング', '計算', '勉強', '社会'];

    const isSporty = sportsKeywords.includes(academicStrength) || sportsKeywords.includes(skill);
    const isCulture = cultureKeywords.includes(academicStrength) || cultureKeywords.includes(skill);
    const isAcademic = academicKeywords.includes(academicStrength) || academicKeywords.includes(skill);

    const candidates: string[] = [];

    if (isSporty) {
        candidates.push('水泳', '体操', '空手', '剣道', 'サッカークラブ', 'ミニバス');
        if (isHighGrade) candidates.push('テニス', 'ダンス教室', '陸上クラブ');
    }
    if (isCulture) {
        candidates.push('ピアノ', 'エレクトーン', '絵画教室', '習字', '書道');
        if (isHighGrade) candidates.push('バイオリン', 'ギター');
    }
    if (isAcademic) {
        candidates.push('公文', '学習塾', '英会話', 'そろばん', 'プログラミング教室');
    }

    // 特徴がない、もしくは共通の一般的なものを適度に追加
    if (candidates.length === 0) {
        candidates.push('水泳', 'ピアノ', '習字', '英会話', 'そろばん');
    }

    // 学年が高い場合は学習塾・進学塾の比重を増やす
    if (schoolType === '中学校') {
        candidates.push('学習塾', '学習塾', '進学塾', 'オンライン英会話');
    } else if (isHighGrade) {
        candidates.push('学習塾', '進学塾');
    }

    return randomPick(candidates);
}

export interface ClassroomProfile {
    engagementBase: { emotional: number; behavioral: number; cognitive: number; social: number };
    engagementVariance: number;
    /** 発達特性の基本発生率に対する環境要因の倍率（1.0=標準）*/
    devEnvironmentMultiplier: number;
    friendshipsPerStudent: number;
    aidsPerStudent: number;
    conflictsPerStudent: number;
    targetIsolationRate: number;
    absentRate: number;
    nurseRate: number;
}

export const classroomProfiles: Record<ClassroomType, ClassroomProfile> = {
    '標準的なクラス': {
        engagementBase: { emotional: 3, behavioral: 3, cognitive: 3, social: 3 },
        engagementVariance: 1.5,
        devEnvironmentMultiplier: 1.0,
        friendshipsPerStudent: 3.0,
        aidsPerStudent: 0.4,
        conflictsPerStudent: 0.35,
        targetIsolationRate: 0.05,
        absentRate: 0,
        nurseRate: 0,
    },
    '落ち着いたクラス': {
        engagementBase: { emotional: 4.5, behavioral: 4.5, cognitive: 4, social: 4.5 },
        engagementVariance: 0.8,
        devEnvironmentMultiplier: 0.8,  // 支援体制が整い、発見・対応が早い
        friendshipsPerStudent: 3.8,
        aidsPerStudent: 0.7,
        conflictsPerStudent: 0.15,
        targetIsolationRate: 0.02,
        absentRate: 0,
        nurseRate: 0,
    },
    '少し慣れている学級': {
        engagementBase: { emotional: 3.5, behavioral: 3, cognitive: 3, social: 3.5 },
        engagementVariance: 1.2,
        devEnvironmentMultiplier: 1.0,
        friendshipsPerStudent: 2.6,
        aidsPerStudent: 0.3,
        conflictsPerStudent: 0.5,
        targetIsolationRate: 0.07,
        absentRate: 0,
        nurseRate: 0.03,
    },
    '荒れ始めの学級': {
        engagementBase: { emotional: 2.5, behavioral: 1.8, cognitive: 2, social: 2.5 },
        engagementVariance: 1.5,
        devEnvironmentMultiplier: 1.3,  // 荒れた環境では特性が見過ごされやすい
        friendshipsPerStudent: 1.8,
        aidsPerStudent: 0.15,
        conflictsPerStudent: 1.0,
        targetIsolationRate: 0.12,
        absentRate: 0.03,
        nurseRate: 0.06,
    },
    '孤立傾向の子がいる学級': {
        engagementBase: { emotional: 3, behavioral: 3, cognitive: 3, social: 2 },
        engagementVariance: 1.5,
        devEnvironmentMultiplier: 1.1,
        friendshipsPerStudent: 2.4,
        aidsPerStudent: 0.35,
        conflictsPerStudent: 0.35,
        targetIsolationRate: 0.15,
        absentRate: 0,
        nurseRate: 0.03,
    },
    '不登校の子がいる学級': {
        engagementBase: { emotional: 3, behavioral: 3, cognitive: 3, social: 3 },
        engagementVariance: 1.5,
        devEnvironmentMultiplier: 1.1,
        friendshipsPerStudent: 2.4,
        aidsPerStudent: 0.3,
        conflictsPerStudent: 0.45,
        targetIsolationRate: 0.1,
        absentRate: 0.06,
        nurseRate: 0.06,
    },
    '暴力が起きている学級': {
        engagementBase: { emotional: 2, behavioral: 1.5, cognitive: 2, social: 2 },
        engagementVariance: 1.8,
        devEnvironmentMultiplier: 1.4,  // 最も特性が見過ごされやすい環境
        friendshipsPerStudent: 1.5,
        aidsPerStudent: 0.1,
        conflictsPerStudent: 1.5,
        targetIsolationRate: 0.15,
        absentRate: 0.05,
        nurseRate: 0.08,
    },
    '器物破損が多い学級': {
        engagementBase: { emotional: 2.2, behavioral: 1.5, cognitive: 2, social: 2.5 },
        engagementVariance: 1.6,
        devEnvironmentMultiplier: 1.2,
        friendshipsPerStudent: 1.8,
        aidsPerStudent: 0.15,
        conflictsPerStudent: 0.8,
        targetIsolationRate: 0.1,
        absentRate: 0.04,
        nurseRate: 0.05,
    },
};

function generateStudent(profile: ClassroomProfile, index: number, schoolType: SchoolType, grade: GradeLevel, usedLastNames: Set<string>): Student {
    const isMale = Math.random() > 0.5;
    const firstName = isMale ? randomPick(firstNamesMale) : randomPick(firstNamesFemale);

    // 名字の重複を避けるロジック
    let availableLastNames = lastNames.filter(name => !usedLastNames.has(name));
    // 全ての名字を使い切った場合はリセット（通常は40人クラスでも足りる）
    if (availableLastNames.length === 0) {
        availableLastNames = lastNames;
    }
    const lastName = randomPick(availableLastNames);
    usedLastNames.add(lastName);

    // ======================================
    // エビデンスベースの発達特性選定ロジック
    // 各特性を独立した確率で評価（重複あり）
    // ======================================
    const selectedTraits: DevTraitConfig[] = [];
    for (const config of devTraitConfigs) {
        const baseRate = isMale ? config.maleRate : config.femaleRate;
        const adjustedRate = baseRate * config.gradeMultiplier(schoolType, grade) * profile.devEnvironmentMultiplier;
        if (Math.random() < adjustedRate) {
            selectedTraits.push(config);
        }
    }
    // 最大2特性まで（最初の2つを採用）
    const activeTraits = selectedTraits.slice(0, 2);
    // 主特性（最初の特性）を developmentalTrait として使用
    const primaryTrait = activeTraits.length > 0 ? activeTraits[0] : null;
    const developmentalTrait = primaryTrait ? primaryTrait.trait : 'なし';

    // 行動観察ヒント: 一次特性から2件 + 二次特性から1件を組み合わせる
    let devBehaviorHints: string[] = [];
    if (primaryTrait) {
        devBehaviorHints = [...primaryTrait.behaviorHints.slice(0, 2)];
        if (activeTraits.length >= 2) {
            devBehaviorHints.push(activeTraits[1].behaviorHints[0]);
        }
    }
    const devUnderlyingCause = primaryTrait ? primaryTrait.underlyingCause : '';

    // 波及耐性: 特性なし→0.7, 特性あり→0.3〜0.5（周囲の影響を受けやすい）
    const devRippleResistance = activeTraits.length === 0 ? 0.7 + Math.random() * 0.3
        : 0.3 + Math.random() * 0.2;

    let attendanceStatus: Student['attendanceStatus'] = '通常';
    const r = Math.random();
    if (r < profile.absentRate) {
        attendanceStatus = '不登校';
    } else if (r < profile.absentRate + profile.nurseRate) {
        attendanceStatus = '保健室';
    }

    const gData = getGradeData(schoolType, grade);

    // スキルの選定時に、不登校や保健室登校の場合はリーダーシップや話し合いを除外する
    let availableSkills = [...gData.skills];
    if (attendanceStatus !== '通常') {
        availableSkills = availableSkills.filter(s => s !== 'リーダーシップ' && s !== '話し合い');
        // もしすべて除外されてしまった場合（通常はないが安全のため）
        if (availableSkills.length === 0) {
            availableSkills = ['特になし'];
        }
    }

    const academicStrength = randomPick(gData.academicStrengths);
    const skill = randomPick(availableSkills);
    let hobby = randomPick(gData.hobbies);
    if (hobby === '習い事') {
        hobby = getSpecificLesson(schoolType, grade, academicStrength, skill);
    }

    // 1. 苦手科目の生成（得意科目と被らないようにする）
    const availableWeak = gData.academicStrengths.filter(s => s !== academicStrength && s !== '特になし');
    const weakSubject = Math.random() < 0.2 || availableWeak.length === 0 ? '特になし' : randomPick(availableWeak);

    // 2. 放課後の過ごし方・SNSの利用状況
    const afterSchoolOptions = schoolType === '中学校' || (schoolType === '小学校' && grade >= 5)
        ? ['学習塾・進学塾', '家でゲーム・SNS', 'スマホで動画視聴', '友達と遊ぶ', '習い事', '一人で留守番', '部活動で遅い']
        : ['外遊び', '家でゲーム・動画', '習い事', '友達と遊ぶ', '学童保育', '一人で留守番'];
    const afterSchoolActivity = randomPick(afterSchoolOptions);

    // 3. 家庭環境・保護者のスタンス (標準的な家庭を多めに配置)
    const familyOptions = ['一般的な家庭', '一般的な家庭', '共働きで多忙', '共働きで多忙', '教育熱心（過干渉）', '学校に対してやや不信感', '放任主義', '一人親家庭'];
    const familyEnvironment = randomPick(familyOptions);

    // 4. 部活動・委員会・係活動
    let clubActivity = '特になし';
    if (schoolType === '中学校') {
        clubActivity = randomPick(['運動部（レギュラー層）', '運動部（控え層）', '文化部', '帰宅部']);
    } else if (grade >= 4) {
        clubActivity = randomPick(['地域のスポーツ少年団', '委員会活動に熱心', '特になし']);
    }

    // 5. 将来の夢・進路の希望
    const dreamOptions = ['YouTuber・配信者', 'プロゲーマー', 'スポーツ選手', '保育士', '公務員', 'ITエンジニア', '医師・看護師', 'クリエイター', 'まだ決まっていない', '特になし'];
    const futureDream = randomPick(dreamOptions);

    let baseEmotional = profile.engagementBase.emotional;
    let baseBehavioral = profile.engagementBase.behavioral;
    let baseCognitive = profile.engagementBase.cognitive;
    let baseSocial = profile.engagementBase.social;
    let variance = profile.engagementVariance;

    // ==========================================
    // 1. 発達特性によるエンゲージメントへの直接的影響
    // ==========================================
    if (developmentalTrait !== 'なし') {
        variance += 0.5; // 能力の凹凸を表現
    }
    switch (developmentalTrait) {
        case '多動傾向':
            baseBehavioral -= 0.5;   // 離席・立ち歩きで行動面が低い
            baseCognitive -= 0.3;    // 集中持続が困難
            baseSocial += 0.2;       // ただし活発な交流は見られることも
            break;
        case '不注意傾向':
            baseCognitive -= 0.5;    // 注意散漫で認知面が低い
            baseBehavioral -= 0.3;   // 忘れ物・提出物遅れ
            break;
        case 'こだわり':
            baseSocial -= 0.4;       // 対人柔軟性が低い
            baseCognitive += 0.3;    // 興味ある分野への集中力は高い
            break;
        case '聴覚過敏':
            baseEmotional -= 0.5;    // 教室環境がストレス
            baseBehavioral -= 0.2;   // 教室にいること自体が負荷
            break;
        case '書字困難':
            baseCognitive -= 0.3;    // 書く活動への意欲低下
            baseEmotional -= 0.2;    // 「できない」経験の蓄積
            break;
        case '読みの困難':
            baseCognitive -= 0.4;    // 読解活動への参加が困難
            baseEmotional -= 0.2;    // 「できない」経験の蓄積
            break;
        case '通級指導':
            baseSocial -= 0.2;       // 教室を離れる時間がある
            baseEmotional -= 0.1;    // 「みんなと違う」感覚
            break;
        case '日本語指導が必要':
            baseCognitive -= 0.5;    // 言語の壁で学習が困難
            baseSocial -= 0.3;       // コミュニケーションの壁
            baseEmotional -= 0.3;    // 孤立感・文化適応のストレス
            break;
    }

    // ==========================================
    // 2. 得意科目・趣味・スキルによる微調整
    // ==========================================
    const sportsKeywords = ['体育', 'かけっこ', 'ダンス', '運動', 'サッカー', '野球', 'バスケ', '水泳', '外遊び', '鬼ごっこ', 'ドッジボール', '部活動', '運動部'];
    const cultureKeywords = ['読書', 'お絵描き', '工作', '音楽', '芸術', 'プログラミング', '動画編集', '料理', '図工', '美術', '文化部'];
    const academicKeywords = ['国語', '算数', '数学', '英語', '理科', '社会', '家庭科', '技術・家庭', '勉強'];
    const socialKeywords = ['話し合い', 'リーダーシップ', 'SNS'];

    const hasSports = sportsKeywords.includes(academicStrength) || sportsKeywords.includes(skill) || sportsKeywords.includes(hobby) || sportsKeywords.includes(clubActivity);
    const hasCulture = cultureKeywords.includes(academicStrength) || cultureKeywords.includes(skill) || cultureKeywords.includes(hobby) || cultureKeywords.includes(clubActivity);
    const hasAcademic = academicKeywords.includes(academicStrength);
    const hasSocial = socialKeywords.includes(academicStrength) || socialKeywords.includes(skill) || socialKeywords.includes(hobby) || afterSchoolActivity.includes('SNS');

    // 得意科目がある子は「授業が楽しい」
    if (academicStrength !== '特になし') {
        baseEmotional += 0.3;
    }
    // 教科系が得意 → 認知＋感情
    if (hasAcademic) {
        baseCognitive += 0.5;
        baseEmotional += 0.2;
    }
    if (hasSports) {
        baseBehavioral += 0.5;
        baseSocial += 0.3;
        baseEmotional += 0.2;
    }
    if (hasCulture) {
        baseCognitive += 0.4;
        baseEmotional += 0.2;
    }
    if (hasSocial) {
        baseSocial += 0.8;
        baseCognitive += 0.2;
    }
    // 苦手科目がある場合
    if (weakSubject !== '特になし') {
        baseEmotional -= 0.2;
    }

    // ==========================================
    // 3. 放課後の過ごし方による影響
    // ==========================================
    switch (afterSchoolActivity) {
        case '友達と遊ぶ':
        case '外遊び':
            baseSocial += 0.3;
            baseEmotional += 0.1;    // 楽しい放課後体験
            break;
        case '学童保育':
            baseSocial += 0.2;       // 集団生活の経験
            baseBehavioral += 0.1;
            break;
        case '学習塾・進学塾':
            baseCognitive += 0.3;    // 学習習慣の定着
            baseEmotional -= 0.1;    // 疲労・プレッシャーの可能性
            break;
        case '習い事':
            baseBehavioral += 0.2;   // 活動への規律
            baseCognitive += 0.1;
            break;
        case '部活動で遅い':
            baseBehavioral += 0.3;   // 規律ある活動
            baseSocial += 0.2;       // チームメイトとの関係
            break;
        case '家でゲーム・SNS':
        case '家でゲーム・動画':
        case 'スマホで動画視聴':
            baseSocial -= 0.2;       // 対面での社会的交流が少ない
            break;
        case '一人で留守番':
            baseSocial -= 0.3;       // 孤独な時間が長い
            baseEmotional -= 0.2;    // 寂しさ・不安
            break;
    }

    // ==========================================
    // 4. 家庭環境による影響
    // ==========================================
    switch (familyEnvironment) {
        case '教育熱心（過干渉）':
            baseCognitive += 0.3;    // 学習面は手厚くサポート
            baseEmotional -= 0.3;    // プレッシャーで感情的負荷
            baseBehavioral += 0.2;   // 生活習慣はしっかり
            break;
        case '放任主義':
            baseBehavioral -= 0.3;   // 生活習慣の乱れ
            baseCognitive -= 0.2;    // 家庭学習のフォローなし
            break;
        case '学校に対してやや不信感':
            baseEmotional -= 0.2;    // 学校への帰属意識が低い
            baseBehavioral -= 0.1;   // 学校のルールへの反発
            break;
        case '共働きで多忙':
            // 特に大きな影響はないが、若干の自立性
            baseBehavioral += 0.1;
            break;
        case '一人親家庭':
            baseEmotional -= 0.1;    // わずかなストレス要因（個人差大）
            break;
        // '一般的な家庭' はデフォルトのまま
    }

    // ==========================================
    // 5. 部活動・委員会による影響
    // ==========================================
    switch (clubActivity) {
        case '運動部（レギュラー層）':
            baseBehavioral += 0.4;   // 練習への規律・努力
            baseSocial += 0.3;       // チームメイトとの絆
            baseEmotional += 0.2;    // 達成感
            break;
        case '運動部（控え層）':
            baseBehavioral += 0.2;   // 規律はあるが達成感は少ない
            baseEmotional -= 0.1;    // レギュラーになれない悔しさ
            break;
        case '文化部':
            baseCognitive += 0.3;    // 探究・創造活動
            baseEmotional += 0.1;
            break;
        case '帰宅部':
            baseSocial -= 0.1;       // 放課後の集団活動がない
            break;
        case '地域のスポーツ少年団':
            baseBehavioral += 0.3;
            baseSocial += 0.3;
            baseEmotional += 0.1;
            break;
        case '委員会活動に熱心':
            baseSocial += 0.3;       // 異年齢交流・役割意識
            baseBehavioral += 0.2;
            baseCognitive += 0.1;
            break;
    }

    // ==========================================
    // 6. 将来の夢による影響
    // ==========================================
    if (futureDream !== '特になし' && futureDream !== 'まだ決まっていない') {
        baseCognitive += 0.2;    // 目標があると学びへの動機が生まれる
        baseEmotional += 0.1;    // 希望を持てている
    }

    // ==========================================
    // 7. 状況（不登校・保健室登校）による強力な補正
    // ==========================================
    if (attendanceStatus === '不登校') {
        baseBehavioral = Math.min(baseBehavioral, 1.5);
        baseSocial = Math.min(baseSocial, 1.5);
        baseEmotional = Math.max(1, baseEmotional - 1);
    } else if (attendanceStatus === '保健室') {
        baseSocial = Math.min(baseSocial, 2.5);
        baseEmotional = Math.max(1, baseEmotional - 1.5);
    }

    const isSporty = sportsKeywords.includes(academicStrength) || sportsKeywords.includes(skill) || sportsKeywords.includes(hobby) || sportsKeywords.includes(clubActivity);
    const isCulture = cultureKeywords.includes(academicStrength) || cultureKeywords.includes(skill) || cultureKeywords.includes(hobby) || cultureKeywords.includes(clubActivity);

    // ==========================================
    // 8. Big Fiveパラメータの生成
    // ==========================================
    const traits = {
        openness: isCulture ? clamp(Math.round(3 + (Math.random() * 2)), 1, 5) : clamp(Math.round(1 + (Math.random() * 4)), 1, 5),
        conscientiousness: clamp(Math.round(1 + (Math.random() * 4)), 1, 5),
        extraversion: isSporty ? clamp(Math.round(3 + (Math.random() * 2)), 1, 5) : clamp(Math.round(1 + (Math.random() * 4)), 1, 5),
        agreeableness: clamp(Math.round(1 + (Math.random() * 4)), 1, 5),
        neuroticism: activeTraits.length > 0 ? clamp(Math.round(3 + (Math.random() * 2)), 1, 5) : clamp(Math.round(1 + (Math.random() * 4)), 1, 5),
        attachmentStyle: '安定型' as Student['traits']['attachmentStyle'],
        schoolCaste: '2軍（中間層）' as Student['traits']['schoolCaste'],
        fixedRelationshipDesire: 3,
        innerSharingDesire: 3,
    };

    // 愛着スタイルの判定
    if (baseEmotional <= 2 || attendanceStatus !== '通常') {
        const styles: Student['traits']['attachmentStyle'][] = ['不安・とらわれ型', '回避・拒絶型', '恐れ・未解決型'];
        traits.attachmentStyle = randomPick(styles);
    } else {
        if (Math.random() > 0.8) {
            const styles: Student['traits']['attachmentStyle'][] = ['不安・とらわれ型', '回避・拒絶型', '恐れ・未解決型'];
            traits.attachmentStyle = randomPick(styles);
        }
    }

    // スクールカーストの判定
    let casteScore = traits.extraversion * 2 + (isSporty ? 2 : 0) + (traits.conscientiousness > 3 ? 1 : 0);
    if (developmentalTrait !== 'なし') {
        casteScore -= 2;
    }
    if (traits.attachmentStyle !== '安定型') {
        casteScore -= 3;
    }

    if (attendanceStatus !== '通常') {
        traits.schoolCaste = '3軍（目立たない層）';
    } else if (casteScore >= 9) {
        traits.schoolCaste = '1軍（リーダー・人気者）';
    } else if (casteScore < 5) {
        traits.schoolCaste = '3軍（目立たない層）';
    } else {
        traits.schoolCaste = '2軍（中間層）';
    }

    // 関係欲求のベース値（学年に応じた推移）
    const isHighGrade = schoolType === '中学校' || (schoolType === '小学校' && grade >= 6);
    if (!isHighGrade) {
        traits.fixedRelationshipDesire = clamp(Math.round(4 + (Math.random() * 1)), 1, 5);
        traits.innerSharingDesire = clamp(Math.round(2 + (Math.random() * 2)), 1, 5);
    } else {
        traits.fixedRelationshipDesire = clamp(Math.round(2 + (Math.random() * 2)), 1, 5);
        traits.innerSharingDesire = clamp(Math.round(4 + (Math.random() * 1)), 1, 5);
    }

    // ==========================================
    // 9. Big Fiveからエンゲージメントへの反映
    //    （Big Five生成後に追加補正する）
    // ==========================================
    // 誠実性 → 認知的・行動的エンゲージメント
    if (traits.conscientiousness >= 4) {
        baseCognitive += 0.3;
        baseBehavioral += 0.2;
    } else if (traits.conscientiousness <= 2) {
        baseCognitive -= 0.2;
        baseBehavioral -= 0.2;
    }

    // 外向性 → 社会的エンゲージメント
    if (traits.extraversion >= 4) {
        baseSocial += 0.3;
    } else if (traits.extraversion <= 2) {
        baseSocial -= 0.3;
    }

    // 協調性 → 社会的・感情的エンゲージメント
    if (traits.agreeableness >= 4) {
        baseSocial += 0.2;
        baseEmotional += 0.1;
    } else if (traits.agreeableness <= 2) {
        baseSocial -= 0.2;
    }

    // 神経症傾向 → 感情的エンゲージメント
    if (traits.neuroticism >= 4) {
        baseEmotional -= 0.3;
    } else if (traits.neuroticism <= 2) {
        baseEmotional += 0.2;
    }

    // 開放性 → 認知的エンゲージメント
    if (traits.openness >= 4) {
        baseCognitive += 0.2;
    }

    // 愛着スタイル → 感情・社会エンゲージメント
    switch (traits.attachmentStyle) {
        case '不安・とらわれ型':
            baseEmotional -= 0.3;
            break;
        case '回避・拒絶型':
            baseSocial -= 0.4;
            break;
        case '恐れ・未解決型':
            baseEmotional -= 0.4;
            baseSocial -= 0.3;
            break;
    }

    // スクールカースト → 社会的エンゲージメント
    if (traits.schoolCaste === '1軍（リーダー・人気者）') {
        baseSocial += 0.3;
        baseEmotional += 0.1;
    } else if (traits.schoolCaste === '3軍（目立たない層）') {
        baseSocial -= 0.3;
        baseEmotional -= 0.1;
    }

    // ==========================================
    // 10. 最終的なエンゲージメント値の決定
    // ==========================================
    let finalSocial = randomEngagement(baseSocial, variance);
    let finalEmotional = randomEngagement(baseEmotional, variance);
    let finalBehavioral = randomEngagement(baseBehavioral, variance);
    let finalCognitive = randomEngagement(baseCognitive, variance);

    // スキルとして「話し合い」「リーダーシップ」等を持つ生徒は、エンゲージメント全般を高めに保証する
    if (hasSocial && attendanceStatus === '通常') {
        finalSocial = Math.max(4, finalSocial);
        finalEmotional = Math.max(3, finalEmotional);
        finalBehavioral = Math.max(3, finalBehavioral);
        finalCognitive = Math.max(3, finalCognitive);
    }

    // 状況による上限の強制（ランダムなばらつきによる上振れを防ぎ理論と整合させる）
    if (attendanceStatus === '不登校') {
        finalBehavioral = Math.min(2, finalBehavioral);
        finalSocial = Math.min(2, finalSocial);
    } else if (attendanceStatus === '保健室') {
        finalSocial = Math.min(3, finalSocial);
    }

    return {
        id: `student-${index}-${randomId()}`,
        name: `${lastName} ${firstName}`,
        gradeLabel: makeGradeLabel(schoolType, grade),
        academicStrength,
        weakSubject,
        skill,
        hobby,
        afterSchoolActivity,
        familyEnvironment,
        clubActivity,
        futureDream,
        developmentalTrait,
        devSupportStatus: 'なし' as Student['devSupportStatus'], // generateClassroom でクラス単位で上書きする
        devBehaviorHints,
        devUnderlyingCause,
        devRippleResistance,
        attendanceStatus,
        engagement: {
            emotional: finalEmotional,
            behavioral: finalBehavioral,
            cognitive: finalCognitive,
            social: finalSocial,
        },
        traits,
    };
}



function generateRelationships(students: Student[], profile: ClassroomProfile, schoolType: SchoolType, grade: GradeLevel): { relationships: Relationship[]; isolatedStudentIds: string[] } {
    const relationships: Relationship[] = [];
    const n = students.length;

    const gData = getGradeData(schoolType, grade);
    const mods = gData.relationshipModifiers;

    const targetFriendships = Math.round((profile.friendshipsPerStudent * mods.friendshipMultiplier * n) / 2);
    const targetAids = Math.round((profile.aidsPerStudent * mods.aidMultiplier * n) / 2);
    const targetConflicts = Math.round((profile.conflictsPerStudent * mods.conflictMultiplier * n) / 2);
    const targetIsolation = Math.max(0, Math.round(profile.targetIsolationRate * mods.isolationMultiplier * n));

    // --- P-O-X 構造的均衡モデルによる関係性シミュレーション ---
    // 荒れていたり同調圧力が強そうなプロファイルは beta を高めにする
    const isHighPeerPressure = profile.conflictsPerStudent > 0.5 || grade >= 4;
    const betaValue = isHighPeerPressure ? 0.15 : 0.1;
    const dynamics = new ClassroomDynamics(n, 10, 0.05, betaValue);

    // シミュレーションを30ステップ（30日分）進める
    for (let day = 0; day < 30; day++) {
        dynamics.updateRelationships();
    }
    const R = dynamics.R;

    // 全ペアの R 値をリストアップしてソート
    const pairScores: { sourceId: string; targetId: string; score: number }[] = [];
    for (let i = 0; i < n; i++) {
        for (let j = i + 1; j < n; j++) {
            pairScores.push({ sourceId: students[i].id, targetId: students[j].id, score: R[i][j] });
        }
    }
    // スコアの降順（仲が良い順）
    pairScores.sort((a, b) => b.score - a.score);

    // 孤立候補の選定（特性スコアを加味）
    const isolationCandidates = [...students].sort((a, b) => {
        let scoreA = (a.attendanceStatus === '不登校' ? 100 : a.attendanceStatus === '保健室' ? 50 : 0) + (5 - a.engagement.social);
        let scoreB = (b.attendanceStatus === '不登校' ? 100 : b.attendanceStatus === '保健室' ? 50 : 0) + (5 - b.engagement.social);

        // カーストや愛着スタイルによる補正
        if (a.traits) {
            if (a.traits.schoolCaste.includes('3軍')) scoreA += 20;
            if (a.traits.attachmentStyle !== '安定型') scoreA += 10;
        }
        if (b.traits) {
            if (b.traits.schoolCaste.includes('3軍')) scoreB += 20;
            if (b.traits.attachmentStyle !== '安定型') scoreB += 10;
        }

        return scoreB - scoreA;
    });

    const isolatedSet = new Set<string>();
    for (let i = 0; i < Math.min(targetIsolation, isolationCandidates.length); i++) {
        isolatedSet.add(isolationCandidates[i].id);
    }

    const usedPairKeys = new Set<string>();

    // R値が高いペアから Friendship を選定
    let friendCount = 0;
    for (const pair of pairScores) {
        if (friendCount >= targetFriendships) break;
        if (isolatedSet.has(pair.sourceId) || isolatedSet.has(pair.targetId)) continue;
        /* sort 時に i < j としているため、大小関係はある程度固定だが、一貫したキー生成を行う */
        const unifiedKey = pair.sourceId < pair.targetId ? `${pair.sourceId}-${pair.targetId}` : `${pair.targetId}-${pair.sourceId}`;
        if (!usedPairKeys.has(unifiedKey)) {
            usedPairKeys.add(unifiedKey);
            relationships.push({ sourceId: pair.sourceId, targetId: pair.targetId, type: 'Friendship' });
            friendCount++;
        }
    }

    // Aid関係の生成（助ける側は安定型や上位カーストになりやすいように重み付け）
    const maxAidAttempts = targetAids * 20;
    let aidAttempts = 0;
    let aidCount = 0;
    const availableForAid = students.filter(s => !isolatedSet.has(s.id));
    while (aidCount < targetAids && aidAttempts < maxAidAttempts && availableForAid.length > 0) {
        aidAttempts++;
        const source = availableForAid[Math.floor(Math.random() * availableForAid.length)];
        const target = students[Math.floor(Math.random() * students.length)];

        if (source.id === target.id) continue;
        if (isolatedSet.has(target.id) && Math.random() < 0.8) continue; // 孤立者へのAidはレアにする

        // 助ける側の条件: 社会性が高い、カーストが低すぎない、愛着が安定型
        const isReliable = source.engagement.social >= 3 &&
            source.traits?.attachmentStyle === '安定型' &&
            !source.traits?.schoolCaste.includes('3軍');

        // 信頼度が高い生徒ほどAidを出しやすくする
        if (!isReliable && Math.random() < 0.7) continue;

        const unifiedKey = source.id < target.id ? `${source.id}-${target.id}` : `${target.id}-${source.id}`;
        if (usedPairKeys.has(unifiedKey)) continue;

        usedPairKeys.add(unifiedKey);
        relationships.push({ sourceId: source.id, targetId: target.id, type: 'Aid' });
        aidCount++;
    }

    // R値が低いペアから Conflict を選定（ペアリストを逆から走査）
    let conflictCount = 0;
    for (let i = pairScores.length - 1; i >= 0; i--) {
        if (conflictCount >= targetConflicts) break;
        const pair = pairScores[i];

        // 孤立者はあまりConflictを持たない傾向
        if ((isolatedSet.has(pair.sourceId) || isolatedSet.has(pair.targetId)) && Math.random() < 0.5) continue;

        const unifiedKey = pair.sourceId < pair.targetId ? `${pair.sourceId}-${pair.targetId}` : `${pair.targetId}-${pair.sourceId}`;
        if (!usedPairKeys.has(unifiedKey)) {
            usedPairKeys.add(unifiedKey);
            relationships.push({ sourceId: pair.sourceId, targetId: pair.targetId, type: 'Conflict' });
            conflictCount++;
        }
    }

    const connectedIds = new Set<string>();
    relationships.forEach(r => {
        if (r.type === 'Friendship' || r.type === 'Aid') {
            connectedIds.add(r.sourceId);
            connectedIds.add(r.targetId);
        }
    });

    const isolatedStudentIds = students
        .filter(s => !connectedIds.has(s.id))
        .map(s => s.id);

    // 指定された孤立のターゲット数に達していない場合、元々孤立候補だった生徒のFriendship/Aidを強制削除する
    if (isolatedStudentIds.length < targetIsolation) {
        const deficit = targetIsolation - isolatedStudentIds.length;
        let removedCount = 0;

        // 最初のisolationCandidatesの順（孤立しやすい順）に沿って強制的に孤立させる
        for (const candidate of isolationCandidates) {
            if (removedCount >= deficit) break;
            if (!isolatedStudentIds.includes(candidate.id)) {
                // この生徒を含むFriendshipとAidを削除
                for (let i = relationships.length - 1; i >= 0; i--) {
                    const r = relationships[i];
                    if ((r.type === 'Friendship' || r.type === 'Aid') && (r.sourceId === candidate.id || r.targetId === candidate.id)) {
                        relationships.splice(i, 1);
                    }
                }
                isolatedStudentIds.push(candidate.id);
                removedCount++;
            }
        }
    }

    return { relationships, isolatedStudentIds };
}

export function generateClassroom(type: ClassroomType, studentCount: number, schoolType: SchoolType, grade: GradeLevel): Classroom {
    const profile = classroomProfiles[type];
    const students: Student[] = [];
    const usedLastNames = new Set<string>();

    for (let i = 0; i < studentCount; i++) {
        students.push(generateStudent(profile, i, schoolType, grade, usedLastNames));
    }

    // ======================================================
    // 支援状況のクラス単位割り当て（グレーゾーン制御）
    // ユーザープロトコル: 1名のみ「診断・支援あり」、残りは「グレーゾーン（未支援）」
    // ======================================================
    const traitStudents = students.filter(s => s.developmentalTrait !== 'なし');

    if (traitStudents.length > 0) {
        // 特性あり生徒のうち1名のみ「診断・支援あり」に設定（ランダム選出）
        const diagnosedIndex = Math.floor(Math.random() * traitStudents.length);
        traitStudents.forEach((student, idx) => {
            student.devSupportStatus = idx === diagnosedIndex
                ? '診断・支援あり'
                : 'グレーゾーン（未支援）';
        });
    }
    // 特性なし生徒は 'なし' のまま（generateStudent で設定済み）

    const { relationships, isolatedStudentIds } = generateRelationships(students, profile, schoolType, grade);

    // 孤立している生徒の社会的エンゲージメントが理論値を超えないよう強制補正（上限2）
    for (const student of students) {
        if (isolatedStudentIds.includes(student.id)) {
            // 不登校かつ孤立の場合、社会性は1に近い
            const maxSocial = student.attendanceStatus === '不登校' ? 1 : 2;
            student.engagement.social = Math.min(maxSocial, student.engagement.social);
        }
    }

    // 初期月のスナップショットを作成
    const n = students.length;
    const initialSnapshot = {
        month: 4,
        avgEmotional: Math.round(students.reduce((s, st) => s + st.engagement.emotional, 0) / n * 10) / 10,
        avgBehavioral: Math.round(students.reduce((s, st) => s + st.engagement.behavioral, 0) / n * 10) / 10,
        avgCognitive: Math.round(students.reduce((s, st) => s + st.engagement.cognitive, 0) / n * 10) / 10,
        avgSocial: Math.round(students.reduce((s, st) => s + st.engagement.social, 0) / n * 10) / 10,
        isolatedCount: isolatedStudentIds.length,
        conflictCount: relationships.filter(r => r.type === 'Conflict').length,
        friendshipCount: relationships.filter(r => r.type === 'Friendship').length,
        absentCount: students.filter(s => s.attendanceStatus === '不登校').length,
        nurseCount: students.filter(s => s.attendanceStatus === '保健室').length,
    };

    return {
        id: `class-${randomId()}`,
        schoolType,
        grade,
        type,
        studentCount,
        students,
        relationships,
        isolatedStudentIds,
        currentMonth: 4,
        monthHistory: [initialSnapshot],
    };
}
