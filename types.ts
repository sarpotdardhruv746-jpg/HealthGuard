
export type View = 'symptoms' | 'result';

export enum Urgency {
    Red = 'Red',
    Orange = 'Orange',
    Green = 'Green',
    None = 'None'
}

export interface AnalysisResult {
    urgency: Urgency;
    title: string;
    potentialCause: string;
    reasoning: string;
    remedies: string[];
    disclaimer: string;
}