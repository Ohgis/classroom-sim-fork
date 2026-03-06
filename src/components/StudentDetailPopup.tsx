'use client';

import React from 'react';
import { Student, Relationship } from '@/types';
import {
    Radar, RadarChart, PolarGrid, PolarAngleAxis, ResponsiveContainer,
} from 'recharts';
import { X, User, BookOpen, Star, Heart, AlertTriangle, Handshake, UserX } from 'lucide-react';

interface StudentDetailPopupProps {
    student: Student;
    allStudents: Student[];
    relationships: Relationship[];
    isolatedStudentIds: string[];
    onClose: () => void;
}

export default function StudentDetailPopup({
    student,
    allStudents,
    relationships,
    isolatedStudentIds,
    onClose,
}: StudentDetailPopupProps) {
    const isIsolated = isolatedStudentIds.includes(student.id);

    // この生徒に関連する関係を抽出
    const relatedRelationships = relationships.filter(
        r => r.sourceId === student.id || r.targetId === student.id
    );

    const friendships = relatedRelationships.filter(r => r.type === 'Friendship');
    const aids = relatedRelationships.filter(r => r.type === 'Aid');
    const conflicts = relatedRelationships.filter(r => r.type === 'Conflict');

    const getPartnerName = (rel: Relationship) => {
        const partnerId = rel.sourceId === student.id ? rel.targetId : rel.sourceId;
        const partner = allStudents.find(s => s.id === partnerId);
        return partner?.name || '不明';
    };

    const radarData = [
        { subject: '感情的', value: student.engagement.emotional, fullMark: 5 },
        { subject: '行動的', value: student.engagement.behavioral, fullMark: 5 },
        { subject: '認知的', value: student.engagement.cognitive, fullMark: 5 },
        { subject: '社会的', value: student.engagement.social, fullMark: 5 },
    ];

    const avgEngagement = (
        student.engagement.emotional +
        student.engagement.behavioral +
        student.engagement.cognitive +
        student.engagement.social
    ) / 4;

    return (
        <div className="popup-overlay" onClick={onClose}>
            <div className="popup-container" onClick={(e) => e.stopPropagation()}>
                {/* ヘッダー */}
                <div className="popup-header">
                    <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
                        <User size={20} />
                        <span className="popup-student-name">{student.name}</span>
                        <span className="popup-grade-label">{student.gradeLabel}</span>
                        {student.attendanceStatus === '通常' && (
                            <span className="student-badge badge-attendance-normal">通常</span>
                        )}
                        {student.attendanceStatus === '保健室' && (
                            <span className="student-badge badge-attendance-nurse">保健室登校</span>
                        )}
                        {student.attendanceStatus === '不登校' && (
                            <span className="student-badge badge-attendance-absent">不登校</span>
                        )}
                        {isIsolated && (
                            <span className="student-badge" style={{ background: '#6b21a8', color: '#e9d5ff' }}>孤立</span>
                        )}
                    </div>
                    <button className="popup-close-btn" onClick={onClose}>
                        <X size={18} />
                    </button>
                </div>

                <div className="popup-body">
                    {/* 左カラム: 基本情報 + レーダーチャート */}
                    <div className="popup-col-left">
                        <div className="popup-section">
                            <div className="popup-section-title"><BookOpen size={14} /> 基本情報</div>
                            <div className="popup-info-grid">
                                <div className="popup-info-item">
                                    <span className="popup-info-label">得意科目</span>
                                    <span className="popup-info-value">📚 {student.academicStrength}</span>
                                </div>
                                <div className="popup-info-item">
                                    <span className="popup-info-label">苦手科目・活動</span>
                                    <span className="popup-info-value">📝 {student.weakSubject}</span>
                                </div>
                                <div className="popup-info-item">
                                    <span className="popup-info-label">スキル</span>
                                    <span className="popup-info-value">⭐ {student.skill}</span>
                                </div>
                                <div className="popup-info-item">
                                    <span className="popup-info-label">趣味</span>
                                    <span className="popup-info-value">🎯 {student.hobby}</span>
                                </div>
                                <div className="popup-info-item">
                                    <span className="popup-info-label">放課後・SNS</span>
                                    <span className="popup-info-value">📱 {student.afterSchoolActivity}</span>
                                </div>
                                <div className="popup-info-item">
                                    <span className="popup-info-label">家庭環境</span>
                                    <span className="popup-info-value">🏠 {student.familyEnvironment}</span>
                                </div>
                                <div className="popup-info-item">
                                    <span className="popup-info-label">部活・委員会</span>
                                    <span className="popup-info-value">🏃 {student.clubActivity}</span>
                                </div>
                                <div className="popup-info-item">
                                    <span className="popup-info-label">将来の夢</span>
                                    <span className="popup-info-value">✨ {student.futureDream}</span>
                                </div>
                                {student.developmentalTrait !== 'なし' && (
                                    <div className="popup-info-item">
                                        <span className="popup-info-label">発達特性</span>
                                        <span className="trait-badge">{student.developmentalTrait}</span>
                                    </div>
                                )}
                            </div>
                        </div>

                        <div className="popup-section">
                            <div className="popup-section-title"><Star size={14} /> エンゲージメント（平均: {avgEngagement.toFixed(1)}）</div>
                            <div style={{ width: '100%', height: 180 }}>
                                <ResponsiveContainer width="100%" height="100%">
                                    <RadarChart data={radarData} cx="50%" cy="50%" outerRadius="70%">
                                        <PolarGrid stroke="#2d3348" />
                                        <PolarAngleAxis
                                            dataKey="subject"
                                            tick={{ fontSize: 11, fill: '#8b95b8' }}
                                        />
                                        <Radar
                                            dataKey="value"
                                            stroke="#4f6ef7"
                                            fill="#4f6ef7"
                                            fillOpacity={0.3}
                                            strokeWidth={2}
                                        />
                                    </RadarChart>
                                </ResponsiveContainer>
                            </div>
                            <div className="popup-engagement-values">
                                <span>😊 感情的 <strong>{student.engagement.emotional}</strong></span>
                                <span>💪 行動的 <strong>{student.engagement.behavioral}</strong></span>
                                <span>🧠 認知的 <strong>{student.engagement.cognitive}</strong></span>
                                <span>🤝 社会的 <strong>{student.engagement.social}</strong></span>
                            </div>
                        </div>
                    </div>

                    {/* 右カラム: 人間関係 */}
                    <div className="popup-col-right">
                        <div className="popup-section">
                            <div className="popup-section-title"><Heart size={14} /> 友好関係（{friendships.length}人）</div>
                            {friendships.length > 0 ? (
                                <div className="popup-relation-list">
                                    {friendships.map((r, i) => (
                                        <span key={i} className="popup-relation-tag tag-friendship">
                                            {getPartnerName(r)}
                                        </span>
                                    ))}
                                </div>
                            ) : (
                                <div className="popup-empty-relation">友好関係なし</div>
                            )}
                        </div>

                        <div className="popup-section">
                            <div className="popup-section-title"><Handshake size={14} /> 援助関係（{aids.length}人）</div>
                            {aids.length > 0 ? (
                                <div className="popup-relation-list">
                                    {aids.map((r, i) => (
                                        <span key={i} className="popup-relation-tag tag-aid">
                                            {getPartnerName(r)}
                                        </span>
                                    ))}
                                </div>
                            ) : (
                                <div className="popup-empty-relation">援助関係なし</div>
                            )}
                        </div>

                        <div className="popup-section">
                            <div className="popup-section-title"><AlertTriangle size={14} /> 対立関係（{conflicts.length}人）</div>
                            {conflicts.length > 0 ? (
                                <div className="popup-relation-list">
                                    {conflicts.map((r, i) => (
                                        <span key={i} className="popup-relation-tag tag-conflict">
                                            {getPartnerName(r)}
                                        </span>
                                    ))}
                                </div>
                            ) : (
                                <div className="popup-empty-relation">対立関係なし</div>
                            )}
                        </div>

                        {isIsolated && (
                            <div className="popup-section">
                                <div className="popup-isolation-warning">
                                    <UserX size={16} />
                                    <span>この児童・生徒は友好・援助関係がなく、<strong>孤立状態</strong>にあります。</span>
                                </div>
                            </div>
                        )}
                    </div>
                </div>
            </div>
        </div>
    );
}
