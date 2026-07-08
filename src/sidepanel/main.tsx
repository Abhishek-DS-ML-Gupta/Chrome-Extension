import React, { useState, useEffect } from 'react';
import ReactDOM from 'react-dom/client';
import { Flowchart } from '@/components/Flowchart';
import { AnalysisView } from '@/components/AnalysisView';
import { WebsiteData, AnalysisResult } from '@/types/index';
import { storage } from '@/services/storage';
import { groqService } from '@/services/groq';
import { cn } from '@/utils/index';
import '@/styles/globals.css';

export const SidePanelApp: React.FC = () => {
    const [websiteData, setWebsiteData] = useState<WebsiteData | null>(null);
    const [analysis, setAnalysis] = useState<AnalysisResult | null>(null);
    const [loading, setLoading] = useState(false);
    const [analyzing, setAnalyzing] = useState(false);
    const [error, setError] = useState('');
    const [activeTab, setActiveTab] = useState<'flowchart' | 'analysis'>('flowchart');

    useEffect(() => {
        const loadData = async () => {
            try {
                setLoading(true);
                const data = await storage.get(['websiteData']);
                if (data.websiteData) {
                    setWebsiteData(data.websiteData);
                } else {
                    setError('No website data found. Please scan a website first.');
                }
            } catch (err) {
                setError(err instanceof Error ? err.message : 'Failed to load data');
            } finally {
                setLoading(false);
            }
        };

        loadData();

        // Listen for messages
        chrome.runtime.onMessage.addListener((message) => {
            if (message.type === 'SHOW_ANALYSIS') {
                setWebsiteData(message.data);
                setActiveTab('analysis');
            }
        });
    }, []);

    const handleAnalyze = async () => {
        if (!websiteData) return;

        setAnalyzing(true);
        setError('');

        try {
            const result = await groqService.analyzeWebsite(websiteData);
            setAnalysis(result);
            setActiveTab('analysis');
        } catch (err) {
            setError(err instanceof Error ? err.message : 'Analysis failed');
        } finally {
            setAnalyzing(false);
        }
    };

    if (loading) {
        return (
            <div className="w-full h-full bg-background flex items-center justify-center">
                <div className="text-center">
                    <div className="inline-block h-8 w-8 animate-spin rounded-full border-4 border-gray-600 border-t-primary mb-4" />
                    <p className="text-gray-400">Loading...</p>
                </div>
            </div>
        );
    }

    if (!websiteData) {
        return (
            <div className="w-full h-full bg-background flex items-center justify-center p-4">
                <div className="text-center">
                    <p className="text-gray-400 mb-2">{error}</p>
                </div>
            </div>
        );
    }

    return (
        <div className="w-full h-full bg-background text-gray-100 flex flex-col">
            {/* Tab Navigation */}
            <div className="flex border-b border-gray-700 bg-background sticky top-0 z-10">
                <button
                    onClick={() => setActiveTab('flowchart')}
                    className={cn(
                        'px-6 py-3 text-sm font-medium transition-colors border-b-2',
                        activeTab === 'flowchart'
                            ? 'border-primary text-primary'
                            : 'border-transparent text-gray-400 hover:text-gray-300'
                    )}
                >
                    Flowchart
                </button>
                <button
                    onClick={() => setActiveTab('analysis')}
                    className={cn(
                        'px-6 py-3 text-sm font-medium transition-colors border-b-2',
                        activeTab === 'analysis'
                            ? 'border-primary text-primary'
                            : 'border-transparent text-gray-400 hover:text-gray-300'
                    )}
                >
                    Analysis
                </button>
            </div>

            {/* Tab Content */}
            <div className="flex-1 overflow-hidden">
                {activeTab === 'flowchart' && <Flowchart websiteData={websiteData} />}

                {activeTab === 'analysis' && (
                    <AnalysisView
                        websiteData={websiteData}
                        analysis={analysis}
                        loading={analyzing}
                        error={error}
                        onAnalyze={handleAnalyze}
                    />
                )}
            </div>
        </div>
    );
};

const root = document.getElementById('root');
if (root) {
    ReactDOM.createRoot(root).render(
        <React.StrictMode>
            <SidePanelApp />
        </React.StrictMode>
    );
}
