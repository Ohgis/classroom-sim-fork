'use client';

import React from 'react';
import { Student } from '@/types';

interface SeatingChartProps {
    students: Student[];
    onStudentClick?: (student: Student) => void;
}

function getStatusColor(student: Student): string {
    if (student.attendanceStatus === '不登校') return 'var(--severity-5)';
    if (student.attendanceStatus === '保健室') return 'var(--severity-3)';

    const avg = (student.engagement.emotional + student.engagement.behavioral + student.engagement.cognitive + student.engagement.social) / 4;
    if (avg >= 4) return 'var(--severity-1)';
    if (avg >= 3) return 'var(--severity-2)';
    if (avg >= 2) return 'var(--severity-3)';
    return 'var(--severity-5)';
}

export default React.memo(function SeatingChart({ students, onStudentClick }: SeatingChartProps) {
    return (
        <div>
            <div className="section-title">
                🪑 座席表
            </div>
            <div style={{
                textAlign: 'center',
                fontSize: 11,
                color: 'var(--text-muted)',
                marginBottom: 12,
                padding: '6px',
                background: 'var(--bg-tertiary)',
                borderRadius: 8,
            }}>
                ▲ 黒板 ▲
            </div>
            <div className="seating-grid">
                {students.map((student) => (
                    <div
                        key={student.id}
                        className="seat"
                        style={{
                            borderLeftColor: getStatusColor(student),
                            borderLeftWidth: 3,
                            cursor: onStudentClick ? 'pointer' : 'default',
                        }}
                        title={`${student.name}\n感情:${student.engagement.emotional} 行動:${student.engagement.behavioral}\n認知:${student.engagement.cognitive} 社会:${student.engagement.social}`}
                        onClick={() => onStudentClick?.(student)}
                    >
                        {student.name.split(' ')[0]}
                    </div>
                ))}
            </div>
        </div>
    );
});

