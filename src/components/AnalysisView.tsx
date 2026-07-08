import React from 'react';
import { AnalysisResult, WebsiteData } from '@/types/index';
import { Loader, AlertCircle } from 'lucide-react';
import { Button } from '@/components/Button';
import { Card } from '@/components/UI';

interface AnalysisViewProps {
    websiteData: WebsiteData;
    analysis: AnalysisResult | null;
    loading: boolean;
    error: string | null;
    onAnalyze: () => Promise<void>;
}

export const AnalysisView: React.FC<AnalysisViewProps> = ({
    websiteData,
    analysis,
    loading,
    error,
    onAnalyze,
}) => {
    const renderMarkdown = (text: string) => {
        // Simple markdown rendering
        const lines = text.split('\n');
        return lines.map((line, idx) => {
            if (line.startsWith('## ')) {
                return (
                    <h3 key={idx} className="text-md font-semibold text-primary mt-4 mb-2">
                        {line.replace(/^## /, '')}
                    </h3>
                );
            }
            if (line.startsWith('- ')) {
                return (
                    <li key={idx} className="ml-4 text-sm text-gray-300 mb-1">
                        {line.replace(/^- /, '')}
                    </li>
                );
            }
            if (line.trim() === '') {
                return <div key={idx} className="mb-2" />;
            }
            return (
                <p key={idx} className="text-sm text-gray-300 mb-2 leading-relaxed">
                    {line}
                </p>
            );
        });
    };

    return (
        <div className="h-full bg-background text-gray-100 overflow-y-auto">
            <div className="p-6 max-w-2xl mx-auto">
                {/* Header */}
                <div className="mb-6">
                    <h2 className="text-2xl font-bold mb-2">Website Analysis</h2>
                    <p className="text-gray-500">{websiteData.url}</p>
                </div>

                {/* Website Summary */}
                <Card className="mb-4">
                    <h3 className="font-semibold text-primary mb-2">Page Summary</h3>
                    <p className="text-sm text-gray-300 mb-2">
                        <strong>Title:</strong> {websiteData.pageTitle}
                    </p>
                    <p className="text-sm text-gray-300 mb-2">
                        <strong>Meta:</strong> {websiteData.metaDescription}
                    </p>
                    <p className="text-sm text-gray-300">
                        <strong>Structure:</strong> {websiteData.internalLinks.length} internal links,{' '}
                        {websiteData.externalLinks.length} external links
                    </p>
                </Card>

                {/* Error */}
                {error && (
                    <Card className="mb-4 border-red-500/50 bg-red-900/20 flex gap-3">
                        <AlertCircle className="w-5 h-5 text-red-400 flex-shrink-0" />
                        <div>
                            <p className="text-sm font-medium text-red-200 mb-2">Analysis Failed</p>
                            <p className="text-xs text-red-300">{error}</p>
                        </div>
                    </Card>
                )}

                {/* Analyze Button */}
                {!analysis && !loading && !error && (
                    <Card className="mb-6 text-center py-8">
                        <p className="text-gray-400 mb-4">
                            Ready to analyze this website with Groq AI?
                        </p>
                        <Button onClick={onAnalyze} isLoading={loading} className="mx-auto">
                            Generate Analysis
                        </Button>
                    </Card>
                )}

                {/* Loading */}
                {loading && (
                    <Card className="mb-6 py-12 text-center">
                        <Loader className="w-8 h-8 animate-spin mx-auto mb-4 text-primary" />
                        <p className="text-gray-400">Analyzing your website...</p>
                    </Card>
                )}

                {/* Analysis Results */}
                {analysis && (
                    <>
                        <Card className="mb-4">
                            <h3 className="font-semibold text-primary mb-3">Summary</h3>
                            <div className="text-sm text-gray-300 space-y-2">
                                {renderMarkdown(analysis.summary)}
                            </div>
                        </Card>

                        <Card className="mb-4">
                            <h3 className="font-semibold text-primary mb-3">Navigation Quality</h3>
                            <div className="text-sm text-gray-300 space-y-2">
                                {renderMarkdown(analysis.navigationQuality)}
                            </div>
                        </Card>

                        <Card className="mb-4">
                            <h3 className="font-semibold text-primary mb-3">User Journey</h3>
                            <div className="text-sm text-gray-300 space-y-2">
                                {renderMarkdown(analysis.userJourney)}
                            </div>
                        </Card>

                        <Card className="mb-6">
                            <h3 className="font-semibold text-primary mb-3">Improvement Suggestions</h3>
                            <div className="text-sm text-gray-300 space-y-2">
                                {renderMarkdown(analysis.suggestions)}
                            </div>
                        </Card>

                        <Button onClick={onAnalyze} variant="secondary" className="w-full">
                            Re-analyze
                        </Button>
                    </>
                )}
            </div>
        </div>
    );
};
