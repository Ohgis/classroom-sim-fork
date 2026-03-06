'use client';

import React, { useState } from 'react';
import { Student } from '@/types';
import { ClipboardList } from 'lucide-react';

interface QUAssessmentProps {
    students: Student[];
}

/**
 * QU（楽しい学校生活を送るためのアンケート）風のアセスメント
 * X軸: 学校生活意欲（認知+行動の平均）
 * Y軸: 学級満足度（感情+社会の平均）
 * 4象限:
 *   右上: 学級生活満足群
 *   左上: 非承認群（満足度は高いが意欲は低い）
 *   右下: 侵害行為認知群（意欲はあるが満足度が低い）
 *   左下: 学級生活不満足群
 */

const CHART_SIZE = 320;
const PAD = 40;
const PLOT_SIZE = CHART_SIZE - PAD * 2;
const CENTER = PAD + PLOT_SIZE / 2;

function getQuadrantColor(x: number, y: number): string {
    if (x >= 3 && y >= 3) return '#34d399'; // 満足群 (green)
    if (x < 3 && y >= 3) return '#fbbf24';  // 非承認群 (yellow)
    if (x >= 3 && y < 3) return '#fb923c';  // 侵害認知群 (orange)
    return '#f87171'; // 不満足群 (red)
}

function getQuadrantLabel(x: number, y: number): string {
    if (x >= 3 && y >= 3) return '学級生活満足群';
    if (x < 3 && y >= 3) return '非承認群';
    if (x >= 3 && y < 3) return '侵害行為認知群';
    return '学級生活不満足群';
}

export default function QUAssessment({ students }: QUAssessmentProps) {
    const [hoveredPoint, setHoveredPoint] = useState<{ id: string, name: string, x: number, y: number, screenX: number, screenY: number, attendance: string, student: Student } | null>(null);

    // X軸: 学校生活意欲 = (認知 + 行動) / 2
    // Y軸: 学級満足度 = (感情 + 社会) / 2
    const plotData = students.map(s => ({
        id: s.id,
        name: s.name,
        x: (s.engagement.cognitive + s.engagement.behavioral) / 2,
        y: (s.engagement.emotional + s.engagement.social) / 2,
        attendance: s.attendanceStatus,
        student: s
    }));

    const mapX = (v: number) => PAD + ((v - 1) / 4) * PLOT_SIZE;
    const mapY = (v: number) => PAD + ((5 - v) / 4) * PLOT_SIZE; // inverted

    // 象限ごとの人数
    const quadrants = {
        satisfied: plotData.filter(d => d.x >= 3 && d.y >= 3).length,
        nonRecognized: plotData.filter(d => d.x < 3 && d.y >= 3).length,
        bullied: plotData.filter(d => d.x >= 3 && d.y < 3).length,
        dissatisfied: plotData.filter(d => d.x < 3 && d.y < 3).length,
    };

    return (
        <div style={{ background: 'var(--surface)', border: '1px solid var(--border)', borderRadius: 10, padding: 16 }}>
            <div style={{ display: 'flex', alignItems: 'center', gap: 6, fontWeight: 700, fontSize: 14, color: 'var(--text)', marginBottom: 12 }}>
                <ClipboardList size={16} style={{ color: 'var(--accent)' }} />
                QUアセスメント（4象限マッピング）
            </div>

            <div style={{ display: 'flex', gap: 16, alignItems: 'flex-start', flexWrap: 'wrap', position: 'relative' }}>
                {/* Chart */}
                <svg width={CHART_SIZE} height={CHART_SIZE} viewBox={`0 0 ${CHART_SIZE} ${CHART_SIZE}`}>
                    {/* Background quadrants */}
                    <rect x={PAD} y={PAD} width={PLOT_SIZE / 2} height={PLOT_SIZE / 2} fill="rgba(251,191,36,0.08)" />
                    <rect x={CENTER} y={PAD} width={PLOT_SIZE / 2} height={PLOT_SIZE / 2} fill="rgba(52,211,153,0.08)" />
                    <rect x={PAD} y={CENTER} width={PLOT_SIZE / 2} height={PLOT_SIZE / 2} fill="rgba(248,113,113,0.08)" />
                    <rect x={CENTER} y={CENTER} width={PLOT_SIZE / 2} height={PLOT_SIZE / 2} fill="rgba(251,146,60,0.08)" />

                    {/* Grid */}
                    {[1, 2, 3, 4, 5].map(v => (
                        <g key={v}>
                            <line x1={mapX(v)} y1={PAD} x2={mapX(v)} y2={PAD + PLOT_SIZE} stroke="var(--border)" strokeWidth={v === 3 ? 1.5 : 0.5} strokeDasharray={v === 3 ? 'none' : '3,3'} />
                            <line x1={PAD} y1={mapY(v)} x2={PAD + PLOT_SIZE} y2={mapY(v)} stroke="var(--border)" strokeWidth={v === 3 ? 1.5 : 0.5} strokeDasharray={v === 3 ? 'none' : '3,3'} />
                            <text x={mapX(v)} y={PAD + PLOT_SIZE + 16} textAnchor="middle" fill="var(--text-muted)" fontSize={10}>{v}</text>
                            <text x={PAD - 8} y={mapY(v) + 4} textAnchor="end" fill="var(--text-muted)" fontSize={10}>{v}</text>
                        </g>
                    ))}

                    {/* Axis labels */}
                    <text x={CENTER} y={CHART_SIZE - 2} textAnchor="middle" fill="var(--text-muted)" fontSize={10}>学校生活意欲 →</text>
                    <text x={8} y={CENTER} textAnchor="middle" fill="var(--text-muted)" fontSize={10} transform={`rotate(-90, 8, ${CENTER})`}>学級満足度 →</text>

                    {/* Quadrant labels */}
                    <text x={PAD + PLOT_SIZE / 4} y={PAD + 14} textAnchor="middle" fill="rgba(251,191,36,0.5)" fontSize={9} fontWeight={600}>非承認群</text>
                    <text x={CENTER + PLOT_SIZE / 4} y={PAD + 14} textAnchor="middle" fill="rgba(52,211,153,0.5)" fontSize={9} fontWeight={600}>満足群</text>
                    <text x={PAD + PLOT_SIZE / 4} y={PAD + PLOT_SIZE - 6} textAnchor="middle" fill="rgba(248,113,113,0.5)" fontSize={9} fontWeight={600}>不満足群</text>
                    <text x={CENTER + PLOT_SIZE / 4} y={PAD + PLOT_SIZE - 6} textAnchor="middle" fill="rgba(251,146,60,0.5)" fontSize={9} fontWeight={600}>侵害認知群</text>

                    {/* Data points */}
                    {plotData.map(d => {
                        const color = getQuadrantColor(d.x, d.y);
                        const isAbsent = d.attendance !== '通常';
                        return (
                            <g
                                key={d.id}
                                onMouseEnter={() => setHoveredPoint({ id: d.id, name: d.name, x: d.x, y: d.y, screenX: mapX(d.x), screenY: mapY(d.y), attendance: d.attendance, student: d.student })}
                                onMouseLeave={() => setHoveredPoint(null)}
                                style={{ cursor: 'pointer', transition: 'all 0.2s ease' }}
                            >
                                <circle
                                    cx={mapX(d.x)}
                                    cy={mapY(d.y)}
                                    r={isAbsent ? 6 : 5}
                                    fill={color}
                                    opacity={0.8}
                                    stroke={isAbsent ? '#fff' : 'none'}
                                    strokeWidth={isAbsent ? 1.5 : 0}
                                />
                            </g>
                        );
                    })}
                </svg>

                {hoveredPoint && (
                    <div style={{
                        position: 'absolute',
                        left: Math.min(hoveredPoint.screenX + 15, CHART_SIZE - 120),
                        top: Math.max(hoveredPoint.screenY - 20, 10),
                        background: 'rgba(15, 23, 42, 0.95)',
                        border: '1px solid rgba(255, 255, 255, 0.25)',
                        padding: '12px',
                        borderRadius: '8px',
                        boxShadow: '0 8px 32px rgba(0, 0, 0, 0.6)',
                        WebkitBackdropFilter: 'blur(4px)',
                        backdropFilter: 'blur(4px)',
                        zIndex: 100,
                        pointerEvents: 'none',
                        fontSize: '12px',
                        minWidth: '160px',
                        color: '#f8fafc'
                    }}>
                        <div style={{ fontWeight: 'bold', marginBottom: '4px', fontSize: '13px', color: '#ffffff' }}>{hoveredPoint.name}</div>
                        <div style={{ marginBottom: '2px', color: '#e2e8f0' }}>状況: {hoveredPoint.attendance}</div>
                        <div style={{ marginBottom: '2px', color: getQuadrantColor(hoveredPoint.x, hoveredPoint.y), fontWeight: 600 }}>
                            {getQuadrantLabel(hoveredPoint.x, hoveredPoint.y)}
                        </div>
                        <div style={{ marginTop: '6px', paddingTop: '6px', borderTop: '1px dashed rgba(255,255,255,0.2)', color: '#94a3b8', fontSize: '11px' }}>
                            意欲: {hoveredPoint.x.toFixed(1)} / 満足度: {hoveredPoint.y.toFixed(1)}<br />
                            {hoveredPoint.student.traits.attachmentStyle} / {hoveredPoint.student.traits.schoolCaste}
                        </div>
                    </div>
                )}

                {/* Summary stats */}
                <div style={{ display: 'flex', flexDirection: 'column', gap: 8, flex: 1, minWidth: 140 }}>
                    <div style={{ padding: '8px 12px', borderRadius: 8, background: 'rgba(52,211,153,0.1)', border: '1px solid rgba(52,211,153,0.2)' }}>
                        <div style={{ fontSize: 11, color: '#34d399', fontWeight: 600 }}>😊 学級生活満足群</div>
                        <div style={{ fontSize: 20, fontWeight: 700, color: '#34d399' }}>{quadrants.satisfied}<span style={{ fontSize: 12 }}>名</span></div>
                    </div>
                    <div style={{ padding: '8px 12px', borderRadius: 8, background: 'rgba(251,191,36,0.1)', border: '1px solid rgba(251,191,36,0.2)' }}>
                        <div style={{ fontSize: 11, color: '#fbbf24', fontWeight: 600 }}>🤔 非承認群</div>
                        <div style={{ fontSize: 20, fontWeight: 700, color: '#fbbf24' }}>{quadrants.nonRecognized}<span style={{ fontSize: 12 }}>名</span></div>
                    </div>
                    <div style={{ padding: '8px 12px', borderRadius: 8, background: 'rgba(251,146,60,0.1)', border: '1px solid rgba(251,146,60,0.2)' }}>
                        <div style={{ fontSize: 11, color: '#fb923c', fontWeight: 600 }}>😰 侵害行為認知群</div>
                        <div style={{ fontSize: 20, fontWeight: 700, color: '#fb923c' }}>{quadrants.bullied}<span style={{ fontSize: 12 }}>名</span></div>
                    </div>
                    <div style={{ padding: '8px 12px', borderRadius: 8, background: 'rgba(248,113,113,0.1)', border: '1px solid rgba(248,113,113,0.2)' }}>
                        <div style={{ fontSize: 11, color: '#f87171', fontWeight: 600 }}>😢 学級生活不満足群</div>
                        <div style={{ fontSize: 20, fontWeight: 700, color: '#f87171' }}>{quadrants.dissatisfied}<span style={{ fontSize: 12 }}>名</span></div>
                    </div>
                    <div style={{ fontSize: 10, color: 'var(--text-muted)', marginTop: 4 }}>
                        ※ 白枠の点は不登校・保健室登校の生徒
                    </div>
                </div>
            </div>
        </div>
    );
}
