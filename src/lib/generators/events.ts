import { Classroom, Event, SchoolType, GradeLevel, KnowledgeDocument } from '@/types';
import { eventTemplates, EventTemplate } from '../eventTemplates';
import { randomId } from './classroom';

function getGradeCategory(schoolType: SchoolType, grade: GradeLevel): '小低' | '小高' | '中' {
    if (schoolType === '中学校') return '中';
    return grade <= 3 ? '小低' : '小高';
}

function weightedRandomSelect(templates: EventTemplate[], weights: number[], count: number): EventTemplate[] {
    const selected: EventTemplate[] = [];
    const remaining = templates.map((t, i) => ({ template: t, weight: weights[i] }));

    while (selected.length < count && remaining.length > 0) {
        const totalWeight = remaining.reduce((sum, r) => sum + r.weight, 0);
        if (totalWeight <= 0) break;

        let rand = Math.random() * totalWeight;
        let idx = 0;
        for (let i = 0; i < remaining.length; i++) {
            rand -= remaining[i].weight;
            if (rand <= 0) { idx = i; break; }
        }

        selected.push(remaining[idx].template);
        remaining.splice(idx, 1);
    }

    return selected;
}

export function generateEvents(classroom: Classroom, knowledgeDocs?: KnowledgeDocument[], previousEvents: Event[] = []): Event[] {
    const gradeCategory = getGradeCategory(classroom.schoolType, classroom.grade);

    // 前月からの未解決イベントの引き継ぎ・悪化判定
    const unresolvedEvents = previousEvents.filter(e => !e.isResolved);
    const carryOverEvents: Event[] = [];
    const followUpEvents: Event[] = [];

    unresolvedEvents.forEach(prev => {
        const prevTemplate = eventTemplates.find(t => t.id === prev.templateId);

        // 悪化（派生）判定: followUpTemplateIdがあり、かつ40%の確率で悪化
        if (prevTemplate && prevTemplate.followUpTemplateId && Math.random() < 0.4) {
            const followUpTemplate = eventTemplates.find(t => t.id === prevTemplate.followUpTemplateId);
            if (followUpTemplate) {
                followUpEvents.push({
                    id: `event-fu-${Date.now()}-${randomId()}`,
                    templateId: followUpTemplate.id,
                    title: `【悪化】${followUpTemplate.title}`,
                    description: `※前月からの問題が対処されず悪化しました。\n${followUpTemplate.description}`,
                    severity: followUpTemplate.severity,
                    involvedStudentIds: prev.involvedStudentIds, // 当事者をそのまま引き継ぐ
                    isResolved: false,
                    suggestedActions: followUpTemplate.suggestedActions,
                    isFollowUp: true,
                });
            }
        } else {
            carryOverEvents.push(prev);
        }
    });

    // 1. 学年フィルタリング
    const applicable = eventTemplates.filter(t =>
        t.gradeTargets.includes('all') || t.gradeTargets.includes(gradeCategory)
    );

    // 2. 重み計算
    const knowledgeKeywords: string[] = [];
    if (knowledgeDocs && knowledgeDocs.length > 0) {
        knowledgeDocs.forEach(doc => {
            doc.sections.forEach(section => {
                knowledgeKeywords.push(...section.keywords);
            });
        });
    }

    const weights = applicable.map(t => {
        let weight = t.typeWeights[classroom.type] ?? 1;
        // 知識ベースキーワードマッチで重みを加算
        if (knowledgeKeywords.length > 0) {
            const matches = t.knowledgeKeywords.filter(kw =>
                knowledgeKeywords.some(k => k.includes(kw) || kw.includes(k))
            ).length;
            weight += matches * 0.5;
        }
        return Math.max(weight, 0);
    });

    // 3. 重み付きランダム選択 (新規は既存の未解決と合わせて全体で8件程度になるよう調整)
    const newCount = Math.max(3, 8 - carryOverEvents.length - followUpEvents.length);
    const selected = weightedRandomSelect(applicable, weights, newCount);

    const newEvents = selected.map((template, index) => {
        const involvedIds = template.trigger(classroom.students, classroom.relationships);
        return {
            id: `event-${index}-${randomId()}`,
            templateId: template.id,
            title: template.title,
            description: template.description,
            severity: template.severity,
            involvedStudentIds: involvedIds,
            isResolved: false,
            suggestedActions: template.suggestedActions,
        };
    });

    return [...carryOverEvents, ...followUpEvents, ...newEvents];
}
