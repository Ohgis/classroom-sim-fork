import { NextResponse } from 'next/server';

export const maxDuration = 60; // 60 seconds (Hobby max)

export async function POST(req: Request) {
    try {
        const body = await req.json();
        const { messages, model, endpoint, provider = 'ollama' } = body;

        if (!messages || !model) {
            return NextResponse.json({ error: 'Missing required parameters' }, { status: 400 });
        }

        if (provider === 'gemini') {
            const apiKey = process.env.GEMINI_API_KEY;
            if (!apiKey) {
                return NextResponse.json({ error: 'GEMINI_API_KEY is not set on the server.' }, { status: 500 });
            }

            const actualModelName = model && model.startsWith('gemini-') ? model : 'gemini-2.5-flash';

            interface Message {
                role: string;
                content: string;
            }

            const systemMessage = messages.find((m: Message) => m.role === 'system')?.content || '';
            const history = messages.filter((m: Message) => m.role !== 'system').map((m: Message) => ({
                role: m.role === 'ai' || m.role === 'assistant' ? 'model' : 'user',
                parts: [{ text: m.content }]
            }));

            // Construct the raw request body for Gemini API
            interface GeminiRequest {
                contents: { role: string; parts: { text: string }[] }[];
                generationConfig: { temperature: number };
                systemInstruction?: { role: string; parts: { text: string }[] };
            }

            const requestBody: GeminiRequest = {
                contents: history,
                generationConfig: {
                    temperature: 0.3
                }
            };

            if (systemMessage) {
                requestBody.systemInstruction = {
                    role: 'system',
                    parts: [{ text: systemMessage }]
                };
            }

            try {
                const url = `https://generativelanguage.googleapis.com/v1beta/models/${actualModelName}:generateContent?key=${apiKey}`;

                const response = await fetch(url, {
                    method: 'POST',
                    headers: {
                        'Content-Type': 'application/json',
                    },
                    body: JSON.stringify(requestBody),
                });

                if (!response.ok) {
                    const errorText = await response.text();

                    if (response.status === 404) {
                        // Try to fetch available models to help with debugging
                        const listResponse = await fetch(`https://generativelanguage.googleapis.com/v1beta/models?key=${apiKey}`);
                        const listData = await listResponse.json();
                        type GenerativeModel = { name: string };
                        const availableModels = listData.models ? (listData.models as GenerativeModel[]).map((m: GenerativeModel) => m.name).join(', ') : 'unknown';
                        return NextResponse.json(
                            { error: `Model [${actualModelName}] is not available. Available models are: ${availableModels}` },
                            { status: 404 }
                        );
                    }

                    throw new Error(`Gemini API responded with status ${response.status}: ${errorText}`);
                }

                const data = await response.json();
                const responseText = data.candidates?.[0]?.content?.parts?.[0]?.text || '';

                if (!responseText) {
                    throw new Error("Empty response from Gemini API");
                }

                return NextResponse.json({ message: { role: 'assistant', content: responseText } });

            } catch (err: unknown) {
                const errorMessage = err instanceof Error ? err.message : String(err);
                return NextResponse.json({ error: `Gemini Fetch Error: ${errorMessage}` }, { status: 500 });
            }

        } else {
            // Default to Ollama
            if (!endpoint) {
                return NextResponse.json({ error: 'Missing endpoint for Ollama' }, { status: 400 });
            }

            const baseUrl = endpoint.endsWith('/') ? endpoint.slice(0, -1) : endpoint;

            const response = await fetch(`${baseUrl}/api/chat`, {
                method: 'POST',
                headers: {
                    'Content-Type': 'application/json',
                },
                body: JSON.stringify({
                    model: model,
                    messages: messages,
                    stream: false,
                    options: {
                        temperature: 0.3,
                    }
                }),
            });

            if (!response.ok) {
                const errorText = await response.text();
                throw new Error(`Ollama API error: ${response.status} ${errorText}`);
            }

            const data = await response.json();
            return NextResponse.json({ message: data.message });
        }

    } catch (error: unknown) {
        console.error('Error proxying to AI provider:', error);
        return NextResponse.json(
            { error: error instanceof Error ? error.message : 'Failed to communicate with AI provider' },
            { status: 500 }
        );
    }
}
