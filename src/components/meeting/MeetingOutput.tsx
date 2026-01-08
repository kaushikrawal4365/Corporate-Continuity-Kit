import React, { useState } from 'react';
import { Copy, Check } from 'lucide-react';
import { Card } from '@/components/ui/Card';
import type { MeetingOutput as MeetingOutputType } from '@/types';

interface MeetingOutputProps {
    title: string;
    output: MeetingOutputType;
    rawNotes: string;
}

export const MeetingOutput: React.FC<MeetingOutputProps> = ({
    title,
    output,
    rawNotes,
}) => {
    const [editingSpeaker, setEditingSpeaker] = useState<number | null>(null);
    const [speakerNames, setSpeakerNames] = useState<Record<number, string>>(
        output.speakerBlocks.reduce((acc, block) => ({
            ...acc,
            [block.speakerId]: block.speakerName,
        }), {})
    );
    const [copiedSection, setCopiedSection] = useState<string | null>(null);

    const handleSpeakerNameChange = (speakerId: number, newName: string) => {
        setSpeakerNames(prev => ({ ...prev, [speakerId]: newName }));
    };

    const handleSpeakerNameSave = () => {
        setEditingSpeaker(null);
    };

    const copyToClipboard = (text: string, section: string) => {
        navigator.clipboard.writeText(text);
        setCopiedSection(section);
        setTimeout(() => setCopiedSection(null), 2000);
    };

    const Section = ({ title, content, sectionKey }: { title: string; content: string; sectionKey: string }) => (
        <div className="mb-6">
            <div className="flex items-center justify-between mb-3">
                <h3 className="text-lg font-semibold text-text-primary">{title}</h3>
                <button
                    onClick={() => copyToClipboard(content, sectionKey)}
                    className="text-text-muted hover:text-text-primary transition-smooth"
                    title="Copy to clipboard"
                >
                    {copiedSection === sectionKey ? (
                        <Check className="h-4 w-4 text-success" />
                    ) : (
                        <Copy className="h-4 w-4" />
                    )}
                </button>
            </div>
            <div className="text-text-secondary whitespace-pre-wrap">{content}</div>
        </div>
    );

    return (
        <div className="space-y-6 animate-fade-in">
            <Card>
                <h2 className="text-2xl font-bold text-text-primary mb-6">{title}</h2>

                {/* Decisions */}
                {output.decisions.length > 0 && (
                    <Section
                        title="✓ Decisions"
                        content={output.decisions.map((d, i) => `${i + 1}. ${d}`).join('\n')}
                        sectionKey="decisions"
                    />
                )}

                {/* Action Items */}
                {output.actionItems.length > 0 && (
                    <div className="mb-6">
                        <div className="flex items-center justify-between mb-3">
                            <h3 className="text-lg font-semibold text-text-primary">→ Action Items</h3>
                            <button
                                onClick={() => copyToClipboard(
                                    output.actionItems.map(a => `• ${a.text} (${a.owner})`).join('\n'),
                                    'actions'
                                )}
                                className="text-text-muted hover:text-text-primary transition-smooth"
                            >
                                {copiedSection === 'actions' ? (
                                    <Check className="h-4 w-4 text-success" />
                                ) : (
                                    <Copy className="h-4 w-4" />
                                )}
                            </button>
                        </div>
                        <div className="space-y-2">
                            {output.actionItems.map((item, i) => (
                                <div key={i} className="flex items-start gap-2">
                                    <span className="text-text-secondary">•</span>
                                    <div className="flex-1">
                                        <span className="text-text-secondary">{item.text}</span>
                                        <span className={`ml-2 text-sm ${item.owner === 'Unassigned' ? 'text-warning' : 'text-primary'}`}>
                                            ({item.owner})
                                        </span>
                                    </div>
                                </div>
                            ))}
                        </div>
                    </div>
                )}

                {/* Open Questions */}
                {output.openQuestions.length > 0 && (
                    <Section
                        title="? Open Questions"
                        content={output.openQuestions.map(q => `• ${q}`).join('\n')}
                        sectionKey="questions"
                    />
                )}

                {/* Risks / Follow-ups */}
                {output.risks.length > 0 && (
                    <Section
                        title="⚠ Risks / Follow-ups"
                        content={output.risks.map(r => `• ${r}`).join('\n')}
                        sectionKey="risks"
                    />
                )}
            </Card>

            {/* Speaker Blocks */}
            {output.speakerBlocks.length > 0 && (
                <Card title="Speaker Blocks">
                    <div className="space-y-4">
                        {output.speakerBlocks.map((block) => (
                            <div key={block.speakerId} className="border-l-2 border-primary pl-4">
                                {editingSpeaker === block.speakerId ? (
                                    <div className="flex items-center gap-2 mb-2">
                                        <input
                                            type="text"
                                            value={speakerNames[block.speakerId]}
                                            onChange={(e) => handleSpeakerNameChange(block.speakerId, e.target.value)}
                                            className="px-2 py-1 bg-background border border-border rounded text-sm text-text-primary focus:outline-none focus:ring-2 focus:ring-primary"
                                            autoFocus
                                            onBlur={() => handleSpeakerNameSave()}
                                            onKeyDown={(e) => {
                                                if (e.key === 'Enter') handleSpeakerNameSave();
                                            }}
                                        />
                                    </div>
                                ) : (
                                    <button
                                        onClick={() => setEditingSpeaker(block.speakerId)}
                                        className="text-sm font-medium text-primary hover:text-primary-hover mb-2 transition-smooth"
                                    >
                                        {speakerNames[block.speakerId]} (click to edit)
                                    </button>
                                )}
                                <p className="text-text-secondary text-sm">{block.content}</p>
                            </div>
                        ))}
                    </div>
                </Card>
            )}

            {/* Raw Notes */}
            <Card title="Raw Notes">
                <pre className="text-text-secondary text-sm whitespace-pre-wrap font-mono">
                    {rawNotes}
                </pre>
            </Card>
        </div>
    );
};
