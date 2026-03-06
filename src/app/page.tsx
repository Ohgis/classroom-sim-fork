'use client';

import React, { useState, useCallback, useEffect } from 'react';
import { Classroom, Event as SimEvent, ChatMessage, ClassroomType, SchoolType, GradeLevel, KnowledgeDocument, Student } from '@/types';
import { generateClassroom, generateEvents, generateAIResponse, generateClassConsultationResponse, advanceMonth, applyIntervention, AIPersona, buildRoleplayPrompt } from '@/lib/generators';
import { searchKnowledgeBase } from '@/lib/knowledge';
import Header from '@/components/Header';
import StudentList from '@/components/StudentList';
import ControlPanel from '@/components/ControlPanel';
import SeatingChart from '@/components/SeatingChart';
import RelationshipGraph from '@/components/RelationshipGraph';
import EventTimeline from '@/components/EventTimeline';
import EventDetail from '@/components/EventDetail';
import ChatUI from '@/components/ChatUI';
import KnowledgeBase from '@/components/KnowledgeBase';
import CustomTroublePanel from '@/components/CustomTroublePanel';
import ClassVisionPanel from '@/components/ClassVisionPanel';
import ClassEngagementRadar from '@/components/ClassEngagementRadar';
import StudentDetailPopup from '@/components/StudentDetailPopup';
import TimeProgressionBar from '@/components/TimeProgressionBar';
import ClassProgressChart from '@/components/ClassProgressChart';
import QUAssessment from '@/components/QUAssessment';
import Sociogram from '@/components/Sociogram';
import InterventionPanel from '@/components/InterventionPanel';
import ReportGenerator from '@/components/ReportGenerator';
import ParentEventPanel from '@/components/ParentEventPanel';
import DataExportImport from '@/components/DataExportImport';
import SimulationReport from '@/components/SimulationReport';
import SplashScreen from '@/components/SplashScreen';
import SettingsModal from '@/components/SettingsModal';
import { Users, LayoutGrid, MessageCircle, Settings as SettingsIcon } from 'lucide-react';
import { AIConfig } from '@/types';
import { buildSystemPrompt } from '@/lib/generators/prompt';

type CenterView = 'seating' | 'relationships' | 'sociogram' | 'qu' | 'progress';

const DEFAULT_AI_CONFIG: AIConfig = {
    provider: 'builtin',
    userName: '担任',
    ollamaEndpoint: 'http://localhost:11434',
    ollamaModel: 'gemma2'
};

export default function Home() {
    const [showSplash, setShowSplash] = useState(true);
    const [classroomType, setClassroomType] = useState<ClassroomType>('標準的なクラス');
    const [studentCount, setStudentCount] = useState(30);
    const [schoolType, setSchoolType] = useState<SchoolType>('小学校');
    const [grade, setGrade] = useState<GradeLevel>(4);
    const [classroom, setClassroom] = useState<Classroom | null>(null);
    const [events, setEvents] = useState<SimEvent[]>([]);
    const [selectedEventId, setSelectedEventId] = useState<string | null>(null);
    const [isSimulated, setIsSimulated] = useState(false);
    const [isRoleplayMode, setIsRoleplayMode] = useState(false);
    const [chatMessages, setChatMessages] = useState<ChatMessage[]>([]);
    const [classChatMessages, setClassChatMessages] = useState<ChatMessage[]>([]); // 追加: 学級相談用
    const [aiPersona, setAiPersona] = useState<AIPersona>('ベテラン学年主任');
    const [centerView, setCenterView] = useState<CenterView>('seating');
    const [knowledgeDocs, setKnowledgeDocs] = useState<KnowledgeDocument[]>([]);
    const [selectedStudent, setSelectedStudent] = useState<Student | null>(null);
    const [isReportOpen, setIsReportOpen] = useState(false);

    // AI設定関連
    const [aiConfig, setAiConfig] = useState<AIConfig>(DEFAULT_AI_CONFIG);
    const [isSettingsOpen, setIsSettingsOpen] = useState(false);
    const [isAILoading, setIsAILoading] = useState(false);

    // ダークモード状態
    const [isDarkMode, setIsDarkMode] = useState(true);

    const handleToggleDarkMode = useCallback(() => {
        setIsDarkMode(prev => !prev);
    }, []);

    // Undo用の履歴ステート
    const [classroomHistory, setClassroomHistory] = useState<Classroom[]>([]);
    const [eventsHistory, setEventsHistory] = useState<SimEvent[][]>([]);

    // localStorageから知識ベースを復元
    useEffect(() => {
        try {
            const saved = localStorage.getItem('knowledgeDocs');
            if (saved) {
                const parsed = JSON.parse(saved) as KnowledgeDocument[];
                // Date型を復元
                parsed.forEach(d => { d.uploadedAt = new Date(d.uploadedAt); });
                setKnowledgeDocs(parsed);
            }

            const savedConfig = localStorage.getItem('aiConfig');
            if (savedConfig) {
                const parsed = JSON.parse(savedConfig);
                setAiConfig({ ...DEFAULT_AI_CONFIG, ...parsed });
            }

            // テーマの復元
            const savedTheme = localStorage.getItem('theme');
            if (savedTheme === 'light') {
                setIsDarkMode(false);
            }
        } catch (e) {
            console.warn('ストレージの復元に失敗:', e);
        }
    }, []);

    // knowledgeDocsが変更されたらlocalStorageに保存
    useEffect(() => {
        try {
            localStorage.setItem('knowledgeDocs', JSON.stringify(knowledgeDocs));
        } catch (e) {
            console.warn('知識ベースの保存に失敗:', e);
        }
    }, [knowledgeDocs]);

    // aiConfigが変更されたらlocalStorageに保存
    useEffect(() => {
        try {
            localStorage.setItem('aiConfig', JSON.stringify(aiConfig));
        } catch (e) {
            console.warn('AI設定の保存に失敗:', e);
        }
    }, [aiConfig]);

    // テーマが変更されたらhtmlクラスとlocalStorageを更新
    useEffect(() => {
        const html = document.documentElement;
        if (isDarkMode) {
            html.classList.remove('light-mode');
        } else {
            html.classList.add('light-mode');
        }
        try {
            localStorage.setItem('theme', isDarkMode ? 'dark' : 'light');
        } catch (e) {
            console.warn('テーマ設定の保存に失敗:', e);
        }
    }, [isDarkMode]);

    const handleAddKnowledgeDoc = useCallback((doc: KnowledgeDocument) => {
        setKnowledgeDocs(prev => [...prev, doc]);
    }, []);

    const handleRemoveKnowledgeDoc = useCallback((docId: string) => {
        setKnowledgeDocs(prev => prev.filter(d => d.id !== docId));
    }, []);

    const handleGenerateClassroom = useCallback((vision: string, policy: string) => {
        const newClassroom = generateClassroom(classroomType, studentCount, schoolType, grade);
        newClassroom.vision = vision;
        newClassroom.policy = policy;
        setClassroom(newClassroom);
        setEvents([]);
        setSelectedEventId(null);
        setIsRoleplayMode(false);
        setChatMessages([]);
        setClassChatMessages([]); // リセット
        setIsSimulated(false);
        setClassroomHistory([]);
        setEventsHistory([]);
    }, [classroomType, studentCount, schoolType, grade]);

    const handleStartSimulation = useCallback(() => {
        if (!classroom) return;
        setClassroomHistory([classroom]);
        const newEvents = generateEvents(classroom, knowledgeDocs);
        setEventsHistory([newEvents]);
        setEvents(newEvents);
        setIsSimulated(true);
        setSelectedEventId(null);
        setChatMessages([]);
    }, [classroom, knowledgeDocs]);

    const handleAdvanceMonth = useCallback(() => {
        if (!classroom) return;
        if (classroom.currentMonth === 3) {
            setIsReportOpen(true);
            return;
        }

        // 進行する前に履歴を保存
        setClassroomHistory(prev => [...prev, classroom]);
        setEventsHistory(prev => [...prev, events]);

        const updated = advanceMonth(classroom);
        setClassroom(updated);
        // 月が変わったのでイベントを再生成
        if (isSimulated) {
            const newEvents = generateEvents(updated, knowledgeDocs);
            setEvents(newEvents);
            setSelectedEventId(null);
            setChatMessages([]);
        }
    }, [classroom, isSimulated, knowledgeDocs, events]);

    const handleIntervention = useCallback((interventionId: string, targetStudentId?: string | null, eventId?: string | null, intent?: string): string | void => {
        if (!classroom) return;

        // 履歴保存
        setEventsHistory(prev => [...prev, events]);
        setClassroomHistory(prev => [...prev, classroom]);

        const result = applyIntervention(classroom, events, interventionId, targetStudentId, eventId, intent);
        setClassroom(result.classroom);
        setEvents(result.events);
        return result.message;
    }, [classroom, events]);

    const handleSelectEvent = useCallback((eventId: string) => {
        setSelectedEventId(eventId);
        setIsRoleplayMode(false); // イベントを切り替えたらロールプレイ解除
        setChatMessages([]);
    }, []);

    const handleResolveEvent = useCallback((eventId: string) => {
        // 解決状態も履歴に残すか検討できますが、今回はイベント自体の状態が変わるので履歴保存を追加
        setEventsHistory(prev => [...prev, events]);
        setClassroomHistory(prev => [...prev, classroom!]);

        setEvents(prev => prev.map(e => e.id === eventId ? { ...e, isResolved: true } : e));
    }, [events, classroom]);

    const handleUndo = useCallback(() => {
        if (classroomHistory.length === 0) return;

        const prevClassroom = classroomHistory[classroomHistory.length - 1];
        const prevEvents = eventsHistory[eventsHistory.length - 1];

        setClassroom(prevClassroom);
        setEvents(prevEvents || []);

        setClassroomHistory(prev => prev.slice(0, -1));
        setEventsHistory(prev => prev.slice(0, -1));
    }, [classroomHistory, eventsHistory]);

    const handleTogglePin = useCallback((studentId: string, e: React.MouseEvent) => {
        e.stopPropagation();
        if (!classroom) return;
        const currentPinned = classroom.pinnedStudentIds || [];
        const newPinned = currentPinned.includes(studentId)
            ? currentPinned.filter(id => id !== studentId)
            : [...currentPinned, studentId];
        setClassroom({ ...classroom, pinnedStudentIds: newPinned });
    }, [classroom]);

    const callLLM = useCallback(async (systemPrompt: string, userMessage: string, history: ChatMessage[] = []): Promise<string> => {
        try {
            const historyMessages = history.map(msg => ({
                role: msg.role === 'ai' ? 'assistant' : 'user',
                content: msg.content
            }));

            const controller = new AbortController();
            const timeoutId = setTimeout(() => controller.abort(), 30000); // 30秒タイムアウト

            const response = await fetch('/api/chat', {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                signal: controller.signal,
                body: JSON.stringify({
                    provider: aiConfig.provider === 'gemini' ? 'gemini' : 'ollama',
                    model: aiConfig.ollamaModel,
                    endpoint: aiConfig.ollamaEndpoint,
                    messages: [
                        { role: 'system', content: systemPrompt },
                        ...historyMessages,
                        { role: 'user', content: userMessage }
                    ]
                })
            });
            clearTimeout(timeoutId);

            if (!response.ok) {
                const errText = await response.text();
                let errMsg = `HTTP ${response.status}`;
                try {
                    const errData = JSON.parse(errText);
                    errMsg = errData.error || errMsg;
                } catch {
                    // JSONでない場合（HTMLエラーページ等）はステータスコードだけ使う
                    if (errText.length < 200) errMsg = errText;
                }
                throw new Error(errMsg);
            }
            const data = await response.json();
            return data.message.content;
        } catch (error: unknown) {
            const isTimeout = error instanceof Error && error.name === 'AbortError';
            if (isTimeout) {
                return `【タイムアウト】\nAIへの接続がタイムアウトしました。\n• ネットワークの接続を確認してください\n• ローカルOllamaの場合は起動しているか確認してください`;
            }
            return `【システムエラー】\nAIとの通信に失敗しました。\n設定やAPIキー、Ollamaの起動状態を確認してください。\n\n詳細: ${error instanceof Error ? error.message : String(error)}`;
        }
    }, [aiConfig]);

    const handleSendMessage = useCallback(async (message: string) => {
        if (!classroom || !selectedEventId) return;
        const event = events.find(e => e.id === selectedEventId);
        if (!event) return;

        const involvedStudents = classroom.students.filter(s =>
            event.involvedStudentIds.includes(s.id)
        );

        const userMsg: ChatMessage = {
            id: `msg-${Date.now()}-user`,
            role: 'user',
            content: message,
            timestamp: new Date(),
        };

        const currentHistory = [...chatMessages];
        setChatMessages(prev => [...prev, userMsg]);
        setIsAILoading(true);

        // 知識ベースから関連セクションを検索
        const relevantSections = searchKnowledgeBase(knowledgeDocs, message, event.title);
        const knowledgeContext = relevantSections.map(s => ({ title: s.title, content: s.content }));

        let aiResponseContent = '';

        if (isRoleplayMode) {
            // ロールプレイモード生成
            const targetStudent = involvedStudents[0] || classroom.students[0];
            const systemPrompt = buildRoleplayPrompt(targetStudent, event, classroom);
            aiResponseContent = await callLLM(systemPrompt, message, currentHistory);
        } else if (aiConfig.provider === 'builtin') {
            aiResponseContent = generateAIResponse(message, event, involvedStudents, knowledgeContext, aiPersona, aiConfig.userName);
        } else {
            const systemPrompt = buildSystemPrompt(aiPersona, aiConfig.userName, classroom, event, involvedStudents, knowledgeContext);
            aiResponseContent = await callLLM(systemPrompt, message, currentHistory);
        }

        const aiMsg: ChatMessage = {
            id: `msg-${Date.now()}-ai`,
            role: 'ai',
            content: aiResponseContent,
            timestamp: new Date(),
        };

        setChatMessages(prev => [...prev, aiMsg]);
        setIsAILoading(false);
    }, [classroom, selectedEventId, events, knowledgeDocs, aiPersona, aiConfig, chatMessages, isRoleplayMode, callLLM]);

    const handleSendClassMessage = useCallback(async (message: string) => {
        if (!classroom) return;

        const userMsg: ChatMessage = {
            id: `msg-class-${Date.now()}-user`,
            role: 'user',
            content: message,
            timestamp: new Date(),
        };

        const currentHistory = [...classChatMessages];
        setClassChatMessages(prev => [...prev, userMsg]);
        setIsAILoading(true);

        // 知識ベースから関連セクションを検索
        const relevantSections = searchKnowledgeBase(knowledgeDocs, message, `${classroom.type}の学級経営`);
        const knowledgeContext = relevantSections.map(s => ({ title: s.title, content: s.content }));

        let aiResponseContent = '';

        if (aiConfig.provider === 'builtin') {
            aiResponseContent = generateClassConsultationResponse(message, classroom, knowledgeContext, aiPersona, aiConfig.userName);
        } else {
            const systemPrompt = buildSystemPrompt(aiPersona, aiConfig.userName, classroom, undefined, undefined, knowledgeContext);
            aiResponseContent = await callLLM(systemPrompt, message, currentHistory);
        }

        const aiMsg: ChatMessage = {
            id: `msg-class-${Date.now()}-ai`,
            role: 'ai',
            content: aiResponseContent,
            timestamp: new Date(),
        };

        setClassChatMessages(prev => [...prev, aiMsg]);
        setIsAILoading(false);
    }, [classroom, knowledgeDocs, aiPersona, aiConfig, classChatMessages, callLLM]);

    const selectedEvent = events.find(e => e.id === selectedEventId) || null;
    const involvedStudents = selectedEvent && classroom
        ? classroom.students.filter(s => selectedEvent.involvedStudentIds.includes(s.id))
        : [];

    return (
        <div className="app-container">
            {showSplash && <SplashScreen onFinish={() => setShowSplash(false)} />}
            {isReportOpen && classroom && (
                <SimulationReport
                    classroom={classroom}
                    finalEvents={events}
                    onClose={() => setIsReportOpen(false)}
                />
            )}
            <Header
                classroomType={classroomType}
                studentCount={studentCount}
                schoolType={schoolType}
                grade={grade}
                onClassroomTypeChange={setClassroomType}
                onStudentCountChange={setStudentCount}
                onSchoolTypeChange={setSchoolType}
                onGradeChange={setGrade}
                onGenerate={handleGenerateClassroom}
                hasClassroom={!!classroom}
                onStartSimulation={handleStartSimulation}
                isSimulated={isSimulated}
                isDarkMode={isDarkMode}
                onToggleDarkMode={handleToggleDarkMode}
            />
            {/* AI設定ボタン */}
            <div style={{ position: 'absolute', top: 16, right: 16, zIndex: 100 }}>
                <button
                    onClick={() => setIsSettingsOpen(true)}
                    className="secondary-btn"
                    style={{ padding: '8px 12px', display: 'flex', alignItems: 'center', gap: 6 }}
                >
                    <SettingsIcon size={16} /> AI設定
                </button>
            </div>
            {isSettingsOpen && (
                <SettingsModal
                    config={aiConfig}
                    onSave={setAiConfig}
                    onClose={() => setIsSettingsOpen(false)}
                />
            )}

            {classroom && (
                <div style={{ padding: '0 16px' }}>
                    <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: 8 }}>
                        <TimeProgressionBar
                            currentMonth={classroom.currentMonth}
                            onAdvanceMonth={handleAdvanceMonth}
                        />
                    </div>
                    <div style={{ display: 'flex', justifyContent: 'flex-end', gap: 8 }}>
                        <button
                            onClick={handleUndo}
                            disabled={classroomHistory.length === 0}
                            className="secondary-btn"
                            style={{ padding: '4px 12px', fontSize: 12, display: 'flex', alignItems: 'center', gap: 4 }}
                        >
                            <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M3 7v6h6" /><path d="M21 17a9 9 0 00-9-9 9 9 0 00-6 2.3L3 13" /></svg>
                            1つ前に戻る
                        </button>
                        <DataExportImport classroom={classroom} onImportClassroom={setClassroom} />
                    </div>
                </div>
            )}

            <div className="three-pane">
                {/* ===== 左ペイン：学級ダッシュボード ===== */}
                <div className="pane pane-left">
                    <div className="pane-title-bar">
                        <Users size={14} />
                        学級ダッシュボード
                        {classroom && <span style={{ color: 'var(--text-muted)', fontWeight: 400 }}>({classroom.students.length}名)</span>}
                    </div>
                    {classroom ? (
                        <>
                            <StudentList
                                students={classroom.students}
                                onStudentClick={setSelectedStudent}
                                pinnedStudentIds={classroom.pinnedStudentIds}
                                onTogglePin={handleTogglePin}
                            />
                            <div style={{ marginTop: 16, paddingTop: 16, borderTop: '1px solid var(--border)' }}>
                                <KnowledgeBase
                                    documents={knowledgeDocs}
                                    onAddDocument={handleAddKnowledgeDoc}
                                    onRemoveDocument={handleRemoveKnowledgeDoc}
                                />
                            </div>
                        </>
                    ) : (
                        <div className="empty-state">
                            <Users size={48} style={{ opacity: 0.2, marginBottom: 16 }} />
                            <div className="empty-state-title">学級が未生成です</div>
                            <div className="empty-state-desc">
                                ヘッダーの設定で人数と学級タイプを選び、「学級を生成」ボタンを押してください。
                            </div>
                        </div>
                    )}
                </div>

                {/* ===== 中央ペイン：メインビュー ===== */}
                <div className="pane pane-center">
                    <div className="pane-title-bar">
                        <LayoutGrid size={14} />
                        メインビュー
                    </div>

                    {classroom && !isSimulated && (
                        <>
                            <ControlPanel
                                onStartSimulation={handleStartSimulation}
                                classroom={classroom}
                            />
                            <ClassEngagementRadar classroom={classroom} />
                            {/* View toggle */}
                            <div style={{ display: 'flex', gap: 6, marginBottom: 12, flexWrap: 'wrap' }}>
                                <button className="quick-action-btn" onClick={() => setCenterView('seating')} style={centerView === 'seating' ? { borderColor: 'var(--accent)', color: 'var(--accent)', background: 'var(--accent-glow)' } : {}}>🪑 座席表</button>
                                <button className="quick-action-btn" onClick={() => setCenterView('relationships')} style={centerView === 'relationships' ? { borderColor: 'var(--accent)', color: 'var(--accent)', background: 'var(--accent-glow)' } : {}}>🔗 関係性マップ</button>
                                <button className="quick-action-btn" onClick={() => setCenterView('sociogram')} style={centerView === 'sociogram' ? { borderColor: 'var(--accent)', color: 'var(--accent)', background: 'var(--accent-glow)' } : {}}>🕸️ ソシオグラム</button>
                                <button className="quick-action-btn" onClick={() => setCenterView('qu')} style={centerView === 'qu' ? { borderColor: 'var(--accent)', color: 'var(--accent)', background: 'var(--accent-glow)' } : {}}>📋 QUアセスメント</button>
                                <button className="quick-action-btn" onClick={() => setCenterView('progress')} style={centerView === 'progress' ? { borderColor: 'var(--accent)', color: 'var(--accent)', background: 'var(--accent-glow)' } : {}}>📈 推移グラフ</button>
                            </div>
                            {centerView === 'seating' && <SeatingChart students={classroom.students} onStudentClick={setSelectedStudent} />}
                            {centerView === 'relationships' && <RelationshipGraph students={classroom.students} relationships={classroom.relationships} isolatedStudentIds={classroom.isolatedStudentIds} />}
                            {centerView === 'sociogram' && <Sociogram students={classroom.students} relationships={classroom.relationships} isolatedStudentIds={classroom.isolatedStudentIds} />}
                            {centerView === 'qu' && <QUAssessment students={classroom.students} />}
                            {centerView === 'progress' && <ClassProgressChart monthHistory={classroom.monthHistory} />}
                        </>
                    )}

                    {isSimulated && (
                        <>
                            <ControlPanel
                                onStartSimulation={handleStartSimulation}
                                classroom={classroom!}
                            />
                            <ClassEngagementRadar classroom={classroom!} />
                            {/* 座席表・関係性マップ切替 */}
                            <div style={{ display: 'flex', gap: 6, marginBottom: 12, flexWrap: 'wrap' }}>
                                <button className="quick-action-btn" onClick={() => setCenterView('seating')} style={centerView === 'seating' ? { borderColor: 'var(--accent)', color: 'var(--accent)', background: 'var(--accent-glow)' } : {}}>🪑 座席表</button>
                                <button className="quick-action-btn" onClick={() => setCenterView('relationships')} style={centerView === 'relationships' ? { borderColor: 'var(--accent)', color: 'var(--accent)', background: 'var(--accent-glow)' } : {}}>🔗 関係性マップ</button>
                                <button className="quick-action-btn" onClick={() => setCenterView('sociogram')} style={centerView === 'sociogram' ? { borderColor: 'var(--accent)', color: 'var(--accent)', background: 'var(--accent-glow)' } : {}}>🕸️ ソシオグラム</button>
                                <button className="quick-action-btn" onClick={() => setCenterView('qu')} style={centerView === 'qu' ? { borderColor: 'var(--accent)', color: 'var(--accent)', background: 'var(--accent-glow)' } : {}}>📋 QUアセスメント</button>
                                <button className="quick-action-btn" onClick={() => setCenterView('progress')} style={centerView === 'progress' ? { borderColor: 'var(--accent)', color: 'var(--accent)', background: 'var(--accent-glow)' } : {}}>📈 推移グラフ</button>
                            </div>
                            {centerView === 'seating' && <SeatingChart students={classroom!.students} onStudentClick={setSelectedStudent} />}
                            {centerView === 'relationships' && <RelationshipGraph students={classroom!.students} relationships={classroom!.relationships} isolatedStudentIds={classroom!.isolatedStudentIds} />}
                            {centerView === 'sociogram' && <Sociogram students={classroom!.students} relationships={classroom!.relationships} isolatedStudentIds={classroom!.isolatedStudentIds} />}
                            {centerView === 'qu' && <QUAssessment students={classroom!.students} />}
                            {centerView === 'progress' && <ClassProgressChart monthHistory={classroom!.monthHistory} />}
                            <div style={{ marginTop: 16, paddingTop: 16, borderTop: '1px solid var(--border)' }}>
                                <EventTimeline
                                    events={events}
                                    students={classroom!.students}
                                    selectedEventId={selectedEventId}
                                    onSelectEvent={handleSelectEvent}
                                />
                            </div>
                            <div style={{ marginTop: 16, paddingTop: 16, borderTop: '1px solid var(--border)' }}>
                                <ClassVisionPanel classroom={classroom!} />
                            </div>
                            <div style={{ marginTop: 16, paddingTop: 16, borderTop: '1px solid var(--border)' }}>
                                <CustomTroublePanel />
                            </div>
                        </>
                    )}

                    {!classroom && (
                        <div className="empty-state">
                            <LayoutGrid size={48} style={{ opacity: 0.2, marginBottom: 16 }} />
                            <div className="empty-state-title">メインビュー</div>
                            <div className="empty-state-desc">
                                学級を生成すると、座席表が表示されます。シミュレーション開始後は、中央のタイムラインからイベントを選択すると詳細が表示されます。
                            </div>
                        </div>
                    )}
                </div>

                {/* ===== 右ペイン：詳細＆AI相談室 ===== */}
                <div className="pane pane-right">
                    <div className="pane-title-bar">
                        <MessageCircle size={14} />
                        詳細＆AI相談室
                    </div>

                    {classroom && (
                        <InterventionPanel
                            students={classroom.students}
                            onApplyIntervention={handleIntervention}
                            selectedEventId={selectedEventId}
                            selectedEventTitle={selectedEvent?.title}
                        />
                    )}

                    {classroom && (
                        <ReportGenerator classroom={classroom} />
                    )}

                    {classroom && isSimulated && (
                        <ParentEventPanel
                            classroom={classroom}
                            onSendClassMessage={handleSendClassMessage}
                        />
                    )}

                    {selectedEvent ? (
                        <>
                            <EventDetail
                                event={selectedEvent}
                                involvedStudents={involvedStudents}
                                onResolveEvent={handleResolveEvent}
                            />
                            <ChatUI
                                messages={chatMessages}
                                onSendMessage={handleSendMessage}
                                isActive={!!selectedEventId}
                                persona={aiPersona}
                                onPersonaChange={setAiPersona}
                                isLoading={isAILoading}
                                isRoleplayMode={isRoleplayMode}
                                onToggleRoleplay={setIsRoleplayMode}
                                canRoleplay={selectedEvent?.severity ? selectedEvent.severity >= 3 : false}
                                targetName={involvedStudents[0]?.name || '本人'}
                            />
                        </>
                    ) : classroom ? (
                        <ChatUI
                            messages={classChatMessages}
                            onSendMessage={handleSendClassMessage}
                            isActive={true}
                            title="学級相談室"
                            icon={<Users size={16} />}
                            persona={aiPersona}
                            onPersonaChange={setAiPersona}
                            isLoading={isAILoading}
                            quickActions={[
                                '席替えのコツは？',
                                '孤立しがちな生徒への対応は？',
                                'クラスの雰囲気を良くしたい',
                                'ルールを守らせるには？',
                            ]}
                        />
                    ) : (
                        <div className="empty-state">
                            <MessageCircle size={48} style={{ opacity: 0.2, marginBottom: 16 }} />
                            <div className="empty-state-title">イベントを選択してください</div>
                            <div className="empty-state-desc">
                                学級生成後はここで学級全体の相談ができます。シミュレーション開始後は、中央のタイムラインからイベントを選択すると詳細が表示されます。
                            </div>
                        </div>
                    )}
                </div>
            </div>

            {/* 生徒詳細ポップアップ */}
            {selectedStudent && classroom && (
                <StudentDetailPopup
                    student={selectedStudent}
                    allStudents={classroom.students}
                    relationships={classroom.relationships}
                    isolatedStudentIds={classroom.isolatedStudentIds}
                    onClose={() => setSelectedStudent(null)}
                />
            )}
        </div>
    );
}
