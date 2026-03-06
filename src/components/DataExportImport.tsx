'use client';

import React, { useRef, useState } from 'react';
import { Classroom } from '@/types';
import { Download, Upload, Check, AlertCircle } from 'lucide-react';

interface DataExportImportProps {
    classroom: Classroom | null;
    onImportClassroom: (classroom: Classroom) => void;
}

export default function DataExportImport({ classroom, onImportClassroom }: DataExportImportProps) {
    const fileInputRef = useRef<HTMLInputElement>(null);
    const [importStatus, setImportStatus] = useState<'idle' | 'success' | 'error'>('idle');
    const [importMessage, setImportMessage] = useState('');

    const handleExport = () => {
        if (!classroom) return;
        const json = JSON.stringify(classroom, null, 2);
        const blob = new Blob([json], { type: 'application/json' });
        const url = URL.createObjectURL(blob);
        const a = document.createElement('a');
        a.href = url;
        a.download = `classroom_${classroom.type}_${classroom.currentMonth}月_${new Date().toISOString().slice(0, 10)}.json`;
        a.click();
        URL.revokeObjectURL(url);
    };

    const handleImport = (e: React.ChangeEvent<HTMLInputElement>) => {
        const file = e.target.files?.[0];
        if (!file) return;

        const reader = new FileReader();
        reader.onload = (ev) => {
            try {
                const data = JSON.parse(ev.target?.result as string);
                if (data.students && data.relationships && data.type) {
                    onImportClassroom(data as Classroom);
                    setImportStatus('success');
                    setImportMessage('学級データを正常にインポートしました');
                } else {
                    setImportStatus('error');
                    setImportMessage('無効なデータ形式です');
                }
            } catch {
                setImportStatus('error');
                setImportMessage('JSONの解析に失敗しました');
            }
            setTimeout(() => setImportStatus('idle'), 3000);
        };
        reader.readAsText(file);
        if (fileInputRef.current) fileInputRef.current.value = '';
    };

    return (
        <div style={{ display: 'flex', gap: 6, alignItems: 'center', flexWrap: 'wrap' }}>
            <button
                className="quick-action-btn"
                onClick={handleExport}
                disabled={!classroom}
                style={{ display: 'flex', alignItems: 'center', gap: 4, fontSize: 11 }}
            >
                <Download size={12} /> エクスポート
            </button>
            <button
                className="quick-action-btn"
                onClick={() => fileInputRef.current?.click()}
                style={{ display: 'flex', alignItems: 'center', gap: 4, fontSize: 11 }}
            >
                <Upload size={12} /> インポート
            </button>
            <input
                ref={fileInputRef}
                type="file"
                accept=".json"
                onChange={handleImport}
                style={{ display: 'none' }}
            />
            {importStatus !== 'idle' && (
                <span style={{ fontSize: 11, color: importStatus === 'success' ? '#34d399' : '#f87171', display: 'flex', alignItems: 'center', gap: 3 }}>
                    {importStatus === 'success' ? <Check size={12} /> : <AlertCircle size={12} />}
                    {importMessage}
                </span>
            )}
        </div>
    );
}
