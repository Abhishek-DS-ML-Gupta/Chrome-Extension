import React, { useState, useEffect } from 'react';
import { ArrowLeft, Check, AlertCircle } from 'lucide-react';
import { Button } from '@/components/Button';
import { Card, Input, Label } from '@/components/UI';
import { apiKeyService, storage } from '@/services/storage';
import { groqService } from '@/services/groq';
import { StorageData } from '@/types/index';

interface SettingsProps {
    onBack: () => void;
}

export const Settings: React.FC<SettingsProps> = ({ onBack }) => {
    const [apiKey, setApiKey] = useState('');
    const [hasExistingKey, setHasExistingKey] = useState(false);
    const [preferredModel, setPreferredModel] = useState('llama-3.3-70b-versatile');
    const [darkMode, setDarkMode] = useState(true);
    const [saving, setSaving] = useState(false);
    const [validating, setValidating] = useState(false);
    const [saveStatus, setSaveStatus] = useState<'idle' | 'success' | 'error'>('idle');
    const [validationStatus, setValidationStatus] = useState<'idle' | 'valid' | 'invalid'>('idle');
    const [error, setError] = useState('');

    useEffect(() => {
        const loadSettings = async () => {
            try {
                const data = await storage.getAll();
                if (data.apiKey) {
                    setHasExistingKey(true);
                }
                if (data.preferredModel) {
                    setPreferredModel(data.preferredModel);
                }
                setDarkMode(data.darkMode !== false);
            } catch (err) {
                setError(err instanceof Error ? err.message : 'Failed to load settings');
            }
        };

        loadSettings();
    }, []);

    const handleSaveSettings = async () => {
        setSaving(true);
        setError('');
        setSaveStatus('idle');

        try {
            // Only save if API key was provided
            if (apiKey.trim()) {
                await apiKeyService.saveApiKey(apiKey.trim());
                setHasExistingKey(true);
            }

            await storage.save({
                preferredModel,
                darkMode,
            });

            setSaveStatus('success');
            setTimeout(() => setSaveStatus('idle'), 2000);
        } catch (err) {
            setError(err instanceof Error ? err.message : 'Save failed');
            setSaveStatus('error');
        } finally {
            setSaving(false);
        }
    };

    const handleValidateApiKey = async () => {
        if (!apiKey.trim()) {
            setError('Please enter your API key');
            return;
        }

        setValidating(true);
        setValidationStatus('idle');

        try {
            const isValid = await groqService.validateApiKey(apiKey);

            if (isValid) {
                setValidationStatus('valid');
                setError('');
                // Save the key if valid
                await apiKeyService.saveApiKey(apiKey.trim());
                setHasExistingKey(true);
            } else {
                setValidationStatus('invalid');
                setError('Invalid API key. Please check and try again.');
            }
        } catch (err) {
            setValidationStatus('invalid');
            setError(
                err instanceof Error ? err.message : 'Failed to validate API key'
            );
        } finally {
            setValidating(false);
        }
    };

    return (
        <div className="w-full max-w-xl bg-gradient-to-br from-background to-card min-h-screen p-6 text-gray-100">
            {/* Header */}
            <div className="flex items-center gap-4 mb-6">
                <button
                    onClick={onBack}
                    className="p-2 hover:bg-card rounded-lg transition-colors"
                    aria-label="Back"
                >
                    <ArrowLeft className="w-5 h-5" />
                </button>
                <h1 className="text-2xl font-bold">Settings</h1>
            </div>

            {/* Error Message */}
            {error && (
                <Card className="mb-4 border-red-500/50 bg-red-900/20 flex gap-2">
                    <AlertCircle className="w-4 h-4 text-red-400 flex-shrink-0" />
                    <p className="text-sm text-red-200">{error}</p>
                </Card>
            )}

            {/* API Key Section */}
            <Card className="mb-6">
                <h2 className="text-lg font-semibold mb-4">Groq API Configuration</h2>

                <div className="space-y-4">
                    <div>
                        <Label htmlFor="apiKey">Groq API Key</Label>
                        <div className="flex gap-2">
                            <Input
                                id="apiKey"
                                type="password"
                                placeholder={hasExistingKey ? "API Key is set (enter new key to change)" : "sk-..."}
                                value={apiKey}
                                onChange={(e) => setApiKey(e.target.value)}
                                className="flex-1"
                            />
                            <Button
                                onClick={handleValidateApiKey}
                                isLoading={validating}
                                variant="secondary"
                                className="flex-shrink-0"
                            >
                                Validate
                            </Button>
                        </div>
                        <p className="text-xs text-gray-400 mt-2">
                            Get your API key from{' '}
                            <a
                                href="https://console.groq.com"
                                target="_blank"
                                rel="noopener noreferrer"
                                className="text-primary hover:underline"
                            >
                                console.groq.com
                            </a>
                        </p>

                        {validationStatus === 'valid' && (
                            <div className="flex items-center gap-2 mt-2 text-green-400 text-sm">
                                <Check className="w-4 h-4" />
                                Valid API Key
                            </div>
                        )}

                        {validationStatus === 'invalid' && (
                            <div className="flex items-center gap-2 mt-2 text-red-400 text-sm">
                                <AlertCircle className="w-4 h-4" />
                                Invalid API Key
                            </div>
                        )}
                    </div>

                    <div>
                        <Label htmlFor="model">Preferred Model</Label>
                        <select
                            id="model"
                            value={preferredModel}
                            onChange={(e) => setPreferredModel(e.target.value)}
                            className="w-full bg-background border border-gray-600 rounded-lg px-3 py-2 text-gray-100 focus:outline-none focus:ring-2 focus:ring-primary focus:border-transparent transition-all duration-200"
                        >
                            <option value="llama-3.3-70b-versatile">
                                Llama 3.3 70B (Recommended)
                            </option>
                            <option value="llama-3-70b-8k">Llama 3 70B</option>
                            <option value="mixtral-8x7b-32768">Mixtral 8x7B</option>
                        </select>
                        <p className="text-xs text-gray-400 mt-2">
                            Select which model to use for analysis
                        </p>
                    </div>
                </div>
            </Card>

            {/* Appearance Section */}
            <Card className="mb-6">
                <h2 className="text-lg font-semibold mb-4">Appearance</h2>

                <label className="flex items-center gap-3 cursor-pointer">
                    <input
                        type="checkbox"
                        checked={darkMode}
                        onChange={(e) => setDarkMode(e.target.checked)}
                        className="w-4 h-4 bg-background border border-gray-600 rounded checked:bg-primary cursor-pointer"
                    />
                    <span className="text-sm text-gray-300">Dark Mode</span>
                </label>
                <p className="text-xs text-gray-400 mt-2">
                    Currently applied to the extension UI
                </p>
            </Card>

            {/* Save Button */}
            <div className="space-y-3">
                <Button
                    onClick={handleSaveSettings}
                    isLoading={saving}
                    variant="primary"
                    className="w-full"
                >
                    {saving ? 'Saving...' : 'Save Settings'}
                </Button>

                {saveStatus === 'success' && (
                    <div className="flex items-center justify-center gap-2 text-green-400 text-sm py-2 bg-green-900/20 rounded-lg border border-green-500/30">
                        <Check className="w-4 h-4" />
                        Settings saved successfully
                    </div>
                )}
            </div>

            {/* Info Section */}
            <Card className="mt-6 bg-blue-900/20 border-blue-500/30">
                <h3 className="font-medium text-blue-200 mb-2">About</h3>
                <p className="text-xs text-blue-300 leading-relaxed">
                    RouteFlow AI analyzes your website's navigation structure and generates
                    insights using the Groq API. Your API key is stored securely in your
                    browser's local storage.
                </p>
            </Card>
        </div>
    );
};
