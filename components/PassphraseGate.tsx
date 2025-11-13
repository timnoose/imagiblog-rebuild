import React, { useState, useMemo, useEffect } from 'react';
import Button from './common/Button';
import Logo from './common/Logo';

// --- Type definition for an example ---
interface Example {
    prompt: string;
    image: string;
    title: string;
    excerpt: string;
    fullContent: string;
    quote: {
        text: string;
        author: string;
    };
}

// --- Embedded FAQ Page Component (Unchanged) ---
interface FaqPageProps {
    onBack: () => void;
}
const faqs = [
    {
        category: 'General',
        questions: [
            {
                q: 'What is ImagiBlog?',
                a: 'ImagiBlog is an AI-powered content creation studio designed to help you go from a simple idea to a fully-written, SEO-optimized, and uniquely illustrated blog post in minutes. It streamlines your entire workflow, from brainstorming to final export.'
            },
            {
                q: 'Who is ImagiBlog for?',
                a: 'It\'s for anyone who creates content: professional bloggers, content marketers, startup founders, freelance writers, and small business owners. If you want to publish high-quality content more efficiently, ImagiBlog is for you.'
            },
            {
                q: 'How is this different from other AI writers?',
                a: 'ImagiBlog is more than just a writer. It\'s a guided, end-to-end studio. Our key differentiators are the "Keep My Voice" analysis to ensure brand consistency, integrated AI hero image generation, and actionable one-click SEO fixes, all within a clean, step-by-step process.'
            }
        ]
    },
    {
        category: 'Content & Ownership',
        questions: [
            {
                q: 'Who owns the content ImagiBlog creates?',
                a: 'You do. 100%. All content, including text and images, generated for your account is your property. You have full ownership and can use it for any commercial or non-commercial purpose without attribution.'
            },
            {
                q: 'Is the generated content unique and plagiarism-free?',
                a: 'Our underlying AI models are designed to generate new, unique content. While the outputs are original, we always recommend running a final check with your preferred plagiarism tool for complete peace of mind, especially for academic or legal content.'
            },
            {
                q: 'Can I use the generated images commercially?',
                a: 'Yes. The images you generate are yours to use commercially, just like the text. They are perfect for hero images on your blog, social media posts, and newsletters.'
            }
        ]
    },
    {
        category: 'Features',
        questions: [
            {
                q: 'What is the "Keep My Voice" feature?',
                a: 'This is our signature feature. You provide a sample of your writing, and our AI analyzes it to understand your unique tone, style, and vocabulary. It then provides specific, actionable suggestions to make the AI-generated draft sound more like you.'
            },
            {
                q: 'What makes the Pro & Studio plans better?',
                a: 'Our paid plans use more advanced AI models, resulting in higher-quality writing that requires less editing. They also unlock higher usage limits, priority support, and access to exclusive features like our SEO analyzer, AI-generated video, and premium export options.'
            },
            {
                q: 'What platforms can I publish to?',
                a: 'ImagiBlog is designed for versatility. You can export clean HTML for any website CMS (like WordPress or Squarespace), Markdown for platforms like Ghost or Substack, or plain text for social media posts on LinkedIn, Facebook, and more.'
            }
        ]
    },
    {
        category: 'Account & Billing',
        questions: [
            {
                q: 'What happens if I hit my free plan limit?',
                a: 'If you reach your monthly limit of 5 posts or 5 images, you won\'t be able to generate more until your quota resets at the start of the next month. You can upgrade to a Pro or Studio plan at any time to continue creating content immediately.'
            },
            {
                q: 'How can I upgrade my plan?',
                a: 'You can upgrade at any time from within the app. You\'ll see an "Upgrade" button in the header or when you reach your usage limit. Our billing is handled securely.'
            },
            {
                q: 'Do you offer refunds?',
                a: 'We do not offer refunds on monthly subscription plans. If you are on an annual plan, you can cancel within the first 14 days for a full refund. You can cancel your monthly plan at any time, and you will retain access until the end of your billing period.'
            }
        ]
    }
];
const FaqItem: React.FC<{ q: string; a: string }> = ({ q, a }) => (
    <details className="ib-card p-6">
        <summary className="font-semibold text-lg text-white flex justify-between items-center cursor-pointer">
            {q}
            <span className="faq-arrow text-comet transform transition-transform text-2xl font-light">→</span>
        </summary>
        <p className="mt-4 text-ink-300 pr-8">{a}</p>
    </details>
);
const FaqPage: React.FC<FaqPageProps> = ({ onBack }) => {
    return (
        <div className="min-h-screen text-ink-100 font-sans flex flex-col">
            <header className="sticky top-0 z-50 bg-midnight-950/50 backdrop-blur-lg border-b border-[var(--ib-card-border)]">
                <nav className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 flex items-center justify-between h-20">
                    <button onClick={onBack} className="text-ink-300 hover:text-white transition-colors">
                        &larr; Back to Home
                    </button>
                    <Button variant="primary" size='sm' onClick={onBack}>Try Imagiblog Free</Button>
                </nav>
            </header>
            <main className="flex-grow w-full py-16">
                <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8">
                    <div className="text-center mb-16">
                        <h1 className="text-5xl font-bold tracking-tight text-white leading-tight">Frequently Asked Questions</h1>
                        <p className="mt-4 text-lg text-ink-300">Have questions? We've got answers.</p>
                    </div>
                    <div className="space-y-12">
                        {faqs.map(category => (
                            <div key={category.category}>
                                <h2 className="text-2xl font-bold font-heading text-white border-b border-comet/30 pb-3 mb-6">{category.category}</h2>
                                <div className="space-y-4">
                                    {category.questions.map(item => <FaqItem key={item.q} q={item.q} a={item.a} />)}
                                </div>
                            </div>
                        ))}
                    </div>
                     <div className="text-center mt-20">
                        <h3 className="text-xl font-bold text-white">Still have questions?</h3>
                        <p className="mt-2 text-ink-300">Our support team is ready to help you out.</p>
                        <Button variant="primary" className="mt-6" onClick={() => alert('Redirecting to support...')}>Contact Support</Button>
                    </div>
                </div>
            </main>
        </div>
    );
};


// --- New Embedded Example Page Component ---
interface ExamplePageProps {
    example: Example;
    onBack: () => void;
    backButtonLabel?: string;
}
const ExamplePage: React.FC<ExamplePageProps> = ({ example, onBack, backButtonLabel = 'Back to Home' }) => {
    const finalContent = useMemo(() => {
        let body = example.fullContent;
        const { quote } = example;
        if (quote?.text && quote.author) {
            const quoteBlock = `<div class="quote-callout"><blockquote><p>${quote.text}</p><cite>&mdash; ${quote.author}</cite></blockquote></div>`;
            if (body.includes('[INSERT_QUOTE_HERE]')) {
                body = body.replace('[INSERT_QUOTE_HERE]', quoteBlock);
            } else {
                body += quoteBlock;
            }
        }
        return body;
    }, [example]);

    return (
        <div className="min-h-screen text-ink-100 font-sans flex flex-col">
            <header className="sticky top-0 z-50 bg-midnight-950/50 backdrop-blur-lg border-b border-[var(--ib-card-border)]">
                <nav className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 flex items-center justify-between h-20">
                    <button onClick={onBack} className="text-ink-300 hover:text-white transition-colors">
                        &larr; {backButtonLabel}
                    </button>
                    <Button variant="primary" size='sm' onClick={onBack}>Try Imagiblog Free</Button>
                </nav>
            </header>
            <main className="flex-grow w-full py-16">
                <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8">
                    <article className="prose prose-invert max-w-none lg:prose-xl mx-auto">
                        <img src={example.image} alt={example.title} className="w-full rounded-2xl shadow-lg mb-12" />
                        <h1>{example.title}</h1>
                        <div dangerouslySetInnerHTML={{ __html: finalContent }} />
                    </article>
                    <div className="text-center mt-20 border-t border-[var(--ib-card-border)] pt-12">
                         <h2 className="text-3xl font-bold font-heading text-white">Ready to create your own?</h2>
                        <p className="mt-4 text-lg text-ink-300 max-w-2xl mx-auto">Get started with Imagiblog and turn your ideas into polished articles in minutes.</p>
                        <Button size="lg" className="mt-8" onClick={onBack}>
                            Try Imagiblog for Free
                        </Button>
                    </div>
                </div>
            </main>
        </div>
    );
};

// --- New dedicated Pricing Page Component ---
const PricingPage: React.FC<{ onBack: () => void; }> = ({ onBack }) => {
    const [billingCycle, setBillingCycle] = useState<'monthly' | 'annually'>('monthly');

    const plans = {
        monthly: {
            pro: { price: '$19' },
            studio: { price: '$49' }
        },
        annually: {
            pro: { price: '$15' },
            studio: { price: '$39' }
        }
    };

    return (
        <div className="min-h-screen text-ink-100 font-sans flex flex-col">
            <header className="sticky top-0 z-50 bg-midnight-950/50 backdrop-blur-lg border-b border-[var(--ib-card-border)]">
                 <nav className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 flex items-center justify-between h-20">
                    <button onClick={onBack} className="text-ink-300 hover:text-white transition-colors">
                        &larr; Back to Home
                    </button>
                    <Button variant="primary" size='sm' onClick={onBack}>Try Imagiblog Free</Button>
                </nav>
            </header>
            <main className="flex-grow w-full py-16">
                 <div className="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8">
                    <div className="text-center max-w-3xl mx-auto">
                        <h1 className="text-5xl font-bold tracking-tight text-white leading-tight">Find the plan that's right for you</h1>
                        <p className="mt-4 text-lg text-ink-300">Start for free, then upgrade to unlock more power. Simple pricing, no surprises.</p>
                    </div>

                    <div className="mt-10 flex justify-center items-center gap-4">
                        <span className={billingCycle === 'monthly' ? 'text-white font-semibold' : 'text-ink-300'}>Monthly</span>
                        <button
                            onClick={() => setBillingCycle(prev => prev === 'monthly' ? 'annually' : 'monthly')}
                            className={`relative inline-flex h-7 w-12 items-center rounded-full transition-colors ${billingCycle === 'annually' ? 'bg-comet' : 'bg-midnight-800'}`}
                        >
                            <span className={`inline-block h-5 w-5 transform rounded-full bg-white transition-transform ${billingCycle === 'annually' ? 'translate-x-6' : 'translate-x-1'}`}/>
                        </button>
                        <span className={billingCycle === 'annually' ? 'text-white font-semibold' : 'text-ink-300'}>
                            Annually <span className="text-sm text-star">(Save 20%)</span>
                        </span>
                    </div>

                    <div className="grid md:grid-cols-3 gap-8 mt-12 items-stretch">
                        {/* Free Plan */}
                        <div className="ib-card p-8 rounded-2xl h-full flex flex-col">
                            <h3 className="text-2xl font-bold font-heading text-white">Starter</h3>
                            <p className="mt-4 text-4xl font-bold font-heading text-white">Free</p>
                            <p className="mt-2 text-sm text-ink-300 h-10">Perfect for getting started.</p>
                            <ul className="mt-6 space-y-3 text-ink-100 flex-grow">
                                <li className="flex items-start gap-3">✓ <span className="flex-1"><strong>5 blog posts</strong> / month</span></li>
                                <li className="flex items-start gap-3">✓ <span className="flex-1"><strong>5 images</strong> / month</span></li>
                                <li className="flex items-start gap-3">✓ <span className="flex-1">Standard AI model</span></li>
                            </ul>
                            <Button variant="outline" className="w-full mt-8" onClick={onBack}>Start Free</Button>
                        </div>

                        {/* Pro Plan */}
                        <div className="ib-card p-8 rounded-2xl h-full flex flex-col border-2 border-comet relative">
                            <div className="absolute -top-4 left-1/2 -translate-x-1/2 px-4 py-1 bg-comet text-midnight-950 font-bold rounded-full text-sm">Most Popular</div>
                            <h3 className="text-2xl font-bold font-heading text-comet">Pro</h3>
                            <div className="mt-4 flex items-baseline gap-2">
                                <p className="text-4xl font-bold font-heading text-white">{plans[billingCycle].pro.price}</p>
                                <span className="text-lg font-medium text-ink-300">/ month</span>
                            </div>
                            <p className="mt-2 text-sm text-ink-300 h-10">For creators who want to publish faster.</p>
                            <ul className="mt-6 space-y-3 text-ink-100 flex-grow">
                                <li className="flex items-start gap-3">✓ <span className="flex-1"><strong>20 blog posts</strong> / month</span></li>
                                <li className="flex items-start gap-3">✓ <span className="flex-1"><strong>20 images</strong> (HD)</span></li>
                                <li className="flex items-start gap-3">✓ <span className="flex-1"><strong>Advanced AI model</strong></span></li>
                                <li className="flex items-start gap-3">✓ <span className="flex-1">SEO Analyzer</span></li>
                                <li className="flex items-start gap-3">✓ <span className="flex-1">Priority email support</span></li>
                            </ul>
                            <Button variant="primary" className="w-full mt-8" onClick={onBack}>Choose Pro</Button>
                        </div>

                        {/* Studio Plan */}
                        <div className="ib-card p-8 rounded-2xl h-full flex flex-col border border-star/50">
                             <h3 className="text-2xl font-bold font-heading text-star">Studio</h3>
                            <div className="mt-4 flex items-baseline gap-2">
                                <p className="text-4xl font-bold font-heading text-white">{plans[billingCycle].studio.price}</p>
                                <span className="text-lg font-medium text-ink-300">/ month</span>
                            </div>
                            <p className="mt-2 text-sm text-ink-300 h-10">For power creators and professionals.</p>
                            <ul className="mt-6 space-y-3 text-ink-100 flex-grow">
                                <li className="flex items-start gap-3">✓ <span className="flex-1"><strong>Unlimited</strong> posts & images</span></li>
                                <li className="flex items-start gap-3">✓ <span className="flex-1"><strong>10 AI Videos / month</strong></span></li>
                                <li className="flex items-start gap-3">✓ <span className="flex-1">Premium Export Options</span></li>
                                <li className="flex items-start gap-3">✓ <span className="flex-1">Early access to new features</span></li>
                                <li className="flex items-start gap-3">✓ <span className="flex-1">Priority processing queue</span></li>
                            </ul>
                            <Button variant="primary" className="w-full mt-8" style={{backgroundColor: 'var(--ib-gold)', borderColor: 'var(--ib-gold)'}} onClick={onBack}>Choose Studio</Button>
                        </div>
                    </div>
                </div>
            </main>
        </div>
    );
};

// New Hero Spark Trail Animation
const SparkTrailAnimation: React.FC = () => {
    const stars = [
        { top: '20%', left: '15%', animationDelay: '1.5s' },
        { top: '85%', left: '90%', animationDelay: '1.7s' },
        { top: '50%', left: '75%', animationDelay: '1.9s' },
        { top: '90%', left: '40%', animationDelay: '2.1s' },
        { top: '10%', left: '60%', animationDelay: '2.3s' },
        { top: '40%', left: '5%', animationDelay: '2.5s' },
    ];
    return (
        <div className="hero-spark-animation-container" aria-hidden="true">
            <svg viewBox="0 0 300 240" xmlns="http://www.w3.org/2000/svg">
                <defs>
                    <linearGradient id="sparkTrailGradient" x1="0%" y1="0%" x2="100%" y2="0%">
                        <stop offset="0%" stopColor="var(--ib-cyan)" stopOpacity="0" />
                        <stop offset="100%" stopColor="var(--ib-cyan)" stopOpacity="1" />
                    </linearGradient>
                    <filter id="sparkGlow" x="-50%" y="-50%" width="200%" height="200%">
                        <feDropShadow dx="0" dy="0" stdDeviation="5" floodColor="var(--ib-gold)" floodOpacity="0.8" />
                    </filter>
                </defs>

                <path
                    id="spark-motion-path"
                    d="M270 200 C 150 200, 150 40, 30 40"
                    fill="none"
                    stroke="none"
                />
                
                <g className="spark-drift-group">
                    <path
                        className="spark-trail-path"
                        d="M270 200 C 150 200, 150 40, 30 40"
                        fill="none"
                        stroke="url(#sparkTrailGradient)"
                        strokeWidth="3"
                        strokeLinecap="round"
                    />

                    <g className="spark-travel-group" style={{ offsetPath: 'path("M270 200 C 150 200, 150 40, 30 40")' }}>
                        <g className="spark-pulse-group">
                             <path
                                d="M12 2L15.09 8.26L22 9.27L17 14.14L18.18 21.02L12 17.77L5.82 21.02L7 14.14L2 9.27L8.91 8.26L12 2Z"
                                fill="var(--ib-gold)"
                                filter="url(#sparkGlow)"
                                transform="translate(-12, -12) scale(1.2)"
                            />
                        </g>
                    </g>
                </g>
            </svg>
            {/* New Twinkling Stars */}
            {stars.map((star, index) => (
                <div key={index} className="twinkle-star" style={{ ...star }} />
            ))}
        </div>
    );
};

// --- New How It Works Page Component ---
const HowItWorksPage: React.FC<{ onBack: () => void }> = ({ onBack }) => {
    const steps = [
        {
            title: "1. Setup Your Vision",
            description: "Start by telling ImagiBlog where you'll publish and what language to use. Optionally, provide a sample of your writing so the AI can learn your unique voice, and add key facts or URLs to ground the article in reality.",
            animation: (
              <video 
                className="w-full h-full object-cover" 
                src="https://storage.googleapis.com/imagiblog/step1-video.mp4"
                autoPlay 
                loop 
                muted 
                playsInline 
                crossOrigin="anonymous"
                aria-label="Animation of brainstorming ideas"
              >
                Your browser does not support the video tag.
              </video>
            )
        },
        {
            title: "2. Generate & Refine Your Draft",
            description: "Move from a simple topic to a full article. Brainstorm creative angles, generate a structured outline, and then watch as the AI writes a complete draft based on your title, hook, and outline.",
            animation: (
              <video 
                className="w-full h-full object-cover" 
                src="https://storage.googleapis.com/imagiblog/step2-video.mp4"
                autoPlay 
                loop 
                muted 
                playsInline 
                crossOrigin="anonymous"
                aria-label="Animation of AI generation process"
              >
                Your browser does not support the video tag.
              </video>
            )
        },
        {
            title: "3. Refine, Optimize & Publish",
            description: "This is where the magic happens. Use our 'Keep My Voice' tool to align the tone, run an SEO analysis for discoverability, add a compelling CTA, and generate a unique hero image. Finally, export your masterpiece to any platform.",
            animation: (
              <video 
                className="w-full h-full object-cover" 
                src="https://storage.googleapis.com/imagiblog/step3-video.mp4"
                autoPlay 
                loop 
                muted 
                playsInline 
                crossOrigin="anonymous"
                aria-label="Animation of refining and publishing a post"
              >
                Your browser does not support the video tag.
              </video>
            )
        }
    ];

    return (
        <div className="min-h-screen text-ink-100 font-sans flex flex-col">
            <header className="sticky top-0 z-50 bg-midnight-950/50 backdrop-blur-lg border-b border-[var(--ib-card-border)]">
                <nav className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 flex items-center justify-between h-20">
                    <button onClick={onBack} className="text-ink-300 hover:text-white transition-colors">
                        &larr; Back to Home
                    </button>
                    <Button variant="primary" size='sm' onClick={onBack}>Try Imagiblog Free</Button>
                </nav>
            </header>
            <main className="flex-grow w-full py-16">
                <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8">
                    <div className="text-center mb-16">
                        <h1 className="text-5xl font-bold tracking-tight text-white leading-tight">How ImagiBlog Works</h1>
                        <p className="mt-4 text-lg text-ink-300">From a flicker of an idea to a published masterpiece in three guided phases.</p>
                    </div>
                    <div className="space-y-16">
                        {steps.map((step, index) => (
                            <div key={index} className="grid md:grid-cols-2 gap-12 items-center">
                                <div className={`md:order-${index % 2 === 0 ? 1 : 2}`}>
                                    <h2 className="text-3xl font-bold font-heading text-white">{step.title}</h2>
                                    <p className="mt-4 text-ink-300">{step.description}</p>
                                </div>
                                <div className={`md:order-${index % 2 === 0 ? 2 : 1}`}>
                                    <div className="video-placeholder w-full">{step.animation}</div>
                                </div>
                            </div>
                        ))}
                    </div>
                     <div className="text-center mt-20 border-t border-[var(--ib-card-border)] pt-12">
                         <h2 className="text-3xl font-bold font-heading text-white">Ready to create your own?</h2>
                        <p className="mt-4 text-lg text-ink-300 max-w-2xl mx-auto">Get started with Imagiblog and turn your ideas into polished articles in minutes.</p>
                        <Button size="lg" className="mt-8" onClick={onBack}>
                            Try Imagiblog for Free
                        </Button>
                    </div>
                </div>
            </main>
        </div>
    );
};

// --- New Examples Page Component ---
const ExamplesPage: React.FC<{ onBack: () => void; examples: Example[] }> = ({ onBack, examples }) => {
    const [viewingExample, setViewingExample] = useState<Example | null>(null);

    if (viewingExample) {
        return <ExamplePage example={viewingExample} onBack={() => setViewingExample(null)} backButtonLabel="Back to All Examples" />;
    }

    return (
        <div className="min-h-screen text-ink-100 font-sans flex flex-col">
            <header className="sticky top-0 z-50 bg-midnight-950/50 backdrop-blur-lg border-b border-[var(--ib-card-border)]">
                <nav className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 flex items-center justify-between h-20">
                    <button onClick={onBack} className="text-ink-300 hover:text-white transition-colors">
                        &larr; Back to Home
                    </button>
                    <Button variant="primary" size='sm' onClick={onBack}>Try Imagiblog Free</Button>
                </nav>
            </header>
            <main className="flex-grow w-full py-16">
                 <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
                    <div className="text-center max-w-3xl mx-auto">
                        <h1 className="text-5xl font-bold tracking-tight text-white leading-tight">See the Magic in Action</h1>
                        <p className="mt-4 text-lg text-ink-300">From a simple prompt to a polished article. Here are a few examples generated by Imagiblog.</p>
                    </div>
                    <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-8 mt-16">
                        {examples.map((example, index) => (
                            <div key={index} onClick={() => setViewingExample(example)} className="ib-card overflow-hidden flex flex-col group transition-all duration-300 hover:-translate-y-2 shadow-lg hover:shadow-cyan-500/10 cursor-pointer">
                                <div className="relative overflow-hidden">
                                    <img src={example.image} alt={example.title} className="w-full h-48 object-cover group-hover:scale-105 transition-transform duration-300" />
                                </div>
                                <div className="p-6 flex flex-col flex-grow">
                                    <div className="mb-4 border-l-4 border-star/50 pl-4 py-2 bg-star/10 rounded-r-md">
                                        <p className="text-xs text-star font-semibold tracking-wider uppercase">Prompt:</p>
                                        <p className="text-sm text-ink-300 italic">"{example.prompt}"</p>
                                    </div>
                                    <div className="flex-grow">
                                        <h3 className="text-lg font-bold font-heading text-white">{example.title}</h3>
                                        <p className="mt-2 text-sm text-ink-100 line-clamp-3">{example.excerpt}</p>
                                    </div>
                                    <div className="text-right mt-4">
                                        <span className="text-sm font-semibold text-comet group-hover:underline">Read More &rarr;</span>
                                    </div>
                                </div>
                            </div>
                        ))}
                    </div>
                     <div className="text-center mt-20 border-t border-[var(--ib-card-border)] pt-12">
                         <h2 className="text-3xl font-bold font-heading text-white">Ready to create your own?</h2>
                        <p className="mt-4 text-lg text-ink-300 max-w-2xl mx-auto">Get started with Imagiblog and turn your ideas into polished articles in minutes.</p>
                        <Button size="lg" className="mt-8" onClick={onBack}>
                            Try Imagiblog for Free
                        </Button>
                    </div>
                </div>
            </main>
        </div>
    );
};


interface LandingPageProps {
  onSuccess: () => void;
}

const testimonials = [
    { name: "Sarah J.", title: "Head of Content @ InnovateCorp", quote: "ImagiBlog has been a game-changer for our content workflow. We've doubled our publishing cadence and seen a 40% increase in organic traffic in just three months. Incredible.", image: "https://i.pravatar.cc/150?u=sarah" },
    { name: "Mark R.", title: "Founder of TechSavvy Blog", quote: "As a solo blogger, my biggest challenge was time. ImagiBlog saves me at least 8 hours a week, allowing me to focus on strategy and community instead of just writing.", image: "https://i.pravatar.cc/150?u=mark" },
    { name: "Emily C.", title: "Freelance B2B Writer", quote: "The 'Keep My Voice' feature is pure magic. It helps me maintain client brand consistency across dozens of articles without sacrificing speed. I can't imagine working without it now.", image: "https://i.pravatar.cc/150?u=emily" },
    { name: "David L.", title: "Marketing Director, ScaleUp SaaS", quote: "We use ImagiBlog for everything from product announcements to in-depth tutorials. The quality of the first drafts is exceptional, cutting our editing time by over 70%.", image: "https://i.pravatar.cc/150?u=david" },
    { name: "Jessica P.", title: "Startup Founder & CEO", quote: "Being able to go from a simple idea to a fully illustrated, SEO-optimized article in minutes is mind-blowing. It's the ultimate content creation tool for lean teams.", image: "https://i.pravatar.cc/150?u=jessica" }
];

const LandingPageComponent: React.FC<LandingPageProps> = ({ onSuccess }) => {
  const [showFaq, setShowFaq] = useState(false);
  const [showPricing, setShowPricing] = useState(false);
  const [showHowItWorks, setShowHowItWorks] = useState(false);
  const [showExamplesPage, setShowExamplesPage] = useState(false);
  const [viewingExample, setViewingExample] = useState<Example | null>(null);
  const [billingCycle, setBillingCycle] = useState<'monthly' | 'annually'>('monthly');
  
  const steps = useMemo(() => [
    {
        title: "1. Input Your Idea",
        description: "Provide a topic, a question, or a simple outline. The more context you give, the better.",
        visual: (
          <video 
            className="w-full h-full object-cover" 
            src="https://storage.googleapis.com/imagiblog/step1-video.mp4"
            autoPlay 
            loop 
            muted 
            playsInline 
            crossOrigin="anonymous"
            aria-label="Animation of brainstorming ideas"
          >
            Your browser does not support the video tag.
          </video>
        )
    },
    {
        title: "2. AI Generation",
        description: "ImagiBlog drafts the article, optimizes it for SEO, and creates a unique illustration.",
        visual: (
          <video 
            className="w-full h-full object-cover" 
            src="https://storage.googleapis.com/imagiblog/step2-video.mp4"
            autoPlay 
            loop 
            muted 
            playsInline 
            crossOrigin="anonymous"
            aria-label="Animation of AI generation process"
          >
            Your browser does not support the video tag.
          </video>
        )
    },
    {
        title: "3. Refine and Publish",
        description: "Add your final touch, check the SEO, and export your masterpiece to any platform.",
        visual: (
          <video 
            className="w-full h-full object-cover" 
            src="https://storage.googleapis.com/imagiblog/step3-video.mp4"
            autoPlay 
            loop 
            muted 
            playsInline 
            crossOrigin="anonymous"
            aria-label="Animation of refining and publishing a post"
          >
            Your browser does not support the video tag.
          </video>
        )
    }
  ], []);

  useEffect(() => {
    // 1. Scroll Progress Bar
    const scrollProgressBar = document.getElementById('scroll-progress-bar');
    const handleScroll = () => {
        if (scrollProgressBar) {
            const totalHeight = document.documentElement.scrollHeight - window.innerHeight;
            const progress = (window.scrollY / totalHeight) * 100;
            scrollProgressBar.style.width = `${progress}%`;
        }
    };

    // 2. Intersection Observer for fade-in sections
    const observer = new IntersectionObserver((entries) => {
        entries.forEach(entry => {
            if (entry.isIntersecting) {
                entry.target.classList.add('is-visible');
            }
        });
    }, {
        threshold: 0.1 // Trigger when 10% of the element is visible
    });

    const sectionsToObserve = document.querySelectorAll('.fade-in-on-scroll');
    sectionsToObserve.forEach(section => observer.observe(section));

    window.addEventListener('scroll', handleScroll);
    
    // Cleanup
    return () => {
        window.removeEventListener('scroll', handleScroll);
        sectionsToObserve.forEach(section => observer.unobserve(section));
    };
  }, []);

  useEffect(() => {
    // When a modal-like page is shown, scroll to the top.
    if (showFaq || viewingExample || showPricing || showHowItWorks || showExamplesPage) {
        window.scrollTo(0, 0);
    }
  }, [showFaq, viewingExample, showPricing, showHowItWorks, showExamplesPage]);

  const examples: Example[] = [
    {
      prompt: "Explain the Pomodoro Technique for productivity, including the steps and benefits.",
      image: "https://images.unsplash.com/photo-1508962914676-134849a727f0?q=80&w=800&auto=format&fit=crop&ixlib=rb-4.0.3&ixid=M3wxMjA3fDB8MHxwaG90by1wYWdlfHx8fGVufDB8fHx8fA%3D%3D",
      title: "Master Your Focus: A Beginner's Guide to the Pomodoro Technique",
      excerpt: "Struggling with distractions? Learn how the Pomodoro Technique uses a simple timer to break down work into manageable intervals, boosting focus and making you more productive.",
      quote: { text: "The key is not to prioritize what's on your schedule, but to schedule your priorities.", author: "Stephen Covey" },
      fullContent: `<p>The Pomodoro Technique is a time management method developed by Francesco Cirillo in the late 1980s. It uses a timer to break down work into intervals, traditionally 25 minutes in length, separated by short breaks. Each interval is known as a pomodoro, from the Italian word for 'tomato', after the tomato-shaped kitchen timer that Cirillo used as a university student.</p><h2>How It Works: The 5 Steps</h2><ol><li><strong>Choose a task:</strong> Decide on the task to be done.</li><li><strong>Set the timer:</strong> Set the Pomodoro timer for 25 minutes.</li><li><strong>Work on the task:</strong> Work on the task until the timer rings.</li><li><strong>Take a short break:</strong> When the timer rings, put a checkmark on a piece of paper and take a short break (3-5 minutes).</li><li><strong>Take a longer break:</strong> After four pomodoros, take a longer break (15-30 minutes).</li></ol>[INSERT_QUOTE_HERE]<h2>Benefits of the Technique</h2><p>One of the biggest advantages of this technique is its simplicity. It helps you resist all of those self-interruptions and re-train your brains to focus. The forced breaks help to prevent burnout and keep your mind fresh and creative.</p><p>By breaking down your workday into 25-minute chunks, you're able to be hyper-focused on one task at a time. This can drastically improve your productivity and the quality of your work.</p>`
    },
    {
      prompt: "Explain the AIDA marketing model with practical examples for a SaaS company.",
      image: "https://images.unsplash.com/photo-1557804506-669a67965ba0?q=80&w=800&auto=format&fit=crop&ixlib=rb-4.0.3&ixid=M3wxMjA3fDB8MHxwaG90by1wYWdlfHx8fGVufDB8fHx8fA%33D%3D",
      title: "From Awareness to Action: Applying the AIDA Model to Your SaaS Marketing",
      excerpt: "The AIDA model is a timeless marketing framework. We break down each stage—Awareness, Interest, Desire, and Action—with practical examples tailored for SaaS businesses.",
      quote: { text: "The aim of marketing is to know and understand the customer so well the product or service fits him and sells itself.", author: "Peter Drucker" },
      fullContent: `<p>The AIDA model is a cornerstone of marketing and advertising that describes a common list of events that may occur when a consumer engages with an advertisement. AIDA is an acronym that stands for Awareness, Interest, Desire, and Action.</p><h2>The Four Stages</h2><ul><li><strong>Awareness:</strong> Creating brand awareness or affiliation with your product or service. For a SaaS company, this could be a targeted ad on LinkedIn or a guest post on a popular industry blog.</li><li><strong>Interest:</strong> Generating interest in the benefits of your product or service, and sufficient interest to encourage the buyer to start to research further. A compelling case study or a free webinar can achieve this.</li><li><strong>Desire:</strong> For your product or service through an 'emotional connection', showing your brand personality. This could be a demo video that showcases the 'aha!' moment of your software.</li><li><strong>Action:</strong> Moving the buyer to interact with your company and taking the next step i.e. downloading a brochure, making a phone call, joining your newsletter, or engaging in live chat, etc. This is your 'Book a Demo' or 'Start Free Trial' button.</li></ul>[INSERT_QUOTE_HERE]`
    },
    {
      prompt: "A blog post about the 'Two-Minute Rule' for overcoming procrastination.",
      image: "https://images.unsplash.com/photo-1484480974693-6ca0a78fb36b?q=80&w=800&auto=format&fit=crop&ixlib=rb-4.0.3&ixid=M3wxMjA3fDB8MHxwaG90by1wYWdlfHx8fGVufDB8fHx8fA%3D%3D",
      title: "Beat Procrastination Today: How the Two-Minute Rule Can Change Your Life",
      excerpt: "Discover the 'Two-Minute Rule,' a simple yet powerful productivity hack that helps you build better habits by making tasks too small to fail. Here's how to implement it today.",
      quote: { text: "You do not rise to the level of your goals. You fall to the level of your systems.", author: "James Clear" },
      fullContent: `<p>Procrastination is a battle we all fight. The 'Two-Minute Rule,' popularized by David Allen in his book "Getting Things Done," is a simple strategy to overcome it. The rule is simple: if a task takes less than two minutes, do it now.</p><h2>Building Momentum</h2><p>The real goal of the Two-Minute Rule is to stop thinking and start doing. By completing a tiny, two-minute version of a larger task, you build momentum. Want to read more? Read one page. Want to exercise? Do ten pushups. The idea is to make it so easy to start that you can't say no. Often, that initial push is all you need to keep going.</p>[INSERT_QUOTE_HERE]`
    },
    {
      prompt: "A personal story about the benefits of switching to a plant-based diet for a month.",
      image: "https://images.unsplash.com/photo-1512621776951-a57141f2eefd?q=80&w=800&auto=format&fit=crop&ixlib=rb-4.0.3&ixid=M3wxMjA3fDB8MHxwaG90by1wYWdlfHx8fGVufDB8fHx8fA%3D%3D",
      title: "My 30-Day Plant-Based Challenge: Unexpected Lessons and Delicious Discoveries",
      excerpt: "I decided to go fully plant-based for 30 days. What I discovered was a world of flavor, renewed energy, and a new perspective on food. Here's the unfiltered story of my journey.",
      quote: { text: "Let food be thy medicine and medicine be thy food.", author: "Hippocrates" },
      fullContent: `<p>I've always been a skeptic when it comes to dietary trends. But after feeling sluggish for months, I decided to try a 30-day plant-based challenge. I expected it to be bland and difficult. I was wrong.</p><h2>Unexpected Benefits</h2><p>Within the first week, I noticed a significant increase in my energy levels. The afternoon slump that used to be a daily ritual disappeared. I also discovered a love for cooking I never knew I had, experimenting with spices and vegetables in new and exciting ways. It wasn't about restriction; it was about abundance.</p>[INSERT_QUOTE_HERE]`
    },
    {
      prompt: "Opinion piece on the future of remote work and the rise of the 'digital nomad' lifestyle.",
      image: "https://images.unsplash.com/photo-1501555088652-021faa106b9b?q=80&w=800&auto=format&fit=crop&ixlib=rb-4.0.3&ixid=M3wxMjA3fDB8MHxwaG90by1wYWdlfHx8fGVufDB8fHx8fA%3D%3D",
      title: "Beyond the Office: Why the Future of Work is Asynchronous and Everywhere",
      excerpt: "The 9-to-5 is dead. The future of work is about a fundamental shift towards asynchronous communication and location independence. This article explores the trends and opportunities.",
      quote: { text: "The future is already here – it's just not evenly distributed.", author: "William Gibson" },
      fullContent: `<p>The pandemic was a catalyst, not the cause. The shift to remote work has been brewing for years, and now there's no going back. But the real revolution isn't just about working from home; it's about the move to asynchronous work.</p><h2>The Asynchronous Advantage</h2><p>Asynchronous communication—think detailed memos instead of endless meetings—allows for deep, uninterrupted work. It respects individual schedules and time zones, leading to a more productive and happier workforce. This is the foundation that enables the true 'work from anywhere' culture, where results matter more than presence.</p>[INSERT_QUOTE_HERE]`
    },
    {
      prompt: "A beginner's guide to investing in the stock market, explaining basic concepts like stocks, bonds, and diversification.",
      image: "https://images.unsplash.com/photo-1590283603385-17ffb3a7f29f?q=80&w=800&auto=format&fit=crop&ixlib=rb-4.0.3&ixid=M3wxMjA3fDB8MHxwaG90by1wYWdlfHx8fGVufDB8fHx8fA%3D%3D",
      title: "Investing 101: A Simple Guide to Growing Your Wealth",
      excerpt: "The stock market can seem intimidating, but it's one of the most powerful tools for building long-term wealth. This guide breaks down the basics to get you started.",
      quote: { text: "Someone's sitting in the shade today because someone planted a tree a long time ago.", author: "Warren Buffett" },
      fullContent: `<p>Investing doesn't have to be complicated. At its core, it's about making your money work for you. The stock market is simply a collection of markets where stocks (pieces of ownership in a business) are bought and sold.</p><h2>Key Concepts</h2><ul><li><strong>Stocks:</strong> A share of ownership in a single company.</li><li><strong>Bonds:</strong> A loan made to an entity (like a government or corporation) in exchange for regular interest payments.</li><li><strong>Diversification:</strong> The practice of spreading your investments around so that your exposure to any one type of asset is limited. This is the key to reducing risk.</li></ul>[INSERT_QUOTE_HERE]`
    }
  ];

  if (showFaq) {
      return <FaqPage onBack={() => setShowFaq(false)} />;
  }
  if (showPricing) {
      return <PricingPage onBack={() => setShowPricing(false)} />;
  }
  if (showHowItWorks) {
      return <HowItWorksPage onBack={() => setShowHowItWorks(false)} />;
  }
  if (showExamplesPage) {
      return <ExamplesPage onBack={() => setShowExamplesPage(false)} examples={examples} />;
  }
  if (viewingExample) {
      return <ExamplePage example={viewingExample} onBack={() => setViewingExample(null)} backButtonLabel="Back to Home" />;
  }

  const plans = {
      monthly: {
          pro: { price: '$19' },
          studio: { price: '$49' }
      },
      annually: {
          pro: { price: '$15' },
          studio: { price: '$39' }
      }
  };

  return (
    <div className="text-ink-100 font-sans flex flex-col min-h-screen">
      <header className="sticky top-0 z-50 bg-midnight-950/50 backdrop-blur-lg border-b border-[var(--ib-card-border)]">
        <nav className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 flex items-center justify-between h-20">
            <div className="flex items-center">
                <Logo />
            </div>
            <div className="hidden md:flex items-center space-x-8">
                <a href="#examples" onClick={(e) => { e.preventDefault(); setShowExamplesPage(true); }} className="text-ink-300 hover:text-white transition-colors nav-link">Examples</a>
                <a href="#how-it-works" onClick={(e) => { e.preventDefault(); setShowHowItWorks(true); }} className="text-ink-300 hover:text-white transition-colors nav-link">How it Works</a>
                <a href="#pricing" onClick={(e) => { e.preventDefault(); setShowPricing(true); }} className="text-ink-300 hover:text-white transition-colors nav-link">Pricing</a>
                <a href="#faq" onClick={(e) => { e.preventDefault(); setShowFaq(true); }} className="text-ink-300 hover:text-white transition-colors nav-link">FAQ</a>
            </div>
            <div className="flex items-center space-x-4">
                <Button variant="outline" size='sm' onClick={onSuccess}>Login</Button>
                <Button variant="primary" size='sm' onClick={onSuccess}>Try Imagiblog Free</Button>
            </div>
        </nav>
      </header>
      
      <main className="flex-grow w-full">
        {/* Hero */}
        <section className="w-full pt-8 pb-12 relative overflow-hidden">
            <div className="hero-background-gradient" />
            <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 xl:max-w-screen-xl relative z-10">
                <div className="grid md:grid-cols-2 gap-12 xl:gap-24 items-center">
                    <div className="text-center md:text-left relative">
                        <h2 className="text-3xl font-bold font-heading text-comet">Your Heart. Your Emotion. Your Voice.</h2>
                        <h1 className="text-5xl md:text-6xl font-bold tracking-tight text-white leading-tight mt-4">Go From Idea to Polished Article in Minutes</h1>
                        <div className="hero-sparkle" style={{ top: '60px', left: '-20px' }}></div>
                        <div className="hero-sparkle" style={{ top: '10px', right: '0px', animationDelay: '2s' }}></div>
                        <p className="mt-6 text-lg text-ink-300 max-w-xl mx-auto md:mx-0">Imagiblog is your AI-powered studio for writing, optimizing, and illustrating high-quality blog posts, 10x faster.</p>
                        <div className="mt-10 flex flex-col sm:flex-row justify-center md:justify-start items-center gap-4">
                            <Button onClick={onSuccess} size="lg" className="px-8 py-4 text-lg">Try Imagiblog Free</Button>
                        </div>
                    </div>
                    {/* FIX: Removed legacy icon grid component and ensured only the SparkTrailAnimation is rendered. */}
                    <div className="hidden md:flex items-center justify-center">
                        <SparkTrailAnimation />
                    </div>
                </div>
            </div>
        </section>

        {/* Examples Section */}
        <section id="examples" className="py-24 bg-midnight-1000 fade-in-on-scroll">
            <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
                <div className="text-center max-w-3xl mx-auto">
                    <h2 className="text-4xl font-bold font-heading text-white">See the Magic in Action</h2>
                    <p className="mt-4 text-lg text-ink-300">From a simple prompt to a polished article. Here are a few examples generated by Imagiblog.</p>
                </div>
                <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-8 mt-16">
                    {examples.slice(0, 6).map((example, index) => (
                        <div key={index} onClick={() => setViewingExample(example)} className="ib-card overflow-hidden flex flex-col group transition-all duration-300 hover:-translate-y-2 shadow-lg hover:shadow-cyan-500/10 cursor-pointer">
                            <div className="relative overflow-hidden">
                                <img src={example.image} alt={example.title} className="w-full h-48 object-cover group-hover:scale-105 transition-transform duration-300" />
                            </div>
                            <div className="p-6 flex flex-col flex-grow">
                                <div className="mb-4 border-l-4 border-star/50 pl-4 py-2 bg-star/10 rounded-r-md">
                                    <p className="text-xs text-star font-semibold tracking-wider uppercase">Prompt:</p>
                                    <p className="text-sm text-ink-300 italic">"{example.prompt}"</p>
                                </div>
                                <div className="flex-grow">
                                    <h3 className="text-lg font-bold font-heading text-white">{example.title}</h3>
                                    <p className="mt-2 text-sm text-ink-100">{example.excerpt}</p>
                                </div>
                                <div className="text-right mt-4">
                                    <span className="text-sm font-semibold text-comet group-hover:underline">Read More &rarr;</span>
                                </div>
                            </div>
                        </div>
                    ))}
                </div>
            </div>
        </section>
        
        {/* How It Works */}
        <section id="how-it-works" className="py-24 fade-in-on-scroll">
            <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
                <div className="text-center">
                    <h2 className="text-4xl font-bold font-heading text-white">Get Started in 3 Simple Steps</h2>
                </div>
                
                <div className="mt-16 grid md:grid-cols-3 gap-8">
                    {steps.map((step, index) => (
                        <div key={index} className="ib-card p-8 rounded-2xl h-full flex flex-col text-center">
                            <div className="w-16 h-16 rounded-full bg-star/10 border border-star/20 flex items-center justify-center text-2xl text-star mb-6 mx-auto">
                                {index + 1}
                            </div>
                            <h3 className="text-2xl font-bold text-white">{step.title}</h3>
                            <p className="mt-2 text-ink-300 flex-grow">{step.description}</p>
                            <div className="video-placeholder w-full max-w-lg mt-8">
                                {step.visual}
                            </div>
                        </div>
                    ))}
                </div>
            </div>
        </section>

        {/* Features Section */}
        <section id="features" className="py-24 fade-in-on-scroll">
            <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
                <div className="text-center max-w-3xl mx-auto">
                    <h2 className="text-4xl font-bold font-heading text-white">A smarter way to write</h2>
                    <p className="mt-4 text-lg text-ink-300">From a single idea to a published post, Imagiblog guides you every step of the way.</p>
                </div>
                <div className="grid md:grid-cols-2 lg:grid-cols-4 gap-8 mt-16 max-w-6xl mx-auto">
                    <div className="ib-card p-6 text-center card-hover-effect"> <span className="text-4xl">💡</span> <h3 className="mt-4 text-xl font-bold font-heading text-white">AI Idea Generation</h3> <p className="mt-2 text-ink-300 text-sm">Never stare at a blank page again. Turn a single topic into dozens of creative angles.</p> </div>
                    <div className="ib-card p-6 text-center feature-card-highlighted card-hover-effect"> <span className="text-4xl">🗣️</span> <h3 className="mt-4 text-xl font-bold font-heading text-white">Keep My Voice</h3> <p className="mt-2 text-ink-300 text-sm">Analyze your writing style and get suggestions to make sure every post sounds like you.</p> </div>
                    <div className="ib-card p-6 text-center card-hover-effect"> <span className="text-4xl">🔍</span> <h3 className="mt-4 text-xl font-bold font-heading text-white">SEO Optimized</h3> <p className="mt-2 text-ink-300 text-sm">Get actionable feedback and one-click fixes to rank higher and reach more readers.</p> </div>
                    <div className="ib-card p-6 text-center card-hover-effect"> <span className="text-4xl">🎨</span> <h3 className="mt-4 text-xl font-bold font-heading text-white">AI Asset Creation</h3> <p className="mt-2 text-ink-300 text-sm">Generate stunning, relevant hero images for your articles without leaving the app.</p> </div>
                </div>
            </div>
        </section>

        {/* Social Proof */}
        <section id="testimonials" className="py-24 fade-in-on-scroll">
            <div className="text-center max-w-7xl mx-auto px-4 sm:px-6 lg:px-8"> <h2 className="text-4xl font-bold font-heading text-white">The Choice of Leading Content Creators</h2> </div>
            <div className="mt-16 relative w-full overflow-hidden [mask-image:linear-gradient(to_right,transparent,white_10%,white_90%,transparent)]">
                <div className="flex animate-scroll hover:[animation-play-state:paused]">
                    {[...testimonials, ...testimonials].map((testimonial, index) => (
                        <div key={index} className="flex-shrink-0 w-full sm:w-[450px] mx-4">
                            <div className="ib-card p-8 h-full flex flex-col card-hover-effect">
                                <div className="flex items-center gap-4">
                                    <img src={testimonial.image} alt={`Profile of ${testimonial.name}`} className="w-16 h-16 rounded-full object-cover border-2 border-comet/50" />
                                    <div>
                                        <p className="font-semibold text-white">{testimonial.name}</p>
                                        <p className="text-sm text-ink-300">{testimonial.title}</p>
                                    </div>
                                </div>
                                <blockquote className="mt-6 text-ink-100 border-l-4 border-comet/50 pl-4 italic text-base flex-grow"> "{testimonial.quote}" </blockquote>
                            </div>
                        </div>
                    ))}
                </div>
            </div>
        </section>

        {/* Pricing */}
        <section id="pricing" className="py-24 fade-in-on-scroll">
            <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8">
                <div className="text-center max-w-3xl mx-auto">
                    <h2 className="text-4xl font-bold font-heading text-white">Find the plan that's right for you</h2>
                    <p className="mt-4 text-lg text-ink-300">Start for free, then upgrade to unlock more power. Simple pricing, no surprises.</p>
                </div>

                 <div className="mt-10 flex justify-center items-center gap-4">
                    <span className={billingCycle === 'monthly' ? 'text-white font-semibold' : 'text-ink-300'}>Monthly</span>
                    <button
                        onClick={() => setBillingCycle(prev => prev === 'monthly' ? 'annually' : 'monthly')}
                        className={`relative inline-flex h-7 w-12 items-center rounded-full transition-colors ${billingCycle === 'annually' ? 'bg-comet' : 'bg-midnight-800'}`}
                    >
                        <span className={`inline-block h-5 w-5 transform rounded-full bg-white transition-transform ${billingCycle === 'annually' ? 'translate-x-6' : 'translate-x-1'}`}/>
                    </button>
                    <span className={billingCycle === 'annually' ? 'text-white font-semibold' : 'text-ink-300'}>
                        Annually <span className="text-sm text-star">(Save 20%)</span>
                    </span>
                </div>

                <div className="grid md:grid-cols-3 gap-8 mt-12 items-stretch">
                    {/* Free Plan */}
                    <div className="ib-card p-8 rounded-2xl h-full flex flex-col">
                        <h3 className="text-2xl font-bold font-heading text-white">Starter</h3>
                        <p className="mt-4 text-4xl font-bold font-heading text-white">Free</p>
                        <p className="mt-2 text-sm text-ink-300 h-10">Perfect for getting started.</p>
                        <ul className="mt-6 space-y-3 text-ink-100 flex-grow">
                            <li className="flex items-start gap-3">✓ <span className="flex-1"><strong>5 blog posts</strong> / month</span></li>
                            <li className="flex items-start gap-3">✓ <span className="flex-1"><strong>5 images</strong> / month</span></li>
                            <li className="flex items-start gap-3">✓ <span className="flex-1">Standard AI model</span></li>
                        </ul>
                        <Button variant="outline" className="w-full mt-8" onClick={onSuccess}>Start Free</Button>
                    </div>

                    {/* Pro Plan */}
                    <div className="ib-card p-8 rounded-2xl h-full flex flex-col border-2 border-comet relative">
                        <div className="absolute -top-4 left-1/2 -translate-x-1/2 px-4 py-1 bg-comet text-midnight-950 font-bold rounded-full text-sm">Most Popular</div>
                        <h3 className="text-2xl font-bold font-heading text-comet">Pro</h3>
                        <div className="mt-4 flex items-baseline gap-2">
                            <p className="text-4xl font-bold font-heading text-white">{plans[billingCycle].pro.price}</p>
                            <span className="text-lg font-medium text-ink-300">/ month</span>
                        </div>
                        <p className="mt-2 text-sm text-ink-300 h-10">For creators who want to publish faster.</p>
                        <ul className="mt-6 space-y-3 text-ink-100 flex-grow">
                            <li className="flex items-start gap-3">✓ <span className="flex-1"><strong>20 blog posts</strong> / month</span></li>
                            <li className="flex items-start gap-3">✓ <span className="flex-1"><strong>20 images</strong> (HD)</span></li>
                            <li className="flex items-start gap-3">✓ <span className="flex-1"><strong>Advanced AI model</strong></span></li>
                             <li className="flex items-start gap-3">✓ <span className="flex-1">SEO Analyzer</span></li>
                            <li className="flex items-start gap-3">✓ <span className="flex-1">Priority email support</span></li>
                        </ul>
                        <Button variant="primary" className="w-full mt-8" onClick={onSuccess}>Choose Pro</Button>
                    </div>

                    {/* Studio Plan */}
                    <div className="ib-card p-8 rounded-2xl h-full flex flex-col border border-star/50">
                            <h3 className="text-2xl font-bold font-heading text-star">Studio</h3>
                        <div className="mt-4 flex items-baseline gap-2">
                            <p className="text-4xl font-bold font-heading text-white">{plans[billingCycle].studio.price}</p>
                            <span className="text-lg font-medium text-ink-300">/ month</span>
                        </div>
                        <p className="mt-2 text-sm text-ink-300 h-10">For power creators and professionals.</p>
                        <ul className="mt-6 space-y-3 text-ink-100 flex-grow">
                            <li className="flex items-start gap-3">✓ <span className="flex-1"><strong>Unlimited</strong> posts & images</span></li>
                            <li className="flex items-start gap-3">✓ <span className="flex-1"><strong>10 AI Videos / month</strong></span></li>
                            <li className="flex items-start gap-3">✓ <span className="flex-1">Premium Export Options</span></li>
                            <li className="flex items-start gap-3">✓ <span className="flex-1">Early access to new features</span></li>
                            <li className="flex items-start gap-3">✓ <span className="flex-1">Priority processing queue</span></li>
                        </ul>
                        <Button variant="primary" className="w-full mt-8" style={{backgroundColor: 'var(--ib-gold)', borderColor: 'var(--ib-gold)'}} onClick={onSuccess}>Choose Studio</Button>
                    </div>
                </div>
            </div>
        </section>
        
        {/* Final CTA */}
        <section className="py-24 fade-in-on-scroll">
            <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
                <div className="text-center rounded-2xl bg-gradient-to-r from-cyan-500/10 to-transparent p-12 border border-[var(--ib-card-border)]">
                     <h2 className="text-4xl font-bold font-heading text-white">Ready to revolutionize your content workflow?</h2>
                    <p className="mt-4 text-lg text-ink-300 max-w-2xl mx-auto">Stop the content treadmill. Start creating better content, faster.</p>
                    <div className="mt-8">
                        <Button onClick={onSuccess} size="lg" className="px-8 py-3 text-lg">Try Imagiblog Free</Button>
                    </div>
                </div>
            </div>
        </section>

      </main>

      <footer className="border-t border-[var(--ib-card-border)] mt-24">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 flex flex-col md:flex-row justify-between items-center text-sm text-ink-300">
            <p>&copy; {new Date().getFullYear()} Imagiblog. All rights reserved.</p>
            <div className="flex space-x-6 mt-4 md:mt-0">
                <a href="#" className="hover:text-white">Contact</a>
                <a href="#" className="hover:text-white">Privacy Policy</a>
                <a href="#" className="hover:text-white">Terms of Service</a>
            </div>
        </div>
      </footer>
    </div>
  );
};

export default LandingPageComponent;
