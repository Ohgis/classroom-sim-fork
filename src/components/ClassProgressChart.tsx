'use client';

import React, { useState } from 'react';
import { MonthSnapshot } from '@/types';
import { TrendingDown, BarChart3 } from 'lucide-react';

interface ClassProgressChartProps {
    monthHistory: MonthSnapshot[];
}

const monthLabels: Record<number, string> = {
    4: '4月', 5: '5月', 6: '6月', 7: '7月', 8: '8月', 9: '9月',
    10: '10月', 11: '11月', 12: '12月', 1: '1月', 2: '2月', 3: '3月',
};

type ChartMode = 'engagement' | 'social';

const CHART_W = 580;
const CHART_H = 200;
const PAD_L = 40;
const PAD_R = 16;
const PAD_T = 16;
const PAD_B = 30;

function mapX(index: number, total: number): number {
    if (total <= 1) return PAD_L + (CHART_W - PAD_L - PAD_R) / 2;
    return PAD_L + (index / (total - 1)) * (CHART_W - PAD_L - PAD_R);
}

function mapY(value: number, min: number, max: number): number {
    const ratio = (value - min) / (max - min || 1);
    return PAD_T + (1 - ratio) * (CHART_H - PAD_T - PAD_B);
}

function makePath(points: { x: number; y: number }[]): string {
    if (points.length === 0) return '';
    return points.map((p, i) => (i === 0 ? `M${p.x},${p.y}` : `L${p.x},${p.y}`)).join(' ');
}

const lineColors = {
    emotional: '#f472b6',
    behavioral: '#60a5fa',
    cognitive: '#fbbf24',
    social: '#34d399',
    isolated: '#f87171',
    conflict: '#fb923c',
    friendship: '#818cf8',
    absent: '#94a3b8',
};

export default function ClassProgressChart({ monthHistory }: ClassProgressChartProps) {
    const [mode, setMode] = useState<ChartMode>('engagement');

    if (monthHistory.length < 1) return null;

    const total = monthHistory.length;

    const renderEngagementChart = () => {
        const series = [
            { key: 'emotional', label: '😊 感情的', color: lineColors.emotional, data: monthHistory.map(s => s.avgEmotional) },
            { key: 'behavioral', label: '💪 行動的', color: lineColors.behavioral, data: monthHistory.map(s => s.avgBehavioral) },
            { key: 'cognitive', label: '🧠 認知的', color: lineColors.cognitive, data: monthHistory.map(s => s.avgCognitive) },
            { key: 'social', label: '🤝 社会的', color: lineColors.social, data: monthHistory.map(s => s.avgSocial) },
        ];

        return (
            <svg width="100%" viewBox={`0 0 ${CHART_W} ${CHART_H}`} style={{ overflow: 'visible' }}>
                {/* Y axis labels */}
                {[1, 2, 3, 4, 5].map(v => (
                    <g key={v}>
                        <line x1={PAD_L} x2={CHART_W - PAD_R} y1={mapY(v, 1, 5)} y2={mapY(v, 1, 5)} stroke="var(--border)" strokeWidth={0.5} strokeDasharray="3,3" />
                        <text x={PAD_L - 6} y={mapY(v, 1, 5) + 4} textAnchor="end" fill="var(--text-muted)" fontSize={10}>{v}</text>
                    </g>
                ))}
                {/* X axis labels */}
                {monthHistory.map((s, i) => (
                    <text key={i} x={mapX(i, total)} y={CHART_H - 4} textAnchor="middle" fill="var(--text-muted)" fontSize={10}>
                        {monthLabels[s.month]}
                    </text>
                ))}
                {/* Lines */}
                {series.map(s => {
                    const points = s.data.map((v, i) => ({ x: mapX(i, total), y: mapY(v, 1, 5) }));
                    return (
                        <g key={s.key}>
                            <path d={makePath(points)} fill="none" stroke={s.color} strokeWidth={2} />
                            {points.map((p, i) => (
                                <circle key={i} cx={p.x} cy={p.y} r={3} fill={s.color} />
                            ))}
                        </g>
                    );
                })}
            </svg>
        );
    };

    const renderSocialChart = () => {
        const maxCount = Math.max(
            ...monthHistory.map(s => Math.max(s.isolatedCount, s.conflictCount, s.friendshipCount, s.absentCount + s.nurseCount)),
            1
        );

        const series = [
            { key: 'friendship', label: '😊 友好', color: lineColors.friendship, data: monthHistory.map(s => s.friendshipCount) },
            { key: 'conflict', label: '⚡ 対立', color: lineColors.conflict, data: monthHistory.map(s => s.conflictCount) },
            { key: 'isolated', label: '🚶 孤立', color: lineColors.isolated, data: monthHistory.map(s => s.isolatedCount) },
            { key: 'absent', label: '🏠 欠席系', color: lineColors.absent, data: monthHistory.map(s => s.absentCount + s.nurseCount) },
        ];

        return (
            <svg width="100%" viewBox={`0 0 ${CHART_W} ${CHART_H}`} style={{ overflow: 'visible' }}>
                {/* Y gridlines */}
                {Array.from({ length: 5 }, (_, i) => {
                    const v = Math.round((maxCount / 4) * i);
                    return (
                        <g key={i}>
                            <line x1={PAD_L} x2={CHART_W - PAD_R} y1={mapY(v, 0, maxCount)} y2={mapY(v, 0, maxCount)} stroke="var(--border)" strokeWidth={0.5} strokeDasharray="3,3" />
                            <text x={PAD_L - 6} y={mapY(v, 0, maxCount) + 4} textAnchor="end" fill="var(--text-muted)" fontSize={10}>{v}</text>
                        </g>
                    );
                })}
                {monthHistory.map((s, i) => (
                    <text key={i} x={mapX(i, total)} y={CHART_H - 4} textAnchor="middle" fill="var(--text-muted)" fontSize={10}>
                        {monthLabels[s.month]}
                    </text>
                ))}
                {series.map(s => {
                    const points = s.data.map((v, i) => ({ x: mapX(i, total), y: mapY(v, 0, maxCount) }));
                    return (
                        <g key={s.key}>
                            <path d={makePath(points)} fill="none" stroke={s.color} strokeWidth={2} />
                            {points.map((p, i) => (
                                <circle key={i} cx={p.x} cy={p.y} r={3} fill={s.color} />
                            ))}
                        </g>
                    );
                })}
            </svg>
        );
    };

    const latestSnap = monthHistory[monthHistory.length - 1];
    const firstSnap = monthHistory[0];

    return (
        <div style={{ background: 'var(--surface)', border: '1px solid var(--border)', borderRadius: 10, padding: 16 }}>
            <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: 12 }}>
                <div style={{ display: 'flex', alignItems: 'center', gap: 6, fontWeight: 700, fontSize: 14, color: 'var(--text)' }}>
                    <BarChart3 size={16} style={{ color: 'var(--accent)' }} />
                    学級状態の推移
                </div>
                <div style={{ display: 'flex', gap: 4 }}>
                    <button
                        className="quick-action-btn"
                        onClick={() => setMode('engagement')}
                        style={mode === 'engagement' ? { borderColor: 'var(--accent)', color: 'var(--accent)', background: 'var(--accent-glow)' } : {}}
                    >
                        📊 エンゲージメント
                    </button>
                    <button
                        className="quick-action-btn"
                        onClick={() => setMode('social')}
                        style={mode === 'social' ? { borderColor: 'var(--accent)', color: 'var(--accent)', background: 'var(--accent-glow)' } : {}}
                    >
                        👥 人間関係
                    </button>
                </div>
            </div>

            {mode === 'engagement' ? renderEngagementChart() : renderSocialChart()}

            {/* Legend */}
            <div style={{ display: 'flex', flexWrap: 'wrap', gap: 12, marginTop: 8, justifyContent: 'center' }}>
                {mode === 'engagement' ? (
                    <>
                        <span style={{ fontSize: 11, color: lineColors.emotional }}>● 感情的</span>
                        <span style={{ fontSize: 11, color: lineColors.behavioral }}>● 行動的</span>
                        <span style={{ fontSize: 11, color: lineColors.cognitive }}>● 認知的</span>
                        <span style={{ fontSize: 11, color: lineColors.social }}>● 社会的</span>
                    </>
                ) : (
                    <>
                        <span style={{ fontSize: 11, color: lineColors.friendship }}>● 友好</span>
                        <span style={{ fontSize: 11, color: lineColors.conflict }}>● 対立</span>
                        <span style={{ fontSize: 11, color: lineColors.isolated }}>● 孤立</span>
                        <span style={{ fontSize: 11, color: lineColors.absent }}>● 欠席系</span>
                    </>
                )}
            </div>

            {/* Change summary */}
            {monthHistory.length > 1 && (
                <div style={{ marginTop: 10, padding: '8px 12px', background: 'rgba(255,255,255,0.03)', borderRadius: 8, fontSize: 12, color: 'var(--text-muted)' }}>
                    <TrendingDown size={12} style={{ display: 'inline', verticalAlign: 'text-bottom', marginRight: 4 }} />
                    {monthLabels[firstSnap.month]}→{monthLabels[latestSnap.month]}:
                    感情 {(latestSnap.avgEmotional - firstSnap.avgEmotional).toFixed(1)} /
                    行動 {(latestSnap.avgBehavioral - firstSnap.avgBehavioral).toFixed(1)} /
                    認知 {(latestSnap.avgCognitive - firstSnap.avgCognitive).toFixed(1)} /
                    社会 {(latestSnap.avgSocial - firstSnap.avgSocial).toFixed(1)} /
                    孤立 {latestSnap.isolatedCount - firstSnap.isolatedCount >= 0 ? '+' : ''}{latestSnap.isolatedCount - firstSnap.isolatedCount}名
                </div>
            )}
        </div>
    );
}
