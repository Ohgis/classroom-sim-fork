'use client';

import React from 'react';
import { ClassroomType, SchoolType, GradeLevel } from '@/types';
import { GraduationCap, Play, RefreshCw, Sun, Moon, Settings as SettingsIcon } from 'lucide-react';
import { UserButton, SignInButton, useUser } from '@clerk/nextjs';

interface HeaderProps {
    classroomType: ClassroomType;
    studentCount: number;
    schoolType: SchoolType;
    grade: GradeLevel;
    onClassroomTypeChange: (type: ClassroomType) => void;
    onStudentCountChange: (count: number) => void;
    onSchoolTypeChange: (type: SchoolType) => void;
    onGradeChange: (grade: GradeLevel) => void;
    onGenerate: (vision: string, policy: string) => void;
    hasClassroom: boolean;
    onStartSimulation: () => void;
    isSimulated: boolean;
    isDarkMode: boolean;
    onToggleDarkMode: () => void;
    onOpenAISettings: () => void;
}

const classroomTypes: ClassroomType[] = [
    '標準的なクラス',
    '落ち着いたクラス',
    '少し慣れている学級',
    '荒れ始めの学級',
    '孤立傾向の子がいる学級',
    '不登校の子がいる学級',
    '暴力が起きている学級',
    '器物破損が多い学級',
];

const schoolTypes: SchoolType[] = ['小学校', '中学校'];

const gradesBySchool: Record<SchoolType, GradeLevel[]> = {
    '小学校': [1, 2, 3, 4, 5, 6],
    '中学校': [1, 2, 3],
};

export default function Header({
    classroomType,
    studentCount,
    schoolType,
    grade,
    onClassroomTypeChange,
    onStudentCountChange,
    onSchoolTypeChange,
    onGradeChange,
    onGenerate,
    hasClassroom,
    onStartSimulation,
    isSimulated,
    isDarkMode,
    onToggleDarkMode,
    onOpenAISettings,
}: HeaderProps) {
    const { isSignedIn, isLoaded } = useUser();
    const [vision, setVision] = React.useState('');
    const [policy, setPolicy] = React.useState('');

    const handleSchoolTypeChange = (newType: SchoolType) => {
        onSchoolTypeChange(newType);
        // 中学校に切り替えた際に学年が4以上なら1にリセット
        if (newType === '中学校' && grade > 3) {
            onGradeChange(1);
        }
    };

    const availableGrades = gradesBySchool[schoolType] || [1, 2, 3, 4, 5, 6];

    return (
        <header className="header">
            <div style={{ display: 'flex', alignItems: 'center', gap: 10, width: '100%' }}>
                <GraduationCap size={22} style={{ color: '#4f6ef7' }} />
                <span className="header-title">学級シミュレーション</span>
                <span style={{
                    fontSize: 11,
                    fontWeight: 700,
                    color: 'white',
                    background: '#4f6ef7',
                    padding: '2px 6px',
                    borderRadius: 4,
                    marginLeft: 4,
                    transform: 'translateY(1px)'
                }}>Beta 2.1</span>

                <div style={{ marginLeft: 'auto', display: 'flex', alignItems: 'center', gap: 12 }}>
                    {isLoaded && isSignedIn && (
                        <UserButton />
                    )}
                    {isLoaded && !isSignedIn && (
                        <SignInButton mode="modal">
                            <button style={{
                                background: 'var(--accent)',
                                color: 'white',
                                border: 'none',
                                borderRadius: 8,
                                padding: '6px 12px',
                                fontSize: 12,
                                fontWeight: 600,
                                cursor: 'pointer',
                                transition: 'background 0.2s'
                            }}>
                                ログイン
                            </button>
                        </SignInButton>
                    )}

                    <button
                        onClick={onToggleDarkMode}
                        title={isDarkMode ? 'ライトモードに切り替え' : 'ダークモードに切り替え'}
                        style={{
                            background: 'var(--bg-tertiary)',
                            border: '1px solid var(--border)',
                            borderRadius: 8,
                            padding: '5px 8px',
                            cursor: 'pointer',
                            color: 'var(--text-secondary)',
                            display: 'flex',
                            alignItems: 'center',
                            gap: 4,
                            fontSize: 12,
                            fontWeight: 600,
                            transition: 'all 0.2s',
                        }}
                        onMouseEnter={(e) => {
                            (e.currentTarget as HTMLButtonElement).style.borderColor = 'var(--accent)';
                            (e.currentTarget as HTMLButtonElement).style.color = 'var(--accent)';
                        }}
                        onMouseLeave={(e) => {
                            (e.currentTarget as HTMLButtonElement).style.borderColor = 'var(--border)';
                            (e.currentTarget as HTMLButtonElement).style.color = 'var(--text-secondary)';
                        }}
                    >
                        {isDarkMode ? <Sun size={14} /> : <Moon size={14} />}
                        {isDarkMode ? 'ライト' : 'ダーク'}
                    </button>

                    <button
                        onClick={onOpenAISettings}
                        style={{
                            background: 'var(--bg-tertiary)',
                            border: '1px solid var(--border)',
                            borderRadius: 8,
                            padding: '5px 8px',
                            cursor: 'pointer',
                            color: 'var(--text-secondary)',
                            display: 'flex',
                            alignItems: 'center',
                            gap: 4,
                            fontSize: 12,
                            fontWeight: 600,
                            transition: 'all 0.2s',
                        }}
                        onMouseEnter={(e) => {
                            (e.currentTarget as HTMLButtonElement).style.borderColor = 'var(--accent)';
                            (e.currentTarget as HTMLButtonElement).style.color = 'var(--accent)';
                        }}
                        onMouseLeave={(e) => {
                            (e.currentTarget as HTMLButtonElement).style.borderColor = 'var(--border)';
                            (e.currentTarget as HTMLButtonElement).style.color = 'var(--text-secondary)';
                        }}
                    >
                        <SettingsIcon size={14} />
                        AI設定
                    </button>
                </div>
            </div>

            <div className="header-controls">
                <span className="header-label">学校種</span>
                <select
                    value={schoolType}
                    onChange={(e) => handleSchoolTypeChange(e.target.value as SchoolType)}
                    className="header-select"
                >
                    {schoolTypes.map((type) => (
                        <option key={type} value={type}>
                            {type}
                        </option>
                    ))}
                </select>

                <span className="header-label">学年</span>
                <select
                    value={grade}
                    onChange={(e) => onGradeChange(Number(e.target.value) as GradeLevel)}
                    className="header-select"
                >
                    {availableGrades.map((g) => (
                        <option key={g} value={g}>
                            {g}年
                        </option>
                    ))}
                </select>

                <span className="header-label">人数</span>
                <input
                    type="range"
                    min={5}
                    max={40}
                    value={studentCount}
                    onChange={(e) => onStudentCountChange(Number(e.target.value))}
                    className="header-input"
                    style={{ width: 80, accentColor: '#4f6ef7' }}
                />
                <span style={{ fontSize: 14, fontWeight: 600, color: 'var(--accent)', minWidth: 28 }}>
                    {studentCount}
                </span>

                <span className="header-label">学級タイプ</span>
                <select
                    value={classroomType}
                    onChange={(e) => onClassroomTypeChange(e.target.value as ClassroomType)}
                    className="header-select"
                >
                    {classroomTypes.map((type) => (
                        <option key={type} value={type}>
                            {type}
                        </option>
                    ))}
                </select>

                <button onClick={() => onGenerate(vision, policy)} className="header-btn">
                    学級を生成
                </button>

                {hasClassroom && (
                    <button
                        onClick={onStartSimulation}
                        className="header-btn secondary"
                    >
                        <span style={{ display: 'flex', alignItems: 'center', gap: 6 }}>
                            {isSimulated ? <RefreshCw size={14} /> : <Play size={14} />}
                            {isSimulated ? 'シミュレーションやり直し' : 'シミュレーション開始'}
                        </span>
                    </button>
                )}
            </div>

            {/* 学級ビジョン・方針の入力エリアを追記 */}
            {!isSimulated && (
                <div style={{
                    display: 'flex',
                    gap: 16,
                    padding: '8px 16px',
                    background: 'rgba(79, 110, 247, 0.05)',
                    borderTop: '1px solid var(--border)',
                    marginTop: 8
                }}>
                    <div style={{ flex: 1 }}>
                        <label style={{ fontSize: 11, fontWeight: 700, color: 'var(--text-muted)', display: 'block', marginBottom: 4 }}>学級ビジョン</label>
                        <input
                            type="text"
                            placeholder="例：互いを認め合い、自律的に行動できる学級"
                            value={vision}
                            onChange={(e) => setVision(e.target.value)}
                            style={{ width: '100%', padding: '6px 12px', fontSize: 13, borderRadius: 6, border: '1px solid var(--border)', background: 'var(--bg-card)', color: 'var(--text-primary)' }}
                        />
                    </div>
                    <div style={{ flex: 1 }}>
                        <label style={{ fontSize: 11, fontWeight: 700, color: 'var(--text-muted)', display: 'block', marginBottom: 4 }}>指導方針</label>
                        <input
                            type="text"
                            placeholder="例：対話による解決を重視し、失敗を許容する"
                            value={policy}
                            onChange={(e) => setPolicy(e.target.value)}
                            style={{ width: '100%', padding: '6px 12px', fontSize: 13, borderRadius: 6, border: '1px solid var(--border)', background: 'var(--bg-card)', color: 'var(--text-primary)' }}
                        />
                    </div>
                </div>
            )}
        </header>
    );
}
