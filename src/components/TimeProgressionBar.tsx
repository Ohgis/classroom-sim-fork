'use client';

import React from 'react';
import { Calendar, ChevronRight, Award } from 'lucide-react';

interface TimeProgressionBarProps {
    currentMonth: number;
    onAdvanceMonth: () => void;
}

const monthLabels: Record<number, string> = {
    4: '4月', 5: '5月', 6: '6月', 7: '7月', 8: '8月', 9: '9月',
    10: '10月', 11: '11月', 12: '12月', 1: '1月', 2: '2月', 3: '3月',
};

// 月の順番（4月始まり）
const monthOrder = [4, 5, 6, 7, 8, 9, 10, 11, 12, 1, 2, 3];

function getMonthIndex(month: number): number {
    return monthOrder.indexOf(month);
}

function getSeason(month: number): string {
    if ([4, 5].includes(month)) return 'spring';
    if ([6, 7, 8].includes(month)) return 'summer';
    if ([9, 10, 11].includes(month)) return 'autumn';
    return 'winter';
}

function getSeasonEmoji(month: number): string {
    if ([4, 5].includes(month)) return '🌸';
    if ([6, 7, 8].includes(month)) return '☀️';
    if ([9, 10, 11].includes(month)) return '🍂';
    return '❄️';
}

export default function TimeProgressionBar({ currentMonth, onAdvanceMonth }: TimeProgressionBarProps) {
    const currentIndex = getMonthIndex(currentMonth);
    const isLastMonth = currentMonth === 3;

    return (
        <div style={{
            background: 'var(--surface)',
            border: '1px solid var(--border)',
            borderRadius: 10,
            padding: '10px 16px',
            display: 'flex',
            alignItems: 'center',
            gap: 12,
            marginBottom: 8,
        }}>
            {/* 月表示 */}
            <div style={{
                display: 'flex',
                alignItems: 'center',
                gap: 6,
                minWidth: 90,
            }}>
                <Calendar size={16} style={{ color: 'var(--accent)' }} />
                <span style={{
                    fontSize: 16,
                    fontWeight: 700,
                    color: 'var(--text)',
                }}>
                    {getSeasonEmoji(currentMonth)} {monthLabels[currentMonth]}
                </span>
            </div>

            {/* タイムラインドット */}
            <div style={{
                display: 'flex',
                alignItems: 'center',
                gap: 3,
                flex: 1,
            }}>
                {monthOrder.map((m, idx) => {
                    const isPast = idx < currentIndex;
                    const isCurrent = idx === currentIndex;
                    const season = getSeason(m);

                    let bgColor = 'var(--border)';
                    if (isCurrent) {
                        bgColor = 'var(--accent)';
                    } else if (isPast) {
                        // 季節ごとの色
                        if (season === 'spring') bgColor = '#f0abfc';
                        else if (season === 'summer') bgColor = '#67e8f9';
                        else if (season === 'autumn') bgColor = '#fdba74';
                        else bgColor = '#a5b4fc';
                    }

                    return (
                        <div key={m} style={{ display: 'flex', alignItems: 'center', flex: 1 }}>
                            <div
                                title={monthLabels[m]}
                                style={{
                                    width: isCurrent ? 24 : 14,
                                    height: isCurrent ? 24 : 14,
                                    borderRadius: '50%',
                                    background: bgColor,
                                    border: isCurrent ? '3px solid var(--accent)' : 'none',
                                    boxShadow: isCurrent ? '0 0 8px var(--accent-glow, rgba(79,110,247,0.4))' : 'none',
                                    transition: 'all 0.3s ease',
                                    display: 'flex',
                                    alignItems: 'center',
                                    justifyContent: 'center',
                                    fontSize: 8,
                                    fontWeight: 700,
                                    color: isCurrent ? '#fff' : 'transparent',
                                    cursor: 'default',
                                }}
                            >
                                {isCurrent ? m : ''}
                            </div>
                            {idx < monthOrder.length - 1 && (
                                <div style={{
                                    flex: 1,
                                    height: 2,
                                    background: isPast ? 'var(--accent)' : 'var(--border)',
                                    opacity: isPast ? 0.5 : 0.3,
                                    transition: 'background 0.3s ease',
                                }} />
                            )}
                        </div>
                    );
                })}
            </div>

            {/* 経過月数表示 */}
            <div style={{
                fontSize: 11,
                color: 'var(--text-muted)',
                minWidth: 60,
                textAlign: 'center',
            }}>
                {currentIndex > 0 && (
                    <span>{currentIndex}ヶ月経過</span>
                )}
            </div>

            {/* 翌月ボタン */}
            <button
                onClick={onAdvanceMonth}
                style={{
                    display: 'flex',
                    alignItems: 'center',
                    gap: 4,
                    padding: '6px 14px',
                    borderRadius: 8,
                    border: isLastMonth ? '1px solid #f0b429' : '1px solid var(--accent)',
                    background: isLastMonth ? '#f0b429' : 'var(--accent)',
                    color: '#fff',
                    fontSize: 13,
                    fontWeight: 600,
                    cursor: 'pointer',
                    opacity: 1,
                    transition: 'all 0.2s ease',
                    whiteSpace: 'nowrap',
                }}
            >
                {isLastMonth ? (
                    <>
                        <Award size={14} />
                        結果を見る
                    </>
                ) : (
                    <>
                        翌月へ進む
                        <ChevronRight size={14} />
                    </>
                )}
            </button>
        </div>
    );
}
