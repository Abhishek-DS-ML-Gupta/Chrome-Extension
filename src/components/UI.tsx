import React from 'react';
import { cn } from '@/utils/index';

interface CardProps extends React.HTMLAttributes<HTMLDivElement> {
    glass?: boolean;
}

export const Card = React.forwardRef<HTMLDivElement, CardProps>(
    ({ className, glass = true, ...props }, ref) => (
        <div
            ref={ref}
            className={cn(
                'bg-card rounded-lg border border-gray-700 p-4',
                glass && 'glass-effect backdrop-blur-glass',
                className
            )}
            {...props}
        />
    )
);

Card.displayName = 'Card';

interface InputProps extends React.InputHTMLAttributes<HTMLInputElement> { }

export const Input = React.forwardRef<HTMLInputElement, InputProps>(
    ({ className, ...props }, ref) => (
        <input
            ref={ref}
            className={cn(
                'w-full bg-background border border-gray-600 rounded-lg px-3 py-2',
                'text-gray-100 placeholder-gray-500',
                'focus:outline-none focus:ring-2 focus:ring-primary focus:border-transparent',
                'transition-all duration-200',
                className
            )}
            {...props}
        />
    )
);

Input.displayName = 'Input';

interface LabelProps extends React.LabelHTMLAttributes<HTMLLabelElement> { }

export const Label = React.forwardRef<HTMLLabelElement, LabelProps>(
    ({ className, ...props }, ref) => (
        <label
            ref={ref}
            className={cn(
                'block text-sm font-medium text-gray-200 mb-1',
                className
            )}
            {...props}
        />
    )
);

Label.displayName = 'Label';
