'use client';

import React from 'react';
import { Event as SimEvent, Student } from '@/types';
import {
    Radar, RadarChart, PolarGrid, PolarAngleAxis, ResponsiveContainer,
} from 'recharts';
import { User, BookOpen, Star, Target, Brain, Lightbulb } from 'lucide-react';

interface EventDetailProps {
    event: SimEvent;
    involvedStudents: Student[];
    onResolveEvent: (eventId: string) => void;
}

const priorityConfig = {
    high: { label: '最優先', color: '#ef4444', bg: 'rgba(239,68,68,0.1)', border: 'rgba(239,68,68,0.3)' },
    medium: { label: '推奨', color: '#f0b429', bg: 'rgba(240,180,41,0.1)', border: 'rgba(240,180,41,0.3)' },
    low: { label: '検討', color: '#4fc3f7', bg: 'rgba(79,195,247,0.1)', border: 'rgba(79,195,247,0.3)' },
};

function ProfileRadarChart({ engagement }: { engagement: Student['engagement'] }) {
    const data = [
        { subject: '感情的', value: engagement.emotional, fullMark: 5 },
        { subject: '行動的', value: engagement.behavioral, fullMark: 5 },
        { subject: '認知的', value: engagement.cognitive, fullMark: 5 },
        { subject: '社会的', value: engagement.social, fullMark: 5 },
    ];

    return (
        <div style={{ width: 120, height: 100 }}>
            <ResponsiveContainer width="100%" height="100%">
                <RadarChart data={data} cx="50%" cy="50%" outerRadius="65%">
                    <PolarGrid stroke="#2d3348" />
                    <PolarAngleAxis dataKey="subject" tick={{ fontSize: 9, fill: '#9ca3b8' }} />
                    <Radar
                        dataKey="value"
                        stroke="#a78bfa"
                        fill="#a78bfa"
                        fillOpacity={0.3}
                        strokeWidth={2}
                    />
                </RadarChart>
            </ResponsiveContainer>
        </div>
    );
}

export default function EventDetail({ event, involvedStudents, onResolveEvent }: EventDetailProps) {
    return (
        <div style={{ flex: '0 0 auto', overflowY: 'auto', maxHeight: '55%', paddingBottom: 8 }}>
            <div className="detail-header">
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', gap: 8 }}>
                    <div className="detail-title">
                        {event.title}
                        {event.isResolved && <span style={{ marginLeft: 8, fontSize: 12, color: '#10b981', background: 'rgba(16,185,129,0.1)', padding: '2px 8px', borderRadius: 4 }}>解決済み</span>}
                    </div>
                    <span className={`severity-badge severity-${event.severity}`}>
                        深刻度 {event.severity}
                    </span>
                </div>
                <div className="detail-desc">{event.description}</div>
                {!event.isResolved && (
                    <div style={{ marginTop: 12 }}>
                        <button
                            className="primary-btn"
                            style={{ padding: '6px 16px', fontSize: 13, background: 'var(--surface)', border: '1px solid #10b981', color: '#10b981' }}
                            onClick={() => onResolveEvent(event.id)}
                        >
                            ✓ このトラブルを解決済みにする
                        </button>
                    </div>
                )}
            </div>

            {/* 代表的な対応策 */}
            <div className="section-title">
                <Lightbulb size={14} className="section-title-icon" />
                代表的な対応策
            </div>

            <div style={{ display: 'flex', flexDirection: 'column', gap: 6, marginBottom: 12 }}>
                {event.suggestedActions.map((action, i) => {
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
                                    fontSize: 10,
                                    fontWeight: 700,
                                    color: config.color,
                                    background: config.bg,
                                    padding: '2px 6px',
                                    borderRadius: 4,
                                    whiteSpace: 'nowrap',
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

            <div className="section-title">
                <User size={14} className="section-title-icon" />
                当事者プロファイル
            </div>

            {involvedStudents.map((student) => (
                <div key={student.id} className="profile-card">
                    <div style={{ display: 'flex', gap: 12 }}>
                        <ProfileRadarChart engagement={student.engagement} />
                        <div style={{ flex: 1 }}>
                            <div className="profile-name">{student.name}</div>
                            <div className="profile-info">
                                <span className="profile-label"><BookOpen size={10} style={{ display: 'inline' }} /> 得意科目</span>
                                <span className="profile-value">{student.academicStrength}</span>
                                <span className="profile-label"><Star size={10} style={{ display: 'inline' }} /> 得意分野</span>
                                <span className="profile-value">{student.skill}</span>
                                <span className="profile-label"><Target size={10} style={{ display: 'inline' }} /> 趣味</span>
                                <span className="profile-value">{student.hobby}</span>
                                <span className="profile-label">🏠 家庭環境</span>
                                <span className="profile-value">{student.familyEnvironment}</span>
                                <span className="profile-label"><Brain size={10} style={{ display: 'inline' }} /> 特性</span>
                                <span className="profile-value">{student.developmentalTrait}</span>
                            </div>
                            <div style={{ marginTop: 6, fontSize: 11, color: 'var(--text-muted)' }}>
                                😊{student.engagement.emotional} 💪{student.engagement.behavioral} 🧠{student.engagement.cognitive} 🤝{student.engagement.social}
                            </div>
                        </div>
                    </div>
                </div>
            ))}
        </div>
    );
}
