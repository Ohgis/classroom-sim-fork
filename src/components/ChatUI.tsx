'use client';

import React, { useState, useRef, useEffect, useCallback } from 'react';
import { ChatMessage } from '@/types';
import { Send, Bot, User } from 'lucide-react';
import { AIPersona } from '@/lib/generators/ai';

interface ChatUIProps {
    messages: ChatMessage[];
    onSendMessage: (message: string) => void;
    isActive: boolean;
    title?: string;
    icon?: React.ReactNode;
    quickActions?: string[];
    persona?: AIPersona;
    onPersonaChange?: (p: AIPersona) => void;
    isLoading?: boolean;
    isRoleplayMode?: boolean;
    onToggleRoleplay?: (enabled: boolean) => void;
    canRoleplay?: boolean;
    targetName?: string;
}

const quickActions = [
    '当事者から話を聞く',
    '学年主任に相談する',
    '保護者に連絡する',
    '個別に声をかける',
    'クラス全体に話す',
    '養護教諭に相談する',
];

// AI応答をフォーマットしてReactノードに変換
function formatAIResponse(content: string): React.ReactNode {
    const lines = content.split('\n');
    const elements: React.ReactNode[] = [];

    lines.forEach((line, i) => {
        const trimmed = line.trim();
        if (!trimmed) {
            elements.push(<div key={`br-${i}`} style={{ height: 6 }} />);
            return;
        }

        // 【セクションヘッダー】
        if (trimmed.startsWith('【') && trimmed.includes('】')) {
            elements.push(
                <div key={i} className="chat-section-header">{trimmed}</div>
            );
            return;
        }

        // 絵文字ヘッダー (🔍 **タイトル：** or 📝 **タイトル：**)
        const emojiHeaderMatch = trimmed.match(/^([🔍📝⚠️🧩🚨📋📚✅❌💡🎯]) \*\*(.+?)\*\*/);
        if (emojiHeaderMatch) {
            const rest = trimmed.replace(emojiHeaderMatch[0], '').trim();
            elements.push(
                <div key={i} className="chat-subheader">
                    <span className="chat-emoji">{emojiHeaderMatch[1]}</span>
                    <strong>{emojiHeaderMatch[2]}</strong>
                    {rest && <span>{rest}</span>}
                </div>
            );
            return;
        }

        // **【サブヘッダー】** (例: **【今日やること】**)
        const subHeaderMatch = trimmed.match(/^\*\*(.+?)\*\*$/);
        if (subHeaderMatch) {
            elements.push(
                <div key={i} className="chat-bold-header">{subHeaderMatch[1]}</div>
            );
            return;
        }

        // • 箇条書き
        if (trimmed.startsWith('•') || trimmed.startsWith('・')) {
            // bold部分を処理
            const bulletContent = trimmed.slice(1).trim();
            elements.push(
                <div key={i} className="chat-bullet">
                    <span className="chat-bullet-dot">•</span>
                    <span>{formatInline(bulletContent)}</span>
                </div>
            );
            return;
        }

        // 番号付きリスト
        const numberedMatch = trimmed.match(/^(\d+)\.\s+(.+)/);
        if (numberedMatch) {
            elements.push(
                <div key={i} className="chat-numbered">
                    <span className="chat-number">{numberedMatch[1]}.</span>
                    <span>{formatInline(numberedMatch[2])}</span>
                </div>
            );
            return;
        }

        // → インデントされた補足
        if (trimmed.startsWith('→')) {
            elements.push(
                <div key={i} className="chat-arrow">{formatInline(trimmed)}</div>
            );
            return;
        }

        // （カッコ書きの補足）
        if (trimmed.startsWith('（') && trimmed.endsWith('）')) {
            elements.push(
                <div key={i} className="chat-note">{trimmed}</div>
            );
            return;
        }

        // 通常テキスト
        elements.push(
            <div key={i} className="chat-text">{formatInline(trimmed)}</div>
        );
    });

    return <>{elements}</>;
}

// インラインのbold/「」をフォーマット
function formatInline(text: string): React.ReactNode {
    const parts: React.ReactNode[] = [];
    let remaining = text;
    let idx = 0;

    while (remaining.length > 0) {
        const boldMatch = remaining.match(/\*\*(.+?)\*\*/);
        const quoteMatch = remaining.match(/「(.+?)」/);

        if (!boldMatch && !quoteMatch) {
            parts.push(<span key={`t-${idx}`}>{remaining}</span>);
            break;
        }

        const boldIdx = boldMatch ? remaining.indexOf(boldMatch[0]) : Infinity;
        const quoteIdx = quoteMatch ? remaining.indexOf(quoteMatch[0]) : Infinity;

        if (boldIdx <= quoteIdx && boldMatch) {
            if (boldIdx > 0) parts.push(<span key={`t-${idx++}`}>{remaining.slice(0, boldIdx)}</span>);
            parts.push(<strong key={`b-${idx++}`}>{boldMatch[1]}</strong>);
            remaining = remaining.slice(boldIdx + boldMatch[0].length);
        } else if (quoteMatch) {
            if (quoteIdx > 0) parts.push(<span key={`t-${idx++}`}>{remaining.slice(0, quoteIdx)}</span>);
            parts.push(<span key={`q-${idx++}`} className="chat-quote">「{quoteMatch[1]}」</span>);
            remaining = remaining.slice(quoteIdx + quoteMatch[0].length);
        }
        idx++;
    }

    return <>{parts}</>;
}

export default function ChatUI({
    messages,
    onSendMessage,
    isActive,
    title = "AI指導教官チャット",
    icon = <Bot size={16} />,
    quickActions: customQuickActions,
    persona,
    onPersonaChange,
    isLoading = false,
    isRoleplayMode = false,
    onToggleRoleplay,
    canRoleplay = false,
    targetName = "本人"
}: ChatUIProps) {
    const activeQuickActions = customQuickActions || quickActions;
    const [inputValue, setInputValue] = useState('');
    const [isComposing, setIsComposing] = useState(false);
    const messagesEndRef = useRef<HTMLDivElement>(null);
    const textareaRef = useRef<HTMLTextAreaElement>(null);

    useEffect(() => {
        messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
    }, [messages]);

    const handleSend = useCallback(() => {
        if (!inputValue.trim()) return;
        onSendMessage(inputValue.trim());
        setInputValue('');
        if (textareaRef.current) {
            textareaRef.current.style.height = 'auto';
        }
    }, [inputValue, onSendMessage]);

    const handleKeyDown = (e: React.KeyboardEvent) => {
        // IME変換中はEnterキーを無視（日本語入力対応）
        if (isComposing) return;
        if (e.key === 'Enter' && !e.shiftKey) {
            e.preventDefault();
            handleSend();
        }
    };

    const handleQuickAction = (action: string) => {
        onSendMessage(action);
    };

    // テキストエリアの高さを自動調整
    const handleTextareaChange = (e: React.ChangeEvent<HTMLTextAreaElement>) => {
        setInputValue(e.target.value);
        const el = e.target;
        el.style.height = 'auto';
        el.style.height = Math.min(el.scrollHeight, 100) + 'px';
    };

    return (
        <div className="chat-container">
            <div style={{ padding: '10px 14px', borderBottom: '1px solid var(--border)', display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
                <div style={{ fontSize: 13, color: isRoleplayMode ? '#fbbf24' : 'var(--accent)', fontWeight: 600, display: 'flex', alignItems: 'center', gap: 6 }}>
                    {isRoleplayMode ? <User size={16} /> : icon}
                    {isRoleplayMode ? `${targetName}と対話中` : title}
                </div>
                <div style={{ display: 'flex', alignItems: 'center', gap: 12 }}>
                    {canRoleplay && onToggleRoleplay && (
                        <button
                            onClick={() => onToggleRoleplay(!isRoleplayMode)}
                            style={{
                                padding: '4px 10px',
                                borderRadius: 6,
                                background: isRoleplayMode ? '#fbbf24' : 'rgba(251, 191, 36, 0.1)',
                                color: isRoleplayMode ? '#fff' : '#fbbf24',
                                border: '1px solid #fbbf24',
                                fontSize: 11,
                                fontWeight: 700,
                                cursor: 'pointer'
                            }}
                        >
                            {isRoleplayMode ? '相談モードに戻る' : '本人と直接対話する'}
                        </button>
                    )}
                    {!isRoleplayMode && onPersonaChange && (
                        <select
                            value={persona || 'ベテラン学年主任'}
                            onChange={(e) => onPersonaChange(e.target.value as AIPersona)}
                            style={{
                                padding: '4px 8px',
                                borderRadius: 6,
                                border: '1px solid var(--border)',
                                background: 'var(--surface)',
                                color: 'var(--text-primary)',
                                fontSize: 12,
                                cursor: 'pointer',
                                outline: 'none'
                            }}
                        >
                            <option value="ベテラン学年主任">👨‍🏫 ベテラン学年主任</option>
                            <option value="スクールカウンセラー">🧑‍⚕️ カウンセラー</option>
                            <option value="養護教諭">🩺 養護教諭</option>
                        </select>
                    )}
                </div>
            </div>

            <div className="chat-messages">
                {messages.length === 0 && (
                    <div className="chat-empty">
                        <Bot size={32} style={{ opacity: 0.3, marginBottom: 8 }} />
                        <div>対応策を入力するか、クイックアクションを選択してください。</div>
                        <div style={{ fontSize: 11, marginTop: 4 }}>AI指導教官が生徒データを踏まえた助言を提供します。</div>
                    </div>
                )}
                {messages.map((msg) => (
                    <div key={msg.id} className={`chat-bubble ${msg.role}`}>
                        <div className="chat-bubble-header">
                            {msg.role === 'ai' ? (isRoleplayMode ? <User size={14} /> : <Bot size={14} />) : <User size={14} />}
                            <span>{msg.role === 'ai' ? (isRoleplayMode ? targetName : 'AI指導教官') : 'あなた'}</span>
                        </div>
                        <div className="chat-bubble-content">
                            {msg.role === 'ai' ? formatAIResponse(msg.content) : msg.content}
                        </div>
                    </div>
                ))}

                {isLoading && (
                    <div className="chat-bubble ai pulse">
                        <div className="chat-bubble-header">
                            <Bot size={14} />
                            <span>AI指導教官 (推論中...)</span>
                        </div>
                        <div className="chat-bubble-content" style={{ display: 'flex', gap: 4, alignItems: 'center' }}>
                            <div className="typing-dot"></div>
                            <div className="typing-dot" style={{ animationDelay: '0.2s' }}></div>
                            <div className="typing-dot" style={{ animationDelay: '0.4s' }}></div>
                        </div>
                    </div>
                )}
                <div ref={messagesEndRef} />
            </div>

            <div className="chat-input-area">
                <div className="quick-actions">
                    {activeQuickActions.map((action) => (
                        <button
                            key={action}
                            className="quick-action-btn"
                            onClick={() => handleQuickAction(action)}
                            disabled={!isActive}
                        >
                            {action}
                        </button>
                    ))}
                </div>
                <div className="chat-input-row">
                    <textarea
                        ref={textareaRef}
                        value={inputValue}
                        onChange={handleTextareaChange}
                        onKeyDown={handleKeyDown}
                        onCompositionStart={() => setIsComposing(true)}
                        onCompositionEnd={() => setIsComposing(false)}
                        placeholder={isActive ? "AI教官に相談する... (Enterで送信)" : "イベントを選択してください"}
                        className="chat-input"
                        disabled={!isActive || isLoading}
                        rows={1}
                    />
                    <button
                        onClick={handleSend}
                        className="chat-send-btn"
                        disabled={!inputValue.trim() || !isActive || isLoading}
                        aria-label="送信"
                    >
                        <Send size={18} />
                    </button>
                </div>
            </div>

            <style jsx>{`
                /* 省略 */
                .typing-dot {
                    width: 6px;
                    height: 6px;
                    background-color: var(--text-muted);
                    border-radius: 50%;
                    animation: typing 1.4s infinite ease-in-out both;
                }
                @keyframes typing {
                    0%, 80%, 100% { transform: scale(0); }
                    40% { transform: scale(1); }
                }
            `}</style>
        </div>
    );
}
