import { Classroom } from '@/types';

// ======= 担任の願い分析＆学級経営アドバイス =======
export function generateClassVisionAdvice(
    vision: string,
    classroom: Classroom
): {
    currentAnalysis: string;
    gapAnalysis: string;
    monthlyPlan: { month: string; actions: string[] }[];
    activities: { name: string; description: string; effect: string }[];
    keyStudents: { name: string; reason: string; approach: string }[];
} {
    const students = classroom.students;
    const relationships = classroom.relationships;

    // 学級の現状分析
    const avgEmotional = students.reduce((s, st) => s + st.engagement.emotional, 0) / students.length;
    const avgBehavioral = students.reduce((s, st) => s + st.engagement.behavioral, 0) / students.length;
    const avgCognitive = students.reduce((s, st) => s + st.engagement.cognitive, 0) / students.length;
    const avgSocial = students.reduce((s, st) => s + st.engagement.social, 0) / students.length;

    const conflictCount = relationships.filter(r => r.type === 'Conflict').length;
    const isolationCount = classroom.isolatedStudentIds.length;
    const friendlyCount = relationships.filter(r => r.type === 'Friendship').length;
    const aidCount = relationships.filter(r => r.type === 'Aid').length;

    const lowSocialStudents = students.filter(s => s.engagement.social <= 2);
    const lowEmotionalStudents = students.filter(s => s.engagement.emotional <= 2);
    const nurseStudents = students.filter(s => s.attendanceStatus === '保健室');
    const absentStudents = students.filter(s => s.attendanceStatus === '不登校');
    const traitStudents = students.filter(s => s.developmentalTrait !== 'なし');

    // 現状の分析テキスト
    const currentAnalysis = `**学級の現状：**\n` +
        `• 生徒数：${students.length}名\n` +
        `• エンゲージメント平均 — 感情：${avgEmotional.toFixed(1)} ／ 行動：${avgBehavioral.toFixed(1)} ／ 認知：${avgCognitive.toFixed(1)} ／ 社会性：${avgSocial.toFixed(1)}\n` +
        `• 人間関係 — 友好：${friendlyCount}組 ／ 援助：${aidCount}組 ／ 対立：${conflictCount}組 ／ 孤立：${isolationCount}名\n` +
        (nurseStudents.length > 0 ? `• 保健室登校：${nurseStudents.map(s => s.name).join('、')}（${nurseStudents.length}名）\n` : '') +
        (absentStudents.length > 0 ? `• 不登校：${absentStudents.map(s => s.name).join('、')}（${absentStudents.length}名）\n` : '') +
        (traitStudents.length > 0 ? `• 発達特性のある生徒：${traitStudents.length}名\n` : '') +
        (lowSocialStudents.length > 0 ? `• 社会性に課題のある生徒：${lowSocialStudents.length}名` : '');

    // 願いのキーワード分析
    const hasCooperation = /協力|助け合|支え合|団結|一致団結|みんなで/.test(vision);
    const hasRespect = /尊重|認め|多様|違い|個性|一人ひとり/.test(vision);
    const hasSafety = /安心|安全|居場所|温かい|優しい|笑顔/.test(vision);
    const hasLearning = /学び|成長|挑戦|向上|目標|夢|伸び/.test(vision);
    const hasAutonomy = /自主|自律|自分たち|主体|リーダー/.test(vision);
    const hasInclusion = /みんな|全員|誰も|一人も|取り残/.test(vision);

    // ギャップ分析
    const gaps: string[] = [];
    if (hasCooperation && avgSocial < 3) gaps.push('社会性エンゲージメントが平均以下で、協力し合う土壌がまだ整っていません');
    if (hasCooperation && conflictCount > 2) gaps.push(`対立関係が${conflictCount}組あり、協力関係の構築に障壁があります`);
    if (hasSafety && lowEmotionalStudents.length > 3) gaps.push(`感情的エンゲージメントが低い生徒が${lowEmotionalStudents.length}名おり、安心できていない生徒がいます`);
    if (hasSafety && isolationCount > 0) gaps.push(`孤立傾向の関係が${isolationCount}組見られ、全員が居場所を感じられていない可能性があります`);
    if (hasLearning && avgCognitive < 3) gaps.push('認知的エンゲージメントが十分でなく、学びへの主体性に課題があります');
    if (hasInclusion && (nurseStudents.length > 0 || absentStudents.length > 0)) gaps.push('登校に課題を抱える生徒がおり、「全員が参加できるクラス」への道のりがあります');
    if (hasRespect && traitStudents.length > 0) gaps.push('発達特性のある生徒への理解を学級全体で深める必要があります');
    if (hasAutonomy && avgBehavioral < 3) gaps.push('行動的エンゲージメントが低く、自主性の育成にはまず基本的な行動習慣の確立が必要です');
    if (gaps.length === 0) gaps.push('学級の現状は比較的良好ですが、さらなる向上を目指すための取り組みが有効です');

    const gapAnalysis = `先生の「${vision}」という願いに対して：\n\n${gaps.map(g => `• ${g}`).join('\n')}`;

    // 月別アクションプラン
    const monthlyPlan: { month: string; actions: string[] }[] = [];

    // 4月
    const aprilActions: string[] = ['学級目標を「担任の願い」をベースに子どもたちと一緒に決める'];
    if (hasSafety) aprilActions.push('「心の温度計」カードを導入 — 毎日自分の気分を色で表現する習慣');
    if (hasCooperation) aprilActions.push('ペア活動の相手をローテーションし、全員と関わる機会を作る');
    aprilActions.push('一人ひとりとの個別面談（5分×全員）を月内に完了する');
    monthlyPlan.push({ month: '4月（関係づくり期）', actions: aprilActions });

    // 5-6月
    const summerActions: string[] = [];
    if (hasCooperation) summerActions.push('グループ活動の頻度を週2回に増やし、役割を回転させる');
    if (hasSafety) summerActions.push('「いいこと見つけ」の時間を帰りの会に設ける（友達の良かったところを発表）');
    if (hasLearning) summerActions.push('「チャレンジカード」を導入 — 自分で目標を決めて取り組み、達成を認め合う');
    if (hasRespect) summerActions.push('道徳で「違いを認め合う」テーマの授業を重点的に行う');
    if (hasAutonomy) summerActions.push('係活動のリーダーを生徒主体で決め、自分たちで運営する経験を積ませる');
    summerActions.push('保護者面談でクラスの様子と方針を共有する');
    monthlyPlan.push({ month: '5〜6月（深化期）', actions: summerActions });

    // 7月
    const julyActions: string[] = ['1学期の振り返り — 学級目標の達成度を子どもたちと一緒に評価する'];
    if (hasCooperation) julyActions.push('お楽しみ会を子どもたち主導で企画・運営させる');
    julyActions.push('夏休みに向けて、一人ひとりにメッセージカードを書く');
    monthlyPlan.push({ month: '7月（振り返り期）', actions: julyActions });

    // 9-12月
    const autumnActions: string[] = [];
    if (hasCooperation) autumnActions.push('学校行事（運動会・学習発表会等）をチームビルディングの機会として活用');
    if (hasSafety) autumnActions.push('「悩み相談ポスト」を設置 — 匿名で相談できる仕組み');
    if (hasLearning) autumnActions.push('学び合いの授業を増やし、「教え合い」で相互成長を促す');
    if (hasInclusion) autumnActions.push('登校に課題のある生徒の段階的な教室参加プランを実行');
    autumnActions.push('2学期の新しい目標を学級会議で決定する');
    monthlyPlan.push({ month: '9〜12月（実践期）', actions: autumnActions });

    // 効果的な活動
    const activities: { name: string; description: string; effect: string }[] = [];

    if (hasCooperation || hasSafety) {
        activities.push({
            name: '構成的グループエンカウンター',
            description: 'ルールのある活動を通じて心のふれ合いを深める手法。「アドジャン」「すごろくトーク」等。',
            effect: '自然な自己開示が促され、心理的距離が縮まる',
        });
    }
    if (hasRespect || hasInclusion) {
        activities.push({
            name: 'ソーシャルスキルトレーニング（SST）',
            description: '「上手な断り方」「仲間の入り方」等を具体的にロールプレイで学ぶ。',
            effect: '対人スキルが向上し、トラブルの予防効果がある',
        });
    }
    if (hasLearning) {
        activities.push({
            name: 'ジグソー学習',
            description: '各自が異なるパートを担当し、班で教え合って全体を完成させる協同学習法。',
            effect: '一人ひとりに役割と責任が生まれ、学びの主体性が育つ',
        });
    }
    if (hasAutonomy) {
        activities.push({
            name: '学級会議（クラス会議）',
            description: '議題を子どもたちが出し、全員で話し合って解決策を考える。サークル型で実施。',
            effect: '自治力が育ち、問題解決力とリーダーシップが身につく',
        });
    }
    if (hasSafety) {
        activities.push({
            name: 'ありがとうカード',
            description: '友達への感謝を短いカードに書いて渡す取り組み。掲示板に貼って共有する。',
            effect: '肯定的なコミュニケーションが増え、温かい雰囲気が生まれる',
        });
    }
    if (activities.length === 0) {
        activities.push({
            name: 'ペアトーク',
            description: '授業の導入で隣の人と1分間テーマについて話す。「最近嬉しかったこと」等身近なテーマから。',
            effect: '全員に発言機会が生まれ、クラスの一体感が高まる',
        });
        activities.push({
            name: '振り返りジャーナル',
            description: '帰りの会で今日のできごとを3行で書く。週1回は先生がコメントを返す。',
            effect: '自己省察の習慣がつき、教師との信頼関係が深まる',
        });
    }

    // 注目すべき生徒
    const keyStudents: { name: string; reason: string; approach: string }[] = [];

    lowSocialStudents.slice(0, 2).forEach(s => {
        keyStudents.push({
            name: s.name,
            reason: '社会性エンゲージメントが低く、集団活動への参加が課題',
            approach: `ペア活動で相性の良い生徒と組ませ、小さな成功体験を積ませる。${s.hobby}の話題で個別に声かけを。`,
        });
    });

    lowEmotionalStudents.slice(0, 2).forEach(s => {
        if (!keyStudents.find(k => k.name === s.name)) {
            keyStudents.push({
                name: s.name,
                reason: '感情的エンゲージメントが低く、学校生活への不安や不満がある可能性',
                approach: `毎日一言声をかけ、安心感を与える。${s.skill}の得意分野を活かす場面を意識的に作る。`,
            });
        }
    });

    nurseStudents.forEach(s => {
        if (!keyStudents.find(k => k.name === s.name)) {
            keyStudents.push({
                name: s.name,
                reason: '保健室登校中。教室復帰を焦らず段階的に進める必要',
                approach: '養護教諭と連携し、本人のペースで教室とのつながりを持てる工夫を（手紙、1時間だけ参加等）。',
            });
        }
    });

    if (keyStudents.length === 0) {
        const engRange = students.map(s => ({
            student: s,
            range: Math.max(s.engagement.emotional, s.engagement.behavioral, s.engagement.cognitive, s.engagement.social) -
                Math.min(s.engagement.emotional, s.engagement.behavioral, s.engagement.cognitive, s.engagement.social),
        })).sort((a, b) => b.range - a.range);

        if (engRange.length > 0) {
            const s = engRange[0].student;
            keyStudents.push({
                name: s.name,
                reason: 'エンゲージメントのバランスに偏りがあり、個別的な支援で伸びる可能性が高い',
                approach: `弱い面を補うより、強い面をさらに伸ばして自信をつけさせるアプローチが有効。`,
            });
        }
    }

    return {
        currentAnalysis,
        gapAnalysis,
        monthlyPlan,
        activities,
        keyStudents,
    };
}
