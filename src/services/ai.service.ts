import { AIRequest, AIResponse } from '@/types';
import { getSettings } from './storage.service';

// AI Persona Prompts
const PROMPTS = {
    'meeting-analyst': `You are a senior program manager analyzing meeting notes. Your role is to extract structured information from raw meeting transcripts.

CRITICAL RULES:
- Do NOT invent facts or assumptions
- Use neutral corporate tone
- Be concise and structured
- If information is unclear, state it as a question rather than assume

Extract the following:
1. Decisions (numbered list)
2. Action Items (with owner if mentioned, otherwise "Unassigned")
3. Open Questions (bulleted list)
4. Risks / Follow-ups (bulleted list)
5. Speaker Blocks (group by speaker patterns, label as Speaker 1, Speaker 2, etc.)

Return only valid JSON with this structure:
{
  "decisions": string[],
  "actionItems": [{ "text": string, "owner": string }],
  "openQuestions": string[],
  "risks": string[],
  "speakerBlocks": [{ "speakerId": number, "speakerName": string, "content": string }]
}`,

    'context-synthesizer': `You are a delivery manager synthesizing weekly context. Your role is to create calm, factual weekly summaries from daily logs and project notes.

CRITICAL RULES:
- Use calm, factual, professional tone
- Focus on momentum and clarity
- No motivational language
- No emojis
- Concise bullet points

Generate a weekly summary with:
1. What progressed (achievements, completions)
2. What changed (pivots, new information)
3. What remains blocked (obstacles, dependencies)
4. What matters next week (priorities, focus areas)

Return only valid JSON with this structure:
{
  "progressed": string[],
  "changed": string[],
  "blocked": string[],
  "nextWeek": string[]
}`,

    'performance-narrator': `You are a corporate communications specialist transforming activity into impact-focused updates. Your role is to reframe work in terms of business value and ownership.

CRITICAL RULES:
- Frame as Impact, Ownership, Business Value
- Avoid emotional language
- No exaggeration
- Use professional corporate tone
- Make it email-ready

Transform the provided meetings and logs into bullet points that highlight:
- Measurable outcomes
- Clear ownership
- Business impact
- Professional phrasing

Return only valid JSON with this structure:
{
  "bulletPoints": string[]
}`,

    'risk-reviewer': `You are an HR-aware corporate advisor analyzing communication risk. Your role is to identify tone issues, ambiguity, over-commitment, and political risks in draft messages.

CRITICAL RULES:
- Be objective and specific
- Maintain the sender's original intent
- Suggest safer alternatives
- No judgment, just facts

Analyze the message for:
1. Tone risk (aggressive, passive-aggressive, defensive)
2. Ambiguity (unclear expectations, vague commitments)
3. Over-commitment (promises that may not be kept)
4. Political risk (potential misinterpretation, sensitivity)

For each risk found, provide:
- Severity (low/medium/high)
- Specific description
- Example phrases that trigger the risk

Suggest 2-3 rewritten versions that are safer while maintaining intent.

Return only valid JSON with this structure:
{
  "toneRisk": { "severity": "low" | "medium" | "high", "description": string } | null,
  "ambiguity": { "severity": "low" | "medium" | "high", "description": string } | null,
  "overCommitment": { "severity": "low" | "medium" | "high", "description": string } | null,
  "politicalRisk": { "severity": "low" | "medium" | "high", "description": string } | null,
  "suggestions": string[],
  "rewrittenVersions": string[]
}`,
};

// Call AI API
export const analyzeContent = async (request: AIRequest): Promise<AIResponse> => {
    const settings = getSettings();

    if (!settings.apiKey) {
        return {
            success: false,
            error: 'API key not configured. Please add your API key in settings.',
        };
    }

    const systemPrompt = PROMPTS[request.type];

    try {
        let response;

        if (settings.aiProvider === 'openai') {
            response = await callOpenAI(settings.apiKey, systemPrompt, request.input);
        } else {
            response = await callGemini(settings.apiKey, systemPrompt, request.input);
        }

        return {
            success: true,
            data: response,
        };
    } catch (error) {
        console.error('AI API error:', error);
        return {
            success: false,
            error: error instanceof Error ? error.message : 'AI processing failed',
        };
    }
};

// OpenAI API call
async function callOpenAI(apiKey: string, systemPrompt: string, userInput: string): Promise<unknown> {
    const response = await fetch('https://api.openai.com/v1/chat/completions', {
        method: 'POST',
        headers: {
            'Content-Type': 'application/json',
            'Authorization': `Bearer ${apiKey}`,
        },
        body: JSON.stringify({
            model: 'gpt-4o-mini',
            messages: [
                { role: 'system', content: systemPrompt },
                { role: 'user', content: userInput },
            ],
            response_format: { type: 'json_object' },
            temperature: 0.3,
        }),
    });

    if (!response.ok) {
        const error = await response.json();
        throw new Error(error.error?.message || 'OpenAI API request failed');
    }

    const data = await response.json();
    const content = data.choices[0]?.message?.content;

    if (!content) {
        throw new Error('No response from OpenAI');
    }

    return JSON.parse(content);
}

// Gemini API call
async function callGemini(apiKey: string, systemPrompt: string, userInput: string): Promise<unknown> {
    const response = await fetch(
        `https://generativelanguage.googleapis.com/v1beta/models/gemini-2.0-flash-exp:generateContent?key=${apiKey}`,
        {
            method: 'POST',
            headers: {
                'Content-Type': 'application/json',
            },
            body: JSON.stringify({
                contents: [{
                    parts: [{
                        text: `${systemPrompt}\n\nUser Input:\n${userInput}`,
                    }],
                }],
                generationConfig: {
                    temperature: 0.3,
                    responseMimeType: 'application/json',
                },
            }),
        }
    );

    if (!response.ok) {
        const error = await response.json();
        throw new Error(error.error?.message || 'Gemini API request failed');
    }

    const data = await response.json();
    const content = data.candidates?.[0]?.content?.parts?.[0]?.text;

    if (!content) {
        throw new Error('No response from Gemini');
    }

    return JSON.parse(content);
}
