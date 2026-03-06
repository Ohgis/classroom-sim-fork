import { Student, Relationship, ClassroomType, SuggestedAction } from '@/types';

export interface EventTemplate {
    id: string;
    followUpTemplateId?: string;
    title: string;
    description: string;
    severity: 1 | 2 | 3 | 4 | 5;
    trigger: (students: Student[], relationships: Relationship[]) => string[];
    suggestedActions: SuggestedAction[];
    // 重み付け: 学級タイプごとの出現しやすさ (0=出ない, 1=標準, 2=出やすい, 3=非常に出やすい)
    typeWeights: Partial<Record<ClassroomType, number>>;
    // 対象学年 ('小低'=小1-3, '小高'=小4-6, '中'=中1-3, 'all'=全学年)
    gradeTargets: ('小低' | '小高' | '中' | 'all')[];
    // 知識ベースマッチ用キーワード
    knowledgeKeywords: string[];
}

export const eventTemplates: EventTemplate[] = [
    // ===== 授業場面 =====
    {
        id: 'evt-1',
        followUpTemplateId: 'evt-17',
        title: '授業中の私語が止まらない',
        description: '授業中にずっと隣の友達と話していて、注意しても止まりません。周囲の生徒の集中力にも影響が出ています。',
        severity: 2,
        trigger: (students) => {
            const low = students.filter(s => s.engagement.behavioral <= 2);
            return low.length >= 2 ? [low[0].id, low[1].id] : [students[0].id, students[1].id];
        },
        suggestedActions: [
            { label: '席替えの検討', description: '当事者の席を離し、私語が発生しにくい環境を作る。', priority: 'high' },
            { label: '個別面談', description: '休み時間に穏やかに声をかけ、なぜ話したくなるのか聞く。', priority: 'medium' },
            { label: '授業の工夫', description: '話し合い活動を取り入れ、「話したい欲求」を授業内で満たす。', priority: 'medium' },
        ],
        typeWeights: { '荒れ始めの学級': 3, '暴力が起きている学級': 3, '器物破損が多い学級': 2, '少し慣れている学級': 2, '標準的なクラス': 1, '落ち着いたクラス': 0 },
        gradeTargets: ['all'],
        knowledgeKeywords: ['私語', '授業妨害', '集中', '授業'],
    },
    {
        id: 'evt-2',
        title: '授業中の離席・立ち歩き',
        description: '授業中に何度も席を立ち、教室内をうろうろしています。注意しても数分後にはまた立ち上がります。',
        severity: 2,
        trigger: (students) => {
            const adhd = students.filter(s => s.developmentalTrait === '多動傾向');
            if (adhd.length > 0) return [adhd[0].id];
            const low = students.filter(s => s.engagement.behavioral <= 2);
            return low.length > 0 ? [low[0].id] : [students[0].id];
        },
        suggestedActions: [
            { label: '特性の理解', description: '多動傾向がある場合、叱責ではなく環境調整で対応する。', priority: 'high' },
            { label: '合法的な動きの確保', description: 'プリント配り等の役割を与え、動く機会を作る。', priority: 'high' },
            { label: '座席の工夫', description: '出入口に近い席や教卓の近くに配置し、声かけしやすくする。', priority: 'medium' },
        ],
        typeWeights: { '荒れ始めの学級': 3, '暴力が起きている学級': 3, '器物破損が多い学級': 3, '少し慣れている学級': 1, '標準的なクラス': 1, '落ち着いたクラス': 0 },
        gradeTargets: ['小低', '小高'],
        knowledgeKeywords: ['離席', '立ち歩き', '多動', 'ADHD', '授業妨害'],
    },
    {
        id: 'evt-3',
        title: '忘れ物が多い生徒への対応',
        description: '教科書やノートをほぼ毎日忘れてくる生徒がいます。隣の子に見せてもらうのが常態化しています。',
        severity: 1,
        trigger: (students) => {
            const trait = students.filter(s => s.developmentalTrait === '不注意傾向');
            if (trait.length > 0) return [trait[0].id];
            return [students[Math.floor(Math.random() * students.length)].id];
        },
        suggestedActions: [
            { label: '忘れ物チェックリスト', description: '帰りの会で翌日の持ち物を確認する時間を設ける。', priority: 'high' },
            { label: '予備の用意', description: '教室に予備の筆記用具等を用意し、学習機会を保障する。', priority: 'medium' },
            { label: '保護者との連携', description: '家庭での準備をサポートしてもらえるよう情報共有する。', priority: 'medium' },
        ],
        typeWeights: { '荒れ始めの学級': 2, '暴力が起きている学級': 1, '器物破損が多い学級': 1, '少し慣れている学級': 1, '標準的なクラス': 1, '落ち着いたクラス': 1 },
        gradeTargets: ['小低', '小高'],
        knowledgeKeywords: ['忘れ物', '不注意', '学習'],
    },
    {
        id: 'evt-4',
        title: '授業中に泣き出す',
        description: 'テスト返却後、点数を見て急に泣き出してしまいました。周りの生徒も動揺しています。',
        severity: 2,
        trigger: (students) => {
            const low = students.filter(s => s.engagement.emotional <= 2);
            return low.length > 0 ? [low[0].id] : [students[0].id];
        },
        suggestedActions: [
            { label: '安心できる環境への誘導', description: '落ち着ける場所に移動させ、周囲の注目をそらす。', priority: 'high' },
            { label: '気持ちを受け止める', description: '「悔しかったんだね」と気持ちを言語化して受け止める。', priority: 'high' },
            { label: '学習面のフォロー', description: '落ち着いた後、苦手な単元の補習や個別支援を計画する。', priority: 'medium' },
        ],
        typeWeights: { '標準的なクラス': 1, '落ち着いたクラス': 1, '孤立傾向の子がいる学級': 2 },
        gradeTargets: ['小低', '小高'],
        knowledgeKeywords: ['泣く', '感情', '自己肯定感', '学習意欲'],
    },
    {
        id: 'evt-5',
        title: 'テスト中の不正行為',
        description: 'テスト中にカンニングをしている生徒を発見しました。周囲の生徒も気づいている様子です。',
        severity: 3,
        trigger: (students) => {
            const low = students.filter(s => s.engagement.cognitive <= 2);
            return low.length > 0 ? [low[0].id] : [students[0].id];
        },
        suggestedActions: [
            { label: 'その場では冷静に対応', description: 'テスト中に大声で指摘せず、さりげなく近くに行き目配せする。', priority: 'high' },
            { label: 'テスト後の個別指導', description: '終了後に個別に呼び、事実確認と理由を聞く。', priority: 'high' },
            { label: '学習支援の検討', description: '不正行為の背景にある学力不安に対して支援を行う。', priority: 'medium' },
        ],
        typeWeights: { '荒れ始めの学級': 2, '暴力が起きている学級': 1, '器物破損が多い学級': 1, '少し慣れている学級': 1, '標準的なクラス': 1, '落ち着いたクラス': 0 },
        gradeTargets: ['小高', '中'],
        knowledgeKeywords: ['テスト', '不正', '学習', '指導'],
    },
    // ===== 休み時間・友人関係 =====
    {
        id: 'evt-6',
        followUpTemplateId: 'evt-14',
        title: '休み時間の仲間はずれ',
        description: 'グループの中で特定の生徒が遊びに入れてもらえず、一人でいることが増えています。',
        severity: 3,
        trigger: (students) => {
            const low = students.filter(s => s.engagement.social <= 2);
            return low.length > 0 ? [low[0].id] : [students[0].id];
        },
        suggestedActions: [
            { label: '本人への声かけ', description: '「最近どう？」と自然に話しかけ、困っていることを確認。', priority: 'high' },
            { label: 'グループ活動の見直し', description: '授業内でペアやグループを意図的に組み替える。', priority: 'high' },
            { label: '周囲への間接的指導', description: '道徳の授業で「仲間」について考える機会を設ける。', priority: 'medium' },
        ],
        typeWeights: { '孤立傾向の子がいる学級': 3, '少し慣れている学級': 2, '標準的なクラス': 1, '荒れ始めの学級': 2 },
        gradeTargets: ['all'],
        knowledgeKeywords: ['仲間はずれ', '孤立', '友人関係', 'いじめ', '無視'],
    },
    {
        id: 'evt-7',
        followUpTemplateId: 'evt-15',
        title: 'グループの固定化と排他性',
        description: '仲良しグループが固定化し、他のグループとの交流がほとんどありません。グループ間の対立も見え始めています。',
        severity: 3,
        trigger: (students, relationships) => {
            const conflicts = relationships.filter(r => r.type === 'Conflict');
            if (conflicts.length > 0) return [conflicts[0].sourceId, conflicts[0].targetId];
            return [students[0].id, students[1].id];
        },
        suggestedActions: [
            { label: '意図的なグループ編成', description: '授業のグループワークで毎回異なるメンバーと組ませる。', priority: 'high' },
            { label: '学級全体の活動', description: 'レクリエーションや学級遊びで全員が関わる機会を作る。', priority: 'high' },
            { label: '席替えの工夫', description: '異なるグループの生徒が隣になるよう配慮する。', priority: 'medium' },
        ],
        typeWeights: { '少し慣れている学級': 3, '標準的なクラス': 2, '孤立傾向の子がいる学級': 2, '落ち着いたクラス': 1 },
        gradeTargets: ['小高', '中'],
        knowledgeKeywords: ['グループ', '友人関係', '排他', '対立'],
    },
    {
        id: 'evt-8',
        title: '噂話・陰口の広がり',
        description: '特定の生徒についての根拠のない噂が広がっています。本人はまだ気づいていない様子です。',
        severity: 3,
        trigger: (students) => {
            const low = students.filter(s => s.engagement.social <= 2);
            return low.length > 0 ? [low[0].id] : [students[Math.floor(Math.random() * students.length)].id];
        },
        suggestedActions: [
            { label: '情報源の特定', description: '噂の出どころを冷静に確認し、拡散を止める。', priority: 'high' },
            { label: '学級全体での指導', description: '「噂話が人を傷つける」ことを学級活動で取り上げる。', priority: 'high' },
            { label: '本人のケア', description: '本人が気づく前に声かけし、安心感を与える。', priority: 'medium' },
        ],
        typeWeights: { '少し慣れている学級': 2, '荒れ始めの学級': 2, '暴力が起きている学級': 3, '器物破損が多い学級': 2, '標準的なクラス': 1, '落ち着いたクラス': 0 },
        gradeTargets: ['小高', '中'],
        knowledgeKeywords: ['噂', '陰口', '悪口', 'いじめ', '人間関係'],
    },
    // ===== 暴力・ケンカ =====
    {
        id: 'evt-9',
        title: '体育の授業でケンカ',
        description: 'サッカーの試合中に判定をめぐって口論になり、蹴り合いに発展しかけました。',
        severity: 4,
        trigger: (students, relationships) => {
            const conflicts = relationships.filter(r => r.type === 'Conflict');
            if (conflicts.length > 0) return [conflicts[0].sourceId, conflicts[0].targetId];
            const low = students.filter(s => s.engagement.social <= 2);
            return low.length >= 2 ? [low[0].id, low[1].id] : [students[0].id, students[1].id];
        },
        suggestedActions: [
            { label: '即座に制止', description: '物理的な衝突を防ぐため、速やかに間に入って引き離す。', priority: 'high' },
            { label: 'クールダウン', description: '双方を離し、別々の場所で気持ちを落ち着かせる。', priority: 'high' },
            { label: '双方から話を聞く', description: '個別にそれぞれの言い分を丁寧に聞き、事実を整理する。', priority: 'high' },
        ],
        typeWeights: { '暴力が起きている学級': 3, '荒れ始めの学級': 3, '少し慣れている学級': 2, '標準的なクラス': 1, '落ち着いたクラス': 0 },
        gradeTargets: ['all'],
        knowledgeKeywords: ['ケンカ', '喧嘩', '暴力', '体育', 'トラブル'],
    },
    {
        id: 'evt-10',
        title: '休み時間の暴力行為',
        description: '休み時間に生徒同士が殴り合いのケンカをしています。周りの生徒がはやし立てています。',
        severity: 5,
        trigger: (students, relationships) => {
            const conflicts = relationships.filter(r => r.type === 'Conflict');
            if (conflicts.length > 0) return [conflicts[0].sourceId, conflicts[0].targetId];
            return [students[0].id, students[1].id];
        },
        suggestedActions: [
            { label: '即座の介入', description: '安全を確保しつつ、速やかに引き離す。必要なら応援を呼ぶ。', priority: 'high' },
            { label: 'けがの確認', description: '双方のけがの有無を確認し、必要なら保健室へ。', priority: 'high' },
            { label: '管理職への報告', description: '暴力事案は即座に管理職に報告する。', priority: 'high' },
            { label: '保護者への連絡', description: '双方の保護者に経緯を伝える。', priority: 'high' },
        ],
        typeWeights: { '暴力が起きている学級': 4, '荒れ始めの学級': 3, '少し慣れている学級': 1, '標準的なクラス': 0, '落ち着いたクラス': 0 },
        gradeTargets: ['all'],
        knowledgeKeywords: ['暴力', 'ケンカ', '喧嘩', 'いじめ'],
    },
    // ===== 給食・掃除・生活場面 =====
    {
        id: 'evt-11',
        title: '給食中のトラブル',
        description: '給食の配膳中にふざけていて食べ物をこぼし、口論になりました。',
        severity: 2,
        trigger: (students) => {
            const adhd = students.filter(s => s.developmentalTrait === '多動傾向');
            if (adhd.length > 0) return [adhd[0].id, students[Math.floor(Math.random() * students.length)].id];
            return [students[0].id, students[1].id];
        },
        suggestedActions: [
            { label: '冷静な対応', description: '口論を止め、双方の気持ちを落ち着かせる。', priority: 'high' },
            { label: '役割の明確化', description: '配膳の役割分担を明確にし、責任感を持たせる。', priority: 'medium' },
            { label: '特性への配慮', description: '多動傾向がある場合、動きのある役割を任せる。', priority: 'medium' },
        ],
        typeWeights: { '荒れ始めの学級': 2, '暴力が起きている学級': 3, '器物破損が多い学級': 3, '少し慣れている学級': 1, '標準的なクラス': 1, '落ち着いたクラス': 1 },
        gradeTargets: ['all'],
        knowledgeKeywords: ['給食', 'トラブル', '配膳'],
    },
    {
        id: 'evt-12',
        followUpTemplateId: 'evt-18',
        title: '掃除をサボる生徒',
        description: '掃除の時間になると毎回トイレに行ったり、ふざけたりして掃除をしない生徒がいます。',
        severity: 1,
        trigger: (students) => {
            const low = students.filter(s => s.engagement.behavioral <= 2);
            return low.length > 0 ? [low[0].id] : [students[0].id];
        },
        suggestedActions: [
            { label: '個別に理由を聞く', description: '頭ごなしに叱らず、掃除を避ける理由を理解する。', priority: 'high' },
            { label: '役割の工夫', description: '本人が好きなことに関連した掃除場所を任せる。', priority: 'medium' },
            { label: 'できたことを認める', description: '少しでも参加できた時にすかさず認める。', priority: 'medium' },
        ],
        typeWeights: { '荒れ始めの学級': 3, '暴力が起きている学級': 2, '器物破損が多い学級': 4, '少し慣れている学級': 2, '標準的なクラス': 1, '落ち着いたクラス': 0 },
        gradeTargets: ['all'],
        knowledgeKeywords: ['掃除', 'サボり', '行動', '指導'],
    },
    // ===== 持ち物・盗難 =====
    {
        id: 'evt-13',
        title: '持ち物の紛失・盗難疑惑',
        description: '生徒の筆箱がなくなり、クラス内で疑心暗鬼が広がっています。',
        severity: 4,
        trigger: (students) => {
            return [students[Math.floor(Math.random() * students.length)].id];
        },
        suggestedActions: [
            { label: '事実確認を最優先', description: '「盗まれた」という断定を避け、「見つからない」で対応。', priority: 'high' },
            { label: '全体への呼びかけ', description: '「間違えて持っていった人はいないか」と穏やかに声かけ。', priority: 'high' },
            { label: '管理職への報告', description: '学年主任・管理職に速やかに報告する。', priority: 'high' },
        ],
        typeWeights: { '荒れ始めの学級': 2, '暴力が起きている学級': 3, '器物破損が多い学級': 2, '少し慣れている学級': 1, '標準的なクラス': 1, '落ち着いたクラス': 0 },
        gradeTargets: ['all'],
        knowledgeKeywords: ['盗難', '紛失', '持ち物', 'トラブル'],
    },
    // ===== SNS・ネット =====
    {
        id: 'evt-14',
        followUpTemplateId: 'evt-15',
        title: 'SNSでの悪口が発覚',
        description: 'クラスのグループチャットで特定の生徒の悪口が書かれていたことが保護者からの連絡で判明しました。',
        severity: 5,
        trigger: (students, relationships) => {
            const conflicts = relationships.filter(r => r.type === 'Conflict');
            if (conflicts.length > 0) return [conflicts[0].sourceId, conflicts[0].targetId];
            return [students[0].id, students[1].id];
        },
        suggestedActions: [
            { label: '管理職への即時報告', description: '管理職・学年主任に速やかに報告し、チームで対応。', priority: 'high' },
            { label: '被害生徒の安全確保', description: '被害生徒の心理的安全を最優先にケアする。', priority: 'high' },
            { label: '事実関係の確認', description: '加害側から個別に話を聞き、経緯を確認。', priority: 'high' },
            { label: '学級全体での指導', description: 'SNSの使い方やネットいじめについて考える機会を設ける。', priority: 'medium' },
        ],
        typeWeights: { '荒れ始めの学級': 2, '暴力が起きている学級': 3, '器物破損が多い学級': 1, '少し慣れている学級': 2, '標準的なクラス': 1, '落ち着いたクラス': 0 },
        gradeTargets: ['小高', '中'],
        knowledgeKeywords: ['SNS', 'ネット', 'いじめ', '悪口', 'グループチャット'],
    },
    {
        id: 'evt-15',
        title: 'SNSグループからの排除',
        description: 'クラスのLINEグループから特定の生徒が外されたことが判明し、本人が登校を渋り始めています。',
        severity: 4,
        trigger: (students) => {
            const low = students.filter(s => s.engagement.social <= 2);
            return low.length > 0 ? [low[0].id] : [students[0].id];
        },
        suggestedActions: [
            { label: '本人への声かけ', description: '安全な環境で本人の気持ちを聞き取る。', priority: 'high' },
            { label: '関係者への指導', description: '排除した生徒たちに個別に事情を聞く。', priority: 'high' },
            { label: '保護者との連携', description: '双方の保護者に事実を伝え対応を協議する。', priority: 'high' },
        ],
        typeWeights: { '少し慣れている学級': 2, '荒れ始めの学級': 2, '孤立傾向の子がいる学級': 2, '標準的なクラス': 1 },
        gradeTargets: ['中'],
        knowledgeKeywords: ['SNS', 'LINE', '排除', 'いじめ', '不登校'],
    },
    {
        id: 'evt-16',
        title: '無断での写真・動画撮影',
        description: '生徒が授業中や休み時間に友達をスマホで無断撮影し、SNSに投稿していました。',
        severity: 4,
        trigger: (students) => {
            return [students[Math.floor(Math.random() * students.length)].id];
        },
        suggestedActions: [
            { label: '即座の停止指示', description: '撮影・投稿を即座にやめさせ、端末を預かる。', priority: 'high' },
            { label: '投稿の削除確認', description: 'SNSに投稿済みの場合、削除を確認する。', priority: 'high' },
            { label: '肖像権・プライバシーの指導', description: '他人を無断で撮影・公開することの問題を指導。', priority: 'high' },
        ],
        typeWeights: { '荒れ始めの学級': 2, '少し慣れている学級': 2, '標準的なクラス': 1, '落ち着いたクラス': 0 },
        gradeTargets: ['中'],
        knowledgeKeywords: ['SNS', '動画', '撮影', 'ネット', 'スマホ'],
    },
    // ===== 不登校関連 =====
    {
        id: 'evt-17',
        title: '保健室登校の生徒が教室に入れない',
        description: '保健室登校をしている生徒が教室に戻ろうとしましたが、入口で立ち止まってしまいました。',
        severity: 3,
        trigger: (students) => {
            const nurse = students.filter(s => s.attendanceStatus === '保健室');
            if (nurse.length > 0) return [nurse[0].id];
            const low = students.filter(s => s.engagement.social <= 2);
            return low.length > 0 ? [low[0].id] : [students[0].id];
        },
        suggestedActions: [
            { label: '無理強いしない', description: '「入れなくても大丈夫だよ」と伝え、本人のペースを尊重。', priority: 'high' },
            { label: '段階的アプローチ', description: '廊下→扉を開けて見る→短時間参加、と段階を踏む。', priority: 'high' },
            { label: '養護教諭との連携', description: '保健室での様子も含めて支援計画を立てる。', priority: 'medium' },
        ],
        typeWeights: { '不登校の子がいる学級': 3, '孤立傾向の子がいる学級': 2, '標準的なクラス': 0, '落ち着いたクラス': 0 },
        gradeTargets: ['all'],
        knowledgeKeywords: ['不登校', '保健室', '登校渋り', '教室復帰'],
    },
    {
        id: 'evt-18',
        title: '朝の登校渋り',
        description: '朝、校門前で泣いて教室に行きたがらない生徒がいます。保護者が困り果てています。',
        severity: 3,
        trigger: (students) => {
            const absent = students.filter(s => s.attendanceStatus !== '通常');
            if (absent.length > 0) return [absent[0].id];
            const low = students.filter(s => s.engagement.emotional <= 2);
            return low.length > 0 ? [low[0].id] : [students[0].id];
        },
        suggestedActions: [
            { label: '安心感の提供', description: '「来てくれて嬉しいよ」と迎え、保健室等の選択肢も提示。', priority: 'high' },
            { label: '保護者との連携', description: '家庭での朝の様子を聞き、登校前の不安要因を把握。', priority: 'high' },
            { label: 'スモールステップ', description: '「1時間だけ」「好きな教科だけ」等、少しずつ慣れさせる。', priority: 'medium' },
        ],
        typeWeights: { '不登校の子がいる学級': 3, '孤立傾向の子がいる学級': 2, '標準的なクラス': 0, '落ち着いたクラス': 0 },
        gradeTargets: ['all'],
        knowledgeKeywords: ['不登校', '登校渋り', '保護者', '朝'],
    },
    // ===== 対教師 =====
    {
        id: 'evt-19',
        title: '教師への反抗的態度',
        description: '授業中の指示に対して「なんでやらなきゃいけないの」と反抗的な態度を取る生徒がいます。',
        severity: 3,
        trigger: (students) => {
            const low = students.filter(s => s.engagement.behavioral <= 2 && s.engagement.emotional <= 3);
            return low.length > 0 ? [low[0].id] : [students[0].id];
        },
        suggestedActions: [
            { label: 'その場では冷静に', description: '感情的にならず、短く「後で話そう」と伝える。', priority: 'high' },
            { label: '個別面談', description: '授業後に1対1で、反抗の背景にある気持ちを聞く。', priority: 'high' },
            { label: '選択肢の提示', description: '「こうしなさい」ではなく「AとBどっちがいい？」と選ばせる。', priority: 'medium' },
        ],
        typeWeights: { '荒れ始めの学級': 3, '暴力が起きている学級': 4, '器物破損が多い学級': 3, '少し慣れている学級': 2, '標準的なクラス': 0, '落ち着いたクラス': 0 },
        gradeTargets: ['小高', '中'],
        knowledgeKeywords: ['反抗', '指導', '授業妨害', '問題行動'],
    },
    {
        id: 'evt-20',
        title: '教師への暴言',
        description: '注意した際に「うるせえ」「死ね」等の暴言を吐かれました。クラス全体が凍りつきました。',
        severity: 5,
        trigger: (students) => {
            const low = students.filter(s => s.engagement.behavioral <= 1 || s.engagement.emotional <= 1);
            return low.length > 0 ? [low[0].id] : [students[0].id];
        },
        suggestedActions: [
            { label: '冷静な対応', description: '感情をぶつけず「その言葉は先生も悲しい」と率直に伝える。', priority: 'high' },
            { label: '他の教員の支援要請', description: '必要に応じて隣の教室の教員やサポートを呼ぶ。', priority: 'high' },
            { label: '管理職への報告', description: '暴言の経緯と対応を管理職に報告する。', priority: 'high' },
            { label: '背景の理解', description: '落ち着いてから、暴言に至った感情の背景を探る。', priority: 'medium' },
        ],
        typeWeights: { '荒れ始めの学級': 3, '暴力が起きている学級': 4, '器物破損が多い学級': 3, '少し慣れている学級': 1, '標準的なクラス': 0, '落ち着いたクラス': 0 },
        gradeTargets: ['小高', '中'],
        knowledgeKeywords: ['暴言', '暴力', '問題行動', '生徒指導'],
    },
    // ===== 発達特性関連 =====
    {
        id: 'evt-21',
        title: '感覚過敏によるパニック',
        description: '音楽の授業中にリコーダーの音が辛くなり、耳を塞いで教室を飛び出してしまいました。',
        severity: 3,
        trigger: (students) => {
            const sensitive = students.filter(s => s.developmentalTrait === '聴覚過敏');
            if (sensitive.length > 0) return [sensitive[0].id];
            const trait = students.filter(s => s.developmentalTrait !== 'なし');
            return trait.length > 0 ? [trait[0].id] : [students[0].id];
        },
        suggestedActions: [
            { label: '追いかけず見守る', description: '安全を確認しつつ、パニック中は刺激を減らすことが最優先。', priority: 'high' },
            { label: 'クールダウンスペース', description: '落ち着ける静かな場所を事前に決めておく。', priority: 'high' },
            { label: '事前の配慮', description: 'イヤーマフの使用許可や座席位置の工夫を行う。', priority: 'medium' },
        ],
        typeWeights: { '標準的なクラス': 1, '少し慣れている学級': 1, '荒れ始めの学級': 1, '落ち着いたクラス': 1, '孤立傾向の子がいる学級': 1, '不登校の子がいる学級': 1 },
        gradeTargets: ['all'],
        knowledgeKeywords: ['感覚過敏', '聴覚過敏', 'パニック', '発達', '特別支援', 'ASD'],
    },
    {
        id: 'evt-22',
        title: 'こだわりによる活動の停滞',
        description: '図工の時間に「この色じゃないとダメ」と譲らず、クレヨンの取り合いになりました。',
        severity: 2,
        trigger: (students) => {
            const fixation = students.filter(s => s.developmentalTrait === 'こだわり');
            if (fixation.length > 0) return [fixation[0].id, students[Math.floor(Math.random() * students.length)].id];
            return [students[0].id, students[1].id];
        },
        suggestedActions: [
            { label: 'こだわりの受容', description: '「その色が大事なんだね」と気持ちを受け止める。', priority: 'high' },
            { label: '代替案の提示', description: '他の方法で本人の希望を叶えられないか提案する。', priority: 'medium' },
            { label: '事前の準備', description: '次回からは色の選択を先にさせるなど予防的対応を。', priority: 'medium' },
        ],
        typeWeights: { '標準的なクラス': 1, '落ち着いたクラス': 1, '少し慣れている学級': 1, '荒れ始めの学級': 1 },
        gradeTargets: ['小低', '小高'],
        knowledgeKeywords: ['こだわり', '発達', '特別支援', 'ASD', '固執'],
    },
    // ===== グループ活動 =====
    {
        id: 'evt-23',
        title: 'グループ活動で協力できない',
        description: 'グループワークで一人だけ作業に参加せず、チーム全体の進行が滞っています。',
        severity: 2,
        trigger: (students) => {
            const low = students.filter(s => s.engagement.cognitive <= 2 || s.engagement.social <= 2);
            return low.length > 0 ? [low[0].id] : [students[0].id];
        },
        suggestedActions: [
            { label: '役割の細分化', description: '「記録係」「発表係」など具体的な役割を与える。', priority: 'high' },
            { label: '得意分野を活かす', description: '本人の得意なことに関連したタスクを担当させる。', priority: 'high' },
            { label: '個別のフォロー', description: 'さりげなく声をかけ、何が難しいのかを把握する。', priority: 'medium' },
        ],
        typeWeights: { '孤立傾向の子がいる学級': 2, '荒れ始めの学級': 2, '標準的なクラス': 1, '落ち着いたクラス': 1 },
        gradeTargets: ['all'],
        knowledgeKeywords: ['グループ', '協力', '学習', '授業'],
    },
    // ===== 保護者関連 =====
    {
        id: 'evt-24',
        title: '保護者からのクレーム',
        description: '「うちの子がいじめられている」と保護者から強い口調で電話がありました。事実確認はこれからです。',
        severity: 4,
        trigger: (students) => {
            const low = students.filter(s => s.engagement.social <= 2);
            return low.length > 0 ? [low[0].id] : [students[0].id];
        },
        suggestedActions: [
            { label: '傾聴に徹する', description: 'まず保護者の話を最後まで聞き、共感を示す。', priority: 'high' },
            { label: '事実確認の約束', description: '「すぐに確認します」と伝え、調査の期限を示す。', priority: 'high' },
            { label: '管理職への報告', description: 'クレーム内容を速やかに管理職に報告する。', priority: 'high' },
            { label: '結果の報告', description: '確認後、速やかに保護者に結果と対応を報告する。', priority: 'medium' },
        ],
        typeWeights: { '荒れ始めの学級': 2, '孤立傾向の子がいる学級': 2, '不登校の子がいる学級': 2, '標準的なクラス': 1 },
        gradeTargets: ['all'],
        knowledgeKeywords: ['保護者', 'クレーム', 'いじめ', '連携'],
    },
    // ===== 学級崩壊兆候 =====
    {
        id: 'evt-25',
        title: '集団での授業妨害',
        description: '複数の生徒が示し合わせたように授業中にふざけ、授業が成立しない状況です。',
        severity: 5,
        trigger: (students) => {
            const low = students.filter(s => s.engagement.behavioral <= 2);
            return low.length >= 3 ? [low[0].id, low[1].id, low[2].id] : [students[0].id, students[1].id];
        },
        suggestedActions: [
            { label: '管理職への相談', description: '一人で抱え込まず、組織的な支援体制を要請する。', priority: 'high' },
            { label: 'TT（チームティーチング）', description: '複数教員での授業体制を検討する。', priority: 'high' },
            { label: 'ルールの再構築', description: '子どもたちと話し合い、最低限のルールを再確認する。', priority: 'high' },
            { label: 'キーパーソンの特定', description: '集団の中心人物を特定し、個別に関係構築を図る。', priority: 'medium' },
        ],
        typeWeights: { '荒れ始めの学級': 3, '暴力が起きている学級': 4, '器物破損が多い学級': 4, '少し慣れている学級': 1, '標準的なクラス': 0, '落ち着いたクラス': 0 },
        gradeTargets: ['小高', '中'],
        knowledgeKeywords: ['学級崩壊', '授業妨害', '問題行動', '生徒指導', '集団'],
    },
    {
        id: 'evt-26',
        title: '教室の器物破損',
        description: '休み時間後に教室に戻ると、掲示物が破られ、ロッカーの物が散乱していました。犯人は不明です。',
        severity: 4,
        trigger: () => {
            return []; // 犯人は不明のため当事者なし
        },
        suggestedActions: [
            { label: '冷静な対応', description: '怒りをぶつけず、「悲しいことが起きた」と伝える。', priority: 'high' },
            { label: '犯人探しをしない', description: '公開での犯人探しは避け、個別に聞き取りを行う。', priority: 'high' },
            { label: '環境の復旧', description: 'みんなで片付け、教室を元に戻す作業を通じて学級の絆を確認。', priority: 'medium' },
        ],
        typeWeights: { '器物破損が多い学級': 4, '暴力が起きている学級': 3, '荒れ始めの学級': 3, '少し慣れている学級': 1, '標準的なクラス': 0, '落ち着いたクラス': 0 },
        gradeTargets: ['小高', '中'],
        knowledgeKeywords: ['器物破損', '問題行動', '生徒指導', '学級崩壊'],
    },
    // ===== 低学年特有 =====
    {
        id: 'evt-27',
        title: '持ち物の取り合い',
        description: '休み時間に「これは私の！」とおもちゃを取り合い、泣き出してしまいました。',
        severity: 1,
        trigger: (students) => {
            return [students[0].id, students[1].id];
        },
        suggestedActions: [
            { label: '双方の気持ちを聞く', description: '「どうしたの？」と優しく聞き、双方に話す機会を与える。', priority: 'high' },
            { label: '順番やルールの確認', description: '「じゃんけんで決めよう」等、低学年向けの解決法を教える。', priority: 'high' },
            { label: '共有の練習', description: '日常的に「貸して」「どうぞ」の練習を取り入れる。', priority: 'medium' },
        ],
        typeWeights: { '標準的なクラス': 1, '落ち着いたクラス': 1, '少し慣れている学級': 1, '荒れ始めの学級': 2 },
        gradeTargets: ['小低'],
        knowledgeKeywords: ['取り合い', 'ケンカ', '低学年'],
    },
    {
        id: 'evt-28',
        title: '授業中にトイレに行きたがる（頻回）',
        description: '授業が始まるたびに「トイレ」と言って教室を出たがる生徒がいます。',
        severity: 1,
        trigger: (students) => {
            const low = students.filter(s => s.engagement.emotional <= 2);
            return low.length > 0 ? [low[0].id] : [students[0].id];
        },
        suggestedActions: [
            { label: '健康面の確認', description: '養護教諭と連携し、体の不調がないか確認する。', priority: 'high' },
            { label: '心理的要因の検討', description: '授業中の不安やストレスが原因の可能性も考える。', priority: 'medium' },
            { label: '休み時間の声かけ', description: '「休み時間にトイレに行っておこうね」と習慣化を促す。', priority: 'medium' },
        ],
        typeWeights: { '標準的なクラス': 1, '落ち着いたクラス': 1, '少し慣れている学級': 1, '不登校の子がいる学級': 2 },
        gradeTargets: ['小低'],
        knowledgeKeywords: ['トイレ', '不安', '授業'],
    },
    // ===== 中学校特有 =====
    {
        id: 'evt-29',
        title: '部活動でのいじめ・上下関係トラブル',
        description: '部活の先輩から理不尽な命令や無視をされていると、生徒が相談に来ました。',
        severity: 4,
        trigger: (students) => {
            const low = students.filter(s => s.engagement.social <= 2);
            return low.length > 0 ? [low[0].id] : [students[0].id];
        },
        suggestedActions: [
            { label: '傾聴と安全確保', description: 'まず生徒の話をしっかり聞き、安心させる。', priority: 'high' },
            { label: '部活動顧問との連携', description: '顧問教師に事実を共有し、調査を依頼する。', priority: 'high' },
            { label: '組織的対応', description: '生徒指導部や管理職に報告し、対応方針を協議する。', priority: 'high' },
        ],
        typeWeights: { '標準的なクラス': 1, '荒れ始めの学級': 2, '少し慣れている学級': 1 },
        gradeTargets: ['中'],
        knowledgeKeywords: ['部活', 'いじめ', '上下関係', '先輩'],
    },
    {
        id: 'evt-30',
        title: '定期テストの成績低下による無気力',
        description: '中間テストの結果が大きく下がり、「もうどうでもいい」と投げやりな態度を見せています。',
        severity: 2,
        trigger: (students) => {
            const low = students.filter(s => s.engagement.cognitive <= 2 && s.engagement.emotional <= 3);
            return low.length > 0 ? [low[0].id] : [students[0].id];
        },
        suggestedActions: [
            { label: '気持ちの受け止め', description: '「悔しかったね」と共感し、努力を認める。', priority: 'high' },
            { label: '具体的な学習支援', description: '補習や個別指導で「できる」体験を積ませる。', priority: 'high' },
            { label: '小さな目標設定', description: '次のテストで1教科だけ目標を立てる、等スモールステップ。', priority: 'medium' },
        ],
        typeWeights: { '標準的なクラス': 1, '荒れ始めの学級': 2, '不登校の子がいる学級': 2, '落ち着いたクラス': 1 },
        gradeTargets: ['中'],
        knowledgeKeywords: ['テスト', '成績', '学習意欲', '無気力'],
    },
];
