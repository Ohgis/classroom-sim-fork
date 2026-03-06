'use client';

import React, { useState } from 'react';
import { Student } from '@/types';
import { availableInterventions, Intervention } from '@/lib/generators/interventions';
import { Wrench, ChevronDown, ChevronUp, User, Users } from 'lucide-react';

interface InterventionPanelProps {
    students: Student[];
    onApplyIntervention: (interventionId: string, targetStudentId?: string | null, eventId?: string | null, intent?: string) => string | void;
    selectedEventId?: string | null;
    selectedEventTitle?: string | null;
}

export default function InterventionPanel({ students, onApplyIntervention, selectedEventId, selectedEventTitle }: InterventionPanelProps) {
    const [expanded, setExpanded] = useState(false);
    const [selectedIntervention, setSelectedIntervention] = useState<Intervention | null>(null);
    const [selectedStudentId, setSelectedStudentId] = useState<string | null>(null);
    const [intent, setIntent] = useState('');
    const [appliedMessage, setAppliedMessage] = useState<{ title: string; detail: string } | null>(null);

    const categories = ['個別支援', '集団づくり', '環境整備', '保護者連携'] as const;

    const handleApply = () => {
        if (!selectedIntervention) return;
        if (selectedIntervention.targetType === 'individual' && !selectedStudentId) return;

        const detailMessage = onApplyIntervention(selectedIntervention.id, selectedStudentId, selectedEventId, intent);

        const targetName = selectedStudentId
            ? students.find(s => s.id === selectedStudentId)?.name || ''
            : '学級全体';

        setAppliedMessage({
            title: `${selectedIntervention.icon} ${selectedIntervention.name}を${targetName}に適用しました`,
            detail: typeof detailMessage === 'string' && detailMessage !== ''
                ? detailMessage
                : `${targetName}に対して「${selectedIntervention.name}」を実施しました。${intent ? `（狙い：${intent}）` : ''}`
        });
        setSelectedIntervention(null);
        setSelectedStudentId(null);
        setIntent('');
        setTimeout(() => setAppliedMessage(null), 8000);
    };

    return (
        <div style={{
            background: 'var(--surface)',
            border: '1px solid var(--border)',
            borderRadius: 10,
            padding: '12px 16px',
            marginBottom: 12,
        }}>
            <div
                style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', cursor: 'pointer' }}
                onClick={() => setExpanded(!expanded)}
            >
                <div style={{ display: 'flex', alignItems: 'center', gap: 6, fontWeight: 700, fontSize: 14, color: 'var(--text)' }}>
                    <Wrench size={14} style={{ color: '#34d399' }} />
                    🧑‍🏫 教師の介入アクション
                </div>
                {expanded ? <ChevronUp size={16} color="var(--text-muted)" /> : <ChevronDown size={16} color="var(--text-muted)" />}
            </div>

            {appliedMessage && (
                <div style={{
                    marginTop: 8,
                    padding: '12px 16px',
                    borderRadius: 8,
                    background: 'rgba(15, 23, 42, 0.7)',
                    border: '1px solid rgba(52,211,153,0.5)',
                    boxShadow: '0 4px 12px rgba(0,0,0,0.2)',
                    position: 'relative',
                    backdropFilter: 'blur(8px)',
                    WebkitBackdropFilter: 'blur(8px)'
                }}>
                    <button
                        onClick={() => setAppliedMessage(null)}
                        style={{ position: 'absolute', top: 12, right: 12, background: 'none', border: 'none', cursor: 'pointer', color: 'var(--text-muted)' }}
                    >✕</button>
                    <div style={{ color: '#34d399', fontWeight: 700, marginBottom: 4, paddingRight: 16, fontSize: 13 }}>
                        ✅ {appliedMessage.title}
                    </div>
                    {appliedMessage.detail && (
                        <div style={{ color: '#f8fafc', lineHeight: 1.5, fontSize: 13, marginTop: 6, paddingTop: 8, borderTop: '1px dashed rgba(52,211,153,0.3)' }}>
                            {appliedMessage.detail}
                        </div>
                    )}
                </div>
            )}

            {expanded && (
                <div style={{ marginTop: 12 }}>
                    {categories.map(cat => {
                        const items = availableInterventions.filter(i => i.category === cat);
                        return (
                            <div key={cat} style={{ marginBottom: 10 }}>
                                <div style={{ fontSize: 11, fontWeight: 600, color: 'var(--text-muted)', marginBottom: 4, textTransform: 'uppercase', letterSpacing: 1 }}>
                                    {cat}
                                </div>
                                <div style={{ display: 'flex', flexWrap: 'wrap', gap: 4 }}>
                                    {items.map(item => (
                                        <button
                                            key={item.id}
                                            className="quick-action-btn"
                                            onClick={() => {
                                                setSelectedIntervention(item);
                                                setSelectedStudentId(null);
                                            }}
                                            style={selectedIntervention?.id === item.id
                                                ? { borderColor: '#34d399', color: '#34d399', background: 'rgba(52,211,153,0.1)' }
                                                : {}
                                            }
                                            title={item.description}
                                        >
                                            {item.icon} {item.name}
                                            {item.targetType === 'individual' ? <User size={10} style={{ marginLeft: 2 }} /> : <Users size={10} style={{ marginLeft: 2 }} />}
                                        </button>
                                    ))}
                                </div>
                            </div>
                        );
                    })}

                    {selectedIntervention && (
                        <div style={{
                            marginTop: 10,
                            padding: 12,
                            background: 'rgba(52,211,153,0.05)',
                            borderRadius: 8,
                            border: '1px solid rgba(52,211,153,0.2)',
                        }}>
                            <div style={{ fontSize: 13, fontWeight: 600, color: 'var(--text)', marginBottom: 4 }}>
                                {selectedIntervention.icon} {selectedIntervention.name}
                                {selectedEventTitle && (
                                    <span style={{ fontSize: 11, color: '#34d399', marginLeft: 8, fontWeight: 400 }}>
                                        (選択中のトラブルへの対応)
                                    </span>
                                )}
                            </div>

                            {/* 指導の狙い（意図）入力欄を追加 */}
                            <div style={{ marginTop: 12 }}>
                                <label style={{ fontSize: 11, fontWeight: 700, color: 'var(--text-muted)', display: 'block', marginBottom: 4 }}>指導の狙い・意図（任意）</label>
                                <textarea
                                    placeholder="例：本人の不安に寄り添い、安全基地として機能することを目的に話を聞く"
                                    value={intent}
                                    onChange={(e) => setIntent(e.target.value)}
                                    style={{
                                        width: '100%',
                                        padding: '8px 12px',
                                        fontSize: 13,
                                        borderRadius: 8,
                                        border: '1px solid var(--border)',
                                        background: 'var(--surface)',
                                        color: 'var(--text)',
                                        minHeight: 60,
                                        resize: 'vertical'
                                    }}
                                />
                            </div>

                            <div style={{ fontSize: 11, color: 'var(--text-muted)', marginBottom: 8 }}>
                                {selectedIntervention.description}
                            </div>
                            <div style={{ fontSize: 10, color: 'var(--text-muted)', marginBottom: 8 }}>
                                負担度: {'⭐'.repeat(selectedIntervention.costLevel)}
                                {' / '}
                                対象: {selectedIntervention.targetType === 'individual' ? '個人' : '学級全体'}
                            </div>

                            {selectedIntervention.targetType === 'individual' && (
                                <div style={{ marginBottom: 8 }}>
                                    <select
                                        value={selectedStudentId || ''}
                                        onChange={(e) => setSelectedStudentId(e.target.value || null)}
                                        style={{
                                            width: '100%',
                                            padding: '6px 10px',
                                            borderRadius: 6,
                                            border: '1px solid var(--border)',
                                            background: 'var(--surface)',
                                            color: 'var(--text)',
                                            fontSize: 12,
                                        }}
                                    >
                                        <option value="">生徒を選択してください</option>
                                        {students.map(s => (
                                            <option key={s.id} value={s.id}>
                                                {s.name} {s.attendanceStatus !== '通常' ? `(${s.attendanceStatus})` : ''}
                                            </option>
                                        ))}
                                    </select>
                                </div>
                            )}

                            <button
                                onClick={handleApply}
                                disabled={selectedIntervention.targetType === 'individual' && !selectedStudentId}
                                style={{
                                    padding: '6px 16px',
                                    borderRadius: 6,
                                    background: selectedIntervention.targetType === 'individual' && !selectedStudentId
                                        ? 'rgba(52,211,153,0.2)' : '#34d399',
                                    color: selectedIntervention.targetType === 'individual' && !selectedStudentId
                                        ? 'rgba(52,211,153,0.5)' : '#000',
                                    border: 'none',
                                    cursor: selectedIntervention.targetType === 'individual' && !selectedStudentId
                                        ? 'not-allowed' : 'pointer',
                                    fontWeight: 700,
                                    fontSize: 13,
                                }}
                            >
                                介入を実行
                            </button>
                        </div>
                    )}
                </div>
            )}
        </div>
    );
}
