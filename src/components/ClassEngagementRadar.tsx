'use client';

import React from 'react';
import { Classroom } from '@/types';
import {
    Radar, RadarChart, PolarGrid, PolarAngleAxis, PolarRadiusAxis, ResponsiveContainer, Tooltip,
} from 'recharts';
import { BarChart3, TrendingUp, TrendingDown, Minus } from 'lucide-react';

interface ClassEngagementRadarProps {
    classroom: Classroom;
}

export default function ClassEngagementRadar({ classroom }: ClassEngagementRadarProps) {
    const totalStudents = classroom.students.length;
    if (totalStudents === 0) return null;

    // 平均エンゲージメント計算
    const avgEmotional = classroom.students.reduce((s, st) => s + st.engagement.emotional, 0) / totalStudents;
    const avgBehavioral = classroom.students.reduce((s, st) => s + st.engagement.behavioral, 0) / totalStudents;
    const avgCognitive = classroom.students.reduce((s, st) => s + st.engagement.cognitive, 0) / totalStudents;
    const avgSocial = classroom.students.reduce((s, st) => s + st.engagement.social, 0) / totalStudents;
    const overallAvg = (avgEmotional + avgBehavioral + avgCognitive + avgSocial) / 4;

    // 標準偏差（ばらつき）計算
    const calcStdDev = (key: 'emotional' | 'behavioral' | 'cognitive' | 'social', avg: number) => {
        const variance = classroom.students.reduce((s, st) => s + Math.pow(st.engagement[key] - avg, 2), 0) / totalStudents;
        return Math.sqrt(variance);
    };
    const stdEmotional = calcStdDev('emotional', avgEmotional);
    const stdBehavioral = calcStdDev('behavioral', avgBehavioral);
    const stdCognitive = calcStdDev('cognitive', avgCognitive);
    const stdSocial = calcStdDev('social', avgSocial);

    const radarData = [
        { subject: '感情的', value: parseFloat(avgEmotional.toFixed(2)), fullMark: 5, std: stdEmotional.toFixed(2) },
        { subject: '行動的', value: parseFloat(avgBehavioral.toFixed(2)), fullMark: 5, std: stdBehavioral.toFixed(2) },
        { subject: '認知的', value: parseFloat(avgCognitive.toFixed(2)), fullMark: 5, std: stdCognitive.toFixed(2) },
        { subject: '社会的', value: parseFloat(avgSocial.toFixed(2)), fullMark: 5, std: stdSocial.toFixed(2) },
    ];

    // エンゲージメントの最高/最低の軸
    const engagements = [
        { label: '感情的', value: avgEmotional, emoji: '😊' },
        { label: '行動的', value: avgBehavioral, emoji: '💪' },
        { label: '認知的', value: avgCognitive, emoji: '🧠' },
        { label: '社会的', value: avgSocial, emoji: '🤝' },
    ];
    const strongest = engagements.reduce((a, b) => a.value >= b.value ? a : b);
    const weakest = engagements.reduce((a, b) => a.value <= b.value ? a : b);

    // 学級のエンゲージメントレベル判定
    const getLevel = (avg: number) => {
        if (avg >= 4.0) return { label: '高い', color: '#34d399', icon: TrendingUp, comment: '学級全体のエンゲージメントが高く、学びへの意欲が活発です。' };
        if (avg >= 3.0) return { label: '中程度', color: '#f0b429', icon: Minus, comment: '平均的なエンゲージメントです。一部の軸に注力すると全体が向上する可能性があります。' };
        return { label: '低い', color: '#ef4444', icon: TrendingDown, comment: '学級全体のエンゲージメントに課題があります。基盤作りからの取り組みが必要です。' };
    };
    const level = getLevel(overallAvg);
    const LevelIcon = level.icon;

    // 低エンゲージメント生徒の割合
    const lowEngagementCount = classroom.students.filter(s => {
        const avg = (s.engagement.emotional + s.engagement.behavioral + s.engagement.cognitive + s.engagement.social) / 4;
        return avg < 2.5;
    }).length;
    const lowEngagementPct = ((lowEngagementCount / totalStudents) * 100).toFixed(0);

    // カスタムTooltip
    const CustomTooltip = ({ active, payload }: { active?: boolean; payload?: Array<{ payload: { subject: string; value: number; std: string } }> }) => {
        if (active && payload && payload.length > 0) {
            const data = payload[0].payload;
            return (
                <div style={{
                    background: 'var(--bg-card)',
                    border: '1px solid var(--border)',
                    borderRadius: 8,
                    padding: '8px 12px',
                    fontSize: 12,
                    color: 'var(--text-primary)',
                    boxShadow: '0 4px 12px rgba(0,0,0,0.3)',
                }}>
                    <div style={{ fontWeight: 600, marginBottom: 4 }}>{data.subject}エンゲージメント</div>
                    <div style={{ color: 'var(--text-secondary)' }}>
                        平均: <strong style={{ color: '#4f6ef7' }}>{data.value}</strong> / 5.0
                    </div>
                    <div style={{ color: 'var(--text-muted)', fontSize: 11 }}>
                        ばらつき(SD): {data.std}
                    </div>
                </div>
            );
        }
        return null;
    };

    return (
        <div className="class-engagement-card">
            {/* ヘッダー */}
            <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: 12 }}>
                <div className="section-title" style={{ margin: 0 }}>
                    <BarChart3 size={14} className="section-title-icon" />
                    学びのエンゲージメント（学級平均）
                </div>
                <div style={{
                    display: 'flex', alignItems: 'center', gap: 6,
                    padding: '4px 10px',
                    borderRadius: 20,
                    fontSize: 12,
                    fontWeight: 600,
                    color: level.color,
                    background: `${level.color}18`,
                    border: `1px solid ${level.color}40`,
                }}>
                    <LevelIcon size={14} />
                    {level.label}（{overallAvg.toFixed(1)}）
                </div>
            </div>

            <div style={{ display: 'flex', gap: 16, alignItems: 'flex-start' }}>
                {/* レーダーチャート */}
                <div style={{ width: 220, height: 200, flexShrink: 0 }}>
                    <ResponsiveContainer width="100%" height="100%">
                        <RadarChart data={radarData} cx="50%" cy="50%" outerRadius="72%">
                            <PolarGrid stroke="#2d3348" strokeWidth={0.8} />
                            <PolarAngleAxis
                                dataKey="subject"
                                tick={{ fontSize: 11, fill: '#8b95b8', fontWeight: 500 }}
                            />
                            <PolarRadiusAxis
                                angle={90}
                                domain={[0, 5]}
                                tickCount={6}
                                tick={{ fontSize: 9, fill: '#555b72' }}
                                axisLine={false}
                            />
                            <Radar
                                dataKey="value"
                                stroke="#4f6ef7"
                                fill="url(#engagementGradient)"
                                fillOpacity={0.4}
                                strokeWidth={2.5}
                                dot={{ r: 4, fill: '#4f6ef7', stroke: '#1a1f36', strokeWidth: 2 }}
                            />
                            <Tooltip content={<CustomTooltip />} />
                            <defs>
                                <linearGradient id="engagementGradient" x1="0" y1="0" x2="1" y2="1">
                                    <stop offset="0%" stopColor="#4f6ef7" />
                                    <stop offset="100%" stopColor="#a855f7" />
                                </linearGradient>
                            </defs>
                        </RadarChart>
                    </ResponsiveContainer>
                </div>

                {/* 右側の詳細情報 */}
                <div style={{ flex: 1, display: 'flex', flexDirection: 'column', gap: 8 }}>
                    {/* 各軸のスコア */}
                    <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 6 }}>
                        {engagements.map(e => (
                            <div key={e.label} style={{
                                background: 'var(--bg-tertiary)',
                                borderRadius: 8,
                                padding: '8px 10px',
                                display: 'flex',
                                alignItems: 'center',
                                gap: 6,
                                fontSize: 12,
                                borderLeft: e === strongest ? '3px solid #34d399' : e === weakest ? '3px solid #ef4444' : '3px solid transparent',
                            }}>
                                <span>{e.emoji}</span>
                                <span style={{ color: 'var(--text-secondary)' }}>{e.label}</span>
                                <strong style={{ marginLeft: 'auto', color: 'var(--text-primary)', fontSize: 14 }}>
                                    {e.value.toFixed(1)}
                                </strong>
                            </div>
                        ))}
                    </div>

                    {/* 分析コメント */}
                    <div style={{
                        background: `${level.color}0a`,
                        borderRadius: 8,
                        padding: '8px 10px',
                        fontSize: 11,
                        color: 'var(--text-secondary)',
                        lineHeight: 1.7,
                        borderLeft: `3px solid ${level.color}60`,
                    }}>
                        {level.comment}
                        {strongest.label !== weakest.label && (
                            <div style={{ marginTop: 4, fontSize: 11, color: 'var(--text-muted)' }}>
                                💡 強み: <strong style={{ color: '#34d399' }}>{strongest.emoji} {strongest.label}</strong>
                                ｜　課題: <strong style={{ color: '#ef4444' }}>{weakest.emoji} {weakest.label}</strong>
                            </div>
                        )}
                    </div>

                    {/* 低エンゲージメント警告 */}
                    {lowEngagementCount > 0 && (
                        <div style={{
                            background: 'rgba(239,68,68,0.08)',
                            border: '1px solid rgba(239,68,68,0.2)',
                            borderRadius: 8,
                            padding: '6px 10px',
                            fontSize: 11,
                            color: '#f87171',
                            display: 'flex',
                            alignItems: 'center',
                            gap: 6,
                        }}>
                            ⚠️ エンゲージメントが低い生徒: <strong>{lowEngagementCount}名</strong>（{lowEngagementPct}%）
                        </div>
                    )}
                </div>
            </div>
        </div>
    );
}
