import React, { useState } from 'react';
import { Popup } from '@/components/Popup';
import { Settings } from '@/components/Settings';
import '@/styles/globals.css';

export const PopupApp: React.FC = () => {
    const [showSettings, setShowSettings] = useState(false);

    return (
        <div className="w-full h-full">
            {showSettings ? (
                <Settings onBack={() => setShowSettings(false)} />
            ) : (
                <Popup onOpenSettings={() => setShowSettings(true)} />
            )}
        </div>
    );
};
