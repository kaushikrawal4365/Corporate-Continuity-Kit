import React, { useState } from 'react';
import { Button } from '@/components/ui/Button';
import { Card } from '@/components/ui/Card';
import { getData, saveData } from '@/services/storage.service';
import type { DailyLog, WeeklySummary } from '@/types';
import { analyzeContent } from '@/services/ai.service';

export const ContextVault: React.FC = () => {
    const [logs, setLogs] = useState<DailyLog[]>(() => getData().dailyLogs);
    const [summaries, setSummaries] = useState<WeeklySummary[]>(() => getData().weeklySummaries);
    const [newLogContent, setNewLogContent] = useState('');
    const [isGenerating, setIsGenerating] = useState(false);
    const [error, setError] = useState<string | null>(null);

    const handleAddLog = () => {
        if (!newLogContent.trim()) return;

        const log: DailyLog = {
            id: Date.now().toString(),
            date: new Date().toISOString(),
            content: newLogContent,
            timestamp: Date.now(),
        };

        const updated = [...logs, log];
        setLogs(updated);
        saveData({ dailyLogs: updated });
        setNewLogContent('');
    };

    const handleGenerateWeeklySummary = async () => {
        const thisWeekLogs = getLogsForCurrentWeek();

        if (thisWeekLogs.length === 0) {
            alert('No logs from this week to summarize');
            return;
        }

        setIsGenerating(true);
        setError(null);

        try {
            const logsText = thisWeekLogs
                .map(log => `${new Date(log.date).toLocaleDateString()}: ${log.content}`)
                .join('\n\n');

            const response = await analyzeContent({
                type: 'context-synthesizer',
                input: logsText,
            });

            if (!response.success || !response.data) {
                throw new Error(response.error || 'Failed to generate summary');
            }

            const data = response.data as any;
            const summary: WeeklySummary = {
                id: Date.now().toString(),
                weekOf: getMonday(new Date()).toISOString(),
                progressed: data.progressed || [],
                changed: data.changed || [],
                blocked: data.blocked || [],
                nextWeek: data.nextWeek || [],
                timestamp: Date.now(),
            };

            const updatedSummaries = [...summaries, summary];
            setSummaries(updatedSummaries);
            saveData({ weeklySummaries: updatedSummaries });
        } catch (err) {
            setError(err instanceof Error ? err.message : 'Failed to generate summary');
        } finally {
            setIsGenerating(false);
        }
    };

    const getLogsForCurrentWeek = (): DailyLog[] => {
        const now = new Date();
        const monday = getMonday(now);
        return logs.filter(log => new Date(log.date) >= monday);
    };

    const getMonday = (date: Date): Date => {
        const d = new Date(date);
        const day = d.getDay();
        const diff = d.getDate() - day + (day === 0 ? -6 : 1);
        return new Date(d.setDate(diff));
    };

    const groupLogsByWeek = (): Record<string, DailyLog[]> => {
        const grouped: Record<string, DailyLog[]> = {};
        logs.forEach(log => {
            const monday = getMonday(new Date(log.date));
            const key = monday.toISOString().split('T')[0];
            if (!grouped[key]) grouped[key] = [];
            grouped[key].push(log);
        });
        return grouped;
    };

    const groupedLogs = groupLogsByWeek();
    const weeks = Object.keys(groupedLogs).sort().reverse();

    return (
        <div className="animate-fade-in">
            <div className="mb-8">
                <h1 className="text-3xl font-bold text-text-primary mb-2">Context Vault</h1>
                <p className="text-text-secondary">
                    Preserve momentum and context across days and weeks
                </p>
            </div>

            <div className="grid grid-cols-1 lg:grid-cols-3 gap-6 mb-8">
                <Card className="lg:col-span-2">
                    <h2 className="text-lg font-semibold text-text-primary mb-4">Daily Log</h2>
                    <textarea
                        value={newLogContent}
                        onChange={(e) => setNewLogContent(e.target.value)}
                        placeholder="What happened today? What did you learn? What's blocking you?

This is your private workspace to track daily progress, challenges, and context."
                        className="w-full min-h-[150px] px-4 py-3 bg-background border border-border rounded-lg text-text-primary placeholder-text-muted focus:outline-none focus:ring-2 focus:ring-primary resize-none mb-4"
                    />
                    <Button onClick={handleAddLog} disabled={!newLogContent.trim()}>
                        Add Log Entry
                    </Button>
                </Card>

                <Card>
                    <h2 className="text-lg font-semibold text-text-primary mb-4">Weekly Summary</h2>
                    <p className="text-text-secondary text-sm mb-4">
                        Generate an AI-powered summary of this week's progress
                    </p>
                    <Button
                        onClick={handleGenerateWeeklySummary}
                        isLoading={isGenerating}
                        disabled={getLogsForCurrentWeek().length === 0}
                        className="w-full"
                    >
                        Generate This Week
                    </Button>
                    {error && (
                        <p className="text-danger text-sm mt-3">{error}</p>
                    )}
                </Card>
            </div>

            {/* Weekly Summaries */}
            {summaries.length > 0 && (
                <div className="mb-8">
                    <h2 className="text-2xl font-bold text-text-primary mb-4">Weekly Summaries</h2>
                    <div className="space-y-4">
                        {[...summaries].reverse().map(summary => (
                            <Card key={summary.id}>
                                <h3 className="text-lg font-semibold text-text-primary mb-4">
                                    Week of {new Date(summary.weekOf).toLocaleDateString()}
                                </h3>
                                <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                                    {summary.progressed.length > 0 && (
                                        <div>
                                            <h4 className="text-sm font-medium text-success mb-2">What Progressed</h4>
                                            <ul className="text-sm text-text-secondary space-y-1">
                                                {summary.progressed.map((item, i) => (
                                                    <li key={i}>• {item}</li>
                                                ))}
                                            </ul>
                                        </div>
                                    )}
                                    {summary.changed.length > 0 && (
                                        <div>
                                            <h4 className="text-sm font-medium text-primary mb-2">What Changed</h4>
                                            <ul className="text-sm text-text-secondary space-y-1">
                                                {summary.changed.map((item, i) => (
                                                    <li key={i}>• {item}</li>
                                                ))}
                                            </ul>
                                        </div>
                                    )}
                                    {summary.blocked.length > 0 && (
                                        <div>
                                            <h4 className="text-sm font-medium text-warning mb-2">What Remains Blocked</h4>
                                            <ul className="text-sm text-text-secondary space-y-1">
                                                {summary.blocked.map((item, i) => (
                                                    <li key={i}>• {item}</li>
                                                ))}
                                            </ul>
                                        </div>
                                    )}
                                    {summary.nextWeek.length > 0 && (
                                        <div>
                                            <h4 className="text-sm font-medium text-text-primary mb-2">What Matters Next Week</h4>
                                            <ul className="text-sm text-text-secondary space-y-1">
                                                {summary.nextWeek.map((item, i) => (
                                                    <li key={i}>• {item}</li>
                                                ))}
                                            </ul>
                                        </div>
                                    )}
                                </div>
                            </Card>
                        ))}
                    </div>
                </div>
            )}

            {/* Daily Logs */}
            <div>
                <h2 className="text-2xl font-bold text-text-primary mb-4">Daily Logs</h2>
                {weeks.length === 0 ? (
                    <Card>
                        <p className="text-text-secondary text-center py-8">
                            No logs yet. Start by adding a daily log entry above.
                        </p>
                    </Card>
                ) : (
                    <div className="space-y-6">
                        {weeks.map(weekKey => (
                            <div key={weekKey}>
                                <h3 className="text-sm font-medium text-text-muted mb-3">
                                    Week of {new Date(weekKey).toLocaleDateString()}
                                </h3>
                                <div className="space-y-3">
                                    {groupedLogs[weekKey].sort((a, b) => b.timestamp - a.timestamp).map(log => (
                                        <Card key={log.id}>
                                            <div className="flex items-start justify-between mb-2">
                                                <span className="text-sm font-medium text-text-primary">
                                                    {new Date(log.date).toLocaleDateString('en-US', {
                                                        weekday: 'long',
                                                        month: 'short',
                                                        day: 'numeric',
                                                    })}
                                                </span>
                                            </div>
                                            <p className="text-text-secondary whitespace-pre-wrap">{log.content}</p>
                                        </Card>
                                    ))}
                                </div>
                            </div>
                        ))}
                    </div>
                )}
            </div>
        </div>
    );
};
