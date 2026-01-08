import React, { useState } from 'react';
import { Button } from '@/components/ui/Button';
import { Card } from '@/components/ui/Card';
import { MeetingCapture } from './MeetingCapture';
import type { Meeting } from '@/types';

interface MeetingCreatorProps {
    onMeetingCreated: (meeting: Meeting) => void;
    onCancel: () => void;
}

export const MeetingCreator: React.FC<MeetingCreatorProps> = ({
    onMeetingCreated,
    onCancel,
}) => {
    const [step, setStep] = useState<'setup' | 'capture'>('setup');
    const [title, setTitle] = useState('');
    const [agenda, setAgenda] = useState('');
    const [stakeholders, setStakeholders] = useState('');

    const handleStart = () => {
        if (!title.trim()) {
            alert('Please enter a meeting title');
            return;
        }
        setStep('capture');
    };

    if (step === 'capture') {
        return (
            <MeetingCapture
                title={title}
                agenda={agenda}
                stakeholders={stakeholders ? stakeholders.split(',').map(s => s.trim()) : undefined}
                onMeetingCreated={onMeetingCreated}
                onCancel={onCancel}
            />
        );
    }

    return (
        <Card>
            <div className="space-y-6">
                <div>
                    <label className="block text-sm font-medium text-text-primary mb-2">
                        Meeting Title <span className="text-danger">*</span>
                    </label>
                    <input
                        type="text"
                        value={title}
                        onChange={(e) => setTitle(e.target.value)}
                        placeholder="e.g., Weekly Team Sync"
                        className="w-full px-4 py-2 bg-background border border-border rounded-lg text-text-primary placeholder-text-muted focus:outline-none focus:ring-2 focus:ring-primary"
                        autoFocus
                    />
                </div>

                <div>
                    <label className="block text-sm font-medium text-text-primary mb-2">
                        Agenda <span className="text-text-muted text-xs">(optional)</span>
                    </label>
                    <textarea
                        value={agenda}
                        onChange={(e) => setAgenda(e.target.value)}
                        placeholder="Meeting topics or goals..."
                        rows={3}
                        className="w-full px-4 py-2 bg-background border border-border rounded-lg text-text-primary placeholder-text-muted focus:outline-none focus:ring-2 focus:ring-primary resize-none"
                    />
                </div>

                <div>
                    <label className="block text-sm font-medium text-text-primary mb-2">
                        Stakeholders <span className="text-text-muted text-xs">(optional, comma-separated)</span>
                    </label>
                    <input
                        type="text"
                        value={stakeholders}
                        onChange={(e) => setStakeholders(e.target.value)}
                        placeholder="e.g., John, Sarah, Team Lead"
                        className="w-full px-4 py-2 bg-background border border-border rounded-lg text-text-primary placeholder-text-muted focus:outline-none focus:ring-2 focus:ring-primary"
                    />
                </div>

                <div className="flex gap-3 pt-4">
                    <Button onClick={handleStart} className="flex-1">
                        Start Meeting
                    </Button>
                    <Button variant="ghost" onClick={onCancel}>
                        Cancel
                    </Button>
                </div>
            </div>
        </Card>
    );
};
