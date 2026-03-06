'use client';

import React, { useState } from 'react';
import { Classroom } from '@/types';
import { generateClassVisionAdvice } from '@/lib/generators';
import { Heart, Target, Calendar, Sparkles, Users, ArrowRight, Send } from 'lucide-react';

interface ClassVisionPanelProps {
    classroom: Classroom;
}

export default function ClassVisionPanel({ classroom }: ClassVisionPanelProps) {
    const [visionText, setVisionText] = useState('');
    const [result, setResult] = useState<ReturnType<typeof generateClassVisionAdvice> | null>(null);

    const handleAnalyze = () => {
        if (!visionText.trim()) return;
        const advice = generateClassVisionAdvice(visionText, classroom);
        setResult(advice);
    };

    const handleReset = () => {
        setVisionText('');
        setResult(null);
    };

    return (
        <div style={{ display: 'flex', flexDirection: 'column', gap: 12 }}>
            <div className="section-title">
                <Heart size={14} className="section-title-icon" />
                担任の願い ＆ 学級経営アドバイス
            </div>

            {/* 入力 */}
            <div style={{
                background: 'var(--bg-card)',
                border: '1px solid var(--border)',
                borderRadius: 12,
                padding: 14,
            }}>
                <div style={{ fontSize: 13, fontWeight: 600, marginBottom: 8, color: 'var(--text-primary)', display: 'flex', alignItems: 'center', gap: 6 }}>
                    <Target size={14} style={{ color: '#f472b6' }} />
                    このクラスをどんなクラスにしたいですか？
                </div>
                <div style={{ fontSize: 11, color: 'var(--text-muted)', marginBottom: 8 }}>
                    例：「みんなが安心して過ごせる温かいクラス」「一人ひとりの個性を認め合い、助け合えるクラス」「自分たちで考え、挑戦できるクラス」
                </div>
                <textarea
                    value={visionText}
                    onChange={(e) => setVisionText(e.target.value)}
                    placeholder="このクラスへの願いを自由に入力してください..."
                    style={{
                        width: '100%',
                        minHeight: 70,
                        background: 'var(--bg-tertiary)',
                        border: '1px solid var(--border)',
                        borderRadius: 8,
                        padding: 10,
                        color: 'var(--text-primary)',
                        fontSize: 13,
                        resize: 'vertical',
                        fontFamily: 'inherit',
                        lineHeight: 1.6,
                    }}
                />
                <div style={{ display: 'flex', gap: 8, marginTop: 8 }}>
                    <button
                        onClick={handleAnalyze}
                        disabled={!visionText.trim()}
                        className="header-btn"
                        style={{
                            fontSize: 13,
                            padding: '6px 16px',
                            opacity: visionText.trim() ? 1 : 0.4,
                            background: 'linear-gradient(135deg, #ec4899, #a855f7)',
                        }}
                    >
                        <span style={{ display: 'flex', alignItems: 'center', gap: 6 }}>
                            <Send size={14} />
                            アドバイスを生成
                        </span>
                    </button>
                    {result && (
                        <button onClick={handleReset} className="quick-action-btn" style={{ fontSize: 12 }}>
                            クリア
                        </button>
                    )}
                </div>
            </div>

            {/* 結果 */}
            {result && (
                <div style={{ animation: 'fadeInUp 0.3s ease', display: 'flex', flexDirection: 'column', gap: 10 }}>

                    {/* 現状分析 */}
                    <div style={{
                        background: 'var(--bg-card)',
                        border: '1px solid var(--border)',
                        borderRadius: 12,
                        padding: 14,
                    }}>
                        <div style={{ fontSize: 13, fontWeight: 600, color: 'var(--text-primary)', marginBottom: 8, display: 'flex', alignItems: 'center', gap: 6 }}>
                            🔍 学級の現状分析
                        </div>
                        <div style={{ fontSize: 12, color: 'var(--text-secondary)', lineHeight: 1.8, whiteSpace: 'pre-line' }}>
                            {result.currentAnalysis.replace(/\*\*/g, '')}
                        </div>
                    </div>

                    {/* ギャップ分析 */}
                    <div style={{
                        background: 'linear-gradient(135deg, rgba(236,72,153,0.08), rgba(168,85,247,0.08))',
                        border: '1px solid rgba(236,72,153,0.25)',
                        borderRadius: 12,
                        padding: 14,
                    }}>
                        <div style={{ fontSize: 13, fontWeight: 600, color: '#ec4899', marginBottom: 8, display: 'flex', alignItems: 'center', gap: 6 }}>
                            🎯 願いと現状のギャップ
                        </div>
                        <div style={{ fontSize: 12, color: 'var(--text-secondary)', lineHeight: 1.8, whiteSpace: 'pre-line' }}>
                            {result.gapAnalysis}
                        </div>
                    </div>

                    {/* 月別アクションプラン */}
                    <div style={{
                        background: 'var(--bg-card)',
                        border: '1px solid var(--border)',
                        borderRadius: 12,
                        padding: 14,
                    }}>
                        <div style={{ fontSize: 13, fontWeight: 600, color: 'var(--text-primary)', marginBottom: 10, display: 'flex', alignItems: 'center', gap: 6 }}>
                            <Calendar size={14} style={{ color: '#4f6ef7' }} />
                            年間アクションプラン
                        </div>
                        {result.monthlyPlan.map((plan, i) => (
                            <div key={i} style={{ marginBottom: i < result.monthlyPlan.length - 1 ? 12 : 0 }}>
                                <div style={{
                                    fontSize: 12,
                                    fontWeight: 700,
                                    color: 'var(--accent)',
                                    marginBottom: 6,
                                    padding: '3px 8px',
                                    background: 'var(--accent-glow)',
                                    borderRadius: 6,
                                    display: 'inline-block',
                                }}>
                                    📅 {plan.month}
                                </div>
                                {plan.actions.map((action, j) => (
                                    <div key={j} style={{ fontSize: 12, color: 'var(--text-secondary)', lineHeight: 1.6, display: 'flex', gap: 6, marginBottom: 3, paddingLeft: 4 }}>
                                        <ArrowRight size={11} style={{ flexShrink: 0, marginTop: 4, color: 'var(--accent)' }} />
                                        {action}
                                    </div>
                                ))}
                            </div>
                        ))}
                    </div>

                    {/* 効果的な活動 */}
                    <div style={{
                        background: 'var(--bg-card)',
                        border: '1px solid var(--border)',
                        borderRadius: 12,
                        padding: 14,
                    }}>
                        <div style={{ fontSize: 13, fontWeight: 600, color: 'var(--text-primary)', marginBottom: 10, display: 'flex', alignItems: 'center', gap: 6 }}>
                            <Sparkles size={14} style={{ color: '#f0b429' }} />
                            おすすめの活動
                        </div>
                        {result.activities.map((activity, i) => (
                            <div key={i} style={{
                                background: 'var(--bg-tertiary)',
                                borderRadius: 10,
                                padding: '10px 12px',
                                marginBottom: i < result.activities.length - 1 ? 8 : 0,
                                borderLeft: '3px solid #f0b429',
                            }}>
                                <div style={{ fontSize: 13, fontWeight: 600, color: 'var(--text-primary)', marginBottom: 4 }}>
                                    {activity.name}
                                </div>
                                <div style={{ fontSize: 12, color: 'var(--text-secondary)', lineHeight: 1.6, marginBottom: 4 }}>
                                    {activity.description}
                                </div>
                                <div style={{ fontSize: 11, color: '#34d399', fontWeight: 500 }}>
                                    ✨ 期待される効果：{activity.effect}
                                </div>
                            </div>
                        ))}
                    </div>

                    {/* 注目すべき生徒 */}
                    {result.keyStudents.length > 0 && (
                        <div style={{
                            background: 'var(--bg-card)',
                            border: '1px solid var(--border)',
                            borderRadius: 12,
                            padding: 14,
                        }}>
                            <div style={{ fontSize: 13, fontWeight: 600, color: 'var(--text-primary)', marginBottom: 10, display: 'flex', alignItems: 'center', gap: 6 }}>
                                <Users size={14} style={{ color: '#a78bfa' }} />
                                特に注目したい生徒
                            </div>
                            {result.keyStudents.map((ks, i) => (
                                <div key={i} style={{
                                    background: 'var(--bg-tertiary)',
                                    borderRadius: 10,
                                    padding: '10px 12px',
                                    marginBottom: i < result.keyStudents.length - 1 ? 8 : 0,
                                    borderLeft: '3px solid #a78bfa',
                                }}>
                                    <div style={{ fontSize: 13, fontWeight: 600, color: 'var(--text-primary)', marginBottom: 4 }}>
                                        {ks.name}
                                    </div>
                                    <div style={{ fontSize: 12, color: 'var(--text-muted)', marginBottom: 4 }}>
                                        理由：{ks.reason}
                                    </div>
                                    <div style={{ fontSize: 12, color: 'var(--text-secondary)', lineHeight: 1.6 }}>
                                        → {ks.approach}
                                    </div>
                                </div>
                            ))}
                        </div>
                    )}
                </div>
            )}
        </div>
    );
}
