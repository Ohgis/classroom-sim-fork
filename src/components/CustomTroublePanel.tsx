'use client';

import React, { useState } from 'react';
import { SuggestedAction } from '@/types';
import { generateCustomTroubleAdvice, simulateResponseEffect } from '@/lib/generators';
import { PenLine, Lightbulb, Send, TrendingUp, AlertTriangle, ArrowRight, MessageSquarePlus } from 'lucide-react';

const priorityConfig = {
    high: { label: '最優先', color: '#ef4444', bg: 'rgba(239,68,68,0.1)', border: 'rgba(239,68,68,0.3)' },
    medium: { label: '推奨', color: '#f0b429', bg: 'rgba(240,180,41,0.1)', border: 'rgba(240,180,41,0.3)' },
    low: { label: '検討', color: '#4fc3f7', bg: 'rgba(79,195,247,0.1)', border: 'rgba(79,195,247,0.3)' },
};

interface AdviceResult {
    analysis: string;
    suggestedActions: SuggestedAction[];
    severity: 1 | 2 | 3 | 4 | 5;
}

interface SimulationResult {
    positiveEffects: string[];
    risks: string[];
    followUp: string[];
    overallAssessment: string;
}

export default function CustomTroublePanel() {
    const [troubleText, setTroubleText] = useState('');
    const [advice, setAdvice] = useState<AdviceResult | null>(null);
    const [responseText, setResponseText] = useState('');
    const [simulation, setSimulation] = useState<SimulationResult | null>(null);

    const handleAnalyze = () => {
        if (!troubleText.trim()) return;
        const result = generateCustomTroubleAdvice(troubleText);
        setAdvice(result);
        setResponseText('');
        setSimulation(null);
    };

    const handleSimulate = () => {
        if (!responseText.trim() || !advice) return;
        const result = simulateResponseEffect(troubleText, responseText, advice.severity);
        setSimulation(result);
    };

    const handleReset = () => {
        setTroubleText('');
        setAdvice(null);
        setResponseText('');
        setSimulation(null);
    };

    return (
        <div style={{ display: 'flex', flexDirection: 'column', gap: 12 }}>
            <div className="section-title">
                <MessageSquarePlus size={14} className="section-title-icon" />
                カスタムトラブル分析
            </div>

            {/* Step 1: トラブル入力 */}
            <div style={{
                background: 'var(--bg-card)',
                border: '1px solid var(--border)',
                borderRadius: 12,
                padding: 14,
            }}>
                <div style={{ fontSize: 13, fontWeight: 600, marginBottom: 8, color: 'var(--text-primary)', display: 'flex', alignItems: 'center', gap: 6 }}>
                    <PenLine size={14} style={{ color: 'var(--accent)' }} />
                    ① トラブルを入力してください
                </div>
                <textarea
                    value={troubleText}
                    onChange={(e) => setTroubleText(e.target.value)}
                    placeholder="例：休み時間に生徒が一人でポツンと立っていて、周りの生徒が避けているようだ..."
                    style={{
                        width: '100%',
                        minHeight: 80,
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
                        disabled={!troubleText.trim()}
                        className="header-btn"
                        style={{
                            fontSize: 13,
                            padding: '6px 16px',
                            opacity: troubleText.trim() ? 1 : 0.4,
                        }}
                    >
                        <span style={{ display: 'flex', alignItems: 'center', gap: 6 }}>
                            <Lightbulb size={14} />
                            対応策を提案
                        </span>
                    </button>
                    {advice && (
                        <button onClick={handleReset} className="quick-action-btn" style={{ fontSize: 12 }}>
                            クリア
                        </button>
                    )}
                </div>
            </div>

            {/* Step 2: AIの分析と対応策 */}
            {advice && (
                <div style={{ animation: 'fadeInUp 0.3s ease' }}>
                    <div style={{
                        background: 'var(--bg-card)',
                        border: '1px solid var(--border)',
                        borderRadius: 12,
                        padding: 14,
                        marginBottom: 12,
                    }}>
                        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 10 }}>
                            <div style={{ fontSize: 13, fontWeight: 600, color: 'var(--text-primary)' }}>
                                📊 AI分析結果
                            </div>
                            <span className={`severity-badge severity-${advice.severity}`}>
                                推定深刻度 {advice.severity}
                            </span>
                        </div>
                        <div style={{
                            fontSize: 12,
                            color: 'var(--text-secondary)',
                            lineHeight: 1.7,
                            padding: '8px 12px',
                            background: 'var(--bg-tertiary)',
                            borderRadius: 8,
                            borderLeft: '3px solid var(--accent)',
                        }}>
                            {advice.analysis}
                        </div>
                    </div>

                    {/* 対応策一覧 */}
                    <div className="section-title" style={{ marginBottom: 8 }}>
                        <Lightbulb size={14} className="section-title-icon" />
                        代表的な対応策
                    </div>
                    <div style={{ display: 'flex', flexDirection: 'column', gap: 6, marginBottom: 12 }}>
                        {advice.suggestedActions.map((action, i) => {
                            const config = priorityConfig[action.priority];
                            return (
                                <div key={i} style={{
                                    background: 'var(--bg-card)',
                                    border: `1px solid ${config.border}`,
                                    borderRadius: 10,
                                    padding: '10px 12px',
                                    borderLeft: `3px solid ${config.color}`,
                                }}>
                                    <div style={{ display: 'flex', alignItems: 'center', gap: 8, marginBottom: 4 }}>
                                        <span style={{
                                            fontSize: 10, fontWeight: 700, color: config.color,
                                            background: config.bg, padding: '2px 6px', borderRadius: 4,
                                        }}>
                                            {config.label}
                                        </span>
                                        <span style={{ fontSize: 13, fontWeight: 600, color: 'var(--text-primary)' }}>
                                            {action.label}
                                        </span>
                                    </div>
                                    <div style={{ fontSize: 12, color: 'var(--text-secondary)', lineHeight: 1.6 }}>
                                        {action.description}
                                    </div>
                                </div>
                            );
                        })}
                    </div>

                    {/* Step 3: 自分の対応策を入力 */}
                    <div style={{
                        background: 'var(--bg-card)',
                        border: '1px solid var(--border)',
                        borderRadius: 12,
                        padding: 14,
                    }}>
                        <div style={{ fontSize: 13, fontWeight: 600, marginBottom: 8, color: 'var(--text-primary)', display: 'flex', alignItems: 'center', gap: 6 }}>
                            <Send size={14} style={{ color: '#a78bfa' }} />
                            ② あなたの対応策を入力してください
                        </div>
                        <div style={{ fontSize: 11, color: 'var(--text-muted)', marginBottom: 8 }}>
                            このトラブルに対して、あなたならどう対応しますか？具体的に入力すると詳細な分析が得られます。
                        </div>
                        <textarea
                            value={responseText}
                            onChange={(e) => setResponseText(e.target.value)}
                            placeholder="例：まず本人の話を聞いて気持ちを受け止め、その後で学年主任に報告・相談する..."
                            style={{
                                width: '100%',
                                minHeight: 80,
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
                        <button
                            onClick={handleSimulate}
                            disabled={!responseText.trim()}
                            className="header-btn secondary"
                            style={{
                                fontSize: 13,
                                padding: '6px 16px',
                                marginTop: 8,
                                opacity: responseText.trim() ? 1 : 0.4,
                            }}
                        >
                            <span style={{ display: 'flex', alignItems: 'center', gap: 6 }}>
                                <TrendingUp size={14} />
                                効果をシミュレート
                            </span>
                        </button>
                    </div>
                </div>
            )}

            {/* Step 4: シミュレーション結果 */}
            {simulation && (
                <div style={{ animation: 'fadeInUp 0.3s ease' }}>
                    <div className="section-title">
                        <TrendingUp size={14} className="section-title-icon" />
                        シミュレーション結果
                    </div>

                    {/* 総合評価 */}
                    <div style={{
                        background: 'linear-gradient(135deg, rgba(79,110,247,0.1), rgba(167,139,250,0.1))',
                        border: '1px solid rgba(79,110,247,0.3)',
                        borderRadius: 12,
                        padding: 14,
                        marginBottom: 10,
                    }}>
                        <div style={{ fontSize: 12, fontWeight: 600, color: 'var(--accent)', marginBottom: 6 }}>
                            🎯 総合評価
                        </div>
                        <div style={{ fontSize: 13, color: 'var(--text-primary)', lineHeight: 1.7 }}>
                            {simulation.overallAssessment}
                        </div>
                    </div>

                    {/* ポジティブ効果 */}
                    <div style={{
                        background: 'var(--bg-card)',
                        border: '1px solid rgba(52,211,153,0.3)',
                        borderRadius: 10,
                        padding: 12,
                        marginBottom: 8,
                    }}>
                        <div style={{ fontSize: 12, fontWeight: 600, color: '#34d399', marginBottom: 8, display: 'flex', alignItems: 'center', gap: 6 }}>
                            ✅ 期待される効果
                        </div>
                        {simulation.positiveEffects.map((effect, i) => (
                            <div key={i} style={{ fontSize: 12, color: 'var(--text-secondary)', lineHeight: 1.6, display: 'flex', gap: 6, marginBottom: 4 }}>
                                <ArrowRight size={12} style={{ flexShrink: 0, marginTop: 3, color: '#34d399' }} />
                                {effect}
                            </div>
                        ))}
                    </div>

                    {/* リスク */}
                    <div style={{
                        background: 'var(--bg-card)',
                        border: '1px solid rgba(239,68,68,0.3)',
                        borderRadius: 10,
                        padding: 12,
                        marginBottom: 8,
                    }}>
                        <div style={{ fontSize: 12, fontWeight: 600, color: '#ef4444', marginBottom: 8, display: 'flex', alignItems: 'center', gap: 6 }}>
                            <AlertTriangle size={12} />
                            注意すべきリスク
                        </div>
                        {simulation.risks.map((risk, i) => (
                            <div key={i} style={{ fontSize: 12, color: 'var(--text-secondary)', lineHeight: 1.6, display: 'flex', gap: 6, marginBottom: 4 }}>
                                <ArrowRight size={12} style={{ flexShrink: 0, marginTop: 3, color: '#ef4444' }} />
                                {risk}
                            </div>
                        ))}
                    </div>

                    {/* フォローアップ */}
                    <div style={{
                        background: 'var(--bg-card)',
                        border: '1px solid rgba(79,195,247,0.3)',
                        borderRadius: 10,
                        padding: 12,
                    }}>
                        <div style={{ fontSize: 12, fontWeight: 600, color: '#4fc3f7', marginBottom: 8, display: 'flex', alignItems: 'center', gap: 6 }}>
                            📋 今後のフォローアップ
                        </div>
                        {simulation.followUp.map((item, i) => (
                            <div key={i} style={{ fontSize: 12, color: 'var(--text-secondary)', lineHeight: 1.6, display: 'flex', gap: 6, marginBottom: 4 }}>
                                <ArrowRight size={12} style={{ flexShrink: 0, marginTop: 3, color: '#4fc3f7' }} />
                                {item}
                            </div>
                        ))}
                    </div>
                </div>
            )}
        </div>
    );
}
