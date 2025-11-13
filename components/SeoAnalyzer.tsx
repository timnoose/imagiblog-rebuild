import React, { useState, useContext, useCallback, useMemo } from 'react';
import { DraftContext } from '../state/DraftContext';
import { analyzeSeo, generateReachTips } from '../services/geminiService';
import { SeoReport, ReachTips, Draft, SeoIssue } from '../types';
import Button from './common/Button';
import Spinner from './common/Spinner';
import MagicSpinner from './common/MagicSpinner';
import { SEO_LOADING_MESSAGES } from '../constants';


interface SeoAnalyzerProps {
    isReadOnly?: boolean;
    keywordSuggestions?: string[];
}

const SEO_PLATFORMS = ['blog', 'medium', 'substack', 'seo-landing-page'];

const getFixDetails = (issue: SeoIssue, report: SeoReport, draft: Draft | null) => {
    if (!draft) return null;
    let update: Partial<Draft> = {};
    let label = '';
    const currentSeo = (typeof draft.seo === 'object' && draft.seo !== null) ? draft.seo : {};
    
    // Use a less brittle check based on keywords in the issue message
    const message = issue.message.toLowerCase();

    if ((message.includes('title') || issue.id.includes('title')) && report.proposed.title) {
        label = 'Fix the Title';
        update = { title: report.proposed.title, seo: { ...currentSeo, title: report.proposed.title } };
    } else if ((message.includes('meta description') || issue.id.includes('meta-description')) && report.proposed.metaDescription) {
        label = 'Fix Meta Description';
        update = { seo: { ...currentSeo, description: report.proposed.metaDescription } };
    } else if ((message.includes('slug') || message.includes('url')) && report.proposed.slug) {
        label = 'Fix the Slug';
        update = { seo: { ...currentSeo, slug: report.proposed.slug } };
    } else if ((message.includes('schema') || message.includes('structured data')) && report.proposed.schemaJsonLd) {
        label = 'Add Schema Markup';
        update = { seo: { ...currentSeo, schemaJsonLd: report.proposed.schemaJsonLd } };
    } else {
        return null; // No actionable fix found for this issue
    }

    return { label, update };
};

interface IssueCardProps {
    issue: SeoIssue;
    onApply: (() => void) | null;
    isApplied: boolean;
    isReadOnly?: boolean;
    applyLabel?: string;
}

const IssueCard: React.FC<IssueCardProps> = ({ issue, onApply, isApplied, isReadOnly, applyLabel }) => {
    const severityClasses = {
        high: 'border-red-500/50 bg-red-500/10 text-red-200',
        medium: 'border-yellow-500/50 bg-yellow-500/10 text-yellow-200',
        low: 'border-blue-500/50 bg-blue-500/10 text-blue-200',
    };
    return (
        <div className={`p-3 rounded-lg border-l-4 ${severityClasses[issue.severity]}`}>
            <p className="font-semibold text-white">{issue.message}</p>
            <p className="text-sm text-ink-300 mt-1 italic">"{issue.suggestion}"</p>
            {onApply && applyLabel && !isReadOnly && (
                <div className="text-right mt-2">
                    <Button size="sm" variant="outline" onClick={onApply} disabled={isApplied}>
                        {isApplied ? '✓ Applied' : applyLabel}
                    </Button>
                </div>
            )}
        </div>
    );
};

const SeoAnalyzer: React.FC<SeoAnalyzerProps> = ({ isReadOnly = false, keywordSuggestions = [] }) => {
    const draftContext = useContext(DraftContext);

    const [seoReport, setSeoReport] = useState<SeoReport | null>(null);
    const [reachTips, setReachTips] = useState<ReachTips | null>(null);
    const [isLoading, setIsLoading] = useState(false);
    const [error, setError] = useState<string | null>(null);
    const [primaryKeyword, setPrimaryKeyword] = useState('');
    const [appliedIssueIds, setAppliedIssueIds] = useState<string[]>([]);
    const [previousScore, setPreviousScore] = useState<number | null>(null);


    if (!draftContext) return null;
    const { draft, setDraft, setLastError } = draftContext;

    const handleAnalyze = useCallback(async () => {
        if (!draft) return;
        setIsLoading(true);
        setError(null);
        setLastError(null);
        setAppliedIssueIds([]);

        if(seoReport) {
            setPreviousScore(seoReport.score);
        }

        const platform = draft.platform || 'blog';
        try {
            if (SEO_PLATFORMS.includes(platform)) {
                const report = await analyzeSeo(draft, primaryKeyword);
                setSeoReport(report);
            } else {
                const tips = await generateReachTips(draft);
                setReachTips(tips);
            }
        } catch (e) {
            const msg = e instanceof Error ? e.message : 'An unknown error occurred.';
            setError(msg);
            setLastError(msg);
        } finally {
            setIsLoading(false);
        }
    }, [draft, primaryKeyword, setLastError, seoReport]);
    
    const applyFix = (issueId: string, update: Partial<Draft>) => {
        if (!draft) return;
        
        const newUpdate = { ...update };
        if (update.seo) {
            const currentSeo = (typeof draft.seo === 'object' && draft.seo !== null) ? draft.seo : {};
            newUpdate.seo = { ...currentSeo, ...update.seo };
        }
        setDraft(newUpdate);

        setAppliedIssueIds(prev => [...prev, issueId]);
    };

    const improvementMessage = useMemo(() => {
        if (seoReport && previousScore !== null && seoReport.score > previousScore) {
            const diff = seoReport.score - previousScore;
            const messages = [
                `Stupendous! You boosted your score by ${diff} points!`,
                `Magnifico! Your SEO score just jumped ${diff} points!`,
                `Brilliant...you increased your SEO score by ${diff} points!`,
                `Look at you go! That's a ${diff} point improvement.`
            ];
            return messages[Math.floor(Math.random() * messages.length)];
        }
        return null;
    }, [seoReport, previousScore]);
    
    if (!draft) return null;

    const isSeoMode = SEO_PLATFORMS.includes(draft.platform || 'blog');

    return (
        <div className="space-y-4">
            
            {improvementMessage && (
                 <div className="p-4 bg-green-500/10 border border-green-500/30 rounded-lg text-center">
                    <p className="font-magic text-xl text-green-200">{improvementMessage}</p>
                </div>
            )}

            {isSeoMode && !isReadOnly && (
                 <div className="space-y-4">
                    {keywordSuggestions.length > 0 && (
                        <div className="p-3 bg-midnight-950 rounded-lg">
                            <h4 className="font-semibold text-sm mb-2 text-white">Keyword Suggestions:</h4>
                            <div className="flex flex-wrap gap-2">
                                {keywordSuggestions.map(kw => (
                                    <button
                                        key={kw}
                                        onClick={() => setPrimaryKeyword(kw)}
                                        className="px-3 py-1 bg-comet/20 text-white text-sm rounded-full hover:bg-comet/30 transition-colors"
                                        title={`Set "${kw}" as primary keyword`}
                                    >
                                        {kw}
                                    </button>
                                ))}
                            </div>
                            <p className="text-xs text-ink-500 mt-2">Click a suggestion or type your own keyword below.</p>
                        </div>
                    )}
                    <div>
                        <label htmlFor="primaryKeyword" className="text-sm font-semibold text-white block mb-1">Primary Keyword</label>
                        <input
                            type="text"
                            id="primaryKeyword"
                            value={primaryKeyword}
                            onChange={(e) => setPrimaryKeyword(e.target.value)}
                            placeholder="Enter a keyword and click 'Analyze'"
                            className="w-full p-2 border border-[var(--ib-card-border)] rounded-lg focus:ring-2 focus:ring-comet bg-midnight-950 text-white"
                        />
                    </div>
                     <div className="text-center">
                        <Button onClick={handleAnalyze} disabled={isLoading || !primaryKeyword.trim()}>
                            {isLoading ? <Spinner size="sm"/> : 'Analyze'}
                        </Button>
                    </div>
                </div>
            )}
            
            {error && <p className="text-red-400 bg-red-500/10 p-3 rounded-lg mt-4">{error}</p>}
            
            {isLoading && <div className="text-center"><MagicSpinner messages={SEO_LOADING_MESSAGES} /></div>}

            {!isLoading && !seoReport && !reachTips && (
                <div className="text-center text-sm text-ink-500 py-4">
                    {isReadOnly ? 'No analysis has been run for this draft.' : isSeoMode ? 'Enter a keyword and click "Analyze" to get feedback.' : 'Click "Analyze" to get feedback.'}
                </div>
            )}
            
            {seoReport && (
                <div className="space-y-4">
                    <div className="text-center">
                        <span className="text-5xl font-bold text-white">{seoReport.score}</span>
                        <span className="text-lg text-ink-500">/ 100</span>
                        <p className="text-sm">Overall SEO Score</p>
                    </div>

                    <div className="space-y-3">
                        {seoReport.issues.map(issue => {
                           const fixDetails = getFixDetails(issue, seoReport, draft);
                           return (
                                <IssueCard 
                                    key={issue.id}
                                    issue={issue}
                                    isReadOnly={isReadOnly}
                                    isApplied={appliedIssueIds.includes(issue.id)}
                                    applyLabel={fixDetails?.label}
                                    onApply={fixDetails ? () => applyFix(issue.id, fixDetails.update) : null}
                                />
                           );
                        })}
                    </div>
                </div>
            )}

            {reachTips && (
                <div className="space-y-3">
                     <div className="p-3 bg-comet/10 rounded-lg">
                        <p className="font-semibold text-white">Hook Strength: {reachTips.hookStrength.score}/5</p>
                        <p className="text-sm text-ink-300 mt-1">{reachTips.hookStrength.feedback}</p>
                    </div>
                    <div className="p-3 bg-comet/10 rounded-lg">
                       <p className="font-semibold text-white">Ideal Post Length:</p>
                       <p className="text-sm text-ink-300 mt-1">{reachTips.idealLength}</p>
                   </div>
                   <div className="p-3 bg-comet/10 rounded-lg">
                       <p className="font-semibold text-white">Readability Tip:</p>
                       <p className="text-sm text-ink-300 mt-1">{reachTips.lineBreakSuggestion}</p>
                   </div>
                   <div className="p-3 bg-comet/10 rounded-lg">
                       <p className="font-semibold text-white">Suggested Hashtags:</p>
                       <div className="flex flex-wrap gap-2 mt-1">
                           {reachTips.hashtags.map(tag => (
                               <span key={tag} className="text-xs text-comet font-semibold">#{tag}</span>
                           ))}
                       </div>
                   </div>
                </div>
            )}
        </div>
    );
};

export default SeoAnalyzer;