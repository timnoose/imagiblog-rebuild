import React, { useContext, useState, useMemo } from 'react';
import { DraftContext } from '../state/DraftContext';
import { ProfileContext } from '../state/ProfileContext';
import Button from './common/Button';
import { Platform } from '../types';
import SeoAnalyzer from './SeoAnalyzer';

interface ExportProps {
  handleNewDraft: () => void;
}

const ExportCard: React.FC<{
    emoji: string;
    title: string;
    description: string;
    buttonText: string;
    onClick: () => void;
    copied: boolean;
}> = ({ emoji, title, description, buttonText, onClick, copied }) => (
    <div className="ib-card p-6 flex flex-col">
        <div className="flex-grow">
            <span className="text-4xl" role="img" aria-label="icon">{emoji}</span>
            <h3 className="text-lg font-bold font-heading mt-2 text-white">{title}</h3>
            <p className="text-sm text-ink-300 mt-2">{description}</p>
        </div>
        <Button 
            variant="outline" 
            className="w-full mt-6"
            onClick={onClick}
        >
            {copied ? '✓ Copied!' : buttonText}
        </Button>
    </div>
);

const PublishCard: React.FC<{
    icon: string;
    title: string;
    description: string;
    buttonText: string;
    onClick: () => void;
    copied: boolean;
}> = ({ icon, title, description, buttonText, onClick, copied }) => (
    <div className="ib-card p-4 flex items-center gap-4">
        <div className="text-3xl" role="img" aria-label={`${title} icon`}>{icon}</div>
        <div className="flex-grow">
            <h3 className="font-bold font-heading text-white">{title}</h3>
            <p className="text-xs text-ink-300">{description}</p>
        </div>
        <Button 
            variant="outline"
            size="sm"
            onClick={onClick}
            className="flex-shrink-0"
        >
            {copied ? '✓ Copied!' : buttonText}
        </Button>
    </div>
);

const PremiumFeatureWrapper: React.FC<{ isLocked: boolean; onUpgradeClick: () => void; children: React.ReactNode }> = ({ isLocked, onUpgradeClick, children }) => {
    if (!isLocked) return <>{children}</>;

    return (
        <div className="relative group w-full">
            {children}
            <div className="absolute inset-0 bg-midnight-900/50 backdrop-blur-sm z-10 flex flex-col items-center justify-center rounded-lg p-2 text-center opacity-0 group-hover:opacity-100 transition-opacity">
                <p className="text-white font-bold text-sm">Available in Studio</p>
                <Button size="sm" className="mt-2" onClick={onUpgradeClick}>Upgrade</Button>
            </div>
        </div>
    );
};


const Export: React.FC<ExportProps> = ({ handleNewDraft }) => {
    const [copiedStates, setCopiedStates] = useState<Record<string, boolean>>({});
    const draftContext = useContext(DraftContext);
    const profileContext = useContext(ProfileContext);

    if (!draftContext || !profileContext) throw new Error("Context could not be found.");
    const { draft, plan, setIsUpgradeModalOpen } = draftContext;
    const { profile } = profileContext;

    const isStudioPlan = plan === 'STUDIO';

    const getFinalContent = useMemo(() => (format: 'html' | 'markdown' | 'text'): string => {
        if (!draft) return '';
        
        const { title, hook, html, markdown, cta, assets, quote, platform } = draft;
        const brandColor = profile?.brandColor || '#1E90FF';

        // 1. Title
        let formattedTitle = '';
        if (title) {
            formattedTitle = format === 'html' ? `<h1>${title}</h1>\n` : `# ${title}\n\n`;
        }
        
        // 2. Hook
        let formattedHook = '';
        if (hook) {
            formattedHook = format === 'html' ? `<p><em>${hook}</em></p>\n` : `*${hook}*\n\n`;
        }

        // 3. Hero Image
        let imagePart = '';
        const heroAsset = assets?.[0];
        if (heroAsset?.type === 'image' && heroAsset.url) {
            const imageAlt = heroAsset.alt || 'Hero image for blog post';
            if (format === 'html') {
                imagePart = `<img src="${heroAsset.url}" alt="${imageAlt}" style="width:100%; height:auto; border-radius: 8px; margin-bottom: 1.5rem;" />\n`;
            } else if (format !== 'text') {
                imagePart = `![${imageAlt}](${heroAsset.url})\n\n`;
            }
        }

        // 4. Body
        let body = (format === 'html' ? html : markdown) || '';

        // 5. Quote Injection
        if (quote?.text && quote.author) {
            let quoteBlock = '';
            if (format === 'html') {
                const accentColor = quote.accentColor || '#1E90FF';
                const logoHtml = (quote.useLogo && quote.logoUrl) 
                    ? `<img src="${quote.logoUrl}" alt="Brand Logo" style="position: absolute; top: 1rem; right: 1rem; width: 64px; height: 64px; border-radius: 8px; object-fit: contain; background: rgba(255,255,255,0.1); padding: 4px;" />` 
                    : '';

                quoteBlock = `<div style="position: relative; background-color: #FEFCE8; color: #1f2937; border-left: 5px solid ${accentColor}; padding: 1.5rem; margin: 1.5rem 0; border-radius: 0 12px 12px 0; font-family: 'Inter', sans-serif; box-shadow: 0 4px 6px -1px rgba(0,0,0,0.1), 0 2px 4px -1px rgba(0,0,0,0.06);">
                    ${logoHtml}
                    <blockquote style="margin: 0;">
                        <p style="font-size: 1.25em; font-weight: 600; color: #111827; line-height: 1.5; margin: 0 0 1rem 0; padding-right: 4.5rem;">&ldquo;${quote.text}&rdquo;</p>
                        <cite style="display: block; text-align: right; font-style: normal; color: ${accentColor};">&mdash; ${quote.author}</cite>
                    </blockquote>
                </div>`;
            } else if (format === 'markdown') {
                quoteBlock = `\n> ${quote.text}\n> \n> &mdash; ${quote.author}\n`;
            }

            if (body.includes('[INSERT_QUOTE_HERE]')) {
                body = body.replace('[INSERT_QUOTE_HERE]', quoteBlock);
            } else {
                body += '\n' + quoteBlock;
            }
        }

        // 6. CTA
        let ctaPart = '';
        if (cta?.enabled && cta.label) {
            const hasUrl = cta.url && cta.url.trim() !== '';
            if (format === 'html') {
                const buttonHtml = hasUrl
                    ? `<a href="${cta.url}" target="_blank" rel="noopener noreferrer" style="display: inline-block; background-color: ${brandColor}; color: #FFFFFF; padding: 0.75rem 1.5rem; border-radius: 12px; text-decoration: none; font-weight: bold;">${cta.label}</a>`
                    : `<div style="display: inline-block; background-color: #5A6472; color: #FFFFFF; padding: 0.75rem 1.5rem; border-radius: 12px; font-weight: bold; cursor: not-allowed;">${cta.label}</div>`;
                
                ctaPart = `\n<div style="background-color: #0D1B2A; border-left: 4px solid ${brandColor}; padding: 1.5rem; margin-top: 2rem; border-radius: 0 8px 8px 0;">
  ${cta.subtext ? `<p style="margin-top: 0; margin-bottom: 1rem; color: #E6EAF1;">${cta.subtext}</p>` : ''}
  ${buttonHtml}
</div>`;
            } else {
                const ctaMarkdown = hasUrl
                    ? `\n\n---\n\n*${cta.subtext || ''}*\n\n[**${cta.label}**](${cta.url})`
                    : `\n\n---\n\n*${cta.subtext || ''}*\n\n**${cta.label}**`;
                ctaPart = ctaMarkdown;
            }
        }
        
        const fullContent = formattedTitle + formattedHook + imagePart + body + ctaPart;

        if (format === 'text') {
            return fullContent
                .replace(/<[^>]*>/g, '') // strip html tags
                .replace(/(\*|_|#|`|~|>|!\[.*\]\(.*\)|\[.*\]\(.*\))/g, '') // strip markdown
                .replace(/---/g, '') // remove separators
                .trim();
        }

        return fullContent;
    }, [draft, profile]);

    const handleCopy = (format: 'html' | 'markdown' | 'text', key: string) => {
        navigator.clipboard.writeText(getFinalContent(format)).then(() => {
            setCopiedStates({ [key]: true });
            setTimeout(() => setCopiedStates(prev => ({ ...prev, [key]: false })), 2000);
        });
    };
    
    const handleDownload = (format: 'markdown' | 'json', key: string) => {
        let content = '';
        let filename = '';
        let mime = '';

        if(format === 'json') {
            const currentSeo = (draft?.seo && typeof draft.seo === 'object') ? draft.seo : {};
            const metaData = { ...currentSeo, altText: draft?.assets?.[0]?.alt };
            content = JSON.stringify(metaData, null, 2);
            filename = 'seo-metadata.json';
            mime = 'application/json';
        } else {
            content = getFinalContent('markdown');
            filename = `${draft?.seo?.slug || 'draft'}.md`;
            mime = 'text/markdown';
        }
        
        const blob = new Blob([content], { type: mime });
        const url = URL.createObjectURL(blob);
        const a = document.createElement('a');
        a.href = url;
        a.download = filename;
        document.body.appendChild(a);
        a.click();
        document.body.removeChild(a);
        URL.revokeObjectURL(url);
        
        setCopiedStates({ [key]: true });
        setTimeout(() => setCopiedStates(prev => ({ ...prev, [key]: false })), 2000);
    };
    
    const handleShare = (platform: 'twitter' | 'linkedin') => {
        const postTitle = draft?.title || "My New Blog Post";
        const shareText = `I just wrote a new blog post titled "${postTitle}" using ImagiBlog! Check it out: [YOUR_BLOG_URL_HERE] #blogging #AI`;
        let url = '';
        if (platform === 'twitter') {
            url = `https://twitter.com/intent/tweet?text=${encodeURIComponent(shareText)}`;
        } else if (platform === 'linkedin') {
            url = `https://www.linkedin.com/sharing/share-offsite/?url=${encodeURIComponent('https://your-site.com/blog-post-url')}`; // LinkedIn requires a real URL
        }
        window.open(url, '_blank', 'noopener,noreferrer');
    };
    
    if (!draft) return <div className="text-center">Loading draft...</div>;

    const finalHtml = getFinalContent('html');

    return (
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-8 items-start">
            <div className="ib-card p-8 lg:sticky top-24">
                <h2 className="text-2xl font-heading text-white font-bold border-b-2 border-comet/20 pb-2 mb-4">Final Post Preview 🚀</h2>
                <div 
                    className="prose max-w-none h-[70vh] overflow-y-auto border border-[var(--ib-card-border)] p-4 rounded-lg bg-midnight-950"
                    dangerouslySetInnerHTML={{ __html: finalHtml || '<p class="text-ink-700">Your post is empty.</p>' }}
                ></div>
            </div>
            
            <div className="space-y-6">
                <div className="ib-card p-8">
                    <h2 className="text-2xl font-heading text-white font-bold border-b-2 border-comet/20 pb-2 mb-4">Export Your Post</h2>
                    <p className="text-ink-300 mb-6">You're ready to publish! Choose the best option for your needs below.</p>
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                        <ExportCard emoji="🌐" title="Copy Full Post (HTML)" description="Copies the formatted post, including the image and CTA. Perfect for pasting directly into a website editor like Squarespace or WordPress." buttonText="Copy HTML" onClick={() => handleCopy('html', 'html')} copied={copiedStates['html']} />
                        <ExportCard emoji="📄" title="Copy Plain Text" description="Copies the post as simple text without formatting. Ideal for pasting into Google Docs, emails, or other documents." buttonText="Copy Plain Text" onClick={() => handleCopy('text', 'text')} copied={copiedStates['text']} />
                        <ExportCard emoji="📝" title="Download Markdown" description="Downloads a .md file of your post with Markdown formatting. Great for developers or platforms like Ghost and Substack." buttonText="Download .md File" onClick={() => handleDownload('markdown', 'md')} copied={copiedStates['md']} />
                        <ExportCard emoji="🏷️" title="Download SEO JSON" description="Downloads a file with the SEO title, description, slug, and keywords. Share this with your web developer or use it in your CMS." buttonText="Download SEO File" onClick={() => handleDownload('json', 'seo')} copied={copiedStates['seo']} />
                    </div>
                </div>

                <div className="ib-card p-8">
                    <h2 className="text-2xl font-heading text-white font-bold border-b-2 border-comet/20 pb-2 mb-4">Publish & Share</h2>
                    <div className="space-y-3">
                        <h3 className="text-lg font-bold text-white">Publishing Guides</h3>
                        <p className="text-sm text-ink-300 -mt-2 mb-4">Quick-copy your content in the right format for popular platforms.</p>
                        <PublishCard icon="🌐" title="WordPress / CMS" description="Copies full HTML. Paste into the 'Code' or 'Text' editor." buttonText="Copy HTML" onClick={() => handleCopy('html', 'wp')} copied={copiedStates['wp']} />
                        <PublishCard icon="Ⓜ️" title="Medium / Substack" description="Copies clean Markdown. Paste directly into the editor." buttonText="Copy Markdown" onClick={() => handleCopy('markdown', 'medium')} copied={copiedStates['medium']} />
                        <PublishCard icon="🔗" title="LinkedIn / Facebook" description="Copies plain text for easy sharing in social posts." buttonText="Copy Text" onClick={() => handleCopy('text', 'linkedin')} copied={copiedStates['linkedin']} />
                    </div>
                     <div className="pt-6 mt-4 border-t border-[var(--ib-card-border)]">
                        <h3 className="text-lg font-bold text-white">Premium Exports (Studio)</h3>
                        <p className="text-sm text-ink-300 mb-4">Directly export or schedule your content to other platforms.</p>
                        <div className="flex flex-wrap gap-4 mt-2">
                             <PremiumFeatureWrapper isLocked={!isStudioPlan} onUpgradeClick={() => setIsUpgradeModalOpen(true)}>
                                <Button variant="outline" size="sm" disabled={!isStudioPlan} onClick={() => alert("Coming soon!")}>Export to Notion</Button>
                            </PremiumFeatureWrapper>
                            <PremiumFeatureWrapper isLocked={!isStudioPlan} onUpgradeClick={() => setIsUpgradeModalOpen(true)}>
                                <Button variant="outline" size="sm" disabled={!isStudioPlan} onClick={() => alert("Coming soon!")}>Schedule to CMS</Button>
                            </PremiumFeatureWrapper>
                            <PremiumFeatureWrapper isLocked={!isStudioPlan} onUpgradeClick={() => setIsUpgradeModalOpen(true)}>
                                <Button variant="outline" size="sm" disabled={!isStudioPlan} onClick={() => alert("Coming soon!")}>Download as PDF</Button>
                            </PremiumFeatureWrapper>
                        </div>
                    </div>
                </div>

                 <div className="text-center">
                    <Button onClick={handleNewDraft} size="lg">
                       ✨ Start a New Draft
                    </Button>
                </div>
            </div>
        </div>
    );
};

export default Export;