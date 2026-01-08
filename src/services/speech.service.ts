// Type declarations for Web Speech API
type SpeechRecognitionType = {
    new(): any;
    prototype: any;
};

// Check if browser supports Web Speech API
export const isSpeechRecognitionSupported = (): boolean => {
    return 'webkitSpeechRecognition' in window || 'SpeechRecognition' in window;
};

// Get SpeechRecognition constructor
const getSpeechRecognition = (): SpeechRecognitionType | null => {
    if ('webkitSpeechRecognition' in window) {
        return (window as any).webkitSpeechRecognition;
    }
    if ('SpeechRecognition' in window) {
        return (window as any).SpeechRecognition;
    }
    return null;
};

export interface SpeechServiceCallbacks {
    onResult: (transcript: string) => void;
    onError?: (error: string) => void;
    onEnd?: () => void;
}

export class SpeechService {
    private recognition: any | null = null;
    private isRecording = false;

    constructor() {
        const SpeechRecognitionClass = getSpeechRecognition();
        if (SpeechRecognitionClass) {
            this.recognition = new SpeechRecognitionClass();
            this.recognition.continuous = true;
            this.recognition.interimResults = true;
            this.recognition.lang = 'en-US';
        }
    }

    start(callbacks: SpeechServiceCallbacks): void {
        if (!this.recognition) {
            callbacks.onError?.('Speech recognition not supported in this browser');
            return;
        }

        if (this.isRecording) {
            return;
        }

        this.recognition.onresult = (event: any) => {
            const transcript = Array.from(event.results as any[])
                .map((result: any) => result[0])
                .map((result: any) => result.transcript)
                .join(' ');

            callbacks.onResult(transcript);
        };

        this.recognition.onerror = (event: any) => {
            callbacks.onError?.(event.error);
        };

        this.recognition.onend = () => {
            this.isRecording = false;
            callbacks.onEnd?.();
        };

        try {
            this.recognition.start();
            this.isRecording = true;
        } catch (error) {
            callbacks.onError?.('Failed to start speech recognition');
        }
    }

    stop(): void {
        if (this.recognition && this.isRecording) {
            this.recognition.stop();
            this.isRecording = false;
        }
    }

    isCurrentlyRecording(): boolean {
        return this.isRecording;
    }
}

// Singleton instance
export const speechService = new SpeechService();
