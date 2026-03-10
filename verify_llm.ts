import { generateAIResponse } from './src/lib/generators/ai';
import { buildSystemPrompt } from './src/lib/generators/prompt';
import { Student, Event, Classroom } from './src/types';

async function runComparison() {
    console.log("=== ローカルLLM 性能比較テスト ===\\n");

    const student: Student = {
        id: 's1',
        name: '山田 太郎',
        gradeLabel: '小4',
        academicStrength: '算数',
        weakSubject: '国語',
        skill: '足が速い',
        hobby: 'ゲーム',
        afterSchoolActivity: '学童',
        familyEnvironment: '両親共働き',
        clubActivity: 'なし',
        futureDream: 'サッカー選手',
        developmentalTrait: '多動・衝動性あり',
        devSupportStatus: 'グレーゾーン（未支援）',
        devBehaviorHints: ['45分の授業のうち15分ほどで集中が切れ、席を立とうとする', '指示を聞いている途中で行動を始めてしまう'],
        devUnderlyingCause: '実行機能の弱さ（行動抑制・注意制御）と感覚刺激への過反応が背景にある可能性',
        devRippleResistance: 0.35,
        attendanceStatus: '通常',
        engagement: { emotional: 2, behavioral: 1, cognitive: 2, social: 2 },
        traits: {
            openness: 3, conscientiousness: 2, extraversion: 4, agreeableness: 3, neuroticism: 4,
            attachmentStyle: '不安・とらわれ型', schoolCaste: '2軍（中間層）', fixedRelationshipDesire: 4, innerSharingDesire: 3
        }
    };

    const event: Event = {
        id: 'e1',
        title: '授業中の離席',
        description: '山田さんが授業中に突然立ち上がり、大声を出して教室を出て行こうとしました。',
        severity: 4,
        involvedStudentIds: ['s1'],
        isResolved: false,
        suggestedActions: []
    };

    const classroom: Classroom = {
        id: 'c1',
        schoolType: '小学校',
        grade: 4,
        type: '荒れ始めの学級',
        studentCount: 30,
        students: [student],
        relationships: [],
        isolatedStudentIds: [],
        currentMonth: 5,
        monthHistory: []
    };

    const userMessage = "大声を出して出て行こうとした山田さんをどう指導すればいいでしょうか？";
    const persona = 'ベテラン学年主任';

    console.log("【状況設定】");
    console.log(`生徒: ${student.name} (${student.developmentalTrait})`);
    console.log(`イベント: ${event.title} - ${event.description}`);
    console.log(`ユーザーからの質問: "${userMessage}"`);
    console.log("\\n------------------------------------------------------------\\n");

    // 1. 従来の内蔵ルールベースの回答
    console.log("【従来のルールベースAI (Built-in) の回答】");
    const builtinResponse = generateAIResponse(userMessage, event, [student], undefined, persona);
    console.log(builtinResponse);
    console.log("\\n------------------------------------------------------------\\n");

    // 2. ローカルLLM (Ollama) の回答
    console.log("【ローカルLLM (Ollama - llama3) の回答】");
    const systemPrompt = buildSystemPrompt(persona as any, '担任', classroom, event, [student], undefined);

    try {
        const response = await fetch('http://localhost:11434/api/chat', {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({
                model: 'llama3',
                messages: [
                    { role: 'system', content: systemPrompt },
                    { role: 'user', content: userMessage }
                ],
                stream: false,
            })
        });

        if (!response.ok) {
            throw new Error(`Ollama error: ${response.status}`);
        }

        const data = await response.json();
        const llmResponse = data.message.content;
        console.log("【システムプロンプト】\\n" + systemPrompt + "\\n\\n【LLMの回答】\\n");
        console.log(llmResponse);

    } catch (e: any) {
        console.error("ローカルLLMの呼び出しに失敗しました:", e.message);
    }
}

runComparison();
