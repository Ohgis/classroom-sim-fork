'use client';

import React, { useEffect, useState } from 'react';

interface SplashScreenProps {
    onFinish: () => void;
}

export default function SplashScreen({ onFinish }: SplashScreenProps) {
    const [phase, setPhase] = useState<'intro' | 'main' | 'exit'>('intro');
    const [progress, setProgress] = useState(0);

    // Instead of using Math.random() in the render method which causes hydration mismatches
    // and rapid flickering on every progress re-render, we initialize random values once on mount.
    const [randomData, setRandomData] = useState<{
        particles: Array<{ width: number; height: number; isBlue: boolean; opacity: number; left: number; top: number; duration: number; delay: number; }>;
        rects: number[][];
    } | null>(null);

    useEffect(() => {
        // Pre-calculate random values for particles and icon rectangles to prevent flickering
        const particles = [...Array(20)].map((_, i) => ({
            width: Math.random() * 3 + 1,
            height: Math.random() * 3 + 1,
            isBlue: Math.random() > 0.5,
            opacity: Math.random() * 0.5 + 0.2,
            left: (i / 20) * 100 + Math.random() * 5,
            top: Math.random() * 100,
            duration: 4 + Math.random() * 4,
            delay: Math.random() * 4,
        }));

        const rects = [...Array(4)].map(() => [...Array(4)].map(() => 0.3 + Math.random() * 0.4));

        setRandomData({ particles, rects });

        // Phase 1: intro fade-in
        const t1 = setTimeout(() => setPhase('main'), 200);

        // Progress bar animation
        const start = Date.now();
        const duration = 1000;
        const tick = setInterval(() => {
            const elapsed = Date.now() - start;
            const p = Math.min((elapsed / duration) * 100, 100);
            setProgress(p);
            if (p >= 100) clearInterval(tick);
        }, 20);

        // Phase 3: exit
        const t2 = setTimeout(() => setPhase('exit'), 1200);

        // Remove
        const t3 = setTimeout(() => onFinish(), 1500);

        return () => {
            clearTimeout(t1);
            clearTimeout(t2);
            clearTimeout(t3);
            clearInterval(tick);
        };
    }, [onFinish]);

    return (
        <div style={{
            position: 'fixed',
            inset: 0,
            background: 'linear-gradient(135deg, #0a0e1a 0%, #0f1629 40%, #0d1f3c 70%, #0a1628 100%)',
            display: 'flex',
            flexDirection: 'column',
            alignItems: 'center',
            justifyContent: 'center',
            zIndex: 9999,
            opacity: phase === 'exit' ? 0 : 1,
            transition: 'opacity 0.6s ease-in-out',
            overflow: 'hidden',
            fontFamily: "'Noto Sans JP', 'Inter', sans-serif",
        }}>
            {/* Animated background particles */}
            <div style={{ position: 'absolute', inset: 0, overflow: 'hidden', pointerEvents: 'none' }}>
                {randomData && randomData.particles.map((p, i) => (
                    <div key={i} style={{
                        position: 'absolute',
                        width: `${p.width}px`,
                        height: `${p.height}px`,
                        background: `rgba(${p.isBlue ? '100,160,255' : '160,120,255'}, ${p.opacity})`,
                        borderRadius: '50%',
                        left: `${p.left}%`,
                        top: `${p.top}%`,
                        animation: `floatParticle ${p.duration}s ease-in-out infinite`,
                        animationDelay: `${p.delay}s`,
                    }} />
                ))}
            </div>

            {/* Grid overlay */}
            <div style={{
                position: 'absolute',
                inset: 0,
                backgroundImage: `
                    linear-gradient(rgba(100,140,255,0.04) 1px, transparent 1px),
                    linear-gradient(90deg, rgba(100,140,255,0.04) 1px, transparent 1px)
                `,
                backgroundSize: '60px 60px',
                pointerEvents: 'none',
            }} />

            {/* Radial glow center */}
            <div style={{
                position: 'absolute',
                width: '600px',
                height: '600px',
                background: 'radial-gradient(circle, rgba(70,120,255,0.12) 0%, transparent 70%)',
                borderRadius: '50%',
                pointerEvents: 'none',
                animation: 'pulse 3s ease-in-out infinite',
            }} />

            {/* Main content */}
            <div style={{
                position: 'relative',
                textAlign: 'center',
                opacity: phase === 'intro' ? 0 : 1,
                transform: phase === 'intro' ? 'translateY(24px)' : 'translateY(0)',
                transition: 'opacity 0.8s ease, transform 0.8s ease',
            }}>
                {/* Icon emblem */}
                <div style={{
                    width: 96,
                    height: 96,
                    margin: '0 auto 28px',
                    background: 'linear-gradient(135deg, #1e3a6e, #2d5299)',
                    borderRadius: 24,
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'center',
                    boxShadow: '0 0 40px rgba(60,120,255,0.35), 0 0 80px rgba(60,120,255,0.12), inset 0 1px 0 rgba(255,255,255,0.1)',
                    border: '1px solid rgba(100,160,255,0.25)',
                    animation: 'iconPulse 2s ease-in-out infinite',
                }}>
                    <svg width="52" height="52" viewBox="0 0 52 52" fill="none">
                        <rect x="4" y="10" width="44" height="32" rx="3" stroke="rgba(100,180,255,0.8)" strokeWidth="1.5" fill="none" />
                        <line x1="4" y1="17" x2="48" y2="17" stroke="rgba(100,180,255,0.5)" strokeWidth="1" />
                        {[0, 1, 2, 3].map(col => (
                            [0, 1, 2, 3].map(row => (
                                <rect key={`${col}-${row}`} x={8 + col * 10} y={20 + row * 7} width={7} height={4} rx="1"
                                    fill={`rgba(${col === 2 && row === 1 ? '255,120,120' : col === 1 && row === 2 ? '255,180,60' : '100,180,255'},${randomData ? randomData.rects[col][row] : 0.5})`} />
                            ))
                        ))}
                        <circle cx="38" cy="38" r="8" fill="#1a3060" stroke="rgba(100,220,120,0.8)" strokeWidth="1.5" />
                        <path d="M34.5 38l2.5 2.5 4-4" stroke="rgba(100,220,120,1)" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" />
                    </svg>
                </div>

                {/* App title */}
                <div style={{
                    fontSize: 13,
                    letterSpacing: '0.25em',
                    color: 'rgba(100,160,255,0.75)',
                    marginBottom: 10,
                    textTransform: 'uppercase',
                    fontWeight: 500,
                }}>
                    Classroom Simulation System
                </div>
                <h1 style={{
                    fontSize: 30,
                    fontWeight: 700,
                    color: '#fff',
                    margin: '0 0 6px',
                    letterSpacing: '-0.01em',
                    lineHeight: 1.2,
                    textShadow: '0 0 40px rgba(100,160,255,0.4)',
                }}>
                    学級シミュレーション
                </h1>
                <h2 style={{
                    fontSize: 18,
                    fontWeight: 500,
                    color: 'rgba(180,210,255,0.85)',
                    margin: '0 0 36px',
                    letterSpacing: '0.02em',
                }}>
                    ＆トラブル対応トレーニング
                </h2>

                {/* Progress bar */}
                <div style={{
                    width: 320,
                    margin: '0 auto 36px',
                }}>
                    <div style={{
                        height: 3,
                        background: 'rgba(100,160,255,0.12)',
                        borderRadius: 2,
                        overflow: 'hidden',
                    }}>
                        <div style={{
                            height: '100%',
                            width: `${progress}%`,
                            background: 'linear-gradient(90deg, #4080ff, #80b0ff)',
                            borderRadius: 2,
                            transition: 'width 0.1s linear',
                            boxShadow: '0 0 8px rgba(100,160,255,0.6)',
                        }} />
                    </div>
                    <div style={{
                        marginTop: 10,
                        fontSize: 11,
                        color: 'rgba(100,160,255,0.5)',
                        letterSpacing: '0.1em',
                    }}>
                        {progress < 100 ? 'LOADING...' : 'READY'}
                    </div>
                </div>

                {/* Divider */}
                <div style={{
                    width: 240,
                    height: 1,
                    background: 'linear-gradient(90deg, transparent, rgba(100,160,255,0.25), transparent)',
                    margin: '0 auto 24px',
                }} />

                {/* Copyright notice */}
                <div style={{
                    fontSize: 12,
                    color: 'rgba(150,180,220,0.6)',
                    lineHeight: 1.8,
                    letterSpacing: '0.03em',
                }}>
                    <div style={{ marginBottom: 4 }}>
                        © 2025 石黒康夫 (Yasuo Ishiguro). All rights reserved.
                    </div>
                    <div style={{
                        fontSize: 11,
                        color: 'rgba(150,180,220,0.45)',
                        letterSpacing: '0.02em',
                    }}>
                        本ソフトウェアの無断複製・転載・配布・改変・販売等を禁じます。
                    </div>
                    <div style={{
                        fontSize: 11,
                        color: 'rgba(150,180,220,0.45)',
                        marginTop: 2,
                    }}>
                        Unauthorized reproduction, distribution or modification is strictly prohibited.
                    </div>
                </div>
            </div>

            {/* CSS animations */}
            <style>{`
                @keyframes floatParticle {
                    0%, 100% { transform: translateY(0px) scale(1); opacity: 0.4; }
                    50% { transform: translateY(-20px) scale(1.2); opacity: 0.8; }
                }
                @keyframes pulse {
                    0%, 100% { transform: scale(1); opacity: 0.8; }
                    50% { transform: scale(1.1); opacity: 1; }
                }
                @keyframes iconPulse {
                    0%, 100% { box-shadow: 0 0 40px rgba(60,120,255,0.35), 0 0 80px rgba(60,120,255,0.12), inset 0 1px 0 rgba(255,255,255,0.1); }
                    50% { box-shadow: 0 0 60px rgba(60,120,255,0.55), 0 0 100px rgba(60,120,255,0.2), inset 0 1px 0 rgba(255,255,255,0.15); }
                }
            `}</style>
        </div>
    );
}
