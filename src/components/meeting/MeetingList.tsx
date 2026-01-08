import React, { useState } from 'react';
import { ChevronDown, ChevronUp } from 'lucide-react';
import { Card } from '@/components/ui/Card';
import { MeetingOutput } from './MeetingOutput';
import type { Meeting } from '@/types';

interface MeetingListProps {
    meetings: Meeting[];
    onMeetingUpdate: (meeting: Meeting) => void;
}

export const MeetingList: React.FC<MeetingListProps> = ({ meetings }) => {
    const [expandedId, setExpandedId] = useState<string | null>(null);

    const toggleExpanded = (id: string) => {
        setExpandedId(expandedId === id ? null : id);
    };

    // Sort meetings by timestamp, newest first
    const sortedMeetings = [...meetings].sort((a, b) => b.timestamp - a.timestamp);

    return (
        <div className="space-y-4">
            {sortedMeetings.map((meeting) => {
                const isExpanded = expandedId === meeting.id;
                const date = new Date(meeting.createdAt).toLocaleDateString('en-US', {
                    month: 'short',
                    day: 'numeric',
                    year: 'numeric',
                    hour: '2-digit',
                    minute: '2-digit',
                });

                return (
                    <Card key={meeting.id} className="cursor-pointer hover:border-primary/50 transition-smooth">
                        <div onClick={() => toggleExpanded(meeting.id)}>
                            <div className="flex items-start justify-between">
                                <div className="flex-1">
                                    <h3 className="text-lg font-semibold text-text-primary mb-1">
                                        {meeting.title}
                                    </h3>
                                    <p className="text-sm text-text-muted">{date}</p>
                                    {meeting.stakeholders && meeting.stakeholders.length > 0 && (
                                        <div className="flex gap-2 mt-2">
                                            {meeting.stakeholders.map((person, i) => (
                                                <span
                                                    key={i}
                                                    className="px-2 py-1 bg-surface border border-border rounded text-xs text-text-secondary"
                                                >
                                                    {person}
                                                </span>
                                            ))}
                                        </div>
                                    )}
                                </div>
                                <button className="text-text-muted hover:text-text-primary transition-smooth">
                                    {isExpanded ? (
                                        <ChevronUp className="h-5 w-5" />
                                    ) : (
                                        <ChevronDown className="h-5 w-5" />
                                    )}
                                </button>
                            </div>

                            {!isExpanded && meeting.processedOutput && (
                                <div className="mt-4 text-sm text-text-secondary">
                                    <div className="flex gap-4">
                                        {meeting.processedOutput.decisions.length > 0 && (
                                            <span>✓ {meeting.processedOutput.decisions.length} decisions</span>
                                        )}
                                        {meeting.processedOutput.actionItems.length > 0 && (
                                            <span>→ {meeting.processedOutput.actionItems.length} action items</span>
                                        )}
                                        {meeting.processedOutput.openQuestions.length > 0 && (
                                            <span>? {meeting.processedOutput.openQuestions.length} questions</span>
                                        )}
                                    </div>
                                </div>
                            )}
                        </div>

                        {isExpanded && meeting.processedOutput && (
                            <div className="mt-6 pt-6 border-t border-border" onClick={(e) => e.stopPropagation()}>
                                <MeetingOutput
                                    title={meeting.title}
                                    output={meeting.processedOutput}
                                    rawNotes={meeting.rawNotes}
                                />
                            </div>
                        )}
                    </Card>
                );
            })}
        </div>
    );
};
