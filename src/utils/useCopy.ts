'use client';
import { useEffect, useRef, useState } from 'react';

export function useCopy() {
    const [copied, setCopied] = useState<string | null>(null);
    const timer = useRef<ReturnType<typeof setTimeout> | undefined>(undefined);

    useEffect(() => () => clearTimeout(timer.current), []);

    const copy = (text: string, key = text) => {
        navigator.clipboard.writeText(text).catch(() => {});
        setCopied(key);
        clearTimeout(timer.current);
        timer.current = setTimeout(() => setCopied(null), 2000);
    };

    return { copied, copy };
}
