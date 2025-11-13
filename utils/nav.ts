import { Tab } from '../types';

export const STEPS = ["Setup", "Title & Hook", "Build", "Keep My Voice", "CTA", "SEO", "Assets", "Export", "Analytics"] as const;

export type StepName = typeof STEPS[number];

export const stepToTabMapping: Record<StepName, Tab> = {
    'Setup': Tab.Setup,
    'Title & Hook': Tab.Ideas,
    'Build': Tab.TitleHook,
    'Keep My Voice': Tab.KeepMyVoice,
    'CTA': Tab.CTA,
    'SEO': Tab.Seo,
    'Assets': Tab.Assets,
    'Export': Tab.Export,
    'Analytics': Tab.Analytics,
};

export const nextStep = (current: StepName): StepName | null => {
    const currentIndex = STEPS.indexOf(current);
    if (currentIndex > -1 && currentIndex < STEPS.length - 1) {
        return STEPS[currentIndex + 1];
    }
    return null;
};