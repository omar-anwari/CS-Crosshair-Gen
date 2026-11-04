import React from 'react';

const Section: React.FC<{ title?: string; children: React.ReactNode }> = ({ title, children }) => (
    <section
        className="p-4 sm:p-5"
        style={{
            background: '#16161f',
            borderRadius: '8px',
            border: '1px solid rgba(139, 92, 246, 0.1)',
        }}
    >
        {title && (
            <h2 style={{
                fontSize: '11px',
                fontWeight: '600',
                textTransform: 'uppercase',
                letterSpacing: '0.05em',
                color: '#6b6b80',
                marginBottom: '16px',
            }}>
                {title}
            </h2>
        )}
        {children}
    </section>
);

export default Section;
