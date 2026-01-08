/// <reference lib="dom" />

// Web Speech API type declarations
declare global {
    interface Window {
        webkitSpeechRecognition: typeof SpeechRecognition;
        SpeechRecognition: typeof SpeechRecognition;
    }

    interface SpeechRecognitionResultList extends Array<SpeechRecognitionResult> {
        readonly length: number;
    }
}

export { };
