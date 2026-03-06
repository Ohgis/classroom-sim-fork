'use client';

import React, { useMemo } from 'react';
import { Classroom, Event as SimEvent } from '@/types';
import { Award, Briefcase, TrendingUp, AlertCircle } from 'lucide-react';

interface SimulationReportProps {
    classroom: Classroom;
    finalEvents: SimEvent[];
    onClose: () => void;
}

export default function SimulationReport({ classroom, finalEvents, onClose }: SimulationReportProps) {
    const report = useMemo(() => {
        const history = classroom.monthHistory;
        const initial = history[0];
        const finalSnap = history[history.length - 1];

        const unresolvedCount = finalEvents.filter(e => !e.isResolved).length;
        const resolvedCount = finalEvents.filter(e => e.isResolved).length;

        // パラメーター推移からのスコア計算
        const scoreDiff = (finalSnap.avgEmotional + finalSnap.avgSocial + finalSnap.avgCognitive + finalSnap.avgBehavioral) -
            (initial.avgEmotional + initial.avgSocial + initial.avgCognitive + initial.avgBehavioral);

        let grade = 'C';
        let feedback = '';

        if (scoreDiff > 2 && unresolvedCount === 0) {
            grade = 'S';
            feedback = '極めて優秀な学級経営です。生徒たちは大きく成長し、あなたが築いた信頼関係は一生の財産となるでしょう。';
        } else if (scoreDiff > 0 && unresolvedCount <= 2) {
            grade = 'A';
            feedback = '素晴らしい学級経営でした。困難なトラブルもありましたが、適切に対処し、生徒のエンゲージメントを高めることができました。';
        } else if (scoreDiff > -2 && unresolvedCount <= 4) {
            grade = 'B';
            feedback = '安定した学級経営でした。一部の課題は残りましたが、年間を通じて大きな崩壊を防ぐことができました。';
        } else if (scoreDiff > -4 && unresolvedCount <= 6) {
            grade = 'C';
            feedback = '標準的な学級経営でした。いくつかのトラブルが長期化し、クラス全体の活力が少し低下してしまいました。';
        } else {
            grade = 'D';
            feedback = '厳しい1年でした。未対応のトラブルが蓄積し、学級のエンゲージメントが大きく低下してしまいました。今回のシミュレーションを振り返り、初期対応の重要性を再確認しましょう。';
        }

        return {
            grade,
            feedback,
            scoreDiff: scoreDiff.toFixed(1),
            unresolvedCount,
            resolvedCount,
        };
    }, [classroom, finalEvents]);

    return (
        <div style={{
            position: 'fixed', top: 0, left: 0, right: 0, bottom: 0,
            backgroundColor: 'rgba(0,0,0,0.7)',
            display: 'flex', alignItems: 'center', justifyContent: 'center',
            zIndex: 9999,
        }}>
            <div style={{
                background: 'var(--surface)',
                width: 600,
                maxWidth: '90%',
                borderRadius: 16,
                padding: 32,
                boxShadow: '0 10px 40px rgba(0,0,0,0.3)',
                color: 'var(--text-primary)',
                animation: 'fadeIn 0.3s ease-out'
            }}>
                <div style={{ textAlign: 'center', marginBottom: 24 }}>
                    <Award size={48} color={report.grade === 'S' || report.grade === 'A' ? '#f0b429' : 'var(--text-muted)'} style={{ marginBottom: 12 }} />
                    <h2 style={{ fontSize: 24, fontWeight: 700, margin: '0 0 8px 0' }}>1年間のシミュレーション完了</h2>
                    <p style={{ color: 'var(--text-secondary)' }}>学級経営の最終結果レポート</p>
                </div>

                <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 16, marginBottom: 24 }}>
                    <div className="stat-card" style={{ textAlign: 'center' }}>
                        <div style={{ fontSize: 13, color: 'var(--text-muted)', marginBottom: 8 }}>総合評価</div>
                        <div style={{ fontSize: 48, fontWeight: 800, color: 'var(--a-color)' }}>{report.grade}</div>
                    </div>
                    <div className="stat-card" style={{ display: 'flex', flexDirection: 'column', gap: 12, justifyContent: 'center' }}>
                        <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
                            <TrendingUp size={16} color="var(--text-muted)" />
                            <span style={{ fontSize: 13, color: 'var(--text-secondary)' }}>エンゲージメント変動:</span>
                            <strong style={{ color: Number(report.scoreDiff) >= 0 ? '#10b981' : '#ef4444' }}>
                                {Number(report.scoreDiff) > 0 ? '+' : ''}{report.scoreDiff}
                            </strong>
                        </div>
                        <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
                            <Briefcase size={16} color="var(--text-muted)" />
                            <span style={{ fontSize: 13, color: 'var(--text-secondary)' }}>解決したトラブル:</span>
                            <strong>{report.resolvedCount}件</strong>
                        </div>
                        <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
                            <AlertCircle size={16} color="var(--text-muted)" />
                            <span style={{ fontSize: 13, color: 'var(--text-secondary)' }}>未解決のトラブル:</span>
                            <strong style={{ color: report.unresolvedCount > 0 ? '#f0b429' : 'var(--text-primary)' }}>{report.unresolvedCount}件</strong>
                        </div>
                    </div>
                </div>

                <div className="profile-card" style={{ background: 'var(--bg-card)', marginBottom: 16 }}>
                    <div style={{ display: 'flex', gap: 16 }}>
                        <div style={{ flex: 1 }}>
                            <div style={{ fontSize: 11, fontWeight: 700, color: 'var(--text-muted)', marginBottom: 4 }}>学級ビジョン</div>
                            <div style={{ fontSize: 13, color: 'var(--text-primary)' }}>{classroom.vision || '未設定'}</div>
                        </div>
                        <div style={{ flex: 1 }}>
                            <div style={{ fontSize: 11, fontWeight: 700, color: 'var(--text-muted)', marginBottom: 4 }}>指導方針</div>
                            <div style={{ fontSize: 13, color: 'var(--text-primary)' }}>{classroom.policy || '未設定'}</div>
                        </div>
                    </div>
                </div>

                <div className="profile-card" style={{ background: 'var(--bg-card)' }}>
                    <div style={{ fontSize: 13, fontWeight: 600, color: 'var(--text-secondary)', marginBottom: 8 }}>AI指導教官からの総評</div>
                    <p style={{ fontSize: 14, lineHeight: 1.6, color: 'var(--text-primary)', margin: 0 }}>
                        {report.feedback}
                    </p>
                </div>

                <div style={{ marginTop: 32, display: 'flex', justifyContent: 'center' }}>
                    <button
                        className="primary-btn"
                        onClick={onClose}
                        style={{ padding: '10px 32px', fontSize: 15 }}
                    >
                        レポートを閉じてクラスに戻る
                    </button>
                </div>
            </div>
            <style jsx>{`
                @keyframes fadeIn {
                    from { opacity: 0; transform: translateY(10px); }
                    to { opacity: 1; transform: translateY(0); }
                }
            `}</style>
        </div>
    );
}
