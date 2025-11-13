import React from 'react';

interface QuoteCardProps {
    text: string;
    author: string;
    accentColor?: string;
    logoUrl?: string;
    className?: string;
}

const QuoteCard: React.FC<QuoteCardProps> = ({ text, author, accentColor = '#1E90FF', logoUrl, className }) => {
    return (
        <div 
            className={`p-6 relative font-heading rounded-r-lg shadow-md ${className}`}
            style={{ 
                borderLeft: `5px solid ${accentColor}`,
                backgroundColor: '#FEFCE8',
                color: '#1f2937'
            }}
        >
            {logoUrl && (
                <img 
                    src={logoUrl} 
                    alt="Brand Logo" 
                    className="absolute top-4 right-4 w-16 h-16 rounded-lg object-contain bg-white/10 p-1"
                />
            )}
            <blockquote className="m-0">
                <p className="text-xl font-semibold text-gray-900 leading-tight pr-20">&ldquo;{text}&rdquo;</p>
                <cite 
                    className="block text-right mt-4 not-italic"
                    style={{ color: accentColor }}
                >
                    &mdash; {author}
                </cite>
            </blockquote>
        </div>
    );
};

export default QuoteCard;