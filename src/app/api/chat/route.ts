import { NextResponse } from 'next/server';
import { GoogleGenerativeAI } from '@google/generative-ai';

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

            const genAI = new GoogleGenerativeAI(apiKey);
            const actualModelName = model && model.startsWith('gemini-') ? model : 'gemini-2.5-flash';
            const geminiModel = genAI.getGenerativeModel({ model: actualModelName }); // e.g. gemini-2.5-flash

            interface Message {
                role: string;
                content: string;
            }

            // Convert OpenAI/Ollama style messages to Gemini style
            const systemMessage = messages.find((m: Message) => m.role === 'system')?.content || '';
            const history = messages.filter((m: Message) => m.role !== 'system').map((m: Message) => ({
                role: m.role === 'ai' || m.role === 'assistant' ? 'model' : 'user',
                parts: [{ text: m.content }]
            }));

            // Extract the last message as the user prompt
            const userPrompt = history.pop()?.parts[0].text || '';

            // Using systemInstruction if supported, or prepending it to the chat history
            const chat = geminiModel.startChat({
                history: history,
                systemInstruction: systemMessage ? { role: 'system', parts: [{ text: systemMessage }] } : undefined,
                generationConfig: {
                    temperature: 0.3, // Lower temperature for more stable Japanese
                }
            });

            try {
                const result = await chat.sendMessage(userPrompt);
                const responseText = result.response.text();
                return NextResponse.json({ message: { role: 'assistant', content: responseText } });
            } catch (err: unknown) {
                if (err instanceof Error && err.message.includes('not found')) {
                    // Try to fetch available models to help with debugging
                    const listResponse = await fetch(`https://generativelanguage.googleapis.com/v1beta/models?key=${apiKey}`);
                    const listData = await listResponse.json();

                    type GenerativeModel = { name: string };
                    const availableModels = listData.models ? (listData.models as GenerativeModel[]).map((m: GenerativeModel) => m.name).join(', ') : 'unknown';
                    return NextResponse.json(
                        { error: `Model [${actualModelName}] is not available for your API key. Available models are: ${availableModels}` },
                        { status: 404 }
                    );
                }
                const errorMessage = err instanceof Error ? err.message : String(err);
                return NextResponse.json({ error: `Gemini API Error: ${errorMessage}` }, { status: 500 });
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
