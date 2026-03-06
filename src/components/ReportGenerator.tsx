'use client';

import React, { useState } from 'react';
import { Student, Classroom } from '@/types';
import { FileText, Copy, ChevronDown, ChevronUp } from 'lucide-react';

interface ReportGeneratorProps {
    classroom: Classroom;
}

function generateShokenTemplate(student: Student): string {
    const engagement = student.engagement;

    let text = '';

    // 得意分野
    if (student.academicStrength !== '特になし') {
        text += `${student.academicStrength}の学習に意欲的に取り組み、`;
    }

    // 行動面
    if (engagement.behavioral >= 4) {
        text += '授業中の態度も落ち着いており、課題にも誠実に向き合っています。';
    } else if (engagement.behavioral >= 3) {
        text += '日常の学校生活を安定して過ごしています。';
    } else {
        text += '学校生活において、もう少し積極的な姿勢が見られると良いでしょう。';
    }

    // 社会面
    if (engagement.social >= 4) {
        text += '友人関係も良好で、クラスの中で信頼される存在です。';
    } else if (engagement.social >= 3) {
        text += '周囲とのかかわりも穏やかで、協力して活動できています。';
    } else if (engagement.social >= 2) {
        text += '友人との関わりがやや少ない面がありますが、少しずつ広がると良いでしょう。';
    } else {
        text += '他者との関わりに課題が見られます。声かけや関わりの場を工夫していきます。';
    }

    // スキル
    if (student.skill && student.skill !== '特になし') {
        text += `特に${student.skill}の力が光っています。`;
    }

    // 趣味
    if (student.hobby && student.hobby !== '特になし') {
        text += `${student.hobby}を楽しむなど、豊かな生活を送っています。`;
    }

    // 改善ポイント
    if (engagement.cognitive <= 2) {
        text += '学習面では、基礎的な理解を深められるよう支援していきます。';
    }
    if (engagement.emotional <= 2) {
        text += '気持ちが不安定になることがあるため、安心できる環境づくりを心がけます。';
    }

    return text;
}

function generateClassNewsletter(classroom: Classroom): string {
    const avgEng = classroom.students.reduce((s, st) =>
        s + (st.engagement.emotional + st.engagement.behavioral + st.engagement.cognitive + st.engagement.social) / 4,
        0) / classroom.students.length;

    const friendships = classroom.relationships.filter(r => r.type === 'Friendship').length;
    const isolated = classroom.isolatedStudentIds.length;

    let text = `📰 学級通信\n\n`;
    text += `【学級の様子】\n`;

    if (avgEng >= 3.5) {
        text += `クラス全体として、落ち着いた雰囲気の中で学校生活を送れています。`;
    } else if (avgEng >= 2.5) {
        text += `日々の授業や活動に取り組んでいますが、一部の子どもたちにもう少し目を向ける必要があると感じています。`;
    } else {
        text += `クラスとして課題がいくつかあり、みんなで協力して乗り越えていきたいと思います。`;
    }

    text += `\n\n友だちとの関わりでは、${friendships}組の仲良し関係が見られます。`;
    if (isolated > 0) {
        text += `一方で、もう少し友だちとの関わりを広げてほしい子も${isolated}名います。`;
    }

    text += `\n\n【保護者の方へのお願い】\n`;
    text += `お子さんの学校での様子を知りたい場合は、いつでもご連絡ください。`;
    text += `家庭と学校が連携して、子どもたちの成長を見守っていきましょう。`;

    return text;
}

export default function ReportGenerator({ classroom }: ReportGeneratorProps) {
    const [expanded, setExpanded] = useState(false);
    const [mode, setMode] = useState<'shoken' | 'newsletter'>('shoken');
    const [selectedStudentId, setSelectedStudentId] = useState<string | null>(null);
    const [copied, setCopied] = useState(false);

    const selectedStudent = classroom.students.find(s => s.id === selectedStudentId);

    const handleCopy = (text: string) => {
        navigator.clipboard.writeText(text);
        setCopied(true);
        setTimeout(() => setCopied(false), 2000);
    };

    return (
        <div style={{ background: 'var(--surface)', border: '1px solid var(--border)', borderRadius: 10, padding: '12px 16px', marginBottom: 12 }}>
            <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', cursor: 'pointer' }} onClick={() => setExpanded(!expanded)}>
                <div style={{ display: 'flex', alignItems: 'center', gap: 6, fontWeight: 700, fontSize: 14, color: 'var(--text)' }}>
                    <FileText size={14} style={{ color: '#818cf8' }} />
                    📝 所見文・学級通信
                </div>
                {expanded ? <ChevronUp size={16} color="var(--text-muted)" /> : <ChevronDown size={16} color="var(--text-muted)" />}
            </div>

            {expanded && (
                <div style={{ marginTop: 12 }}>
                    <div style={{ display: 'flex', gap: 4, marginBottom: 8 }}>
                        <button className="quick-action-btn" onClick={() => setMode('shoken')} style={mode === 'shoken' ? { borderColor: '#818cf8', color: '#818cf8', background: 'rgba(129,140,248,0.1)' } : {}}>
                            📖 所見文
                        </button>
                        <button className="quick-action-btn" onClick={() => setMode('newsletter')} style={mode === 'newsletter' ? { borderColor: '#818cf8', color: '#818cf8', background: 'rgba(129,140,248,0.1)' } : {}}>
                            📰 学級通信
                        </button>
                    </div>

                    {mode === 'shoken' && (
                        <>
                            <select
                                value={selectedStudentId || ''}
                                onChange={(e) => setSelectedStudentId(e.target.value || null)}
                                style={{ width: '100%', padding: '6px 10px', borderRadius: 6, border: '1px solid var(--border)', background: 'var(--surface)', color: 'var(--text)', fontSize: 12, marginBottom: 8 }}
                            >
                                <option value="">生徒を選択してください</option>
                                {classroom.students.map(s => (
                                    <option key={s.id} value={s.id}>{s.name}</option>
                                ))}
                            </select>
                            {selectedStudent && (
                                <div style={{ position: 'relative' }}>
                                    <div style={{ padding: 12, borderRadius: 8, background: 'rgba(129,140,248,0.05)', border: '1px solid rgba(129,140,248,0.2)', fontSize: 12, lineHeight: 1.8, color: 'var(--text)' }}>
                                        {generateShokenTemplate(selectedStudent)}
                                    </div>
                                    <button onClick={() => handleCopy(generateShokenTemplate(selectedStudent))} style={{ position: 'absolute', top: 8, right: 8, background: 'none', border: 'none', cursor: 'pointer', color: 'var(--text-muted)' }}>
                                        <Copy size={14} />
                                    </button>
                                </div>
                            )}
                        </>
                    )}

                    {mode === 'newsletter' && (
                        <div style={{ position: 'relative' }}>
                            <div style={{ padding: 12, borderRadius: 8, background: 'rgba(129,140,248,0.05)', border: '1px solid rgba(129,140,248,0.2)', fontSize: 12, lineHeight: 1.8, color: 'var(--text)', whiteSpace: 'pre-wrap' }}>
                                {generateClassNewsletter(classroom)}
                            </div>
                            <button onClick={() => handleCopy(generateClassNewsletter(classroom))} style={{ position: 'absolute', top: 8, right: 8, background: 'none', border: 'none', cursor: 'pointer', color: 'var(--text-muted)' }}>
                                <Copy size={14} />
                            </button>
                        </div>
                    )}

                    {copied && <div style={{ marginTop: 6, fontSize: 11, color: '#34d399' }}>✅ コピーしました</div>}
                </div>
            )}
        </div>
    );
}
