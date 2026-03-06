'use client';

import React from 'react';
import { Event as SimEvent, Student } from '@/types';
import { AlertTriangle } from 'lucide-react';

interface EventTimelineProps {
    events: SimEvent[];
    students: Student[];
    selectedEventId: string | null;
    onSelectEvent: (eventId: string) => void;
}

function getSeverityLabel(severity: number): string {
    switch (severity) {
        case 1: return '低';
        case 2: return 'やや低';
        case 3: return '中';
        case 4: return 'やや高';
        case 5: return '高';
        default: return '不明';
    }
}

export default React.memo(function EventTimeline({
    events,
    students,
    selectedEventId,
    onSelectEvent,
}: EventTimelineProps) {
    return (
        <div>
            <div className="section-title">
                <AlertTriangle size={14} className="section-title-icon" />
                トラブルタイムライン（{events.length}件）
            </div>
            <div className="timeline">
                {events.map((event, index) => {
                    const involvedNames = event.involvedStudentIds
                        .map(id => students.find(s => s.id === id)?.name || '不明')
                        .slice(0, 3);

                    return (
                        <div key={event.id} className="timeline-item">
                            <span className="timeline-number">{index + 1}</span>
                            <div
                                className={`event-card sev-${event.severity} ${selectedEventId === event.id ? 'active' : ''}`}
                                onClick={() => onSelectEvent(event.id)}
                            >
                                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', gap: 8 }}>
                                    <div className="event-title">{event.title}</div>
                                    <span className={`severity-badge severity-${event.severity}`}>
                                        深刻度{event.severity} ({getSeverityLabel(event.severity)})
                                    </span>
                                </div>
                                <div className="event-desc">{event.description}</div>
                                <div className="event-involved">
                                    <span style={{ color: 'var(--text-muted)' }}>当事者:</span>
                                    {involvedNames.length > 0 ? (
                                        involvedNames.map((name, i) => (
                                            <span key={i} className="involved-tag">{name}</span>
                                        ))
                                    ) : (
                                        <span className="involved-tag">不明</span>
                                    )}
                                </div>
                            </div>
                        </div>
                    );
                })}
            </div>
        </div>
    );
});
