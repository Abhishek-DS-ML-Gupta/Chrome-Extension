import React from 'react';
import { cn } from '@/utils/index';

interface TabsProps {
    value: string;
    onValueChange: (value: string) => void;
    children: React.ReactNode;
}

export const Tabs: React.FC<TabsProps> = ({ value, onValueChange, children }) => {
    return (
        <div>
            {React.Children.map(children, (child) => {
                if (!React.isValidElement(child)) return child;
                return React.cloneElement(child as React.ReactElement<any>, {
                    value,
                    onValueChange,
                });
            })}
        </div>
    );
};

interface TabsListProps {
    children: React.ReactNode;
    value?: string;
    onValueChange?: (value: string) => void;
}

export const TabsList: React.FC<TabsListProps> = ({ children, value, onValueChange }) => {
    return (
        <div className="flex border-b border-gray-700 bg-background sticky top-0 z-10">
            {React.Children.map(children, (child) => {
                if (!React.isValidElement(child)) return child;
                return React.cloneElement(child as React.ReactElement<any>, {
                    value,
                    onValueChange,
                });
            })}
        </div>
    );
};

interface TabsTriggerProps {
    value: string;
    children: React.ReactNode;
    parentValue?: string;
    onValueChange?: (value: string) => void;
}

export const TabsTrigger: React.FC<TabsTriggerProps> = ({
    value,
    children,
    parentValue,
    onValueChange,
}) => {
    const isActive = parentValue === value;

    return (
        <button
            onClick={() => onValueChange?.(value)}
            className={cn(
                'px-6 py-3 text-sm font-medium transition-colors border-b-2',
                isActive
                    ? 'border-primary text-primary'
                    : 'border-transparent text-gray-400 hover:text-gray-300'
            )}
        >
            {children}
        </button>
    );
};

interface TabsContentProps {
    value: string;
    children: React.ReactNode;
    parentValue?: string;
}

export const TabsContent: React.FC<TabsContentProps> = ({
    value,
    children,
    parentValue,
}) => {
    if (parentValue !== value) return null;

    return <div className="w-full h-screen">{children}</div>;
};
