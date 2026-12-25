import React from 'react';

const Section: React.FC<{
    title: string;
    className?: string;
    actions?: React.ReactNode;
    children: React.ReactNode;
}> = ({ title, className = '', actions, children }) => (
    <section className={`panel ${className}`}>
        <div className="panel-head">
            <h2>{title}</h2>
            {actions}
        </div>
        {children}
    </section>
);

export default Section;
