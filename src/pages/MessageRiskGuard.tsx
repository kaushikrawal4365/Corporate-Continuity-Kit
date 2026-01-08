import React, { useState } from 'react';
import { Button } from '@/components/ui/Button';
import { Card } from '@/components/ui/Card';
import { LoadingSpinner } from '@/components/ui/LoadingSpinner';
import { analyzeContent } from '@/services/ai.service';
import { AlertTriangle } from 'lucide-react';
import type { RiskAnalysis as RiskAnalysisType } from '@/types';

export const MessageRiskGuard: React.FC = () => {
    const [message, setMessage] = useState('');
    const [isAnalyzing, setIsAnalyzing] = useState(false);
    const [analysis, setAnalysis] = useState<RiskAnalysisType | null>(null);
    const [error, setError] = useState<string | null>(null);

    const handleAnalyze = async () => {
        if (!message.trim()) {
            alert('Please enter a message to analyze');
            return;
        }

        setIsAnalyzing(true);
        setError(null);

        try {
            const response = await analyzeContent({
                type: 'risk-reviewer',
                input: message,
            });

            if (!response.success || !response.data) {
                throw new Error(response.error || 'Failed to analyze message');
            }

            const result = response.data as RiskAnalysisType;
            setAnalysis({
                ...result,
                originalMessage: message,
                timestamp: Date.now(),
            });
        } catch (err) {
            setError(err instanceof Error ? err.message : 'Analysis failed');
        } finally {
            setIsAnalyzing(false);
        }
    };

    const getSeverityColor = (severity: 'low' | 'medium' | 'high') => {
        switch (severity) {
            case 'low':
                return 'text-text-secondary';
            case 'medium':
                return 'text-warning';
            case 'high':
                return 'text-danger';
        }
    };

    const RiskFlag = ({ title, risk }: { title: string; risk: { severity: 'low' | 'medium' | 'high'; description: string } | null }) => {
        if (!risk) return null;

        return (
            <div className="border-l-4 border-danger pl-4 mb-4">
                <div className="flex items-center gap-2 mb-2">
                    <AlertTriangle className={`h-4 w-4 ${getSeverityColor(risk.severity)}`} />
                    <h4 className="font-semibold text-text-primary">{title}</h4>
                    <span className={`text-xs px-2 py-1 rounded ${risk.severity === 'high' ? 'bg-danger/20 text-danger' :
                            risk.severity === 'medium' ? 'bg-warning/20 text-warning' :
                                'bg-text-muted/20 text-text-muted'
                        }`}>
                        {risk.severity.toUpperCase()}
                    </span>
                </div>
                <p className="text-text-secondary text-sm">{risk.description}</p>
            </div>
        );
    };

    if (isAnalyzing) {
        return (
            <div className="animate-fade-in">
                <h1 className="text-3xl font-bold text-text-primary mb-8">Message Risk Guard</h1>
                <Card>
                    <div className="text-center py-12">
                        <LoadingSpinner size="lg" />
                        <p className="text-text-secondary mt-4">Analyzing your message...</p>
                    </div>
                </Card>
            </div>
        );
    }

    return (
        <div className="animate-fade-in">
            <div className="mb-8">
                <h1 className="text-3xl font-bold text-text-primary mb-2">Message Risk Guard</h1>
                <p className="text-text-secondary">
                    Prevent career-damaging communication with AI-powered risk analysis
                </p>
            </div>

            {error && (
                <Card className="mb-6 bg-danger/10 border-danger/20">
                    <p className="text-danger">{error}</p>
                </Card>
            )}

            {!analysis ? (
                <Card>
                    <h2 className="text-lg font-semibold text-text-primary mb-4">
                        Draft Message
                    </h2>
                    <textarea
                        value={message}
                        onChange={(e) => setMessage(e.target.value)}
                        placeholder="Paste your draft email, Slack message, or Teams message here...

The AI will analyze for:
• Tone risks (aggressive, passive-aggressive, defensive)
• Ambiguity (unclear expectations)
• Over-commitment (promises you may not keep)
• Political risks (potential misinterpretation)"
                        className="w-full min-h-[300px] px-4 py-3 bg-background border border-border rounded-lg text-text-primary placeholder-text-muted focus:outline-none focus:ring-2 focus:ring-primary resize-none mb-4"
                        autoFocus
                    />
                    <Button onClick={handleAnalyze} disabled={!message.trim()} className="w-full">
                        Analyze Risk
                    </Button>
                </Card>
            ) : (
                <div className="space-y-6">
                    <Card title="Original Message">
                        <pre className="text-text-secondary text-sm whitespace-pre-wrap font-sans bg-background p-4 rounded border border-border">
                            {analysis.originalMessage}
                        </pre>
                    </Card>

                    <Card title="Risk Analysis">
                        {!analysis.toneRisk && !analysis.ambiguity && !analysis.overCommitment && !analysis.politicalRisk ? (
                            <div className="text-center py-8">
                                <p className="text-success text-lg font-medium mb-2">✓ No significant risks detected</p>
                                <p className="text-text-secondary text-sm">Your message appears clear and professional</p>
                            </div>
                        ) : (
                            <div>
                                <RiskFlag title="Tone Risk" risk={analysis.toneRisk} />
                                <RiskFlag title="Ambiguity" risk={analysis.ambiguity} />
                                <RiskFlag title="Over-Commitment" risk={analysis.overCommitment} />
                                <RiskFlag title="Political Risk" risk={analysis.politicalRisk} />
                            </div>
                        )}

                        {analysis.suggestions.length > 0 && (
                            <div className="mt-6 pt-6 border-t border-border">
                                <h4 className="font-semibold text-text-primary mb-3">Suggestions</h4>
                                <ul className="space-y-2">
                                    {analysis.suggestions.map((suggestion, i) => (
                                        <li key={i} className="text-text-secondary text-sm flex items-start gap-2">
                                            <span className="text-primary">•</span>
                                            <span>{suggestion}</span>
                                        </li>
                                    ))}
                                </ul>
                            </div>
                        )}
                    </Card>

                    {analysis.rewrittenVersions.length > 0 && (
                        <Card title="Safer Alternatives">
                            <div className="space-y-4">
                                {analysis.rewrittenVersions.map((version, i) => (
                                    <div key={i} className="border border-border rounded-lg p-4 bg-background">
                                        <div className="flex items-center justify-between mb-2">
                                            <h4 className="text-sm font-medium text-text-primary">Version {i + 1}</h4>
                                            <Button
                                                variant="secondary"
                                                size="sm"
                                                onClick={() => {
                                                    navigator.clipboard.writeText(version);
                                                }}
                                            >
                                                Copy
                                            </Button>
                                        </div>
                                        <pre className="text-text-secondary text-sm whitespace-pre-wrap font-sans">
                                            {version}
                                        </pre>
                                    </div>
                                ))}
                            </div>
                        </Card>
                    )}

                    <div className="flex justify-center">
                        <Button variant="ghost" onClick={() => {
                            setAnalysis(null);
                            setMessage('');
                        }}>
                            Analyze Another Message
                        </Button>
                    </div>
                </div>
            )}
        </div>
    );
};
