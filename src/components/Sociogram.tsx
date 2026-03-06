'use client';

import React, { useState } from 'react';
import { Student, Relationship } from '@/types';
import { Network } from 'lucide-react';

interface SociogramProps {
    students: Student[];
    relationships: Relationship[];
    isolatedStudentIds: string[];
}

/**
 * ソシオグラム — 被選択数（中心性）を円の大きさで表現
 * 友好関係の多い生徒ほど大きく・中心に
 * 孤立した生徒は外側に小さく表示
 */
export default function Sociogram({ students, relationships, isolatedStudentIds }: SociogramProps) {
    const [hoveredNode, setHoveredNode] = useState<{ student: Student, count: number, isIsolated: boolean, x: number, y: number } | null>(null);

    const n = students.length;
    if (n === 0) return null;

    const W = 500;
    const H = 400;
    const CX = W / 2;
    const CY = H / 2;

    // 被選択数をカウント（Friendship + Aid）
    const selectionCount: Record<string, number> = {};
    students.forEach(s => { selectionCount[s.id] = 0; });
    relationships.forEach(r => {
        if (r.type === 'Friendship' || r.type === 'Aid') {
            selectionCount[r.sourceId] = (selectionCount[r.sourceId] || 0) + 1;
            selectionCount[r.targetId] = (selectionCount[r.targetId] || 0) + 1;
        }
    });

    // スコアで並べ替え（中心性が高い順）
    const sorted = [...students].sort((a, b) => (selectionCount[b.id] || 0) - (selectionCount[a.id] || 0));

    // 位置計算: 中心性が高い子ほど中心に
    const maxCount = Math.max(...Object.values(selectionCount), 1);
    const positions: Record<string, { x: number; y: number; r: number }> = {};

    sorted.forEach((s, i) => {
        const count = selectionCount[s.id] || 0;
        const isIsolated = isolatedStudentIds.includes(s.id);

        // 中心からの距離: 被選択数が多いほど中心に
        const distRatio = isIsolated ? 0.9 + Math.random() * 0.1 : 1 - (count / maxCount) * 0.7;
        const radiusFromCenter = distRatio * Math.min(CX - 30, CY - 30);

        // 角度: 均等に配置
        const angle = (i / n) * Math.PI * 2 - Math.PI / 2;

        // ノードサイズ
        const nodeR = isIsolated ? 6 : Math.max(8, 8 + (count / maxCount) * 14);

        positions[s.id] = {
            x: CX + Math.cos(angle) * radiusFromCenter,
            y: CY + Math.sin(angle) * radiusFromCenter,
            r: nodeR,
        };
    });

    // 分類ごとの人数
    const highCentrality = sorted.filter(s => (selectionCount[s.id] || 0) >= maxCount * 0.6).length;
    const midCentrality = sorted.filter(s => {
        const c = selectionCount[s.id] || 0;
        return c > 0 && c < maxCount * 0.6;
    }).length;
    const loneCount = isolatedStudentIds.length;

    return (
        <div style={{ background: 'var(--surface)', border: '1px solid var(--border)', borderRadius: 10, padding: 16 }}>
            <div style={{ display: 'flex', alignItems: 'center', gap: 6, fontWeight: 700, fontSize: 14, color: 'var(--text)', marginBottom: 12 }}>
                <Network size={16} style={{ color: 'var(--accent)' }} />
                ソシオグラム（中心性マップ）
            </div>

            <div style={{ display: 'flex', gap: 16, alignItems: 'flex-start', flexWrap: 'wrap', position: 'relative' }}>
                <svg width="100%" viewBox={`0 0 ${W} ${H}`} style={{ maxWidth: 500 }}>
                    {/* Center rings */}
                    {[0.3, 0.6, 0.9].map(r => (
                        <circle key={r} cx={CX} cy={CY} r={r * Math.min(CX - 20, CY - 20)} fill="none" stroke="var(--border)" strokeWidth={0.5} strokeDasharray="4,4" opacity={0.4} />
                    ))}

                    {/* Edges */}
                    {relationships.map((r, i) => {
                        const from = positions[r.sourceId];
                        const to = positions[r.targetId];
                        if (!from || !to) return null;
                        let color = 'var(--border)';
                        let opacity = 0.15;
                        if (r.type === 'Friendship') { color = '#818cf8'; opacity = 0.3; }
                        else if (r.type === 'Conflict') { color = '#f87171'; opacity = 0.3; }
                        else if (r.type === 'Aid') { color = '#34d399'; opacity = 0.3; }
                        return <line key={i} x1={from.x} y1={from.y} x2={to.x} y2={to.y} stroke={color} strokeWidth={1} opacity={opacity} />;
                    })}

                    {/* Nodes */}
                    {sorted.map(s => {
                        const pos = positions[s.id];
                        const isIsolated = isolatedStudentIds.includes(s.id);
                        const count = selectionCount[s.id] || 0;
                        let fill = '#60a5fa';
                        if (isIsolated) fill = '#f87171';
                        else if (count >= maxCount * 0.6) fill = '#fbbf24';
                        else if (count === 0) fill = '#94a3b8';

                        return (
                            <g
                                key={s.id}
                                onMouseEnter={() => setHoveredNode({ student: s, count, isIsolated, x: pos.x, y: pos.y })}
                                onMouseLeave={() => setHoveredNode(null)}
                                style={{ cursor: 'pointer', transition: 'all 0.2s ease' }}
                            >
                                <circle cx={pos.x} cy={pos.y} r={pos.r} fill={fill} opacity={0.85} stroke={s.attendanceStatus !== '通常' ? '#fff' : 'none'} strokeWidth={s.attendanceStatus !== '通常' ? 1.5 : 0} />
                                {pos.r >= 10 && (
                                    <text x={pos.x} y={pos.y + pos.r + 12} textAnchor="middle" fill="var(--text-muted)" fontSize={9}>
                                        {s.name.split(' ')[0]}
                                    </text>
                                )}
                            </g>
                        );
                    })}
                </svg>

                {hoveredNode && (
                    <div style={{
                        position: 'absolute',
                        left: Math.min(hoveredNode.x + 15, W - 150),
                        top: hoveredNode.y + 15,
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
                        <div style={{ fontWeight: 'bold', marginBottom: '4px', fontSize: '13px', color: '#ffffff' }}>{hoveredNode.student.name}</div>
                        <div style={{ marginBottom: '2px', color: '#e2e8f0' }}>状況: {hoveredNode.student.attendanceStatus}</div>
                        <div style={{ marginBottom: '2px', color: '#e2e8f0' }}>被選択数: {hoveredNode.count}回</div>
                        {hoveredNode.isIsolated && <div style={{ color: '#fca5a5', fontWeight: 600, marginTop: '2px' }}>※ 孤立状態</div>}
                        <div style={{ marginTop: '6px', paddingTop: '6px', borderTop: '1px dashed rgba(255,255,255,0.2)', color: '#94a3b8', fontSize: '11px' }}>
                            得意科目: {hoveredNode.student.academicStrength}<br />
                            {hoveredNode.student.traits.attachmentStyle} / {hoveredNode.student.traits.schoolCaste}
                        </div>
                    </div>
                )}

                <div style={{ display: 'flex', flexDirection: 'column', gap: 8, flex: 1, minWidth: 120 }}>
                    <div style={{ padding: '8px 12px', borderRadius: 8, background: 'rgba(251,191,36,0.1)', border: '1px solid rgba(251,191,36,0.2)' }}>
                        <div style={{ fontSize: 11, color: '#fbbf24', fontWeight: 600 }}>⭐ ハブ（中心的生徒）</div>
                        <div style={{ fontSize: 20, fontWeight: 700, color: '#fbbf24' }}>{highCentrality}<span style={{ fontSize: 12 }}>名</span></div>
                    </div>
                    <div style={{ padding: '8px 12px', borderRadius: 8, background: 'rgba(96,165,250,0.1)', border: '1px solid rgba(96,165,250,0.2)' }}>
                        <div style={{ fontSize: 11, color: '#60a5fa', fontWeight: 600 }}>🔗 中間層</div>
                        <div style={{ fontSize: 20, fontWeight: 700, color: '#60a5fa' }}>{midCentrality}<span style={{ fontSize: 12 }}>名</span></div>
                    </div>
                    <div style={{ padding: '8px 12px', borderRadius: 8, background: 'rgba(248,113,113,0.1)', border: '1px solid rgba(248,113,113,0.2)' }}>
                        <div style={{ fontSize: 11, color: '#f87171', fontWeight: 600 }}>🚶 孤立</div>
                        <div style={{ fontSize: 20, fontWeight: 700, color: '#f87171' }}>{loneCount}<span style={{ fontSize: 12 }}>名</span></div>
                    </div>
                    <div style={{ fontSize: 10, color: 'var(--text-muted)', marginTop: 4, lineHeight: 1.5 }}>
                        円が大きいほど被選択数が多い<br />
                        中心に近いほどクラスのハブ<br />
                        🟡 ハブ 🔵 中間 🔴 孤立
                    </div>
                </div>
            </div>
        </div>
    );
}
