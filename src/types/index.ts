// Meeting Types
export interface Meeting {
    id: string;
    title: string;
    agenda?: string;
    stakeholders?: string[];
    rawNotes: string;
    processedOutput?: MeetingOutput;
    timestamp: number;
    createdAt: string;
}

export interface MeetingOutput {
    decisions: string[];
    actionItems: ActionItem[];
    openQuestions: string[];
    risks: string[];
    speakerBlocks: SpeakerBlock[];
}

export interface ActionItem {
    text: string;
    owner: string; // "Unassigned" if not inferred
}

export interface SpeakerBlock {
    speakerId: number;
    speakerName: string; // "Speaker 1", "Speaker 2", etc. - editable
    content: string;
}

// Context Vault Types
export interface DailyLog {
    id: string;
    date: string; // ISO date string
    content: string;
    projectTags?: string[];
    timestamp: number;
}

export interface WeeklySummary {
    id: string;
    weekOf: string; // ISO date string of Monday
    progressed: string[];
    changed: string[];
    blocked: string[];
    nextWeek: string[];
    timestamp: number;
}

// Proof of Work Types
export interface StatusUpdate {
    id: string;
    content: string;
    generatedFrom: {
        meetingIds: string[];
        logIds: string[];
    };
    resumeSafe?: boolean;
    timestamp: number;
}

// Message Risk Guard Types
export interface RiskAnalysis {
    originalMessage: string;
    toneRisk: RiskFlag | null;
    ambiguity: RiskFlag | null;
    overCommitment: RiskFlag | null;
    politicalRisk: RiskFlag | null;
    suggestions: string[];
    rewrittenVersions: string[];
    timestamp: number;
}

export interface RiskFlag {
    severity: 'low' | 'medium' | 'high';
    description: string;
    examples?: string[];
}

// AI Service Types
export type AIPersonaType =
    | 'meeting-analyst'
    | 'context-synthesizer'
    | 'performance-narrator'
    | 'risk-reviewer';

export interface AIRequest {
    type: AIPersonaType;
    input: string;
    context?: Record<string, unknown>;
}

export interface AIResponse {
    success: boolean;
    data?: unknown;
    error?: string;
}

// Storage Types
export interface AppData {
    meetings: Meeting[];
    dailyLogs: DailyLog[];
    weeklySummaries: WeeklySummary[];
    statusUpdates: StatusUpdate[];
    riskAnalyses: RiskAnalysis[];
    settings: AppSettings;
}

export interface AppSettings {
    aiProvider: 'openai' | 'gemini';
    apiKey?: string;
    defaultModel?: string;
}
