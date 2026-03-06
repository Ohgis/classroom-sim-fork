'use client';

import React, { useMemo, useState } from 'react';
import { Student, Relationship } from '@/types';

interface RelationshipGraphProps {
    students: Student[];
    relationships: Relationship[];
    isolatedStudentIds: string[];
}

const REL_COLORS: Record<Relationship['type'], string> = {
    Friendship: '#4fc3f7',
    Conflict: '#ef4444',
    Aid: '#34d399',
    Normal: '#2d3348',
};

const REL_LABELS: Record<Relationship['type'], string> = {
    Friendship: '友好',
    Conflict: '対立',
    Aid: '援助',
    Normal: '普通',
};

export default React.memo(function RelationshipGraph({ students, relationships, isolatedStudentIds }: RelationshipGraphProps) {
    const [hoveredStudent, setHoveredStudent] = useState<string | null>(null);
    const [filterType, setFilterType] = useState<Relationship['type'] | 'All' | 'Isolated'>('All');

    const isolatedSet = useMemo(() => new Set(isolatedStudentIds), [isolatedStudentIds]);

    // Circle layout positions
    const layout = useMemo(() => {
        const cx = 300;
        const cy = 280;
        const radius = 230;
        const positions: Record<string, { x: number; y: number }> = {};

        students.forEach((student, i) => {
            const angle = (2 * Math.PI * i) / students.length - Math.PI / 2;
            positions[student.id] = {
                x: cx + radius * Math.cos(angle),
                y: cy + radius * Math.sin(angle),
            };
        });

        return { positions, cx, cy };
    }, [students]);

    const filteredRelationships = useMemo(() => {
        if (filterType === 'Isolated') return [];
        let rels = relationships;
        if (filterType !== 'All') {
            rels = rels.filter(r => r.type === filterType);
        }
        if (hoveredStudent) {
            rels = rels.filter(r => r.sourceId === hoveredStudent || r.targetId === hoveredStudent);
        }
        return rels;
    }, [relationships, filterType, hoveredStudent]);

    // Count relationships per student
    const relCounts = useMemo(() => {
        const counts: Record<string, { friendship: number; conflict: number; aid: number }> = {};
        students.forEach(s => {
            counts[s.id] = { friendship: 0, conflict: 0, aid: 0 };
        });
        relationships.forEach(r => {
            if (r.type === 'Friendship') {
                counts[r.sourceId].friendship++;
                counts[r.targetId].friendship++;
            } else if (r.type === 'Conflict') {
                counts[r.sourceId].conflict++;
                counts[r.targetId].conflict++;
            } else if (r.type === 'Aid') {
                counts[r.sourceId].aid++;
                counts[r.targetId].aid++;
            }
        });
        return counts;
    }, [students, relationships]);

    function getNodeColor(studentId: string): string {
        if (isolatedSet.has(studentId)) return '#f0b429'; // 孤立は黄色
        const c = relCounts[studentId];
        if (!c) return '#6b7394';
        if (c.conflict > c.friendship && c.conflict > 0) return '#ef4444';
        if (c.aid > 0 && c.friendship === 0) return '#34d399';
        if (c.friendship > 0) return '#4fc3f7';
        return '#6b7394';
    }

    function getNodeRadius(studentId: string): number {
        if (isolatedSet.has(studentId)) return 14;
        const c = relCounts[studentId];
        if (!c) return 14;
        const total = c.friendship + c.conflict + c.aid;
        return Math.min(22, 14 + total * 1.5);
    }

    const connectedIds = useMemo(() => {
        if (!hoveredStudent) return new Set<string>();
        const ids = new Set<string>();
        relationships.forEach(r => {
            if (r.sourceId === hoveredStudent) ids.add(r.targetId);
            if (r.targetId === hoveredStudent) ids.add(r.sourceId);
        });
        ids.add(hoveredStudent);
        return ids;
    }, [hoveredStudent, relationships]);

    // 孤立フィルター時に表示する生徒
    const visibleStudentIds = useMemo(() => {
        if (filterType === 'Isolated') return isolatedSet;
        return null; // null = すべて表示
    }, [filterType, isolatedSet]);

    return (
        <div>
            <div className="section-title">
                🔗 関係性マップ
            </div>

            {/* Filter buttons */}
            <div style={{ display: 'flex', gap: 6, marginBottom: 12, flexWrap: 'wrap' }}>
                <button
                    className="quick-action-btn"
                    onClick={() => setFilterType('All')}
                    style={filterType === 'All' ? { borderColor: 'var(--accent)', color: 'var(--accent)', background: 'var(--accent-glow)' } : {}}
                >
                    すべて ({relationships.length})
                </button>
                {(['Friendship', 'Conflict', 'Aid'] as Relationship['type'][]).map(type => (
                    <button
                        key={type}
                        className="quick-action-btn"
                        onClick={() => setFilterType(filterType === type ? 'All' : type)}
                        style={filterType === type ? { borderColor: REL_COLORS[type], color: REL_COLORS[type], background: `${REL_COLORS[type]}15` } : {}}
                    >
                        {REL_LABELS[type]} ({relationships.filter(r => r.type === type).length})
                    </button>
                ))}
                <button
                    className="quick-action-btn"
                    onClick={() => setFilterType(filterType === 'Isolated' ? 'All' : 'Isolated')}
                    style={filterType === 'Isolated' ? { borderColor: '#f0b429', color: '#f0b429', background: 'rgba(240,180,41,0.1)' } : {}}
                >
                    🚶 孤立 ({isolatedStudentIds.length})
                </button>
            </div>

            {/* Legend */}
            <div style={{ display: 'flex', gap: 16, marginBottom: 8, fontSize: 11, color: 'var(--text-muted)', flexWrap: 'wrap' }}>
                <span style={{ display: 'flex', alignItems: 'center', gap: 4 }}>
                    <span style={{ width: 16, height: 3, background: REL_COLORS.Friendship, display: 'inline-block', borderRadius: 2 }} />
                    友好
                </span>
                <span style={{ display: 'flex', alignItems: 'center', gap: 4 }}>
                    <span style={{ width: 16, height: 3, background: REL_COLORS.Conflict, display: 'inline-block', borderRadius: 2 }} />
                    対立
                </span>
                <span style={{ display: 'flex', alignItems: 'center', gap: 4 }}>
                    <span style={{ width: 16, height: 3, background: REL_COLORS.Aid, display: 'inline-block', borderRadius: 2 }} />
                    援助
                </span>
                <span style={{ display: 'flex', alignItems: 'center', gap: 4 }}>
                    <span style={{ width: 10, height: 10, background: '#f0b429', display: 'inline-block', borderRadius: '50%', border: '2px dashed #f0b429' }} />
                    孤立
                </span>
            </div>

            {/* SVG Graph */}
            <div style={{
                background: 'var(--bg-card)',
                borderRadius: 12,
                border: '1px solid var(--border)',
                overflow: 'hidden',
                position: 'relative',
            }}>
                <svg
                    viewBox="0 0 600 560"
                    width="100%"
                    style={{ display: 'block' }}
                >
                    {/* Arrow marker for Aid */}
                    <defs>
                        <marker
                            id="aid-arrow"
                            viewBox="0 0 10 7"
                            refX="10"
                            refY="3.5"
                            markerWidth="8"
                            markerHeight="6"
                            orient="auto-start-reverse"
                        >
                            <polygon points="0 0, 10 3.5, 0 7" fill="#34d399" />
                        </marker>
                    </defs>

                    {/* Relationship lines */}
                    {filteredRelationships.map((rel, i) => {
                        const from = layout.positions[rel.sourceId];
                        const to = layout.positions[rel.targetId];
                        if (!from || !to) return null;

                        const isHighlighted = !hoveredStudent ||
                            rel.sourceId === hoveredStudent ||
                            rel.targetId === hoveredStudent;

                        if (rel.type === 'Aid') {
                            // Aid: 矢印付きの線
                            return (
                                <line
                                    key={`rel-${i}`}
                                    x1={from.x}
                                    y1={from.y}
                                    x2={to.x}
                                    y2={to.y}
                                    stroke={REL_COLORS.Aid}
                                    strokeWidth={2}
                                    strokeOpacity={isHighlighted ? 0.7 : 0.15}
                                    markerEnd="url(#aid-arrow)"
                                />
                            );
                        }

                        return (
                            <line
                                key={`rel-${i}`}
                                x1={from.x}
                                y1={from.y}
                                x2={to.x}
                                y2={to.y}
                                stroke={REL_COLORS[rel.type]}
                                strokeWidth={rel.type === 'Conflict' ? 2.5 : 1.8}
                                strokeOpacity={isHighlighted ? 0.7 : 0.15}
                            />
                        );
                    })}

                    {/* Student nodes */}
                    {students.map((student) => {
                        const pos = layout.positions[student.id];
                        if (!pos) return null;

                        // フィルターで特定生徒のみ表示中
                        if (visibleStudentIds && !visibleStudentIds.has(student.id)) {
                            // 他の生徒はグレーアウト
                            const lastName = student.name.split(' ')[0];
                            return (
                                <g key={student.id}>
                                    <circle cx={pos.x} cy={pos.y} r={12} fill="#3d4260" fillOpacity={0.2} />
                                    <text x={pos.x} y={pos.y + 26} textAnchor="middle" fill="#3d4260" fontSize={9} fontWeight={400}>{lastName}</text>
                                </g>
                            );
                        }

                        const isHovered = hoveredStudent === student.id;
                        const isConnected = connectedIds.size === 0 || connectedIds.has(student.id);
                        const r = getNodeRadius(student.id);
                        const lastName = student.name.split(' ')[0];
                        const isIsolated = isolatedSet.has(student.id);

                        return (
                            <g
                                key={student.id}
                                onMouseEnter={() => setHoveredStudent(student.id)}
                                onMouseLeave={() => setHoveredStudent(null)}
                                style={{ cursor: 'pointer' }}
                            >
                                {/* Glow */}
                                {isHovered && (
                                    <circle
                                        cx={pos.x}
                                        cy={pos.y}
                                        r={r + 6}
                                        fill="none"
                                        stroke={getNodeColor(student.id)}
                                        strokeWidth={2}
                                        strokeOpacity={0.4}
                                    />
                                )}
                                {/* 孤立生徒の破線マーカー */}
                                {isIsolated && (
                                    <circle
                                        cx={pos.x}
                                        cy={pos.y}
                                        r={r + 4}
                                        fill="none"
                                        stroke="#f0b429"
                                        strokeWidth={1.5}
                                        strokeDasharray="3,3"
                                        strokeOpacity={0.6}
                                    />
                                )}
                                {/* Node circle */}
                                <circle
                                    cx={pos.x}
                                    cy={pos.y}
                                    r={r}
                                    fill={getNodeColor(student.id)}
                                    fillOpacity={isConnected ? 0.85 : 0.2}
                                    stroke={isHovered ? '#fff' : getNodeColor(student.id)}
                                    strokeWidth={isHovered ? 2 : 1}
                                />
                                {/* Label */}
                                <text
                                    x={pos.x}
                                    y={pos.y + r + 14}
                                    textAnchor="middle"
                                    fill={isConnected ? '#e8eaf0' : '#3d4260'}
                                    fontSize={9}
                                    fontWeight={isHovered ? 700 : 500}
                                >
                                    {lastName}
                                </text>
                            </g>
                        );
                    })}
                </svg>
            </div>

            {/* Hovered student info */}
            {hoveredStudent && (() => {
                const student = students.find(s => s.id === hoveredStudent);
                if (!student) return null;
                const c = relCounts[hoveredStudent];
                const isIsolated = isolatedSet.has(hoveredStudent);
                return (
                    <div style={{
                        marginTop: 8,
                        padding: '10px 14px',
                        background: 'var(--bg-tertiary)',
                        borderRadius: 10,
                        fontSize: 12,
                        color: 'var(--text-secondary)',
                        animation: 'fadeInUp 0.2s ease',
                    }}>
                        <strong style={{ color: 'var(--text-primary)' }}>{student.name}</strong>
                        {isIsolated ? (
                            <span style={{ marginLeft: 12, color: '#f0b429', fontWeight: 600 }}>
                                🚶 孤立状態（友好・援助関係なし）
                            </span>
                        ) : (
                            <span style={{ marginLeft: 12 }}>
                                🤝友好: <span style={{ color: '#4fc3f7' }}>{c?.friendship || 0}</span>
                                {'  '}🤲援助: <span style={{ color: '#34d399' }}>{c?.aid || 0}</span>
                                {'  '}⚔️対立: <span style={{ color: '#ef4444' }}>{c?.conflict || 0}</span>
                            </span>
                        )}
                    </div>
                );
            })()}
        </div>
    );
});
