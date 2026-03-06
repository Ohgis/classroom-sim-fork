'use client';

import React from 'react';
import { Classroom } from '@/types';
import { BarChart3, Users, Handshake, Swords, UserX, HeartHandshake } from 'lucide-react';

interface ControlPanelProps {
    onStartSimulation: () => void;
    classroom: Classroom;
}

export default function ControlPanel({ classroom }: ControlPanelProps) {
    const totalStudents = classroom.students.length;
    const friendships = classroom.relationships.filter(r => r.type === 'Friendship').length;
    const conflicts = classroom.relationships.filter(r => r.type === 'Conflict').length;
    const aids = classroom.relationships.filter(r => r.type === 'Aid').length;
    const isolations = classroom.isolatedStudentIds.length;

    const avgEngagement = {
        emotional: (classroom.students.reduce((s, st) => s + st.engagement.emotional, 0) / totalStudents).toFixed(1),
        behavioral: (classroom.students.reduce((s, st) => s + st.engagement.behavioral, 0) / totalStudents).toFixed(1),
        cognitive: (classroom.students.reduce((s, st) => s + st.engagement.cognitive, 0) / totalStudents).toFixed(1),
        social: (classroom.students.reduce((s, st) => s + st.engagement.social, 0) / totalStudents).toFixed(1),
    };

    return (
        <div className="control-panel">
            <div style={{ fontSize: 12, color: 'var(--text-muted)', marginBottom: 10, display: 'flex', alignItems: 'center', gap: 6 }}>
                <BarChart3 size={14} />
                学級概要 — {classroom.schoolType}{classroom.grade}年 {classroom.type}
            </div>
            <div className="stats-bar">
                <div className="stat-item">
                    <div className="stat-value" style={{ display: 'flex', alignItems: 'center', gap: 4 }}>
                        <Users size={16} style={{ color: '#4f6ef7' }} />
                        {totalStudents}
                    </div>
                    <div className="stat-label">生徒</div>
                </div>
                <div className="stat-item">
                    <div className="stat-value" style={{ display: 'flex', alignItems: 'center', gap: 4 }}>
                        <Handshake size={16} style={{ color: '#4fc3f7' }} />
                        {friendships}
                    </div>
                    <div className="stat-label">友好</div>
                </div>
                <div className="stat-item">
                    <div className="stat-value" style={{ display: 'flex', alignItems: 'center', gap: 4 }}>
                        <HeartHandshake size={16} style={{ color: '#34d399' }} />
                        {aids}
                    </div>
                    <div className="stat-label">援助</div>
                </div>
                <div className="stat-item">
                    <div className="stat-value" style={{ display: 'flex', alignItems: 'center', gap: 4 }}>
                        <Swords size={16} style={{ color: '#ef4444' }} />
                        {conflicts}
                    </div>
                    <div className="stat-label">対立</div>
                </div>
                <div className="stat-item">
                    <div className="stat-value" style={{ display: 'flex', alignItems: 'center', gap: 4 }}>
                        <UserX size={16} style={{ color: '#f0b429' }} />
                        {isolations}
                    </div>
                    <div className="stat-label">孤立</div>
                </div>
            </div>

            <div style={{ display: 'flex', gap: 16, fontSize: 12, color: 'var(--text-secondary)' }}>
                <span>😊 感情的 <strong style={{ color: 'var(--text-primary)' }}>{avgEngagement.emotional}</strong></span>
                <span>💪 行動的 <strong style={{ color: 'var(--text-primary)' }}>{avgEngagement.behavioral}</strong></span>
                <span>🧠 認知的 <strong style={{ color: 'var(--text-primary)' }}>{avgEngagement.cognitive}</strong></span>
                <span>🤝 社会的 <strong style={{ color: 'var(--text-primary)' }}>{avgEngagement.social}</strong></span>
            </div>
        </div>
    );
}
