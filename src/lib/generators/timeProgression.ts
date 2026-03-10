import { Classroom, Student, Relationship, ClassroomType } from '@/types';
import { ClassroomDynamics } from './dynamics';
import { classroomProfiles, ClassroomProfile } from './classroom';

/**
 * 学級タイプに応じた月あたりのエンゲージメント低下率
 * 「教師が何もしなかった場合」の自然低下をシミュレート
 */
const monthlyDecayRates: Record<ClassroomType, { emotional: number; behavioral: number; cognitive: number; social: number }> = {
    '標準的なクラス': { emotional: 0.05, behavioral: 0.08, cognitive: 0.05, social: 0.05 },
    '落ち着いたクラス': { emotional: 0.03, behavioral: 0.04, cognitive: 0.03, social: 0.03 },
    '少し慣れている学級': { emotional: 0.08, behavioral: 0.12, cognitive: 0.08, social: 0.10 },
    '荒れ始めの学級': { emotional: 0.15, behavioral: 0.20, cognitive: 0.15, social: 0.18 },
    '孤立傾向の子がいる学級': { emotional: 0.10, behavioral: 0.10, cognitive: 0.08, social: 0.20 },
    '不登校の子がいる学級': { emotional: 0.12, behavioral: 0.10, cognitive: 0.08, social: 0.15 },
    '暴力が起きている学級': { emotional: 0.18, behavioral: 0.25, cognitive: 0.18, social: 0.20 },
    '器物破損が多い学級': { emotional: 0.15, behavioral: 0.22, cognitive: 0.15, social: 0.15 },
};

function clamp(val: number, min: number, max: number): number {
    return Math.max(min, Math.min(max, val));
}

/**
 * 生徒ごとの特性に基づく個別の低下倍率を計算する
 * 1.0 = 標準、>1.0 = 低下が速い、<1.0 = 低下が遅い（耐性がある）
 */
function getIndividualDecayModifiers(student: Student): { emotional: number; behavioral: number; cognitive: number; social: number } {
    let eMod = 1.0; // 感情的エンゲージメント低下倍率
    let bMod = 1.0; // 行動的
    let cMod = 1.0; // 認知的
    let sMod = 1.0; // 社会的

    // --- 発達特性による影響 ---
    switch (student.developmentalTrait) {
        case '多動傾向':
            bMod += 0.5;  // 行動エンゲージメントが大きく低下しやすい
            cMod += 0.3;  // 集中力の維持が難しく認知も下がりやすい
            break;
        case '不注意傾向':
            cMod += 0.5;  // 認知エンゲージメントが特に低下しやすい
            bMod += 0.2;  // 忘れ物等で行動面にも影響
            break;
        case 'こだわり':
            sMod += 0.4;  // 対人柔軟性の低さから社会性が低下しやすい
            eMod += 0.2;  // 思い通りにならない場面で感情面に影響
            break;
        case '聴覚過敏':
            eMod += 0.4;  // 環境ストレスで感情的消耗が速い
            bMod += 0.2;  // 教室にいること自体が負荷
            break;
        case '書字困難':
        case '読みの困難':
            cMod += 0.4;  // 学習活動そのものが困難で認知的意欲が低下
            eMod += 0.2;  // 「できない」経験が感情を蝕む
            break;
        case '通級指導':
            sMod += 0.2;   // 教室を離れる時間があり社会性が低下しやすい
            eMod += 0.1;
            break;
        case '日本語指導が必要':
            cMod += 0.5;   // 言語の壁で認知面が急速に低下
            sMod += 0.4;   // コミュニケーション困難で社会性も低下
            eMod += 0.3;   // 孤立感が感情を蝕む
            break;
    }

    // --- 愛着スタイルによる影響 ---
    switch (student.traits.attachmentStyle) {
        case '不安・とらわれ型':
            eMod += 0.4;  // 情緒的に不安定、教師の関心がないと感情が大きく低下
            sMod += 0.2;  // 過度な承認欲求で人間関係トラブルが起きやすい
            break;
        case '回避・拒絶型':
            sMod += 0.5;  // 他者との関わりを避けるため社会性が急速に低下
            eMod += 0.2;  // 感情の表出も減少
            break;
        case '恐れ・未解決型':
            eMod += 0.5;  // 最も情緒的に脆弱
            sMod += 0.4;  // 対人恐怖から社会性も低下
            bMod += 0.2;  // 学校への参加意欲そのものが低い
            break;
        // '安定型' はデフォルト（1.0）のまま
    }

    // --- Big Five パーソナリティによる影響 ---
    // 外向性が高い → 社会的エンゲージメントが維持されやすい
    if (student.traits.extraversion >= 4) {
        sMod -= 0.3;
    } else if (student.traits.extraversion <= 2) {
        sMod += 0.2;  // 内向的な子は介入なしだと社会参加が減る
    }

    // 誠実性が高い → 認知・行動エンゲージメントが維持されやすい
    if (student.traits.conscientiousness >= 4) {
        cMod -= 0.3;
        bMod -= 0.2;
    } else if (student.traits.conscientiousness <= 2) {
        cMod += 0.2;
        bMod += 0.2;
    }

    // 協調性が高い → 社会エンゲージメントが維持されやすく、感情も安定
    if (student.traits.agreeableness >= 4) {
        sMod -= 0.2;
        eMod -= 0.1;
    } else if (student.traits.agreeableness <= 2) {
        sMod += 0.2;  // トラブルが起きやすい
    }

    // 神経症傾向が高い → 感情的エンゲージメントが不安定
    if (student.traits.neuroticism >= 4) {
        eMod += 0.3;
        bMod += 0.1;  // 不安で行動も消極的に
    } else if (student.traits.neuroticism <= 2) {
        eMod -= 0.2;  // メンタルが安定している
    }

    // --- スクールカーストによる影響 ---
    if (student.traits.schoolCaste === '3軍（目立たない層）') {
        sMod += 0.3;  // 教師の目が届きにくく社会的排除が進みやすい
        eMod += 0.1;
    } else if (student.traits.schoolCaste === '1軍（リーダー・人気者）') {
        sMod -= 0.2;  // 友人が多く社会性は維持されやすい
    }

    // --- 家庭環境による影響 ---
    if (student.familyEnvironment === '放任主義') {
        bMod += 0.3;  // 家庭でのフォローがなく行動面が低下しやすい
        cMod += 0.2;  // 学習習慣が身につきにくい
    } else if (student.familyEnvironment === '学校に対してやや不信感') {
        eMod += 0.2;  // 学校への帰属意識が低い
        bMod += 0.1;
    } else if (student.familyEnvironment === '教育熱心（過干渉）') {
        eMod += 0.2;  // プレッシャーで感情的負荷
        cMod -= 0.2;  // ただし学習面は家庭でフォローされる
    }

    // 最低値を0.2（ほぼ低下しない）に制限
    return {
        emotional: Math.max(0.2, eMod),
        behavioral: Math.max(0.2, bMod),
        cognitive: Math.max(0.2, cMod),
        social: Math.max(0.2, sMod),
    };
}

/**
 * エンゲージメントの月次低下を適用する
 * 学級タイプの基本低下率 × 生徒個人の特性倍率 × ランダムなばらつき
 */
function decayEngagement(students: Student[], classroomType: ClassroomType, elapsedMonths: number): void {
    const decay = monthlyDecayRates[classroomType];
    // 経過月数に応じて加速（6ヶ月以降は低下が1.5倍に）
    const accelerator = elapsedMonths >= 6 ? 1.5 : 1.0;

    for (const student of students) {
        // 不登校の生徒はすでに底打ちしているため大きな変動はない
        if (student.attendanceStatus === '不登校') continue;

        const mod = getIndividualDecayModifiers(student);
        const jitter = () => 0.7 + Math.random() * 0.6; // 0.7〜1.3倍のランダム（ばらつきを少し抑制）

        student.engagement.emotional = clamp(
            student.engagement.emotional - decay.emotional * accelerator * mod.emotional * jitter(),
            1, 5
        );
        student.engagement.behavioral = clamp(
            student.engagement.behavioral - decay.behavioral * accelerator * mod.behavioral * jitter(),
            1, 5
        );
        student.engagement.cognitive = clamp(
            student.engagement.cognitive - decay.cognitive * accelerator * mod.cognitive * jitter(),
            1, 5
        );
        student.engagement.social = clamp(
            student.engagement.social - decay.social * accelerator * mod.social * jitter(),
            1, 5
        );

        // 最終的にスナップ（整数化）
        student.engagement.emotional = clamp(Math.round(student.engagement.emotional), 1, 5);
        student.engagement.behavioral = clamp(Math.round(student.engagement.behavioral), 1, 5);
        student.engagement.cognitive = clamp(Math.round(student.engagement.cognitive), 1, 5);
        student.engagement.social = clamp(Math.round(student.engagement.social), 1, 5);
    }

    // ======================================================
    // 波及効果（リップルエフェクト）
    // グレーゾーン（未支援）の生徒が放置されると、
    // 周囲の生徒の行動的エンゲージメントが追加低下する
    // 経過月数が長いほど影響が拡大（氷山モデルの「構造」層）
    // ======================================================
    const grayzoneStudents = students.filter(
        s => s.devSupportStatus === 'グレーゾーン（未支援）' && s.attendanceStatus !== '不登校'
    );

    if (grayzoneStudents.length > 0) {
        // 波及強度: 経過月数に応じて増加（最初は小さく、放置するほど拡大）
        const rippleIntensity = Math.min(0.04 * Math.sqrt(elapsedMonths + 1), 0.15);

        for (const other of students) {
            if (other.attendanceStatus === '不登校') continue;

            // 波及耐性に応じて影響を減衰（devRippleResistance が高い生徒は影響されにくい）
            const resistance = typeof other.devRippleResistance === 'number'
                ? other.devRippleResistance : 0.7;
            const effectiveDrop = rippleIntensity * (1 - resistance);

            if (effectiveDrop <= 0) continue;

            // 行動的エンゲージメントへの波及（授業中の「乱れ」として表出）
            other.engagement.behavioral = clamp(
                Math.round(other.engagement.behavioral - effectiveDrop),
                1, 5
            );
        }
    }
}

/**
 * 出席状況の悪化判定
     * 感情・社会エンゲージメントが低い生徒は保健室登校→不登校のリスクがある
     */
function degradeAttendance(students: Student[]): void {
    for (const student of students) {
        if (student.attendanceStatus === '不登校') continue;

        const emotionalRisk = student.engagement.emotional <= 2;
        const socialRisk = student.engagement.social <= 2;

        if (student.attendanceStatus === '保健室') {
            // 保健室登校 → 不登校への転落（感情or社会が低ければ30%の確率）
            if ((emotionalRisk || socialRisk) && Math.random() < 0.30) {
                student.attendanceStatus = '不登校';
                student.engagement.behavioral = Math.min(student.engagement.behavioral, 2);
                student.engagement.social = Math.min(student.engagement.social, 1);
            }
        } else if (student.attendanceStatus === '通常') {
            // 通常 → 保健室登校（感情AND社会が低ければ15%の確率）
            if (emotionalRisk && socialRisk && Math.random() < 0.15) {
                student.attendanceStatus = '保健室';
                student.engagement.social = Math.min(student.engagement.social, 3);
            }
        }
    }
}

/**
 * 人間関係の再シミュレーション
 * P-O-Xモデルを追加ステップ回し、友人/対立/孤立を再構築する
 */
function resimulateRelationships(students: Student[], profile: ClassroomProfile): { relationships: Relationship[]; isolatedStudentIds: string[] } {
    const n = students.length;
    if (n < 2) return { relationships: [], isolatedStudentIds: students.map(s => s.id) };

    const isHighPeerPressure = profile.conflictsPerStudent > 0.5;
    const betaValue = isHighPeerPressure ? 0.18 : 0.12;
    const dynamics = new ClassroomDynamics(n, 10, 0.05, betaValue);

    // 15ステップ（半月分）のシミュレーション
    for (let day = 0; day < 15; day++) {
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
    pairScores.sort((a, b) => b.score - a.score);

    // 孤立候補の選定
    const targetIsolation = Math.max(0, Math.round(profile.targetIsolationRate * 1.2 * n)); // 時間経過で孤立率が上がる
    const isolationCandidates = [...students].sort((a, b) => {
        let scoreA = (a.attendanceStatus === '不登校' ? 100 : a.attendanceStatus === '保健室' ? 50 : 0) + (5 - a.engagement.social);
        let scoreB = (b.attendanceStatus === '不登校' ? 100 : b.attendanceStatus === '保健室' ? 50 : 0) + (5 - b.engagement.social);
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

    const relationships: Relationship[] = [];
    const usedPairKeys = new Set<string>();

    // Friendship
    const targetFriendships = Math.round((profile.friendshipsPerStudent * 0.9 * n) / 2); // 時間経過で友情が減りやすい
    let friendCount = 0;
    for (const pair of pairScores) {
        if (friendCount >= targetFriendships) break;
        if (isolatedSet.has(pair.sourceId) || isolatedSet.has(pair.targetId)) continue;
        const key = pair.sourceId < pair.targetId ? `${pair.sourceId}-${pair.targetId}` : `${pair.targetId}-${pair.sourceId}`;
        if (!usedPairKeys.has(key)) {
            usedPairKeys.add(key);
            relationships.push({ sourceId: pair.sourceId, targetId: pair.targetId, type: 'Friendship' });
            friendCount++;
        }
    }

    // Conflict
    const targetConflicts = Math.round((profile.conflictsPerStudent * 1.1 * n) / 2); // 時間経過で対立が増えやすい
    let conflictCount = 0;
    for (let i = pairScores.length - 1; i >= 0; i--) {
        if (conflictCount >= targetConflicts) break;
        const pair = pairScores[i];
        if ((isolatedSet.has(pair.sourceId) || isolatedSet.has(pair.targetId)) && Math.random() < 0.5) continue;
        const key = pair.sourceId < pair.targetId ? `${pair.sourceId}-${pair.targetId}` : `${pair.targetId}-${pair.sourceId}`;
        if (!usedPairKeys.has(key)) {
            usedPairKeys.add(key);
            relationships.push({ sourceId: pair.sourceId, targetId: pair.targetId, type: 'Conflict' });
            conflictCount++;
        }
    }

    // 孤立判定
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

    // ターゲットに足りない場合は強制孤立
    if (isolatedStudentIds.length < targetIsolation) {
        const deficit = targetIsolation - isolatedStudentIds.length;
        let removedCount = 0;
        for (const candidate of isolationCandidates) {
            if (removedCount >= deficit) break;
            if (!isolatedStudentIds.includes(candidate.id)) {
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

/**
 * 状況に基づくエンゲージメント上限の再適用
 */
function reapplyEngagementCaps(students: Student[], isolatedStudentIds: string[]): void {
    for (const student of students) {
        // 不登校
        if (student.attendanceStatus === '不登校') {
            student.engagement.behavioral = Math.min(2, student.engagement.behavioral);
            student.engagement.social = Math.min(2, student.engagement.social);
        }
        // 保健室登校
        if (student.attendanceStatus === '保健室') {
            student.engagement.social = Math.min(3, student.engagement.social);
        }
        // 孤立
        if (isolatedStudentIds.includes(student.id)) {
            const maxSocial = student.attendanceStatus === '不登校' ? 1 : 2;
            student.engagement.social = Math.min(maxSocial, student.engagement.social);
        }
    }
}

/**
 * 次の月（4月→5月→...→3月）を計算するユーティリティ
 */
function nextMonth(current: number): number {
    // 4→5→...→12→1→2→3
    if (current === 12) return 1;
    return current + 1;
}

/**
 * 経過した月数を計算する（4月を基点として）
 */
function elapsedMonths(currentMonth: number): number {
    if (currentMonth >= 4) return currentMonth - 4;
    return currentMonth + 8; // 1月=9ヶ月目, 2月=10ヶ月目, 3月=11ヶ月目
}

/**
 * メインのエクスポート関数: 1ヶ月進める
 * 教師が何も介入しなかった場合のクラスの悪化をシミュレート
 */
export function advanceMonth(classroom: Classroom): Classroom {
    if (classroom.currentMonth === 3) {
        // 3月（年度末）なのでこれ以上進められない
        return classroom;
    }

    const newMonth = nextMonth(classroom.currentMonth);
    const elapsed = elapsedMonths(newMonth);
    const profile = classroomProfiles[classroom.type];

    // deep copy students
    const students: Student[] = classroom.students.map(s => ({
        ...s,
        engagement: { ...s.engagement },
        traits: { ...s.traits },
    }));

    // 1. エンゲージメントの低下
    decayEngagement(students, classroom.type, elapsed);

    // ======== 季節行事（ルーチンイベント）による一斉補正 ========
    switch (newMonth) {
        case 5: // GW明け（5月病）
            students.forEach(s => {
                s.engagement.emotional -= 0.5;
                s.engagement.behavioral -= 0.5;
            });
            break;
        case 6: // 梅雨・疲れ・テスト期
            students.forEach(s => {
                s.engagement.emotional -= 0.3;
            });
            break;
        case 9: // 夏休み明け
            students.forEach(s => {
                s.engagement.social -= 0.5;
                s.engagement.cognitive -= 0.5;
            });
            break;
        case 10: // 文化祭・体育祭・合唱コン等（行事期）
            students.forEach(s => {
                // はみ出し者は辛い、参加できる層は活性化
                if (s.traits.schoolCaste.includes('3軍') || s.attendanceStatus !== '通常') {
                    s.engagement.emotional -= 0.8;
                } else {
                    s.engagement.social += 0.5;
                    s.engagement.behavioral += 0.3;
                }
            });
            break;
        case 11: // 行事燃え尽き ＆ 期末
            students.forEach(s => {
                s.engagement.cognitive += 0.3; // 勉強に向かう層
                s.engagement.emotional -= 0.3; // 疲れ
            });
            break;
        case 1: // 冬休み明け
            students.forEach(s => {
                s.engagement.behavioral -= 0.3;
            });
            break;
    }

    // 補正後のスナップ (整数化と範囲丸め)
    students.forEach(s => {
        s.engagement.emotional = clamp(Math.round(s.engagement.emotional), 1, 5);
        s.engagement.behavioral = clamp(Math.round(s.engagement.behavioral), 1, 5);
        s.engagement.cognitive = clamp(Math.round(s.engagement.cognitive), 1, 5);
        s.engagement.social = clamp(Math.round(s.engagement.social), 1, 5);
    });

    // 2. 出席状況の悪化判定
    degradeAttendance(students);

    // 3. 人間関係の再シミュレーション
    const { relationships, isolatedStudentIds } = resimulateRelationships(students, profile);

    // 4. エンゲージメント上限の再適用
    reapplyEngagementCaps(students, isolatedStudentIds);

    // スナップショットを記録
    const n = students.length;
    const snapshot = {
        month: newMonth,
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
        ...classroom,
        currentMonth: newMonth,
        students,
        relationships,
        isolatedStudentIds,
        monthHistory: [...classroom.monthHistory, snapshot],
    };
}
