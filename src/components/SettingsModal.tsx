import React, { useState } from 'react';
import { AIConfig } from '@/types';
import { Settings, X, Save } from 'lucide-react';

interface SettingsModalProps {
    config: AIConfig;
    onSave: (config: AIConfig) => void;
    onClose: () => void;
}

export default function SettingsModal({ config: initialConfig, onSave, onClose }: SettingsModalProps) {
    const [config, setConfig] = useState<AIConfig>(initialConfig);

    const handleSave = () => {
        onSave(config);
        onClose();
    };

    return (
        <div style={{
            position: 'fixed',
            top: 0, left: 0, right: 0, bottom: 0,
            backgroundColor: 'var(--popup-overlay)',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            zIndex: 1000,
            backdropFilter: 'blur(4px)'
        }}>
            <div style={{
                background: 'var(--bg-secondary)',
                borderRadius: 16,
                width: 500,
                maxWidth: '95%',
                boxShadow: '0 20px 40px rgba(0,0,0,0.2)',
                border: '1px solid var(--border)',
                overflow: 'hidden',
                display: 'flex',
                flexDirection: 'column'
            }}>
                <div style={{
                    display: 'flex',
                    justifyContent: 'space-between',
                    alignItems: 'center',
                    padding: '20px 24px',
                    borderBottom: '1px solid var(--border)',
                    background: 'var(--bg-card)'
                }}>
                    <div style={{ display: 'flex', alignItems: 'center', gap: 10, fontSize: 18, fontWeight: 700 }}>
                        <Settings size={22} style={{ color: 'var(--accent)' }} />
                        AI指導教官の設定
                    </div>
                    <button onClick={onClose} style={{ background: 'none', border: 'none', cursor: 'pointer', color: 'var(--text-muted)' }}>
                        <X size={24} />
                    </button>
                </div>

                <div style={{ padding: '24px', overflowY: 'auto', maxHeight: '70vh' }}>
                    <div style={{ marginBottom: 24 }}>
                        <label style={{ display: 'block', fontSize: 14, fontWeight: 700, color: 'var(--text-primary)', marginBottom: 16 }}>
                            基本設定
                        </label>

                        <div style={{ marginBottom: 20 }}>
                            <label style={{ display: 'block', fontSize: 13, fontWeight: 600, color: 'var(--text-primary)', marginBottom: 8 }}>
                                あなたの名前（教師名）
                            </label>
                            <input
                                type="text"
                                className="select-area"
                                value={config.userName || ''}
                                onChange={(e) => setConfig({ ...config, userName: e.target.value })}
                                style={{
                                    width: '100%',
                                    padding: '10px 14px',
                                    fontSize: 14,
                                    backgroundColor: 'var(--bg-tertiary)',
                                    color: 'var(--text-primary)',
                                    border: '1px solid var(--border)',
                                    borderRadius: '8px',
                                    outline: 'none'
                                }}
                                placeholder="例：佐藤, 田中"
                            />
                            <div style={{ fontSize: 12, color: 'var(--text-muted)', marginTop: 6 }}>
                                AIがあなたを呼ぶ際に使用します。
                            </div>
                        </div>

                        <label style={{ display: 'block', fontSize: 14, fontWeight: 700, color: 'var(--text-primary)', marginBottom: 12 }}>
                            使用するAIモデルの選択
                        </label>

                        <div style={{ display: 'flex', flexDirection: 'column', gap: 12 }}>
                            {/* 内蔵ルールベース Card */}
                            <div
                                onClick={() => setConfig({ ...config, provider: 'builtin' })}
                                style={{
                                    padding: '16px',
                                    borderRadius: 12,
                                    border: `2px solid ${config.provider === 'builtin' ? 'var(--accent)' : 'var(--border)'}`,
                                    background: config.provider === 'builtin' ? 'var(--accent-glow)' : 'var(--bg-card)',
                                    cursor: 'pointer',
                                    transition: 'all 0.2s ease',
                                    display: 'flex',
                                    alignItems: 'flex-start',
                                    gap: 12
                                }}
                            >
                                <div style={{
                                    width: 20, height: 20, borderRadius: '50%',
                                    border: `2px solid ${config.provider === 'builtin' ? 'var(--accent)' : 'var(--text-muted)'}`,
                                    display: 'flex', alignItems: 'center', justifyContent: 'center',
                                    marginTop: 2
                                }}>
                                    {config.provider === 'builtin' && <div style={{ width: 10, height: 10, borderRadius: '50%', background: 'var(--accent)' }} />}
                                </div>
                                <div>
                                    <div style={{ fontWeight: 700, fontSize: 15, marginBottom: 4, color: config.provider === 'builtin' ? 'var(--accent)' : 'var(--text-primary)' }}>
                                        内蔵ルールベース（推奨）
                                    </div>
                                    <div style={{ fontSize: 13, color: 'var(--text-secondary)', lineHeight: 1.5 }}>
                                        高速で安定して動作します。特別な設定は不要で、すぐに使い始めることができます。AIは事前定義されたパターンに基づき返答します。
                                    </div>
                                </div>
                            </div>

                            {/* Ollama Card */}
                            <div
                                onClick={() => setConfig({
                                    ...config,
                                    provider: 'ollama',
                                    ollamaModel: config.ollamaModel?.startsWith('gemini-') ? 'gemma2' : config.ollamaModel
                                })}
                                style={{
                                    padding: '16px',
                                    borderRadius: 12,
                                    border: `2px solid ${config.provider === 'ollama' ? 'var(--accent)' : 'var(--border)'}`,
                                    background: config.provider === 'ollama' ? 'var(--accent-glow)' : 'var(--bg-card)',
                                    cursor: 'pointer',
                                    transition: 'all 0.2s ease',
                                    display: 'flex',
                                    alignItems: 'flex-start',
                                    gap: 12
                                }}
                            >
                                <div style={{
                                    width: 20, height: 20, borderRadius: '50%',
                                    border: `2px solid ${config.provider === 'ollama' ? 'var(--accent)' : 'var(--text-muted)'}`,
                                    display: 'flex', alignItems: 'center', justifyContent: 'center',
                                    marginTop: 2
                                }}>
                                    {config.provider === 'ollama' && <div style={{ width: 10, height: 10, borderRadius: '50%', background: 'var(--accent)' }} />}
                                </div>
                                <div>
                                    <div style={{ fontWeight: 700, fontSize: 15, marginBottom: 4, color: config.provider === 'ollama' ? 'var(--accent)' : 'var(--text-primary)' }}>
                                        Ollama (ローカルLLM)
                                    </div>
                                    <div style={{ fontSize: 13, color: 'var(--text-secondary)', lineHeight: 1.5 }}>
                                        あなたのPC上の大規模言語モデル(LLM)を使用して、生徒の情報や資料に基づく高度で柔軟な回答を生成します。事前の環境構築が必要です。
                                    </div>
                                </div>
                            </div>

                            {/* Gemini API Card */}
                            <div
                                onClick={() => setConfig({
                                    ...config,
                                    provider: 'gemini',
                                    ollamaModel: config.ollamaModel?.startsWith('gemini-') ? config.ollamaModel : 'gemini-2.5-flash'
                                })}
                                style={{
                                    padding: '16px',
                                    borderRadius: 12,
                                    border: `2px solid ${config.provider === 'gemini' ? 'var(--accent)' : 'var(--border)'}`,
                                    background: config.provider === 'gemini' ? 'var(--accent-glow)' : 'var(--bg-card)',
                                    cursor: 'pointer',
                                    transition: 'all 0.2s ease',
                                    display: 'flex',
                                    alignItems: 'flex-start',
                                    gap: 12
                                }}
                            >
                                <div style={{
                                    width: 20, height: 20, borderRadius: '50%',
                                    border: `2px solid ${config.provider === 'gemini' ? 'var(--accent)' : 'var(--text-muted)'}`,
                                    display: 'flex', alignItems: 'center', justifyContent: 'center',
                                    marginTop: 2
                                }}>
                                    {config.provider === 'gemini' && <div style={{ width: 10, height: 10, borderRadius: '50%', background: 'var(--accent)' }} />}
                                </div>
                                <div>
                                    <div style={{ fontWeight: 700, fontSize: 15, marginBottom: 4, color: config.provider === 'gemini' ? 'var(--accent)' : 'var(--text-primary)' }}>
                                        Gemini API (クラウド)
                                    </div>
                                    <div style={{ fontSize: 13, color: 'var(--text-secondary)', lineHeight: 1.5 }}>
                                        GoogleのGemini APIを利用して回答を生成します。サーバーに環境変数(GEMINI_API_KEY)が設定されている必要があります。PCリソースを消費しません。
                                    </div>
                                </div>
                            </div>
                        </div>
                    </div>

                    {config.provider === 'gemini' && (
                        <div style={{
                            background: 'var(--bg-card)',
                            borderRadius: 12,
                            padding: 20,
                            border: '1px solid var(--border)',
                            marginTop: 16
                        }}>
                            <h4 style={{ margin: '0 0 16px 0', fontSize: 14, color: 'var(--text-primary)', borderBottom: '1px solid var(--border)', paddingBottom: 8 }}>
                                Gemini API 詳細設定
                            </h4>
                            <div style={{ marginBottom: 8 }}>
                                <label style={{ display: 'block', fontSize: 13, fontWeight: 600, color: 'var(--text-primary)', marginBottom: 6 }}>
                                    利用モデル
                                </label>
                                <select
                                    className="select-area"
                                    value={config.ollamaModel || 'gemini-2.5-flash'}
                                    onChange={(e) => setConfig({ ...config, ollamaModel: e.target.value })}
                                    style={{
                                        width: '100%',
                                        padding: '10px 14px',
                                        fontSize: 14,
                                        backgroundColor: 'var(--bg-tertiary)',
                                        color: 'var(--text-primary)',
                                        border: '1px solid var(--border)',
                                        borderRadius: '8px',
                                        outline: 'none'
                                    }}
                                >
                                    <option value="gemini-2.5-flash">gemini-2.5-flash (高速・最新推奨)</option>
                                    <option value="gemini-2.5-pro">gemini-2.5-pro (高品質)</option>
                                </select>
                                <div style={{ fontSize: 12, color: 'var(--text-muted)', marginTop: 6, lineHeight: 1.4 }}>
                                    APIキーはサーバー側で管理されるため、この画面で入力する必要はありません。
                                </div>
                            </div>
                        </div>
                    )}

                    {config.provider === 'ollama' && (
                        <div style={{
                            background: 'var(--bg-card)',
                            borderRadius: 12,
                            padding: 20,
                            border: '1px solid var(--border)',
                            marginTop: 16
                        }}>
                            <h4 style={{ margin: '0 0 16px 0', fontSize: 14, color: 'var(--text-primary)', borderBottom: '1px solid var(--border)', paddingBottom: 8 }}>
                                Ollama 詳細設定
                            </h4>

                            <div style={{ marginBottom: 16 }}>
                                <div style={{ fontSize: 13, color: 'var(--text-secondary)', background: 'rgba(231, 76, 60, 0.1)', padding: '10px 14px', borderRadius: 8, borderLeft: '3px solid #e74c3c', marginBottom: 16, lineHeight: 1.5 }}>
                                    <strong>【事前準備】</strong><br />
                                    1. <a href="https://ollama.com/" target="_blank" rel="noreferrer" style={{ color: 'var(--accent)' }}>Ollama公式サイト</a> からOllamaをインストールし、起動しておいてください。<br />
                                    2. ターミナルを開き、コマンド <code>ollama run gemma2</code> 等を入力してモデルをダウンロードする必要があります。
                                </div>

                                <label style={{ display: 'block', fontSize: 13, fontWeight: 600, color: 'var(--text-primary)', marginBottom: 6 }}>
                                    Ollama エンドポイント
                                </label>
                                <input
                                    type="text"
                                    className="select-area"
                                    value={config.ollamaEndpoint || ''}
                                    onChange={(e) => setConfig({ ...config, ollamaEndpoint: e.target.value })}
                                    style={{
                                        width: '100%',
                                        padding: '10px 14px',
                                        fontSize: 14,
                                        fontFamily: 'monospace',
                                        backgroundColor: 'var(--bg-tertiary)',
                                        color: 'var(--text-primary)',
                                        border: '1px solid var(--border)',
                                        borderRadius: '8px',
                                        outline: 'none'
                                    }}
                                    placeholder="http://localhost:11434"
                                />
                                <div style={{ fontSize: 12, color: 'var(--text-muted)', marginTop: 6 }}>
                                    デフォルトは <code>http://localhost:11434</code> です。通常は変更不要です。
                                </div>
                            </div>

                            <div style={{ marginBottom: 8 }}>
                                <label style={{ display: 'block', fontSize: 13, fontWeight: 600, color: 'var(--text-primary)', marginBottom: 6 }}>
                                    モデル名 (Model Name)
                                </label>
                                <input
                                    type="text"
                                    className="select-area"
                                    value={config.ollamaModel || ''}
                                    onChange={(e) => setConfig({ ...config, ollamaModel: e.target.value })}
                                    style={{
                                        width: '100%',
                                        padding: '10px 14px',
                                        fontSize: 14,
                                        fontFamily: 'monospace',
                                        backgroundColor: 'var(--bg-tertiary)',
                                        color: 'var(--text-primary)',
                                        border: '1px solid var(--border)',
                                        borderRadius: '8px',
                                        outline: 'none'
                                    }}
                                    placeholder="例: gemma2, llama3"
                                />
                                <div style={{ fontSize: 12, color: 'var(--text-muted)', marginTop: 6, lineHeight: 1.4 }}>
                                    ターミナルでダウンロード(pull)したモデルの名前を正確に入力してください。<br />
                                    （日本語対応推奨: <code>gemma2</code>、大型: <code>gemma3:27b</code>、軽量: <code>llama3</code>）
                                </div>
                            </div>
                        </div>
                    )}

                    <div style={{ display: 'flex', justifyContent: 'flex-end', gap: 12, marginTop: 32, paddingTop: 16, borderTop: '1px solid var(--border)' }}>
                        <button className="secondary-btn" onClick={onClose} style={{ padding: '10px 20px', fontWeight: 600 }}>
                            キャンセル
                        </button>
                        <button className="primary-btn" onClick={handleSave} style={{ padding: '10px 20px', display: 'flex', alignItems: 'center', gap: 6, fontWeight: 600 }}>
                            <Save size={18} /> 設定を保存する
                        </button>
                    </div>
                </div>
            </div>
        </div>
    );
}
