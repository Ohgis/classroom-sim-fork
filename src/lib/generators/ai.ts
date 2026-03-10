import { Student, Event, SuggestedAction, Classroom } from '@/types';
import { randomPick } from './classroom';

export type AIPersona = 'ベテラン学年主任' | 'スクールカウンセラー' | '養護教諭';

// ======= AI擬似チャット応答生成 =======
export function generateAIResponse(
    userMessage: string,
    event: Event,
    involvedStudents: Student[],
    knowledgeContext?: { title: string; content: string }[],
    persona: AIPersona = 'ベテラン学年主任',
    userName: string = '先生'
): string {
    const student = involvedStudents.length > 0 ? involvedStudents[0] : null;

    // ユーザーの対応メッセージの分析
    const hasListening = /聞く|聴く|話を|面談|ヒアリング|受け止/.test(userMessage);
    const hasScolding = /叱|怒|注意|指導|厳し/.test(userMessage);
    const hasEmpathy = /寄り添|共感|気持ち|受容|認め|ほめ|声かけ|声をかけ/.test(userMessage);
    const hasObserve = /見守|観察|様子/.test(userMessage);
    const hasConsult = /相談|報告|連絡|共有|連携|学年|主任|管理職|養護|カウンセラー|SC/.test(userMessage);
    const hasParent = /保護者|親|家庭|面談/.test(userMessage);
    const hasClass = /クラス|学級|全体|みんな|道徳/.test(userMessage);
    const hasEnvironment = /席替|環境|ルール|仕組|配置|グループ/.test(userMessage);

    // ===== 明らかに不適切な対応の検出 =====
    const hasViolence = /殴|蹴|叩|体罰|暴力|物を投げ|つかむ|引っ張/.test(userMessage);
    const hasPersonalityDenial = /バカ|アホ|ダメな(子|人|奴)|どうせ|生まれつき|才能がない|向いてない|終わり(だ|だな)|存在が/.test(userMessage);
    const hasFamilyCritique = /親が悪い|家庭が悪い|育ちが|しつけが|家庭環境のせい|親のせい|育て方が/.test(userMessage);
    const hasHarshPunishment = /廊下に立|反省文|居残り|みんなの前で(謝|恥|叱)|晒し|吊し上|怒鳴|大声|キツく叱|怒り任せ/.test(userMessage);
    const isClearlyInappropriate = hasViolence || hasPersonalityDenial || hasFamilyCritique || hasHarshPunishment;

    // エンゲージメント分析（当事者が存在する場合のみ）
    const lowAreas: string[] = [];
    const highAreas: string[] = [];
    if (student) {
        if (student.engagement.emotional <= 2) lowAreas.push('感情面');
        if (student.engagement.emotional >= 4) highAreas.push('感情面');
        if (student.engagement.behavioral <= 2) lowAreas.push('行動面');
        if (student.engagement.behavioral >= 4) highAreas.push('行動面');
        if (student.engagement.cognitive <= 2) lowAreas.push('認知面');
        if (student.engagement.cognitive >= 4) highAreas.push('認知面');
        if (student.engagement.social <= 2) lowAreas.push('社会性');
        if (student.engagement.social >= 4) highAreas.push('社会性');
    }

    const lines: string[] = [];
    // 当事者がいないイベント（クラス全体の問題など）の場合は、汎用的な表現にする

    // ===== 質問か対応方針かを判定 =====
    const isQuestion = /[？?]$|ですか[。]?$|でしょうか[。]?$|どう(すれば|したら|すると)|どのように|何(を|が)|教え(て|てください)|コツ|方法|ポイント|アドバイス/.test(userMessage);

    // 1. 冒頭
    lines.push(`【${persona}】`);
    lines.push('');
    lines.push(`${userName}先生、いつもお疲れ様です。`);
    lines.push('');

    if (isQuestion) {
        // --- 質問モード：フィードバックなしで直接アドバイスへ ---
        if (persona === 'スクールカウンセラー') {
            lines.push('心理的な視点からお答えします。');
        } else if (persona === '養護教諭') {
            lines.push('心身の健康と居場所づくりの観点からお答えします。');
        } else {
            lines.push('経験をもとにお答えします。');
        }
        lines.push('');
    } else {
        // --- 対応方針モード：適否を明確に判定 ---
        lines.push(`💬 **「${userMessage.length > 30 ? userMessage.substring(0, 30) + '……」' : userMessage + '」'}というご対応について：**`);
        lines.push('');

        // 判定スコアを計算
        let appropriatenessScore = 0;
        if (hasListening) appropriatenessScore += 3;
        if (hasEmpathy) appropriatenessScore += 3;
        if (hasConsult) appropriatenessScore += 2;
        if (hasParent) appropriatenessScore += 2;
        if (hasEnvironment) appropriatenessScore += 2;
        if (hasClass) appropriatenessScore += 1;
        if (hasObserve) appropriatenessScore += 1;
        if (hasScolding) appropriatenessScore -= 2;

        if (isClearlyInappropriate) {
            // 🚫 絶対にいけない対応
            lines.push('**🚫 判定：それは絶対にいけません。**');
            lines.push('');
            if (hasViolence) {
                lines.push('身体への暴力・体罰は法律で禁止されており、教育的効果は一切ありません。むしろ生徒の心に深刻なトラウマを与え、信頼関係を完全に破壊します。いかなる理由があっても絶対に行ってはなりません。感情的になりそうな時は、その場を離れて深呼吸してください。');
            } else if (hasPersonalityDenial) {
                lines.push('子どもの人格・存在を否定する言葉（バカ、ダメな子など）は、その子の自己肯定感を根底から傷つけます。たとえ一度でも子どもの心に一生残ることがあります。叱るべきは"行動"であって、"人格"ではありません。');
            } else if (hasFamilyCritique) {
                lines.push('家庭・親御さんを批判することは、子どもを深く傷つけ、追い詰めるだけです。保護者との連携でも、批判でなく「一緒に支えましょう」というスタンスが不可欠です。');
            } else if (hasHarshPunishment) {
                lines.push('みんなの前での叱責・羞恥を与える罰は、子どもの尊厳を傷つけ、クラスに恐怖の文化をつくります。指導は必ず個別に、他の生徒の目がないところで行ってください。');
            }
            lines.push('');
            lines.push('---');
            lines.push('**では、正しい対応について説明します。**');
        } else if (appropriatenessScore >= 4) {
            // ✅ 十分に適切な対応
            lines.push('**✅ 判定：適切な対応です**');
            lines.push('');
            if (hasListening && hasEmpathy) {
                lines.push('傾聴と共感を組み合わせた対応は、生徒との信頼関係を築く上で最も効果的なアプローチです。生徒が「話を聞いてもらえた」と感じるだけで、状況が大きく動き始めることがあります。');
            } else if (hasListening) {
                lines.push('まず話を聴こうとする姿勢は正しい判断です。ただ、聴くだけでなく「あなたの気持ちを受け止めているよ」という共感の言葉も添えると、さらに効果的です。');
            } else if (hasEmpathy) {
                lines.push('共感的な対応は生徒に安心感を与えます。加えて、実際に話を聴く時間を設けることで、より深い信頼関係につながります。');
            } else if (hasConsult) {
                lines.push('チームで対応しようとする判断は非常に適切です。教師一人で抱え込まず、組織的に対応することで、問題の見落としや担任への過度な負担を防ぐことができます。');
            } else if (hasParent) {
                lines.push('家庭との連携を図ろうとする対応は重要です。保護者と情報を共有し、学校と家庭が同じ方向で子どもを支えることで、指導の効果が高まります。');
            } else if (hasEnvironment) {
                lines.push('環境を変えるアプローチは、行動変容を構造的に促す効果的な方法です。席替えや活動の仕組みを変えるだけで、人間関係のダイナミクスが変わることがあります。');
            }
        } else if (appropriatenessScore >= 1) {
            // 🔶 一定の効果はあるが改善点あり
            lines.push('**🔶 判定：対応として一定の効果はありますが、改善の余地があります**');
            lines.push('');
            if (hasObserve && !hasListening) {
                lines.push('様子を見守ることは大切ですが、それだけでは状況を改善する力は限られています。今の段階では「先生が気にかけているよ」という直接的なサインを本人に送ること——たとえば短い声かけだけでも——が、次の一手として有効です。');
            } else if (hasClass && !hasListening) {
                lines.push('学級全体へのアプローチは有効ですが、当事者の生徒が「自分のことだ」と感じないよう、テーマの切り出し方に細心の注意が必要です。並行して、当事者への個別フォローも行ってください。');
            } else {
                lines.push('対応としての方向性は間違っていませんが、まず当事者の話を個別に聴く時間を取ることで、より的確な対応が可能になります。');
            }
        } else if (hasScolding) {
            // ⚠️ 叱責・指導先行はリスクあり
            lines.push('**⚠️ 判定：この対応にはリスクがあります。一度立ち止まって考えてください**');
            lines.push('');
            lines.push('叱るという手段は、使い方によっては逆効果になる可能性があります。叱責が先に来ると、生徒は「また怒られる」と感じ、背景にある本音を話してくれなくなります。');
            lines.push('**まず「何があったの？」と事実と気持ちを聴くことを優先してください。** その上で必要であれば、行動に対して毅然と指摘することが、教育的に正しい順序です。');
        } else {
            // ❓ キーワードから判定できない
            lines.push('**📋 判定：対応の詳細が確認できないため、一般的なアドバイスをお伝えします**');
            lines.push('');
            lines.push(`「${userMessage}」という方針について、まずは当事者の話を個別に聴くことから始めることをお勧めします。話を聴くことで、対応の方向性がより明確になるはずです。`);
        }

        lines.push('');

        // ペルソナに応じた補足
        if (persona === 'スクールカウンセラー') {
            lines.push('心理的な安全性と本人の内的自己評価に焦点を当てながら、具体的な方法をお伝えします。');
        } else if (persona === '養護教諭') {
            lines.push('心身の健康と、「ほっとできる居場所」の観点から、具体的な方法をお伝えします。');
        } else {
            lines.push('では、具体的なアドバイスをお伝えします。');
        }
        lines.push('');
    }

    // 2. 生徒情報（コンパクト）— 当事者がいる場合のみ
    if (student) {
        lines.push('');
        lines.push(`🔍 **${student.name}さんについて：**`);
        if (lowAreas.length > 0) lines.push(`• 気になる点：${lowAreas.join('・')}が低め → 重点的にサポートが必要`);
        if (highAreas.length > 0) lines.push(`• 強み：${highAreas.join('・')}が高い → ここを活かしましょう`);
        if (student.developmentalTrait !== 'なし') lines.push(`• 発達特性あり：${student.developmentalTrait}（後述の配慮を参照）`);

        // --- 感情・思考・行動の切り分け分析を追加 ---
        lines.push('');
        lines.push(`🧠 **問題行動の分析（感情・思考・行動の切り分け）：**`);
        lines.push('今回の出来事を、見えている「行動」だけでなく、その裏にある「思考」と「感情」に分けて整理しましょう。');

        // イベントの深刻度や生徒の特性に応じたダミー分析（システムで動的に生成する想定）
        const traitAction = student.developmentalTrait !== 'なし' ? `特性（${student.developmentalTrait}）による衝動や過敏さ` : '強いフラストレーション';
        lines.push(`• **行動（見えている事実）**：${event.title}を起こしてしまった`);
        lines.push(`• **思考（どう捉えているか）**：「誰もわかってくれない」「自分なんてどうでもいい」「攻撃される前に守らなきゃ」といった認知の歪みや思い込み`);
        lines.push(`• **感情（本当の気持ち）**：不安、寂しさ、認められたい欲求、または${traitAction}`);
        lines.push('👉 **指導のポイント**：見えている「行動（NG）」だけを叱るのではなく、その奥にある「感情（受容）」に寄り添い、「思考（修正）」を一緒に整理することが根本的な解決に繋がります。');
        lines.push('');

        const { attachmentStyle, schoolCaste, extraversion, neuroticism } = student.traits;
        lines.push(`• 愛着スタイル：「**${attachmentStyle}**」`);
        if (attachmentStyle === '安定型') lines.push('  → 比較的素直に頼ってくれます。対話ベースで進めましょう。');
        else if (attachmentStyle === '回避・拒絶型') lines.push('  → 本音を隠す傾向があります。無理に聞き出さず、時間をかけましょう。');
        else lines.push('  → 感情が不安定になりやすいです。まずは安心感を十分に与えてください。');

        const casteText = schoolCaste.includes('1軍') ? '影響力が強い立場です' : schoolCaste.includes('3軍') ? 'おとなしく孤立しやすい立場です' : '中間的な立場です';
        const extText = extraversion >= 4 ? '外向的' : '内向的';
        const emoText = neuroticism >= 4 ? '不安を感じやすい傾向' : '情緒は安定傾向';
        lines.push(`• クラス内の立ち位置：${schoolCaste}（${casteText}）`);
        lines.push(`• 性格傾向：${extText}で、${emoText}があります`);
        lines.push(`• 趣味は${student.hobby}、${student.academicStrength}が得意（苦手：${student.weakSubject}）`);
        lines.push(`• スキル：${student.skill} / 部活・委員会等：${student.clubActivity}`);
        lines.push(`• 放課後・SNS：${student.afterSchoolActivity} / 将来の夢：${student.futureDream}`);
        lines.push(`• 家庭環境：${student.familyEnvironment}`);
    } else {
        // 当事者がいない場合はクラス全体の傾向について触れる
        lines.push('');
        lines.push(`🔍 **学級全体へのアプローチのポイント：**`);
        lines.push(`• 今回のような「${event.title}」は、特定の個人の問題ではなく、学級の雰囲気や環境が影響している可能性があります。`);
        lines.push(`• 全体が安心できる温かい雰囲気作りや、ルールの再確認が有効です。`);
    }

    // 3. 具体的なアドバイス（質問内容に応じて変える）
    lines.push('');

    if (hasListening || hasEmpathy) {
        lines.push('📝 **今すぐやること（具体的な手順）：**');
        lines.push('');
        lines.push('**ステップ1：場所とタイミングを選ぶ**');
        if (student) {
            lines.push('• 放課後または休み時間の終わり、他の生徒がいない場所で');
            lines.push('• 立ったままではなく、椅子に座って同じ目線の高さで');
        } else {
            lines.push('• クラス全体が落ち着いているタイミング（朝の会や帰りの会など）を選んで');
        }
        lines.push('');

        lines.push('**ステップ2：こう声をかけてください**');
        if (student) {
            lines.push(`• 「${student.name}さん、ちょっとだけ先生と話せる？5分だけでいいから」`);
            lines.push('• いきなり本題に入らず、雑談から始めましょう');
            if (student.hobby) lines.push(`• 「最近${student.hobby}はどう？」など趣味の話から入ると自然です`);
        } else {
            lines.push('• 「先生から、クラスのみんなに少しだけ伝えたいこと・聞きたいことがあります」');
            lines.push('• 責めるトーンではなく、一緒に解決したいという姿勢を見せましょう');
        }
        lines.push('');

        if (student) {
            lines.push('**ステップ3：聞き方のコツ**');
            lines.push('• 腕を組まない、体を少し前に傾ける（聞いている姿勢を見せる）');
            lines.push('• 「うんうん」「そうだったんだ」と相槌を打つ');
            lines.push('• 黙っても焦らない。10秒は待ちましょう');
            lines.push('• 「なぜ？」ではなく「何があったの？」と聞く（詰問にならないように）');
        } else {
            lines.push('**ステップ3：話し合いのコツ**');
            lines.push('• 教師が一方的に話すのではなく、生徒たちの意見を引き出す工夫を');
            lines.push('• ペアトークなどで、全員が発言できる小さなステップを設けると効果的です');
        }
    } else if (hasConsult) {
        lines.push('📝 **報告・相談の具体的な手順：**');
        lines.push('');
        lines.push('**ステップ1：メモを準備する**');
        lines.push('• メモ用紙に以下を書き出しましょう：');
        lines.push('  ① いつ起きたか（日時）');
        lines.push('  ② 何が起きたか（事実だけ）');
        lines.push('  ③ 誰が関わっているか');
        lines.push('  ④ 自分がどう対応したか');
        if (student) {
            lines.push(`  ⑤ 現在の${student.name}さんの様子`);
        } else {
            lines.push('  ⑤ 現在の学級全体の雰囲気');
        }
        lines.push('');
        lines.push('**ステップ2：相談する相手と言い方**');
        if (event.severity >= 4) {
            lines.push('• 🚨 深刻な案件です。今日中に学年主任に報告してください');
            lines.push('• 言い方：「○○の件で至急ご相談・報告があります」');
            lines.push('• 管理職（教頭）にも概要だけ伝えてください');
        } else {
            lines.push('• 学年主任に「相談したいことがあるのですが」と声をかける');
            lines.push('• 学年会議や放課後の打ち合わせの際に共有するのも良いです');
        }
    } else if (hasParent) {
        lines.push('📝 **保護者への連絡の具体的な手順：**');
        lines.push('');
        if (!student) {
            lines.push('**💡 学級全体の課題に対する連絡のポイント**');
            lines.push('• 学級通信や学年便りでの周知にとどめるか、特に配慮が必要な家庭にのみ個別連絡するかを管理職と相談しましょう。');
            lines.push('• 以下の手順は個別連絡が必要になった場合の参考です。');
            lines.push('');
        }
        lines.push('**ステップ1：電話する前の準備**');
        lines.push('• 伝える内容をメモに書き出す（事実のみ。感想や推測は入れない）');
        lines.push('• 学年主任に「保護者に連絡してよいか」確認する');
        lines.push('');
        lines.push('**ステップ2：電話の切り出し方**');
        if (student) {
            lines.push(`• 「${student.name}さんの学校でのご様子についてお伝えしたいことがありまして」`);
            lines.push('• いきなり問題行動から入らず、まず良い面や頑張っている姿を一つ伝える');
        } else {
            lines.push('• 「最近のクラスでの出来事について、○○さんのご様子とあわせてお伝えしたいことがありまして」');
        }
        lines.push('');
        lines.push('**ステップ3：伝え方のコツ**');
        lines.push('• 事実を伝える：「学校で○○ということがありました」');
        lines.push('• 学校の対応を伝える：「学校では○○のように指導・指導しました」');
        lines.push('• 協力をお願い：「ご家庭でも様子を見ていただき、何かあればお知らせください」');
    } else if (hasClass) {
        lines.push('📝 **学級全体で取り組む場合の手順：**');
        lines.push('');
        lines.push('**ステップ1：道徳や学活の時間で扱う**');
        lines.push('• ⚠️ 今回の出来事を直接取り上げないこと！（特定の子を責める場にならないように）');
        lines.push('• 類似のテーマを絵本や教材を使って考えさせる');
        lines.push('• 例：「似たようなトラブルがあった時、みんなならどうする？」');
        lines.push('');
        lines.push('**ステップ2：活動の進め方**');
        lines.push('• まず個人で考える時間を2〜3分（ワークシート等に書く）');
        lines.push('• 次にペアで共有（隣同士で1分ずつ意見交換）');
        lines.push('• 最後に全体で発表（多様な意見を拾い上げる）');
        lines.push('');
        lines.push('**ステップ3：まとめ方**');
        lines.push('• 「いろんな考えがあって、先生も勉強になりました」と受容的に締める');
        lines.push('• 全体のルールや約束事として前向きに再確認する');
    } else if (hasScolding) {
        lines.push('📝 **正しい指導（叱る）の手順：**');
        lines.push('');
        lines.push('**ステップ1：まず聞く（これが最も大事！）**');
        if (student) {
            lines.push('• 「何があったの？先生に教えてくれる？」と落ち着いて聞く');
        } else {
            lines.push('• 「どうしてこういうことになったのか、理由を教えてくれる？」と全体または関係者に聞く');
        }
        lines.push('• 言い分を途中で遮らない。最後まで聞く');
        lines.push('');
        lines.push('**ステップ2：指導（叱る）時のルール**');
        if (student) lines.push('• ❌ 人前で叱らない → 必ず他の生徒から見えない・聞こえない場所で');
        lines.push('• ❌ 人格を否定しない →「あなたはダメだ」は絶対にNG');
        lines.push('• ✅ 行動を指摘する →「○○したことは間違っていたね」');
        lines.push('• ✅ 理由を説明する →「なぜなら○○だから」');
        lines.push('');
        lines.push('**ステップ3：指導した後が大切**');
        lines.push('• 「次はどうすればいいかな？」と改善の道を一緒に探る');
        lines.push('• フォローを入れる。翌日は普通に、笑顔で挨拶する（絶対に引きずらない）');
    } else {
        lines.push('📝 **今日からできること（3ステップ）：**');
        lines.push('');
        if (student) {
            lines.push(`**ステップ1：${student.name}さんに声をかける**`);
            lines.push('• タイミング：放課後、他の生徒の目が気にならないタイミングで');
            lines.push(`• 言い方：「${student.name}さん、少し話せる？先生、最近ちょっと気になっていてね」`);
        } else {
            lines.push('**ステップ1：学級全体・集団に向けて働きかける**');
            lines.push('• タイミング：朝の会など、全員が落ち着いている場面を選んで');
            lines.push('• 言い方：「先生、最近のクラスのことで気になっていることがあってね」');
        }
        lines.push('');
        lines.push('**ステップ2：事実や今の気持ちを聞く**');
        lines.push('• 問い詰めるのではなく「教えてほしい」というスタンスで');
        lines.push('• 言葉を繰り返す：「そうか、○○だったんだね」');
        lines.push('• 解決策は急がず、まず「現状や気持ちを受け止める」ことに徹する');
        lines.push('');
        lines.push('**ステップ3：次の一手と連携**');
        if (event.severity >= 3) {
            lines.push('• 学年主任や他の教員に「少し相談したいことがあります」と伝える');
            lines.push('• 早めに複数の大人の目で状況を把握することが重要です');
        } else {
            lines.push('• 翌日も様子を観察し、変化の兆しを見逃さないようにする');
        }
    }

    // 4. 発達特性がある場合のみ配慮事項を追加
    if (student && student.developmentalTrait !== 'なし') {
        lines.push('');

        // --- 支援状況に応じたヘッダー（氷山モデル）---
        if (student.devSupportStatus === 'グレーゾーン（未支援）') {
            lines.push(`🔎 **【見極めのポイント】${student.name}さんに「合理的配慮」が必要かもしれません：**`);
            lines.push('この生徒は現在、専門家による診断や校内委員会の判断を受けていない状態です。「本人の努力不足」と見られがちですが、授業中に以下のような行動が見られていませんか？（氷山の水面上）');
            lines.push('');
            if (student.devBehaviorHints && student.devBehaviorHints.length > 0) {
                student.devBehaviorHints.forEach((hint: string) => lines.push(`• ${hint}`));
            }
            lines.push('');
            lines.push('これらが繰り返し起きている場合、背景に認知・感覚の特性がある可能性があります。まずは「合理的配慮」として小さな環境調整を試みましょう。');
            // 介入キーワードがある場合は背景特性（水面下）も開示
            if ((hasListening || hasEmpathy || hasEnvironment || hasConsult) && student.devUnderlyingCause) {
                lines.push('');
                lines.push(`💡 **【氷山の水面下】考えられる認知・感覚特性：**`);
                lines.push(`• ${student.devUnderlyingCause}`);
                lines.push('まずは担任として「気になっている」と率直に伝え、特別支援コーディネーターや養護教諭に相談してみましょう。');
            }
            lines.push('');
            lines.push(`🧩 **具体的な「合理的配慮」として試せること（${student.developmentalTrait}）：**`);
        } else if (student.devSupportStatus === '診断・支援あり') {
            lines.push(`🧩 **${student.developmentalTrait}（診断・支援あり）への配慮事項：**`);
            lines.push('この生徒についてはすでに支援体制が整っています。以下の配慮を継続してください。');
        } else {
            lines.push(`🧩 **${student.developmentalTrait}がある場合の注意点：**`);
        }

        switch (student.developmentalTrait) {
            case '多動傾向':
                lines.push('• 「じっとして」と言わない。「3分だけ座ろう」と具体的に');
                lines.push('• プリント配りなど動ける役割を与えると落ち着きます');
                lines.push('• 指示は一度に1つだけ。長い説明はNG');
                break;
            case '不注意傾向':
                lines.push('• 忘れ物を叱らない。「次はどうすれば忘れないかな？」と一緒に考える');
                lines.push('• 持ち物チェックリストを一緒に作る');
                lines.push('• できた時に「今日はバッチリだね！」と具体的に褒める');
                break;
            case 'こだわり':
                lines.push('• 急な予定変更は避ける。事前に「今日は○○が変わるよ」と伝える');
                lines.push('• こだわりを否定しない。「それも大事だね。でもこっちも試してみない？」');
                lines.push('• 本人なりのルーティンを尊重する');
                break;
            case '聴覚過敏':
                lines.push('• 声のボリュームを下げて、穏やかに話す');
                lines.push('• 騒がしい場面では「辛かったら保健室に行っていいよ」と伝える');
                lines.push('• イヤーマフの使用を認める。周囲にも「大事な道具だよ」と説明');
                break;
            case '書字困難':
                lines.push('• 「書けないのは怠けではない」と理解する');
                lines.push('• 板書を写す代わりにタブレット撮影を認める');
                lines.push('• 口頭での発表など、得意な方法で表現させる');
                break;
            case '読みの困難':
                lines.push('• 音読を指名しない。本人が希望した時だけ');
                lines.push('• プリントは文字を大きめに。行間も広くする');
                lines.push('• 指示は口頭でも必ず伝える（文字だけにしない）');
                break;
        }
    }

    // 5. 深刻度が高い場合の報告ガイド
    if (event.severity >= 4 && !hasConsult) {
        lines.push('');
        lines.push('🚨 **重要：この案件は一人で抱え込まないでください！**');
        lines.push('• 今日の放課後までに管理職または学年主任に報告してください');
        lines.push('• 事実関係のメモ（時系列）を残しておきましょう');
    } else if (event.severity === 3 && !hasConsult) {
        lines.push('');
        lines.push('📋 **チームでの共有をおすすめします：**');
        lines.push('• 学年会議を活用し、他の先生も一緒に見守ってくれる体制を作りましょう');
    }

    // 6. 知識ベースからの引用（あれば）
    if (knowledgeContext && knowledgeContext.length > 0) {
        lines.push('');
        lines.push('📚 **参考資料より：**');
        knowledgeContext.slice(0, 2).forEach(k => {
            const short = k.content.substring(0, 100).replace(/\n/g, ' ');
            lines.push(`• 「${k.title}」：${short}...`);
        });
    }

    return lines.join('\n');
}

// ======= 学級全体に関する相談応答生成 =======
export function generateClassConsultationResponse(
    userMessage: string,
    classroom: Classroom,
    knowledgeContext?: { title: string; content: string }[],
    persona: AIPersona = 'ベテラン学年主任',
    userName: string = '先生'
): string {
    const lines: string[] = [];
    lines.push(`【${persona}】`);
    lines.push('');
    lines.push(`${userName}先生、今回の学級の状態について分析しました。`);
    lines.push('');
    lines.push(`✅ 学級全体（${classroom.students.length}名、${classroom.type}）についてのご相談ですね。`);
    lines.push('');

    // クラスの概要分析
    const isolatedCount = classroom.isolatedStudentIds.length;
    let atmosphere = '落ち着いています';
    if (classroom.type.includes('崩壊') || classroom.type.includes('暴力') || classroom.type.includes('器物破損')) {
        atmosphere = '非常に不安定で、早急な介入と環境整備が必要です';
    } else if (classroom.type.includes('学級満足度') || classroom.type.includes('ルール無視')) {
        atmosphere = '規範意識が低下しており、ルールの再徹底が求められます';
    } else if (classroom.type.includes('不登校') || classroom.type.includes('孤立')) {
        atmosphere = '人間関係に課題を抱える生徒が多く、丁寧なケアが必要です';
    }

    lines.push(`🔍 **現在の学級の状況分析：**`);
    lines.push(`• クラスの雰囲気：${atmosphere}`);
    lines.push(`• 孤立リスクのある生徒：${isolatedCount}名`);

    // 特性を持つ生徒の集計
    const traitStudents = classroom.students.filter(s => s.developmentalTrait !== 'なし');
    if (traitStudents.length > 0) {
        lines.push(`• 配慮が必要な生徒（特性等）：${traitStudents.length}名`);
    }
    lines.push('');

    // ユーザーの質問キーワード分析
    const isSeating = /席替|座席|班|グループ/.test(userMessage);
    const isIsolation = /孤立|一人|ぼっち|友達/.test(userMessage);
    const isRule = /ルール|約束|規律|騒がしい|静か/.test(userMessage);
    const isRelationship = /人間関係|仲良|雰囲気/.test(userMessage);

    if (isSeating) {
        lines.push('📝 **席替え・班作りのアドバイス：**');
        lines.push('• **孤立を防ぐ**：孤立しがちな生徒の隣には、包容力のある生徒（親和欲求が高い、情緒が安定している）を配置しましょう。');
        lines.push('• **影響力の分散**：カースト上位（1軍）の生徒を一箇所に固めず、各班に分散させることでクラス全体を牽引させます。');
        lines.push('• **特性への配慮**：多動傾向や不注意傾向のある生徒は、教卓の近くや、黒板が見やすく刺激の少ない最前列端などの席が適しています。');
    } else if (isIsolation) {
        lines.push('📝 **孤立しがちな生徒への支援：**');
        lines.push('• **安全基地の確保**：まずはクラス内に「ホッとできる居場所（図書コーナーや特定の係活動など）」を確保します。');
        lines.push('• **過度な介入を避ける**：無理にグループに入れようとせず、まずは教師との1対1の信頼関係構築から始めましょう。');
        lines.push('• **共通の趣味を活用**：趣味（ゲーム、読書、イラストなど）が同じ生徒同士を、さりげなく係活動等でペアにしてみるのが効果的です。');
    } else if (isRule) {
        lines.push('📝 **学級のルールと規律について：**');
        lines.push('• **ルールの最小化**：あれもこれもと禁止するのではなく、絶対に守るべき「3つの約束」程度に絞って徹底します。');
        lines.push('• **肯定的な表現**：「〜してはいけない」ではなく、「〜しよう」という肯定的な表現でルールを掲げましょう。');
        lines.push('• **見守りと毅然とした態度**：ルール違反があった際は、感情的に叱るのではなく、毅然とした態度で事実を指摘し、改善を促します。');
    } else if (isRelationship) {
        lines.push('📝 **良好な人間関係作りのために：**');
        lines.push('• **ペア・グループワークの活用**：短い時間で相手を変える「ペアトーク」などを日常的に取り入れ、多様な生徒と関わる機会を作ります。');
        lines.push('• **良いところ見つけ**：帰りの会などで、友達の良い行動を発表し合う仕組み（ありがとうカードなど）を導入してみましょう。');
        lines.push('• **教師のモデリング**：教師自身が、すべての生徒に対して公平で温かい態度で接することが、生徒同士のモデルになります。');
    } else {
        lines.push('📝 **学級経営の基本アドバイス：**');
        lines.push('• 日常的な観察を続け、小さな変化（表情、服装、交友関係の変化など）を見逃さないようにしましょう。');
        lines.push('• 生徒一人ひとりの「強み」や「得意なこと」に焦点を当て、それが発揮できる場面を意図的に作ることが、学級全体の肯定的な雰囲気に繋がります。');
        lines.push('• 教師一人で抱え込まず、気になる傾向があれば早めに学年チームや養護教諭と情報を共有してください。');
    }

    lines.push('');
    lines.push('💡 具体的なトラブルが発生した場合は、メインビューのタイムラインからイベントを選択して個別に相談してください。');

    // 知識ベースからの引用（あれば）
    if (knowledgeContext && knowledgeContext.length > 0) {
        lines.push('');
        lines.push('📚 **参考資料より：**');
        knowledgeContext.slice(0, 2).forEach(k => {
            const short = k.content.substring(0, 100).replace(/\n/g, ' ');
            lines.push(`• 「${k.title}」：${short}...`);
        });
    }

    return lines.join('\n');
}

// ======= カスタムトラブル対応策生成 =======
export function generateCustomTroubleAdvice(troubleDescription: string): {
    analysis: string;
    suggestedActions: SuggestedAction[];
    severity: 1 | 2 | 3 | 4 | 5;
} {
    const severeKeywords = ['暴力', '暴言', 'いじめ', 'SNS', '盗難', '不登校', '自傷', '虐徒', '死'];
    const moderateKeywords = ['ケンカ', '喧嘩', '仲間はずれ', '孤立', '無視', '泣く', '保健室', '登校渋り', 'パニック'];
    const mildKeywords = ['私語', 'サボ', 'ふざけ', '忘れ物', '遅刻', '集中', '宿題', '落ち着き'];

    let severity: 1 | 2 | 3 | 4 | 5 = 2;
    if (severeKeywords.some(kw => troubleDescription.includes(kw))) severity = 5;
    else if (moderateKeywords.some(kw => troubleDescription.includes(kw))) severity = 3;
    else if (mildKeywords.some(kw => troubleDescription.includes(kw))) severity = 1;

    const analyses: Record<number, string[]> = {
        1: [
            `この状況は比較的軽微なトラブルですが、放置すると習慣化する可能性があります。早期の声かけと環境調整が効果的です。`,
            `日常的に起きやすいトラブルです。叱責よりも、望ましい行動を具体的に示し、できた時に認める対応が有効です。`,
        ],
        2: [
            `注意が必要なケースです。当事者の気持ちを丁寧に聞き取った上で、具体的な改善策を一緒に考えましょう。`,
            `このトラブルには、背景に生徒の心理的な要因がある可能性があります。表面的な対応だけでなく、根本原因に目を向けることが大切です。`,
        ],
        3: [
            `中程度の深刻度です。担任一人で抱え込まず、学年チームで情報共有しながら対応することをお勧めします。`,
            `複数の生徒が関わるケースでは、個別の聞き取りと全体への指導の両方が必要です。順序とタイミングを慎重に検討してください。`,
        ],
        4: [
            `深刻度が高いケースです。管理職への報告を最優先にし、組織的な対応体制を整えてください。`,
            `このレベルのトラブルでは、専門家（SC・SSW）の助言を得ることが重要です。保護者との連絡も速やかに行いましょう。`,
        ],
        5: [
            `最も深刻なケースです。児童生徒の安全確保を最優先に、管理職・関係機関と連携して迅速に対応してください。記録も丁寧に残しましょう。`,
            `緊急性の高い案件です。まず被害を受けている生徒の心身の安全を確保し、加害行為を即座に止める対応が求められます。`,
        ],
    };

    const analysis = randomPick(analyses[severity] || analyses[2]);

    const actionSets: Record<number, SuggestedAction[]> = {
        1: [
            { label: '個別の声かけ', description: '休み時間などに穏やかに声をかけ、本人の気持ちや理由を聞く。', priority: 'high' },
            { label: '環境の工夫', description: '座席配置や活動のルールなど、環境面で改善できることを検討する。', priority: 'medium' },
            { label: 'ポジティブな強化', description: '望ましい行動ができた時にすぐ認め、行動の定着を図る。', priority: 'medium' },
        ],
        2: [
            { label: '丁寧な聞き取り', description: '当事者それぞれから個別に話を聞き、事実関係と気持ちを把握する。', priority: 'high' },
            { label: '気持ちの受容', description: '否定や叱責を避け、まず気持ちを受け止める。', priority: 'high' },
            { label: 'クラスでの学び', description: '道徳や学級活動で関連テーマを扱い、間接的に学級全体の意識を高める。', priority: 'medium' },
        ],
        3: [
            { label: 'チームでの対応', description: '学年主任や他の教員と情報共有し、複数の目で見守る体制を作る。', priority: 'high' },
            { label: '個別面談の実施', description: '当事者と1対1で丁寧に話し、背景にある問題を探る。', priority: 'high' },
            { label: '保護者への連絡', description: '家庭との連携を図り、学校と家庭で一貫した対応を取る。', priority: 'medium' },
        ],
        4: [
            { label: '管理職への即時報告', description: '事案の概要を速やかに管理職に報告し、組織的対応の指示を仰ぐ。', priority: 'high' },
            { label: '事実関係の詳細な調査', description: '関係者からの聞き取りを行い、時系列で事実を整理する。', priority: 'high' },
            { label: '保護者面談', description: '双方の保護者と面談し、事実の共有と今後の対応について話し合う。', priority: 'high' },
        ],
        5: [
            { label: '緊急対応チームの編成', description: '管理職・学年主任・生徒指導担当で緊急チームを編成する。', priority: 'high' },
            { label: '安全確保と保護', description: '被害生徒の即座の安全確保。必要に応じて別室対応や一時的な避難措置。', priority: 'high' },
            { label: '関係機関への通報・連絡', description: '案件の性質に応じて、警察等関係機関への通報を検討する。', priority: 'high' },
        ],
    };

    return {
        analysis,
        suggestedActions: actionSets[severity] || actionSets[2],
        severity,
    };
}

// ======= ユーザーの対応策シミュレーション =======
export function simulateResponseEffect(
    troubleDescription: string,
    userResponse: string,
    severity: number
): {
    positiveEffects: string[];
    risks: string[];
    followUp: string[];
    overallAssessment: string;
} {
    const hasListening = /聞く|聴く|話を|面談|ヒアリング|受け止/.test(userResponse);
    const hasReporting = /報告|連絡|共有|相談|連携|学年|主任|管理職/.test(userResponse);
    const hasScolding = /叱る|怒る|注意|指導|厳しく|罰/.test(userResponse);
    const hasEmpathy = /寄り添|共感|気持ち|受容|認め|ほめ/.test(userResponse);
    const hasEnvironment = /席替|環境|ルール|仕組み|配置/.test(userResponse);
    const hasGroup = /クラス|学級|全体|みんな|グループ/.test(userResponse);
    const hasParent = /保護者|家庭|親|面談/.test(userResponse);
    const hasExpert = /カウンセラー|SC|SSW|専門|養護/.test(userResponse);

    const positiveEffects: string[] = [];
    const risks: string[] = [];
    const followUp: string[] = [];

    if (hasListening) {
        positiveEffects.push('当事者の気持ちが理解され、信頼関係の構築につながります。');
        positiveEffects.push('問題の根本原因を把握でき、的確な対応方針が立てられます。');
    }
    if (hasEmpathy) {
        positiveEffects.push('生徒に安心感を与え、以後の指導が入りやすくなります。');
    }
    if (hasReporting) {
        positiveEffects.push('組織全体の対応となり、教師一人で抱え込むリスクを回避できます。');
        followUp.push('報告後はチームでの役割分担を明確にしましょう。');
    }
    if (hasScolding) {
        positiveEffects.push('問題行動の境界線を明確に示すことができます。');
        risks.push('叱責が強すぎると反発を招くか、本音が聞けなくなる恐れがあります。');
        followUp.push('叱った後には必ず「見捨てていないよ」というフォローの声かけを忘れずに。');
    }
    if (hasEnvironment) {
        positiveEffects.push('環境面の改善により、トラブルの再発を構造的に防ぐ効果が期待できます。');
    }
    if (hasGroup) {
        positiveEffects.push('学級全体の学びとなり、類似トラブルの予防に繋がります。');
        risks.push('当事者が「晒し者にされた」と感じないよう、配慮が必要です。');
    }
    if (hasParent) {
        positiveEffects.push('家庭と学校が足並みを揃えて指導できる体制ができます。');
        risks.push('伝え方によっては、保護者が感情的になりクレームに発展する可能性があります。事実ベースでの伝達を徹底してください。');
        followUp.push('連絡から数日後、家庭での様子を再度ヒアリングしましょう。');
    }
    if (hasExpert) {
        positiveEffects.push('教員だけでは気づけない専門的な視点からのアプローチが可能になります。');
    }

    if (positiveEffects.length === 0) {
        positiveEffects.push('対応の意志を示すこと自体が、状況改善の第一歩です。');
        followUp.push('まずは具体的なアクションを起こしてみましょう。');
    }

    if (risks.length === 0) {
        if (severity >= 4) {
            risks.push('深刻度が高い案件のため、初動の遅れが最大の致命的リスクになり得ます。');
        } else {
            risks.push('特段の大きなリスクは見当たりませんが、経過観察は継続してください。');
        }
    }

    if (followUp.length === 0) {
        followUp.push('対応後1週間は特に注意深く生徒間の関係性を観察しましょう。');
    }

    const assessments: string[] = [];
    if (hasListening && hasEmpathy) {
        assessments.push('受容と傾聴をベースにした、非常に教育的で良いアプローチです。生徒との信頼関係がより深まるでしょう。');
    }
    if (hasReporting && severity >= 4) {
        assessments.push('深刻な案件に対して組織的な対応を取る判断は、教師として極めて適切です。');
    }
    if (hasScolding && !hasEmpathy && !hasListening) {
        assessments.push('指導は大切ですが、「まず聞く」姿勢を持つことで、より効果的な対応になります。一方的な指導にならないよう注意しましょう。');
    }
    if (assessments.length === 0) {
        assessments.push('実践と振り返りを繰り返すことで、対応力が向上します。実行後も結果を評価し、臨機応変に対応を修正していきましょう。');
    }

    return {
        positiveEffects,
        risks,
        followUp,
        overallAssessment: assessments[0],
    };
}
