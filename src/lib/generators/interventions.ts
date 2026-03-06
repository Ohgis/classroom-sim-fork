import { Classroom, Student, Relationship, Event } from '@/types';

/**
 * 教師介入アクションの定義
 * 各介入にはコスト（教師の負担度）と効果がある
 */
export interface Intervention {
    id: string;
    name: string;
    description: string;
    icon: string;
    category: '個別支援' | '集団づくり' | '環境整備' | '保護者連携';
    costLevel: 1 | 2 | 3; // 教師の負担度（1=低, 3=高）
    targetType: 'individual' | 'class'; // 個人向けか学級全体向けか
}

export const availableInterventions: Intervention[] = [
    // 個別支援
    {
        id: 'individual-talk',
        name: '個別面談',
        description: '気になる生徒と1対1で話す時間を設ける。信頼関係の構築と状況把握。',
        icon: '💬',
        category: '個別支援',
        costLevel: 2,
        targetType: 'individual',
    },
    {
        id: 'praise',
        name: '声かけ・認め',
        description: '日常的な場面で生徒の良い行動を見つけて褒める。自己肯定感の向上。',
        icon: '👏',
        category: '個別支援',
        costLevel: 1,
        targetType: 'individual',
    },
    {
        id: 'role-assignment',
        name: '役割を与える',
        description: '係活動や日直など、クラスでの役割を意図的に割り当てる。居場所づくり。',
        icon: '🎯',
        category: '個別支援',
        costLevel: 1,
        targetType: 'individual',
    },
    {
        id: 'peer-support',
        name: 'ピアサポート配置',
        description: '信頼できる友人を近くの席に配置するなど、仲間からの支援体制を整える。',
        icon: '🤝',
        category: '個別支援',
        costLevel: 2,
        targetType: 'individual',
    },
    // 集団づくり
    {
        id: 'seat-change',
        name: '席替え',
        description: '戦略的な席替えで人間関係のリセットと新しいつながりを促進。',
        icon: '🪑',
        category: '集団づくり',
        costLevel: 1,
        targetType: 'class',
    },
    {
        id: 'group-activity',
        name: '協同学習・グループ活動',
        description: 'グループワークや協同学習を取り入れ、相互理解と協力関係を促す。',
        icon: '👥',
        category: '集団づくり',
        costLevel: 2,
        targetType: 'class',
    },
    {
        id: 'class-meeting',
        name: '学級会・話し合い活動',
        description: 'クラスの課題を全員で話し合い、自治的な雰囲気を育てる。',
        icon: '🗣️',
        category: '集団づくり',
        costLevel: 2,
        targetType: 'class',
    },
    {
        id: 'class-event',
        name: '学級レクリエーション',
        description: 'レクやミニイベントで楽しい体験を共有し、学級の一体感を高める。',
        icon: '🎉',
        category: '集団づくり',
        costLevel: 1,
        targetType: 'class',
    },
    // 環境整備
    {
        id: 'rules-review',
        name: 'ルールの再確認',
        description: '学級のルールやマナーを全体で見直し、行動規範を明確にする。',
        icon: '📋',
        category: '環境整備',
        costLevel: 1,
        targetType: 'class',
    },
    {
        id: 'safe-space',
        name: '安心できる居場所づくり',
        description: '教室内にクールダウンコーナーや相談ポストを設置。心理的安全性の確保。',
        icon: '🏠',
        category: '環境整備',
        costLevel: 2,
        targetType: 'class',
    },
    // 保護者連携
    {
        id: 'parent-contact',
        name: '保護者連絡',
        description: '気になる生徒の保護者に電話や連絡帳で状況を共有。家庭との連携。',
        icon: '📞',
        category: '保護者連携',
        costLevel: 2,
        targetType: 'individual',
    },
    {
        id: 'parent-meeting',
        name: '保護者面談',
        description: '保護者と対面で面談し、家庭での様子や支援方針を話し合う。',
        icon: '🤱',
        category: '保護者連携',
        costLevel: 3,
        targetType: 'individual',
    },
];

/**
 * 介入の効果を計算して適用する
 */
export function applyIntervention(
    classroom: Classroom,
    events: Event[],
    interventionId: string,
    targetStudentId?: string | null,
    eventId?: string | null,
    teacherIntent?: string
): { classroom: Classroom; events: Event[]; message: string } {
    const intervention = availableInterventions.find(i => i.id === interventionId);
    if (!intervention) return { classroom, events, message: '' };

    // Deep copy
    const students: Student[] = classroom.students.map(s => ({
        ...s,
        engagement: { ...s.engagement },
        traits: { ...s.traits },
    }));
    const relationships = classroom.relationships.map(r => ({ ...r }));
    let isolatedStudentIds = [...classroom.isolatedStudentIds];

    let message = '';
    const updatedEvents = [...events.map(e => ({ ...e }))];
    const targetEvent = eventId ? updatedEvents.find(e => e.id === eventId) : null;

    if (intervention.targetType === 'individual' && targetStudentId) {
        const target = students.find(s => s.id === targetStudentId);
        if (target) {
            message = applyIndividualIntervention(intervention, target, students, relationships);
        }
    } else {
        message = applyClassIntervention(intervention, students, relationships);
    }

    // トラブル（イベント）への影響判定
    if (targetEvent && !targetEvent.isResolved) {
        const resolutionResult = evaluateInterventionImpactOnEvent(intervention, targetEvent, targetStudentId, students, teacherIntent);
        if (resolutionResult.resolved) {
            targetEvent.isResolved = true;
            message += "\n\n" + resolutionResult.impactMessage;
        } else if (resolutionResult.impactMessage) {
            message += "\n\n" + resolutionResult.impactMessage;
        }
    }

    // 孤立状態の再計算
    const connectedIds = new Set<string>();
    relationships.forEach(r => {
        if (r.type === 'Friendship' || r.type === 'Aid') {
            connectedIds.add(r.sourceId);
            connectedIds.add(r.targetId);
        }
    });
    isolatedStudentIds = students.filter(s => !connectedIds.has(s.id)).map(s => s.id);

    // エンゲージメントのクランプ
    for (const s of students) {
        s.engagement.emotional = clamp(Number(s.engagement.emotional.toFixed(1)), 1, 5);
        s.engagement.behavioral = clamp(Number(s.engagement.behavioral.toFixed(1)), 1, 5);
        s.engagement.cognitive = clamp(Number(s.engagement.cognitive.toFixed(1)), 1, 5);
        s.engagement.social = clamp(Number(s.engagement.social.toFixed(1)), 1, 5);
    }

    return {
        classroom: {
            ...classroom,
            students,
            relationships,
            isolatedStudentIds,
        },
        events: updatedEvents,
        message
    };
}

/**
 * 介入が特定のイベントに与える影響を評価する
 */
function evaluateInterventionImpactOnEvent(
    intervention: Intervention,
    event: Event,
    targetStudentId: string | null | undefined,
    students: Student[],
    teacherIntent?: string
): { resolved: boolean; impactMessage: string } {
    const eventTitle = event.title;
    const interventionId = intervention.id;

    // イベントに関与している生徒か確認
    const isTargetInvolved = targetStudentId ? event.involvedStudentIds.includes(targetStudentId) : false;

    // --- 個別対応の相性判定 ---
    if (intervention.targetType === 'individual') {
        if (!isTargetInvolved) {
            return { resolved: false, impactMessage: "※選択した生徒はこのトラブルに直接関与していないため、トラブル自体の解決には繋がりませんでした。" };
        }

        // 相性の良い組み合わせ
        if (eventTitle.includes('離席') || eventTitle.includes('立ち歩き') || eventTitle.includes('勝手な行動')) {
            if (interventionId === 'individual-talk' || interventionId === 'praise') {
                return { resolved: true, impactMessage: `指導の結果、${students.find(s => s.id === targetStudentId)?.name}さんは落ち着きを取り戻し、前向きに学習に戻ることができました。トラブルは解決しました。` };
            }
        }

        if (eventTitle.includes('トラブル') || eventTitle.includes('喧嘩') || eventTitle.includes('対立')) {
            if (interventionId === 'individual-talk' || interventionId === 'parent-contact') {
                return { resolved: true, impactMessage: `当事者との対話を通じて、お互いの誤解が解け、関係の修復に向かいました。この件は解決しました。` };
            }
        }

        if (eventTitle.includes('元気がない') || eventTitle.includes('孤立') || eventTitle.includes('悩み')) {
            if (interventionId === 'individual-talk' || interventionId === 'peer-support') {
                return { resolved: true, impactMessage: `心のケアと周囲のサポート体制により、${students.find(s => s.id === targetStudentId)?.name}さんの表情が和らぎました。事態は改善に向かいました。` };
            }
        }
    }

    // --- 全体対応の相性判定 ---
    if (intervention.targetType === 'class') {
        if (eventTitle.includes('クラスの雰囲気') || eventTitle.includes('騒がしい')) {
            if (interventionId === 'rules-review' || interventionId === 'class-meeting') {
                return { resolved: true, impactMessage: "クラス全体で現状を振り返り、ルールを再確認したことで、学級内の落ち着きが戻りました。" };
            }
        }

        if (eventTitle.includes('対立') || eventTitle.includes('グループ化')) {
            if (interventionId === 'seat-change' || interventionId === 'class-event') {
                return { resolved: true, impactMessage: "環境の変化や楽しい体験の共有により、固定化されていた人間関係がほぐれ、トラブルが解消しました。" };
            }
        }
    }

    // デフォルト（効果はあるが解決には至らない場合）
    return {
        resolved: Math.random() < 0.2, // 低確率で解決
        impactMessage: "対応を行いましたが、この件を完全に解決するには、さらなる継続した指導や環境の調整が必要そうです。"
    };
}

function clamp(val: number, min: number, max: number): number {
    return Math.max(min, Math.min(max, val));
}

function applyIndividualIntervention(
    intervention: Intervention,
    target: Student,
    allStudents: Student[],
    relationships: Relationship[]
): string {
    let message = '';
    switch (intervention.id) {
        case 'individual-talk':
            target.engagement.emotional += 0.5 + Math.random() * 0.5;
            target.engagement.social += 0.3;
            if (target.attendanceStatus === '保健室') {
                target.engagement.emotional += 0.3;
                message = `保健室登校の${target.name}さんに寄り添って話を聞いたことで、精神的な安心感が大きく向上しました。`;
            } else if (target.traits.attachmentStyle === '回避・拒絶型') {
                if (Math.random() < 0.5) {
                    target.engagement.emotional -= 0.2;
                    message = `回避型の愛着スタイルを持つ${target.name}さんにとって、急に深く踏み込まれる対話は少しプレッシャーになったようです。`;
                } else {
                    message = `${target.name}さんは最初は警戒していましたが、じっくり話を聞くことで少し心を開いてくれました。`;
                }
            } else {
                message = `${target.name}さんとじっくり面談したことで、教師への信頼感が高まり、学級への安心感（感情パラメーター）が向上しました。`;
            }
            break;

        case 'praise':
            target.engagement.emotional += 0.3;
            target.engagement.behavioral += 0.3;
            target.engagement.cognitive += 0.1;
            if (target.traits.extraversion >= 4) {
                target.engagement.behavioral += 0.2;
                message = `外向性の高い${target.name}さんを声をかけて認めたことで、さらに意欲的に活動するようになりました。`;
            } else if (target.traits.schoolCaste === '3軍（目立たない層）') {
                message = `普段目立たない${target.name}さんの良さを認めたことで、はにかみながらも自己肯定感が高まったようです。`;
            } else {
                message = `${target.name}さんの良い行動を見つけて褒めたことで、前向きな行動意欲が向上しました。`;
            }
            break;

        case 'role-assignment':
            target.engagement.behavioral += 0.5;
            target.engagement.social += 0.5;
            target.engagement.emotional += 0.2;
            const potentialFriend = allStudents.find(s =>
                s.id !== target.id &&
                s.attendanceStatus === '通常' &&
                s.engagement.social >= 3 &&
                !relationships.some(r =>
                    (r.sourceId === target.id && r.targetId === s.id) ||
                    (r.sourceId === s.id && r.targetId === target.id)
                )
            );
            if (potentialFriend && Math.random() < 0.5) {
                relationships.push({
                    sourceId: target.id,
                    targetId: potentialFriend.id,
                    type: 'Friendship',
                });
                message = `${target.name}さんに役割を与えたことで、共同作業を通じて${potentialFriend.name}さんとの新たな友人関係が芽生えました！`;
            } else if (target.traits.conscientiousness >= 4) {
                message = `誠実性の高い${target.name}さんに役割を与えたことで、責任感を持って取り組み、クラスとの繋がり（社会性）が強化されました。`;
            } else {
                message = `${target.name}さんにクラスでの役割を割り当てたことで、集団内での自分の居場所を感じられるようになりました。`;
            }
            break;

        case 'peer-support':
            target.engagement.social += 0.5;
            target.engagement.emotional += 0.3;
            const supporter = allStudents.find(s =>
                s.id !== target.id &&
                s.engagement.social >= 4 &&
                s.traits.agreeableness >= 3
            );
            if (supporter) {
                relationships.push({
                    sourceId: supporter.id,
                    targetId: target.id,
                    type: 'Aid',
                });
                message = `協調性の高い${supporter.name}さんをピアサポーターとして配置したことで、${target.name}さんへの援助関係が構築されました。`;
            } else {
                message = `${target.name}さんの周囲に話しやすい生徒を配置し、仲間からの支援を受けやすい環境を作りました。`;
            }
            break;

        case 'parent-contact':
            target.engagement.behavioral += 0.3;
            target.engagement.emotional += 0.2;
            message = `${target.name}さんの保護者に連絡帳などで日頃のがんばりを伝えたことで、家庭でのポジティブな声かけが増え、本人の行動意欲が向上しました。`;
            break;

        case 'parent-meeting':
            target.engagement.emotional += 0.4;
            target.engagement.behavioral += 0.3;
            target.engagement.cognitive += 0.2;
            target.engagement.social += 0.2;
            if (target.traits.attachmentStyle === '不安・とらわれ型') {
                message = `保護者面談を通じて家庭との連携を深めました。不安感の強い${target.name}さんにとって、大人たちが協力して見守る体制が大きな安心に繋がっています。`;
            } else {
                message = `保護者と対面で話し合い、家庭での様子や学校での支援方針を共有したことで、${target.name}さんのすべてのエンゲージメントが安定・向上しました。`;
            }
            break;

        default:
            message = `${target.name}さんへの個別支援を行いました。`;
    }
    return message;
}

function applyClassIntervention(
    intervention: Intervention,
    students: Student[],
    relationships: Relationship[]
): string {
    let message = '';
    switch (intervention.id) {
        case 'seat-change':
            for (const s of students) {
                if (s.attendanceStatus !== '不登校') {
                    s.engagement.social += 0.2;
                }
            }
            const conflictIndices = relationships
                .map((r, i) => r.type === 'Conflict' ? i : -1)
                .filter(i => i >= 0);
            const toRemove = Math.ceil(conflictIndices.length * 0.3);
            for (let i = 0; i < toRemove; i++) {
                const idx = conflictIndices[Math.floor(Math.random() * conflictIndices.length)];
                relationships[idx] = { ...relationships[idx], type: 'Normal' };
            }
            if (toRemove > 0) {
                message = `戦略的な席替えによりクラスの空気がリフレッシュされ、一部の対立関係（${toRemove}件）が物理的な距離により緩和しました。`;
            } else {
                message = `席替えを実施しました。新鮮な環境となり、クラス全体の社会性が少し向上しました。`;
            }
            break;

        case 'group-activity':
            for (const s of students) {
                if (s.attendanceStatus !== '不登校') {
                    s.engagement.social += 0.3;
                    s.engagement.cognitive += 0.2;
                    s.engagement.behavioral += 0.1;
                    if (s.traits.extraversion <= 2) {
                        s.engagement.emotional -= 0.1;
                    }
                }
            }
            const numNewFriends = 2 + Math.floor(Math.random() * 2);
            let addedFriends = 0;
            for (let i = 0; i < numNewFriends; i++) {
                const eligible = students.filter(s => s.attendanceStatus === '通常');
                if (eligible.length >= 2) {
                    const a = eligible[Math.floor(Math.random() * eligible.length)];
                    const b = eligible[Math.floor(Math.random() * eligible.length)];
                    if (a.id !== b.id) {
                        const exists = relationships.some(r =>
                            (r.sourceId === a.id && r.targetId === b.id) ||
                            (r.sourceId === b.id && r.targetId === a.id)
                        );
                        if (!exists) {
                            relationships.push({ sourceId: a.id, targetId: b.id, type: 'Friendship' });
                            addedFriends++;
                        }
                    }
                }
            }
            message = `協同学習を通じて生徒同士の相互理解が深まりました。作業を通じて新たに${addedFriends}件の友好関係が生まれています。（ただし、内向的な生徒は少し気疲れしている様子もあります）`;
            break;

        case 'class-meeting':
            for (const s of students) {
                if (s.attendanceStatus !== '不登校') {
                    s.engagement.emotional += 0.2;
                    s.engagement.social += 0.2;
                    s.engagement.behavioral += 0.2;
                }
            }
            message = `学級会で皆の意見を出し合ったことで、クラスの自治的な雰囲気が育ち、全員の参加意欲（感情・行動・社会）がバランスよく向上しました。`;
            break;

        case 'class-event':
            for (const s of students) {
                if (s.attendanceStatus !== '不登校') {
                    s.engagement.emotional += 0.4;
                    s.engagement.social += 0.3;
                }
            }
            message = `学級レクリエーションで楽しい体験を共有し、クラス全体の一体感と明るい雰囲気（感情パラメーター）が大きく高まりました！`;
            break;

        case 'rules-review':
            for (const s of students) {
                if (s.attendanceStatus !== '不登校') {
                    s.engagement.behavioral += 0.3;
                    s.engagement.cognitive += 0.1;
                }
            }
            message = `ルールの再確認を行ったことで、行動規範が明確になり、クラス全体の落ち着き（行動パラメーター）が向上しました。`;
            break;

        case 'safe-space':
            for (const s of students) {
                const boost = s.engagement.emotional <= 2 ? 0.6 : 0.3;
                s.engagement.emotional += boost;
                if (s.attendanceStatus === '保健室') {
                    s.engagement.emotional += 0.3;
                }
            }
            message = `教室内に安心できる居場所（クールダウンスペースなど）を整備したことで、特にエンゲージメントが低かった生徒たちの心理的安全性が大きく改善しました。`;
            break;

        default:
            message = `学級全体への介入を行いました。`;
    }
    return message;
}
