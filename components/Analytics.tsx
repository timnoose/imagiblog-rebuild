import React, { useContext, useMemo } from 'react';
import { DraftContext } from '../state/DraftContext';
import Button from './common/Button';

interface AnalyticsProps {
  handleNewDraft: () => void;
}

const Analytics: React.FC<AnalyticsProps> = ({ handleNewDraft }) => {
    const draftContext = useContext(DraftContext);

    if (!draftContext) {
        return <div>Loading...</div>;
    }

    const { listDrafts } = draftContext;

    // Filter for drafts that look "published" (have substantial HTML content)
    const publishedDrafts = listDrafts().filter(d => d.html && d.html.length > 100);

    return (
        <div className="space-y-8">
            <div>
                <h2 className="text-3xl font-heading text-white text-center font-bold">Post Analytics 📊</h2>
                <p className="text-center text-ink-300 max-w-2xl mx-auto mt-2">
                    Review the performance of your published posts. 
                    <span className="block text-sm mt-1 text-cyan-400/70">Note: This is mock data for demonstration purposes. Connect your analytics to see real data (coming soon).</span>
                </p>
            </div>
            
            <div className="ib-card p-6 md:p-8 space-y-4 max-w-4xl mx-auto">
                {publishedDrafts.length > 0 ? (
                    publishedDrafts.map(draft => {
                        // Generate stable mock data based on draft ID
                        const views = useMemo(() => {
                            const hash = draft.id.split('').reduce((acc, char) => acc + char.charCodeAt(0), 0);
                            return (hash % 5000) + 200;
                        }, [draft.id]);
                        
                        const shares = useMemo(() => {
                             const hash = draft.id.split('').reduce((acc, char) => acc + char.charCodeAt(0) * 2, 0);
                            return Math.floor((hash % 100) + (views / 50));
                        }, [draft.id, views]);

                        const maxViews = 5200; // A static max for consistent bar width
                        const viewPercentage = (views / maxViews) * 100;

                        return (
                            <div key={draft.id} className="p-4 border-b border-[var(--ib-card-border)] last:border-b-0">
                                <h3 className="font-bold text-white truncate">{draft.title || 'Untitled Post'}</h3>
                                <p className="text-xs text-ink-500">Published: {new Date(draft.updatedAt).toLocaleDateString()}</p>
                                
                                <div className="mt-3 space-y-2">
                                    <div className="flex justify-between items-center text-sm">
                                        <span className="font-semibold text-ink-300">Views: {views.toLocaleString()}</span>
                                        <span className="font-semibold text-ink-300">Shares: {shares.toLocaleString()}</span>
                                    </div>
                                    <div className="w-full bg-midnight-950 rounded-full h-2.5">
                                        <div className="bg-comet h-2.5 rounded-full" style={{ width: `${viewPercentage}%` }}></div>
                                    </div>
                                </div>
                            </div>
                        );
                    })
                ) : (
                    <div className="text-center py-12">
                        <h3 className="text-xl font-bold text-white">No Published Posts Yet</h3>
                        <p className="mt-2 text-ink-300">Once you create and export a post, its analytics will appear here.</p>
                    </div>
                )}
            </div>

            <div className="text-center pt-6 border-t border-[var(--ib-card-border)]">
                <Button onClick={handleNewDraft} size="lg">
                    ✨ Start a New Draft
                </Button>
            </div>
        </div>
    );
};

export default Analytics;