import React, { useState } from 'react';
import { Button } from '@/components/ui/Button';
import { Card } from '@/components/ui/Card';
import { getData, saveData } from '@/services/storage.service';
import { analyzeContent } from '@/services/ai.service';
import { LoadingSpinner } from '@/components/ui/LoadingSpinner';
import { Copy, Check } from 'lucide-react';
import type { StatusUpdate } from '@/types';

export const ProofOfWork: React.FC = () => {
    const data = getData();
    const [selectedMeetings, setSelectedMeetings] = useState<string[]>([]);
    const [selectedLogs, setSelectedLogs] = useState<string[]>([]);
    const [resumeSafe, setResumeSafe] = useState(false);
    const [isGenerating, setIsGenerating] = useState(false);
    const [generated, setGenerated] = useState<StatusUpdate | null>(null);
    const [error, setError] = useState<string | null>(null);
    const [copied, setCopied] = useState(false);

    const handleGenerate = async () => {
        if (selectedMeetings.length === 0 && selectedLogs.length === 0) {
            alert('Please select at least one meeting or log');
            return;
        }

        setIsGenerating(true);
        setError(null);

        try {
            // Compile input
            let input = '';

            if (selectedMeetings.length > 0) {
                input += '=== MEETINGS ===\n\n';
                selectedMeetings.forEach(id => {
                    const meeting = data.meetings.find(m => m.id === id);
                    if (meeting) {
                        input += `Meeting: ${meeting.title}\n`;
                        if (meeting.processedOutput) {
                            input += `Decisions: ${meeting.processedOutput.decisions.join('; ')}\n`;
                            input += `Action Items: ${meeting.processedOutput.actionItems.map(a => a.text).join('; ')}\n`;
                        }
                        input += '\n';
                    }
                });
            }

            if (selectedLogs.length > 0) {
                input += '=== DAILY LOGS ===\n\n';
                selectedLogs.forEach(id => {
                    const log = data.dailyLogs.find(l => l.id === id);
                    if (log) {
                        input += `${new Date(log.date).toLocaleDateString()}: ${log.content}\n\n`;
                    }
                });
            }

            if (resumeSafe) {
                input += '\n\nIMPORTANT: Frame this update in resume-safe language (professional, achievement-focused, quantifiable when possible).';
            }

            const response = await analyzeContent({
                type: 'performance-narrator',
                input,
            });

            if (!response.success || !response.data) {
                throw new Error(response.error || 'Failed to generate status update');
            }

            const result = response.data as any;
            const statusUpdate: StatusUpdate = {
                id: Date.now().toString(),
                content: result.bulletPoints.join('\n'),
                generatedFrom: {
                    meetingIds: selectedMeetings,
                    logIds: selectedLogs,
                },
                resumeSafe,
                timestamp: Date.now(),
            };

            const updated = [...data.statusUpdates, statusUpdate];
            saveData({ statusUpdates: updated });
            setGenerated(statusUpdate);
        } catch (err) {
            setError(err instanceof Error ? err.message : 'Failed to generate update');
        } finally {
            setIsGenerating(false);
        }
    };

    const copyToClipboard = () => {
        if (generated) {
            navigator.clipboard.writeText(generated.content);
            setCopied(true);
            setTimeout(() => setCopied(false), 2000);
        }
    };

    const toggleMeeting = (id: string) => {
        setSelectedMeetings(prev =>
            prev.includes(id) ? prev.filter(x => x !== id) : [...prev, id]
        );
    };

    const toggleLog = (id: string) => {
        setSelectedLogs(prev =>
            prev.includes(id) ? prev.filter(x => x !== id) : [...prev, id]
        );
    };

    if (isGenerating) {
        return (
            <div className="animate-fade-in">
                <h1 className="text-3xl font-bold text-text-primary mb-8">Proof of Work</h1>
                <Card>
                    <div className="text-center py-12">
                        <LoadingSpinner size="lg" />
                        <p className="text-text-secondary mt-4">Generating your status update...</p>
                    </div>
                </Card>
            </div>
        );
    }

    if (generated) {
        return (
            <div className="animate-fade-in">
                <div className="flex items-center justify-between mb-8">
                    <h1 className="text-3xl font-bold text-text-primary">Proof of Work</h1>
                    <Button variant="ghost" onClick={() => setGenerated(null)}>
                        Generate Another
                    </Button>
                </div>

                <Card>
                    <div className="flex items-center justify-between mb-4">
                        <h2 className="text-xl font-semibold text-text-primary">
                            {resumeSafe ? 'Resume-Safe ' : ''}Weekly Status Update
                        </h2>
                        <Button
                            variant="secondary"
                            size="sm"
                            onClick={copyToClipboard}
                            className="flex items-center gap-2"
                        >
                            {copied ? (
                                <>
                                    <Check className="h-4 w-4" />
                                    Copied!
                                </>
                            ) : (
                                <>
                                    <Copy className="h-4 w-4" />
                                    Copy
                                </>
                            )}
                        </Button>
                    </div>
                    <div className="bg-background border border-border rounded-lg p-4">
                        <pre className="text-text-primary whitespace-pre-wrap font-sans">
                            {generated.content}
                        </pre>
                    </div>
                    <p className="text-text-muted text-sm mt-4">
                        Generated from {selectedMeetings.length} meeting(s) and {selectedLogs.length} log(s)
                    </p>
                </Card>
            </div>
        );
    }

    return (
        <div className="animate-fade-in">
            <div className="mb-8">
                <h1 className="text-3xl font-bold text-text-primary mb-2">Proof of Work</h1>
                <p className="text-text-secondary">
                    Transform activity into manager-ready, impact-focused updates
                </p>
            </div>

            {error && (
                <Card className="mb-6 bg-danger/10 border-danger/20">
                    <p className="text-danger">{error}</p>
                </Card>
            )}

            <div className="grid grid-cols-1 lg:grid-cols-2 gap-6 mb-6">
                <Card title="Select Meetings">
                    {data.meetings.length === 0 ? (
                        <p className="text-text-secondary text-sm">No meetings yet</p>
                    ) : (
                        <div className="space-y-2 max-h-[400px] overflow-y-auto custom-scrollbar">
                            {data.meetings.sort((a, b) => b.timestamp - a.timestamp).map(meeting => (
                                <label key={meeting.id} className="flex items-start gap-3 cursor-pointer hover:bg-border/50 p-2 rounded transition-smooth">
                                    <input
                                        type="checkbox"
                                        checked={selectedMeetings.includes(meeting.id)}
                                        onChange={() => toggleMeeting(meeting.id)}
                                        className="mt-1"
                                    />
                                    <div className="flex-1">
                                        <p className="text-text-primary font-medium">{meeting.title}</p>
                                        <p className="text-text-muted text-xs">
                                            {new Date(meeting.createdAt).toLocaleDateString()}
                                        </p>
                                    </div>
                                </label>
                            ))}
                        </div>
                    )}
                </Card>

                <Card title="Select Daily Logs">
                    {data.dailyLogs.length === 0 ? (
                        <p className="text-text-secondary text-sm">No logs yet</p>
                    ) : (
                        <div className="space-y-2 max-h-[400px] overflow-y-auto custom-scrollbar">
                            {data.dailyLogs.sort((a, b) => b.timestamp - a.timestamp).map(log => (
                                <label key={log.id} className="flex items-start gap-3 cursor-pointer hover:bg-border/50 p-2 rounded transition-smooth">
                                    <input
                                        type="checkbox"
                                        checked={selectedLogs.includes(log.id)}
                                        onChange={() => toggleLog(log.id)}
                                        className="mt-1"
                                    />
                                    <div className="flex-1">
                                        <p className="text-text-muted text-xs mb-1">
                                            {new Date(log.date).toLocaleDateString()}
                                        </p>
                                        <p className="text-text-secondary text-sm line-clamp-2">
                                            {log.content}
                                        </p>
                                    </div>
                                </label>
                            ))}
                        </div>
                    )}
                </Card>
            </div>

            <Card>
                <div className="space-y-4">
                    <label className="flex items-center gap-3 cursor-pointer">
                        <input
                            type="checkbox"
                            checked={resumeSafe}
                            onChange={(e) => setResumeSafe(e.target.checked)}
                        />
                        <div>
                            <p className="text-text-primary font-medium">Resume-Safe Phrasing</p>
                            <p className="text-text-muted text-sm">
                                Frame accomplishments for professional documentation
                            </p>
                        </div>
                    </label>

                    <Button
                        onClick={handleGenerate}
                        disabled={selectedMeetings.length === 0 && selectedLogs.length === 0}
                        className="w-full"
                    >
                        Generate Status Update
                    </Button>
                </div>
            </Card>

            {/* Previous Updates */}
            {data.statusUpdates.length > 0 && (
                <div className="mt-8">
                    <h2 className="text-2xl font-bold text-text-primary mb-4">Previous Updates</h2>
                    <div className="space-y-4">
                        {[...data.statusUpdates].reverse().map(update => (
                            <Card key={update.id}>
                                <div className="flex items-start justify-between mb-3">
                                    <div>
                                        <p className="text-sm text-text-muted">
                                            {new Date(update.timestamp).toLocaleDateString()}
                                            {update.resumeSafe && (
                                                <span className="ml-2 px-2 py-1 bg-primary/20 text-primary text-xs rounded">
                                                    Resume-Safe
                                                </span>
                                            )}
                                        </p>
                                    </div>
                                </div>
                                <pre className="text-text-secondary text-sm whitespace-pre-wrap font-sans">
                                    {update.content}
                                </pre>
                            </Card>
                        ))}
                    </div>
                </div>
            )}
        </div>
    );
};
