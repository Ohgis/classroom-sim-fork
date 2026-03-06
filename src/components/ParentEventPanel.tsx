'use client';

import React, { useState } from 'react';
import { Classroom } from '@/types';
import { Phone, ChevronDown, ChevronUp } from 'lucide-react';

interface ParentEventPanelProps {
    classroom: Classroom;
    onSendClassMessage: (message: string) => void;
}

interface ParentEvent {
    id: string;
    parentName: string;
    studentName: string;
    studentId: string;
    familyType: string;
    eventType: string;
    description: string;
    severity: 1 | 2 | 3;
}

function generateParentEvents(classroom: Classroom): ParentEvent[] {
    const events: ParentEvent[] = [];

    for (const student of classroom.students) {
        const r = Math.random();

        // 教育熱心な保護者 → 過度な要求の可能性
        if (student.familyEnvironment === '教育熱心（過干渉）' && r < 0.4) {
            events.push({
                id: `pe-${student.id}-demand`,
                parentName: `${student.name.split(' ')[0]}さんの保護者`,
                studentName: student.name,
                studentId: student.id,
                familyType: student.familyEnvironment,
                eventType: '要望・要求',
                description: `「うちの子の成績が下がっている。もっと個別に指導してほしい」と連絡がありました。`,
                severity: 2,
            });
        }

        // 学校不信感 → 苦情
        if (student.familyEnvironment === '学校に対してやや不信感' && r < 0.35) {
            events.push({
                id: `pe-${student.id}-complaint`,
                parentName: `${student.name.split(' ')[0]}さんの保護者`,
                studentName: student.name,
                studentId: student.id,
                familyType: student.familyEnvironment,
                eventType: '苦情・不満',
                description: `「学校でうちの子がいじめられているのではないか」と電話がありました。事実確認を求めています。`,
                severity: 3,
            });
        }

        // 放任主義 → 連絡が取れない
        if (student.familyEnvironment === '放任主義' && r < 0.3) {
            events.push({
                id: `pe-${student.id}-nocontact`,
                parentName: `${student.name.split(' ')[0]}さんの保護者`,
                studentName: student.name,
                studentId: student.id,
                familyType: student.familyEnvironment,
                eventType: '連絡困難',
                description: `家庭訪問の日程調整の連絡をしていますが、繰り返し連絡がつきません。`,
                severity: 2,
            });
        }

        // 不登校・保健室登校の保護者 → 相談
        if (student.attendanceStatus !== '通常' && r < 0.5) {
            events.push({
                id: `pe-${student.id}-consult`,
                parentName: `${student.name.split(' ')[0]}さんの保護者`,
                studentName: student.name,
                studentId: student.id,
                familyType: student.familyEnvironment,
                eventType: '相談',
                description: student.attendanceStatus === '不登校'
                    ? `「子どもが朝になるとお腹が痛いと言って登校できない。どうしたらいいか」と相談がありました。`
                    : `「保健室登校が続いているが、教室に戻れるようになるか不安」と相談がありました。`,
                severity: 2,
            });
        }

        // 共働きで多忙 → 行事参加困難
        if (student.familyEnvironment === '共働きで多忙' && r < 0.25) {
            events.push({
                id: `pe-${student.id}-busy`,
                parentName: `${student.name.split(' ')[0]}さんの保護者`,
                studentName: student.name,
                studentId: student.id,
                familyType: student.familyEnvironment,
                eventType: '連絡事項',
                description: `「仕事が忙しく保護者面談に参加できない。電話で代替できないか」と連絡がありました。`,
                severity: 1,
            });
        }
    }

    return events.slice(0, 5); // 最大5件
}

export default function ParentEventPanel({ classroom, onSendClassMessage }: ParentEventPanelProps) {
    const [expanded, setExpanded] = useState(false);
    const [parentEvents] = useState(() => generateParentEvents(classroom));

    const severityColors: Record<number, string> = { 1: '#34d399', 2: '#fbbf24', 3: '#f87171' };
    const severityLabels: Record<number, string> = { 1: '低', 2: '中', 3: '高' };

    return (
        <div style={{ background: 'var(--surface)', border: '1px solid var(--border)', borderRadius: 10, padding: '12px 16px', marginBottom: 12 }}>
            <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', cursor: 'pointer' }} onClick={() => setExpanded(!expanded)}>
                <div style={{ display: 'flex', alignItems: 'center', gap: 6, fontWeight: 700, fontSize: 14, color: 'var(--text)' }}>
                    <Phone size={14} style={{ color: '#fb923c' }} />
                    📞 保護者対応イベント
                    {parentEvents.length > 0 && (
                        <span style={{ fontSize: 11, background: 'rgba(251,146,60,0.2)', color: '#fb923c', padding: '1px 6px', borderRadius: 8 }}>
                            {parentEvents.length}
                        </span>
                    )}
                </div>
                {expanded ? <ChevronUp size={16} color="var(--text-muted)" /> : <ChevronDown size={16} color="var(--text-muted)" />}
            </div>

            {expanded && (
                <div style={{ marginTop: 12, display: 'flex', flexDirection: 'column', gap: 8 }}>
                    {parentEvents.length === 0 ? (
                        <div style={{ fontSize: 12, color: 'var(--text-muted)', textAlign: 'center', padding: 12 }}>
                            現在、保護者からの連絡はありません
                        </div>
                    ) : parentEvents.map(event => (
                        <div key={event.id} style={{ padding: 10, borderRadius: 8, background: 'rgba(255,255,255,0.02)', border: `1px solid ${severityColors[event.severity]}33` }}>
                            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 4 }}>
                                <div style={{ fontSize: 12, fontWeight: 600, color: 'var(--text)' }}>
                                    {event.parentName}
                                </div>
                                <span style={{ fontSize: 10, padding: '1px 6px', borderRadius: 4, background: `${severityColors[event.severity]}22`, color: severityColors[event.severity] }}>
                                    {event.eventType} (緊急度:{severityLabels[event.severity]})
                                </span>
                            </div>
                            <div style={{ fontSize: 11, color: 'var(--text-muted)', marginBottom: 6, lineHeight: 1.6 }}>
                                {event.description}
                            </div>
                            <button
                                className="quick-action-btn"
                                style={{ fontSize: 10 }}
                                onClick={() => onSendClassMessage(`${event.parentName}から「${event.description}」という連絡がありました。どのように対応すればよいですか？`)}
                            >
                                🤖 AIに相談する
                            </button>
                        </div>
                    ))}
                </div>
            )}
        </div>
    );
}
