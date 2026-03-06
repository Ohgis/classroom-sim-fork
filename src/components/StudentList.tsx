'use client';

import React from 'react';
import { Student } from '@/types';
import {
    Radar, RadarChart, PolarGrid, PolarAngleAxis, ResponsiveContainer,
} from 'recharts';
import { Pin, PinOff } from 'lucide-react';

interface StudentListProps {
    students: Student[];
    onStudentClick?: (student: Student) => void;
    pinnedStudentIds?: string[];
    onTogglePin?: (id: string, e: React.MouseEvent) => void;
}

function MiniRadarChart({ engagement }: { engagement: Student['engagement'] }) {
    const data = [
        { subject: '感情', value: engagement.emotional },
        { subject: '行動', value: engagement.behavioral },
        { subject: '認知', value: engagement.cognitive },
        { subject: '社会', value: engagement.social },
    ];

    return (
        <div className="mini-radar">
            <ResponsiveContainer width="100%" height="100%">
                <RadarChart data={data} cx="50%" cy="50%" outerRadius="70%">
                    <PolarGrid stroke="#2d3348" />
                    <PolarAngleAxis
                        dataKey="subject"
                        tick={{ fontSize: 8, fill: '#6b7394' }}
                    />
                    <Radar
                        dataKey="value"
                        stroke="#4f6ef7"
                        fill="#4f6ef7"
                        fillOpacity={0.25}
                        strokeWidth={1.5}
                    />
                </RadarChart>
            </ResponsiveContainer>
        </div>
    );
}

function getAttendanceBadge(status: Student['attendanceStatus']) {
    switch (status) {
        case '通常':
            return <span className="student-badge badge-attendance-normal">通常</span>;
        case '保健室':
            return <span className="student-badge badge-attendance-nurse">保健室登校</span>;
        case '不登校':
            return <span className="student-badge badge-attendance-absent">不登校</span>;
    }
}

export default function StudentList({ students, onStudentClick, pinnedStudentIds = [], onTogglePin }: StudentListProps) {
    const sortedStudents = [...students].sort((a, b) => {
        const aPinned = pinnedStudentIds.includes(a.id);
        const bPinned = pinnedStudentIds.includes(b.id);
        if (aPinned && !bPinned) return -1;
        if (!aPinned && bPinned) return 1;
        return 0; // その他のソートは元々の順序を維持
    });

    return (
        <div>
            {sortedStudents.map((student) => (
                <div
                    key={student.id}
                    className="card"
                    style={{
                        cursor: onStudentClick ? 'pointer' : 'default',
                        border: pinnedStudentIds.includes(student.id) ? '1px solid #f0b429' : undefined,
                        boxShadow: pinnedStudentIds.includes(student.id) ? '0 0 8px rgba(240,180,41,0.2)' : undefined,
                        position: 'relative'
                    }}
                    onClick={() => onStudentClick?.(student)}
                >
                    {onTogglePin && (
                        <button
                            onClick={(e) => onTogglePin(student.id, e)}
                            style={{
                                position: 'absolute',
                                top: 8,
                                right: 8,
                                background: 'transparent',
                                border: 'none',
                                color: pinnedStudentIds.includes(student.id) ? '#f0b429' : 'var(--text-muted)',
                                cursor: 'pointer',
                                zIndex: 10,
                                padding: 4,
                            }}
                            title={pinnedStudentIds.includes(student.id) ? 'ピン留め解除' : '気になる生徒としてピン留め'}
                        >
                            {pinnedStudentIds.includes(student.id) ? <PinOff size={16} /> : <Pin size={16} />}
                        </button>
                    )}
                    <div className="student-card-content">
                        <MiniRadarChart engagement={student.engagement} />
                        <div className="student-card-info">
                            <div className="card-header">
                                <span className="student-name">{student.name}</span>
                                {getAttendanceBadge(student.attendanceStatus)}
                            </div>
                            <div className="student-meta">
                                <span>📚 {student.academicStrength}</span>
                                <span>📝 {student.weakSubject}</span>
                                <span>⭐ {student.skill}</span>
                                <span>🎯 {student.hobby}</span>
                                <span>🏃 {student.clubActivity}</span>
                            </div>
                            {student.developmentalTrait !== 'なし' && (
                                <div style={{ marginTop: 4 }}>
                                    <span className="trait-badge">{student.developmentalTrait}</span>
                                </div>
                            )}
                        </div>
                    </div>
                </div>
            ))}
        </div>
    );
}

