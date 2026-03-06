'use client';

import React, { useState, useRef } from 'react';
import { KnowledgeDocument } from '@/types';
import { FileUp, FileText, Trash2, BookOpen, Loader2, ChevronDown, ChevronRight } from 'lucide-react';
import { createKnowledgeDocument } from '@/lib/knowledge';

interface KnowledgeBaseProps {
    documents: KnowledgeDocument[];
    onAddDocument: (doc: KnowledgeDocument) => void;
    onRemoveDocument: (docId: string) => void;
}

export default function KnowledgeBase({ documents, onAddDocument, onRemoveDocument }: KnowledgeBaseProps) {
    const [isUploading, setIsUploading] = useState(false);
    const [error, setError] = useState<string | null>(null);
    const [expandedDocId, setExpandedDocId] = useState<string | null>(null);
    const fileInputRef = useRef<HTMLInputElement>(null);

    const handleFileSelect = async (e: React.ChangeEvent<HTMLInputElement>) => {
        const files = e.target.files;
        if (!files || files.length === 0) return;

        setIsUploading(true);
        setError(null);

        try {
            for (let i = 0; i < files.length; i++) {
                const file = files[i];
                if (file.type !== 'application/pdf') {
                    setError(`${file.name}: PDFファイルのみアップロード可能です`);
                    continue;
                }
                const doc = await createKnowledgeDocument(file);
                onAddDocument(doc);
            }
        } catch (err) {
            setError('PDFの処理中にエラーが発生しました。ファイルを確認してください。');
            console.error(err);
        } finally {
            setIsUploading(false);
            if (fileInputRef.current) {
                fileInputRef.current.value = '';
            }
        }
    };

    const toggleExpand = (docId: string) => {
        setExpandedDocId(expandedDocId === docId ? null : docId);
    };

    return (
        <div>
            <div className="section-title">
                <BookOpen size={14} className="section-title-icon" />
                参考資料・知識ベース
            </div>

            {/* Upload Area */}
            <div
                style={{
                    border: '2px dashed var(--border)',
                    borderRadius: 12,
                    padding: '16px',
                    textAlign: 'center',
                    marginBottom: 12,
                    cursor: 'pointer',
                    transition: 'all 0.2s',
                    background: 'var(--bg-card)',
                }}
                onClick={() => fileInputRef.current?.click()}
                onDragOver={(e) => { e.preventDefault(); e.stopPropagation(); }}
                onDrop={(e) => {
                    e.preventDefault();
                    e.stopPropagation();
                    const dt = e.dataTransfer;
                    if (dt.files.length > 0) {
                        const input = fileInputRef.current;
                        if (input) {
                            const dataTransfer = new DataTransfer();
                            for (let i = 0; i < dt.files.length; i++) {
                                dataTransfer.items.add(dt.files[i]);
                            }
                            input.files = dataTransfer.files;
                            input.dispatchEvent(new Event('change', { bubbles: true }));
                        }
                    }
                }}
            >
                <input
                    ref={fileInputRef}
                    type="file"
                    accept=".pdf"
                    multiple
                    onChange={handleFileSelect}
                    style={{ display: 'none' }}
                />
                {isUploading ? (
                    <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'center', gap: 8, color: 'var(--accent)' }}>
                        <Loader2 size={20} style={{ animation: 'spin 1s linear infinite' }} />
                        <span style={{ fontSize: 13 }}>PDF を処理中...</span>
                    </div>
                ) : (
                    <>
                        <FileUp size={24} style={{ color: 'var(--accent)', marginBottom: 6 }} />
                        <div style={{ fontSize: 13, color: 'var(--text-secondary)' }}>
                            PDFをドラッグ＆ドロップ
                        </div>
                        <div style={{ fontSize: 11, color: 'var(--text-muted)', marginTop: 2 }}>
                            またはクリックしてファイルを選択
                        </div>
                    </>
                )}
            </div>

            {error && (
                <div style={{
                    padding: '8px 12px',
                    background: 'rgba(239, 68, 68, 0.1)',
                    border: '1px solid rgba(239, 68, 68, 0.3)',
                    borderRadius: 8,
                    fontSize: 12,
                    color: '#ef4444',
                    marginBottom: 8,
                }}>
                    {error}
                </div>
            )}

            {/* Document List */}
            {documents.length === 0 ? (
                <div style={{
                    textAlign: 'center',
                    color: 'var(--text-muted)',
                    fontSize: 12,
                    padding: '12px 0',
                }}>
                    参考資料がまだアップロードされていません。<br />
                    指導書やマニュアルのPDFをアップロードすると、<br />
                    AI相談で参考にされます。
                </div>
            ) : (
                <div>
                    <div style={{ fontSize: 11, color: 'var(--text-muted)', marginBottom: 8 }}>
                        {documents.length}件の資料 · {documents.reduce((sum, d) => sum + d.sections.length, 0)}セクション
                    </div>
                    {documents.map((doc) => (
                        <div key={doc.id} style={{
                            background: 'var(--bg-card)',
                            border: '1px solid var(--border)',
                            borderRadius: 10,
                            marginBottom: 6,
                            overflow: 'hidden',
                        }}>
                            <div
                                style={{
                                    display: 'flex',
                                    alignItems: 'center',
                                    gap: 8,
                                    padding: '10px 12px',
                                    cursor: 'pointer',
                                    transition: 'background 0.2s',
                                }}
                                onClick={() => toggleExpand(doc.id)}
                            >
                                {expandedDocId === doc.id ? <ChevronDown size={14} /> : <ChevronRight size={14} />}
                                <FileText size={14} style={{ color: 'var(--accent)', flexShrink: 0 }} />
                                <div style={{ flex: 1, minWidth: 0 }}>
                                    <div style={{ fontSize: 13, fontWeight: 600, overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>
                                        {doc.fileName}
                                    </div>
                                    <div style={{ fontSize: 11, color: 'var(--text-muted)' }}>
                                        {doc.sections.length}セクション · {doc.content.length.toLocaleString()}文字
                                    </div>
                                </div>
                                <button
                                    onClick={(e) => { e.stopPropagation(); onRemoveDocument(doc.id); }}
                                    style={{
                                        background: 'none',
                                        border: 'none',
                                        color: 'var(--text-muted)',
                                        cursor: 'pointer',
                                        padding: 4,
                                        borderRadius: 4,
                                        transition: 'color 0.2s',
                                    }}
                                    onMouseEnter={(e) => (e.currentTarget.style.color = '#ef4444')}
                                    onMouseLeave={(e) => (e.currentTarget.style.color = 'var(--text-muted)')}
                                >
                                    <Trash2 size={14} />
                                </button>
                            </div>

                            {/* Expanded sections */}
                            {expandedDocId === doc.id && (
                                <div style={{
                                    borderTop: '1px solid var(--border)',
                                    padding: '8px 12px',
                                    maxHeight: 200,
                                    overflowY: 'auto',
                                }}>
                                    {doc.sections.map((section, idx) => (
                                        <div key={section.id} style={{
                                            padding: '6px 0',
                                            borderBottom: idx < doc.sections.length - 1 ? '1px solid var(--border)' : 'none',
                                        }}>
                                            <div style={{ fontSize: 12, fontWeight: 600, color: 'var(--text-primary)', marginBottom: 2 }}>
                                                {section.title}
                                            </div>
                                            <div style={{ fontSize: 11, color: 'var(--text-muted)', lineHeight: 1.5 }}>
                                                {section.content.substring(0, 120)}...
                                            </div>
                                            {section.keywords.length > 0 && (
                                                <div style={{ display: 'flex', gap: 4, flexWrap: 'wrap', marginTop: 4 }}>
                                                    {section.keywords.slice(0, 5).map((kw, i) => (
                                                        <span key={i} className="trait-badge" style={{ fontSize: 9 }}>
                                                            {kw}
                                                        </span>
                                                    ))}
                                                </div>
                                            )}
                                        </div>
                                    ))}
                                </div>
                            )}
                        </div>
                    ))}
                </div>
            )}

            <style jsx>{`
                @keyframes spin {
                    from { transform: rotate(0deg); }
                    to { transform: rotate(360deg); }
                }
            `}</style>
        </div>
    );
}
