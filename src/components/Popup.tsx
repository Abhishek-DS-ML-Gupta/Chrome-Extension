import React, { useState, useEffect } from 'react';
import { Globe, Settings, AlertCircle } from 'lucide-react';
import { Button } from '@/components/Button';
import { Card } from '@/components/UI';
import { crawler } from '@/services/crawler';
import { formatUrl } from '@/utils/index';
import { storage } from '@/services/storage';

export interface PopupProps {
    onOpenSettings: () => void;
}

export const Popup: React.FC<PopupProps> = ({ onOpenSettings }) => {
    const [url, setUrl] = useState<string>('');
    const [title, setTitle] = useState<string>('');
    const [favicon, setFavicon] = useState<string>('');
    const [scanning, setScanning] = useState(false);
    const [analyzed, setAnalyzed] = useState(false);
    const [error, setError] = useState<string>('');

    useEffect(() => {
        // Get current tab info
        chrome.tabs.query({ active: true, currentWindow: true }, (tabs) => {
            const tab = tabs[0];
            if (tab) {
                setUrl(tab.url || '');
                setTitle(tab.title || 'Untitled');
                if (tab.favIconUrl) {
                    setFavicon(tab.favIconUrl);
                }
            }
        });

        // Check if we have analyzed data
        checkAnalyzedState();
    }, []);

    const checkAnalyzedState = async () => {
        try {
            const data = await storage.get(['websiteData']);
            setAnalyzed(!!data.websiteData);
        } catch {
            // Fail silently
        }
    };

    const handleScanWebsite = async () => {
        setScanning(true);
        setError('');

        try {
            const websiteData = await crawler.crawlCurrentPage();
            await storage.save({ websiteData });
            setAnalyzed(true);
            setError('');

            // Brief success message
            setTimeout(async () => {
                try {
                    // Open side panel
                    const tabs = await new Promise<chrome.tabs.Tab[]>((resolve) => {
                        chrome.tabs.query({ active: true, currentWindow: true }, resolve);
                    });

                    if (tabs[0]?.id) {
                        chrome.sidePanel.open({ tabId: tabs[0].id }).catch(() => {
                            // Fallback if sidePanel API not available
                        });
                    }
                } catch {
                    // Handle error silently
                }
            }, 500);
        } catch (err) {
            setError(err instanceof Error ? err.message : 'Failed to scan website');
        } finally {
            setScanning(false);
        }
    };

    const handleAnalyzeWithAI = async () => {
        try {
            const data = await storage.get(['websiteData']);
            if (data.websiteData) {
                // Open side panel and show analysis tab
                const tabs = await new Promise<chrome.tabs.Tab[]>((resolve) => {
                    chrome.tabs.query({ active: true, currentWindow: true }, resolve);
                });

                if (tabs[0]?.id) {
                    chrome.sidePanel.open({ tabId: tabs[0].id }).catch(() => {
                        // Handle error
                    });

                    // Send message to the side panel
                    chrome.runtime.sendMessage(
                        { type: 'SHOW_ANALYSIS', data: data.websiteData },
                        () => {
                            // Response handling
                        }
                    );
                }
            }
        } catch (err) {
            setError(err instanceof Error ? err.message : 'Failed to open analysis');
        }
    };

    return (
        <div className="w-96 bg-gradient-to-br from-background to-card p-6 text-gray-100">
            {/* Header */}
            <div className="flex items-center justify-between mb-6">
                <div className="flex items-center gap-2">
                    <Globe className="w-5 h-5 text-primary" />
                    <h1 className="text-lg font-bold">RouteFlow AI</h1>
                </div>
                <button
                    onClick={onOpenSettings}
                    className="p-2 hover:bg-card rounded-lg transition-colors"
                    aria-label="Settings"
                >
                    <Settings className="w-4 h-4 text-gray-400" />
                </button>
            </div>

            {/* Website Info Card */}
            <Card className="mb-6">
                <div className="flex items-start gap-3">
                    {favicon && (
                        <img
                            src={favicon}
                            alt="Favicon"
                            className="w-8 h-8 rounded flex-shrink-0"
                            onError={(e) => {
                                (e.target as HTMLImageElement).style.display = 'none';
                            }}
                        />
                    )}
                    <div className="flex-1 min-w-0">
                        <p className="font-medium text-sm text-gray-300 truncate">{title}</p>
                        <p className="text-xs text-gray-500 truncate">{formatUrl(url)}</p>
                    </div>
                </div>
            </Card>

            {/* Error Message */}
            {error && (
                <Card className="mb-4 border-red-500/50 bg-red-900/20 flex gap-2">
                    <AlertCircle className="w-4 h-4 text-red-400 flex-shrink-0 mt-0.5" />
                    <p className="text-sm text-red-200">{error}</p>
                </Card>
            )}

            {/* Success Message */}
            {analyzed && !error && (
                <Card className="mb-4 border-green-500/50 bg-green-900/20">
                    <p className="text-sm text-green-200">✓ Website scanned successfully</p>
                </Card>
            )}

            {/* Action Buttons */}
            <div className="space-y-3">
                <Button
                    onClick={handleScanWebsite}
                    isLoading={scanning}
                    variant="primary"
                    className="w-full"
                >
                    {scanning ? 'Scanning...' : 'Scan Website'}
                </Button>

                <Button
                    onClick={handleAnalyzeWithAI}
                    variant="secondary"
                    disabled={!analyzed || scanning}
                    className="w-full"
                >
                    Analyze with AI
                </Button>
            </div>

            {/* Footer */}
            <p className="text-xs text-gray-500 text-center mt-4">
                v1.0.0 • Powered by Groq
            </p>
        </div>
    );
};

