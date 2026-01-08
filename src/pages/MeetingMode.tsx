import React, { useState } from 'react';
import { Button } from '@/components/ui/Button';
import { Card } from '@/components/ui/Card';
import { getData, saveData } from '@/services/storage.service';
import { MeetingCreator } from '@/components/meeting/MeetingCreator';
import { MeetingList } from '@/components/meeting/MeetingList';
import type { Meeting } from '@/types';

export const MeetingMode: React.FC = () => {
    const [showCreator, setShowCreator] = useState(false);
    const [meetings, setMeetings] = useState<Meeting[]>(() => getData().meetings);

    const handleMeetingCreated = (meeting: Meeting) => {
        const updated = [...meetings, meeting];
        saveData({ meetings: updated });
        setMeetings(updated);
        setShowCreator(false);
    };

    const handleMeetingUpdated = (updated: Meeting) => {
        const newMeetings = meetings.map(m => m.id === updated.id ? updated : m);
        saveData({ meetings: newMeetings });
        setMeetings(newMeetings);
    };

    if (showCreator) {
        return (
            <div className="animate-fade-in">
                <div className="flex items-center justify-between mb-6">
                    <h1 className="text-3xl font-bold text-text-primary">New Meeting</h1>
                    <Button
                        variant="ghost"
                        onClick={() => setShowCreator(false)}
                    >
                        Cancel
                    </Button>
                </div>
                <MeetingCreator
                    onMeetingCreated={handleMeetingCreated}
                    onCancel={() => setShowCreator(false)}
                />
            </div>
        );
    }

    return (
        <div className="animate-fade-in">
            <div className="flex items-center justify-between mb-8">
                <div>
                    <h1 className="text-3xl font-bold text-text-primary mb-2">Meeting Mode</h1>
                    <p className="text-text-secondary">
                        Capture meetings without friction and convert them into structured notes
                    </p>
                </div>
                <Button onClick={() => setShowCreator(true)}>
                    + New Meeting
                </Button>
            </div>

            {meetings.length === 0 ? (
                <Card>
                    <div className="text-center py-12">
                        <p className="text-text-secondary mb-4">No meetings yet</p>
                        <Button onClick={() => setShowCreator(true)}>
                            Start Your First Meeting
                        </Button>
                    </div>
                </Card>
            ) : (
                <MeetingList
                    meetings={meetings}
                    onMeetingUpdate={handleMeetingUpdated}
                />
            )}
        </div>
    );
};
