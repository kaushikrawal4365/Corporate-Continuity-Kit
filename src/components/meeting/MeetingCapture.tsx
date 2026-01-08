import React, { useState, useEffect, useRef } from 'react';
import { Mic, MicOff } from 'lucide-react';
import { Button } from '@/components/ui/Button';
import { Card } from '@/components/ui/Card';
import { LoadingSpinner } from '@/components/ui/LoadingSpinner';
import { speechService, isSpeechRecognitionSupported } from '@/services/speech.service';
import { analyzeContent } from '@/services/ai.service';
import { MeetingOutput } from './MeetingOutput';
import type { Meeting, MeetingOutput as MeetingOutputType } from '@/types';

interface MeetingCaptureProps {
    title: string;
    agenda?: string;
    stakeholders?: string[];
    onMeetingCreated: (meeting: Meeting) => void;
    onCancel: () => void;
}

export const MeetingCapture: React.FC<MeetingCaptureProps> = ({
    title,
    agenda,
    stakeholders,
    onMeetingCreated,
    onCancel,
}) => {
    const [rawNotes, setRawNotes] = useState('');
    const [isRecording, setIsRecording] = useState(false);
    const [isProcessing, setIsProcessing] = useState(false);
    const [processedOutput, setProcessedOutput] = useState<MeetingOutputType | null>(null);
    const [error, setError] = useState<string | null>(null);
    const textareaRef = useRef<HTMLTextAreaElement>(null);

    const speechSupported = isSpeechRecognitionSupported();

    const toggleRecording = () => {
        if (isRecording) {
            speechService.stop();
            setIsRecording(false);
        } else {
            speechService.start({
                onResult: (transcript) => {
                    setRawNotes(transcript);
                },
                onError: (error) => {
                    console.error('Speech error:', error);
                    setError('Voice input error. Please try typing instead.');
                    setIsRecording(false);
                },
                onEnd: () => {
                    setIsRecording(false);
                },
            });
            setIsRecording(true);
            setError(null);
        }
    };

    const handleEndMeeting = async () => {
        if (!rawNotes.trim()) {
            alert('Please enter or record some meeting notes first');
            return;
        }

        setIsProcessing(true);
        setError(null);

        try {
            const response = await analyzeContent({
                type: 'meeting-analyst',
                input: rawNotes,
                context: {
                    title,
                    agenda,
                    stakeholders,
                },
            });

            if (!response.success || !response.data) {
                throw new Error(response.error || 'Failed to process meeting');
            }

            const output = response.data as MeetingOutputType;
            setProcessedOutput(output);

            // Create meeting object
            const meeting: Meeting = {
                id: Date.now().toString(),
                title,
                agenda,
                stakeholders,
                rawNotes,
                processedOutput: output,
                timestamp: Date.now(),
                createdAt: new Date().toISOString(),
            };

            onMeetingCreated(meeting);
        } catch (err) {
            setError(err instanceof Error ? err.message : 'Failed to process meeting');
            setIsProcessing(false);
        }
    };

    useEffect(() => {
        // Auto-resize textarea
        if (textareaRef.current) {
            textareaRef.current.style.height = 'auto';
            textareaRef.current.style.height = `${textareaRef.current.scrollHeight}px`;
        }
    }, [rawNotes]);

    if (isProcessing) {
        return (
            <Card>
                <div className="text-center py-12">
                    <LoadingSpinner size="lg" />
                    <p className="text-text-secondary mt-4">Processing your meeting notes...</p>
                    <p className="text-text-muted text-sm mt-2">This may take a few moments</p>
                </div>
            </Card>
        );
    }

    if (processedOutput) {
        return <MeetingOutput title={title} output={processedOutput} rawNotes={rawNotes} />;
    }

    return (
        <Card>
            <div className="mb-6">
                <h2 className="text-xl font-semibold text-text-primary mb-1">{title}</h2>
                {agenda && <p className="text-text-secondary text-sm">{agenda}</p>}
                {stakeholders && stakeholders.length > 0 && (
                    <div className="flex gap-2 mt-2">
                        {stakeholders.map((person, i) => (
                            <span key={i} className="px-2 py-1 bg-surface border border-border rounded text-xs text-text-secondary">
                                {person}
                            </span>
                        ))}
                    </div>
                )}
            </div>

            <div className="space-y-4">
                <div className="flex items-center justify-between">
                    <label className="text-sm font-medium text-text-primary">
                        Meeting Notes
                    </label>
                    <div className="flex items-center gap-2">
                        {!speechSupported && (
                            <span className="text-xs text-warning">Voice input not supported in this browser</span>
                        )}
                        {speechSupported && (
                            <Button
                                variant={isRecording ? 'danger' : 'secondary'}
                                size="sm"
                                onClick={toggleRecording}
                                className="flex items-center gap-2"
                            >
                                {isRecording ? (
                                    <>
                                        <MicOff className="h-4 w-4" />
                                        Stop Recording
                                    </>
                                ) : (
                                    <>
                                        <Mic className="h-4 w-4" />
                                        Start Voice Input
                                    </>
                                )}
                            </Button>
                        )}
                    </div>
                </div>

                <textarea
                    ref={textareaRef}
                    value={rawNotes}
                    onChange={(e) => setRawNotes(e.target.value)}
                    placeholder="Type your meeting notes here, or use voice input above...

You can capture:
• Key discussion points
• Decisions made
• Action items assigned
• Questions raised
• Risks identified"
                    className="w-full min-h-[400px] px-4 py-3 bg-background border border-border rounded-lg text-text-primary placeholder-text-muted focus:outline-none focus:ring-2 focus:ring-primary resize-none font-mono text-sm"
                    disabled={isRecording}
                />

                {isRecording && (
                    <div className="flex items-center gap-2 text-danger animate-pulse">
                        <div className="h-2 w-2 bg-danger rounded-full"></div>
                        <span className="text-sm font-medium">Recording...</span>
                    </div>
                )}

                {error && (
                    <div className="p-3 bg-danger/10 border border-danger/20 rounded-lg text-danger text-sm">
                        {error}
                    </div>
                )}

                <div className="flex gap-3 pt-4">
                    <Button onClick={handleEndMeeting} className="flex-1">
                        End Meeting & Process
                    </Button>
                    <Button variant="ghost" onClick={onCancel}>
                        Cancel
                    </Button>
                </div>
            </div>
        </Card>
    );
};
