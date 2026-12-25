'use client';
import React, { useId, useState } from 'react';

export const Row: React.FC<{ label: string; htmlFor?: string; id?: string; children: React.ReactNode }> = ({
    label,
    htmlFor,
    id,
    children,
}) => (
    <div className="setting">
        {htmlFor ? <label htmlFor={htmlFor}>{label}</label> : <span id={id}>{label}</span>}
        {children}
    </div>
);

const NumberField: React.FC<{
    label: string;
    value: number;
    min: number;
    max: number;
    step: number;
    onChange: (value: number) => void;
}> = ({ label, value, min, max, step, onChange }) => {
    const [draft, setDraft] = useState<string | null>(null);
    const decimals = step < 1 ? 2 : 0;

    return (
        <input
            type="text"
            inputMode="decimal"
            className="num"
            aria-label={`${label} value`}
            value={draft ?? value.toFixed(decimals)}
            onFocus={(e) => e.currentTarget.select()}
            onChange={(e) => {
                setDraft(e.target.value);
                const typed = parseFloat(e.target.value);
                if (Number.isNaN(typed)) return;
                const clamped = Math.min(max, Math.max(min, typed));
                onChange(Number(clamped.toFixed(decimals)));
            }}
            onBlur={() => setDraft(null)}
            onKeyDown={(e) => {
                if (e.key === 'Enter') e.currentTarget.blur();
            }}
        />
    );
};

export const Slider: React.FC<{
    label: string;
    value: number;
    display?: string;
    min: number;
    max: number;
    step?: number;
    onChange: (value: number) => void;
}> = ({ label, value, display, min, max, step = 1, onChange }) => {
    const id = useId();
    const fill = ((Math.min(max, Math.max(min, value)) - min) / (max - min)) * 100;

    return (
        <Row label={label} htmlFor={id}>
            <input
                id={id}
                type="range"
                min={min}
                max={max}
                step={step}
                value={value}
                aria-valuetext={display}
                onChange={(e) => onChange(parseFloat(e.target.value))}
                style={{ '--fill': `${fill}%` } as React.CSSProperties}
            />
            {display
                ? <span className="num num-static">{display}</span>
                : <NumberField label={label} value={value} min={min} max={max} step={step} onChange={onChange} />}
        </Row>
    );
};

export function Choice<T extends string | number | boolean>({
    label,
    value,
    options,
    onChange,
}: {
    label: string;
    value: T;
    options: { value: T; label: string }[];
    onChange: (value: T) => void;
}) {
    const id = useId();
    return (
        <Row label={label} id={id}>
            <div className="choice" role="group" aria-labelledby={id}>
                {options.map((opt) => (
                    <button
                        key={opt.label}
                        type="button"
                        aria-pressed={value === opt.value}
                        onClick={() => onChange(opt.value)}
                    >
                        {opt.label}
                    </button>
                ))}
            </div>
        </Row>
    );
}

const NO_YES = [
    { value: false, label: 'No' },
    { value: true, label: 'Yes' },
];

export const Toggle: React.FC<{ label: string; checked: boolean; onChange: (checked: boolean) => void }> = ({
    label,
    checked,
    onChange,
}) => <Choice label={label} value={checked} options={NO_YES} onChange={onChange} />;

export const ColorInput: React.FC<{ label: string; value: string; onChange: (hex: string) => void }> = ({
    label,
    value,
    onChange,
}) => {
    const id = useId();
    return (
        <Row label={label} htmlFor={id}>
            <span className="color-value">{value.toUpperCase()}</span>
            <input id={id} type="color" value={value} onChange={(e) => onChange(e.target.value)} />
        </Row>
    );
};
