import React, { useState } from 'react';
import { Button } from '@/components/ui/Button';
import { Card } from '@/components/ui/Card';
import { getSettings, saveSettings, exportData, importData, clearData } from '@/services/storage.service';
import { Download, Upload, Trash2 } from 'lucide-react';

export const Settings: React.FC = () => {
    const [settings, setSettings] = useState(getSettings());
    const [apiKey, setApiKey] = useState(settings.apiKey || '');
    const [showApiKey, setShowApiKey] = useState(false);

    const handleSaveSettings = () => {
        saveSettings({ ...settings, apiKey: apiKey || undefined });
        alert('Settings saved successfully');
    };

    const handleExport = () => {
        const data = exportData();
        const blob = new Blob([data], { type: 'application/json' });
        const url = URL.createObjectURL(blob);
        const a = document.createElement('a');
        a.href = url;
        a.download = `cck-export-${new Date().toISOString().split('T')[0]}.json`;
        a.click();
        URL.revokeObjectURL(url);
    };

    const handleImport = () => {
        const input = document.createElement('input');
        input.type = 'file';
        input.accept = 'application/json';
        input.onchange = (e) => {
            const file = (e.target as HTMLInputElement).files?.[0];
            if (!file) return;

            const reader = new FileReader();
            reader.onload = (event) => {
                try {
                    const jsonString = event.target?.result as string;
                    importData(jsonString);
                    alert('Data imported successfully. Please refresh the page.');
                    window.location.reload();
                } catch (error) {
                    alert('Failed to import data. Please check the file format.');
                }
            };
            reader.readAsText(file);
        };
        input.click();
    };

    const handleClearData = () => {
        if (confirm('Are you sure you want to clear ALL data? This cannot be undone. Consider exporting first.')) {
            clearData();
            alert('All data cleared. The page will now reload.');
            window.location.reload();
        }
    };

    return (
        <div className="animate-fade-in max-w-3xl">
            <div className="mb-8">
                <h1 className="text-3xl font-bold text-text-primary mb-2">Settings</h1>
                <p className="text-text-secondary">
                    Configure your AI provider and manage your data
                </p>
            </div>

            <div className="space-y-6">
                <Card title="AI Configuration">
                    <div className="space-y-4">
                        <div>
                            <label className="block text-sm font-medium text-text-primary mb-2">
                                AI Provider
                            </label>
                            <div className="flex gap-4">
                                <label className="flex items-center gap-2 cursor-pointer">
                                    <input
                                        type="radio"
                                        value="openai"
                                        checked={settings.aiProvider === 'openai'}
                                        onChange={() => setSettings({ ...settings, aiProvider: 'openai' })}
                                    />
                                    <span className="text-text-primary">OpenAI</span>
                                </label>
                                <label className="flex items-center gap-2 cursor-pointer">
                                    <input
                                        type="radio"
                                        value="gemini"
                                        checked={settings.aiProvider === 'gemini'}
                                        onChange={() => setSettings({ ...settings, aiProvider: 'gemini' })}
                                    />
                                    <span className="text-text-primary">Google Gemini</span>
                                </label>
                            </div>
                        </div>

                        <div>
                            <label className="block text-sm font-medium text-text-primary mb-2">
                                API Key
                            </label>
                            <div className="flex gap-2">
                                <input
                                    type={showApiKey ? 'text' : 'password'}
                                    value={apiKey}
                                    onChange={(e) => setApiKey(e.target.value)}
                                    placeholder={`Enter your ${settings.aiProvider === 'openai' ? 'OpenAI' : 'Gemini'} API key`}
                                    className="flex-1 px-4 py-2 bg-background border border-border rounded-lg text-text-primary placeholder-text-muted focus:outline-none focus:ring-2 focus:ring-primary"
                                />
                                <Button
                                    variant="secondary"
                                    onClick={() => setShowApiKey(!showApiKey)}
                                >
                                    {showApiKey ? 'Hide' : 'Show'}
                                </Button>
                            </div>
                            <p className="text-text-muted text-xs mt-2">
                                Your API key is stored locally and never sent to our servers
                            </p>
                        </div>

                        <Button onClick={handleSaveSettings}>
                            Save Settings
                        </Button>
                    </div>
                </Card>

                <Card title="Data Management">
                    <div className="space-y-4">
                        <div>
                            <h3 className="text-sm font-medium text-text-primary mb-2">Export Data</h3>
                            <p className="text-text-secondary text-sm mb-3">
                                Download all your data as a JSON file for backup or transfer
                            </p>
                            <Button variant="secondary" onClick={handleExport} className="flex items-center gap-2">
                                <Download className="h-4 w-4" />
                                Export Data
                            </Button>
                        </div>

                        <div className="pt-4 border-t border-border">
                            <h3 className="text-sm font-medium text-text-primary mb-2">Import Data</h3>
                            <p className="text-text-secondary text-sm mb-3">
                                Restore data from a previously exported JSON file
                            </p>
                            <Button variant="secondary" onClick={handleImport} className="flex items-center gap-2">
                                <Upload className="h-4 w-4" />
                                Import Data
                            </Button>
                        </div>

                        <div className="pt-4 border-t border-border">
                            <h3 className="text-sm font-medium text-danger mb-2">Clear All Data</h3>
                            <p className="text-text-secondary text-sm mb-3">
                                Permanently delete all meetings, logs, and summaries. This cannot be undone.
                            </p>
                            <Button variant="danger" onClick={handleClearData} className="flex items-center gap-2">
                                <Trash2 className="h-4 w-4" />
                                Clear All Data
                            </Button>
                        </div>
                    </div>
                </Card>

                <Card title="About">
                    <div className="text-text-secondary text-sm space-y-2">
                        <p>
                            <strong className="text-text-primary">Corporate Continuity Kit</strong> is your personal corporate operating system.
                        </p>
                        <p>
                            • All data is stored locally in your browser
                        </p>
                        <p>
                            • No account required
                        </p>
                        <p>
                            • No backend services
                        </p>
                        <p>
                            • AI-powered features require your own API key
                        </p>
                    </div>
                </Card>
            </div>
        </div>
    );
};
