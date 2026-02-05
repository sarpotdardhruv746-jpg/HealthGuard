
import React from 'react';
import { AnalysisResult, Urgency } from '../types';

interface ResultPageProps {
    result: AnalysisResult;
}

const ResultPage: React.FC<ResultPageProps> = ({ result }) => {
    const getUrgencyDetails = () => {
        switch (result.urgency) {
            case Urgency.Red:
                return {
                    bgColor: 'bg-danger-red',
                    textColor: 'text-white',
                    text: `⛔ ${result.title}`
                };
            case Urgency.Orange:
                return {
                    bgColor: 'bg-warning-orange',
                    textColor: 'text-charcoal-black',
                    text: `⚠️ ${result.title}`
                };
            case Urgency.Green:
                 return {
                    bgColor: 'bg-safe-green',
                    textColor: 'text-white',
                    text: `✅ ANALYSIS COMPLETE`
                };
            default:
                return {
                    bgColor: 'bg-gray-700',
                    textColor: 'text-safety-yellow',
                    text: `ℹ️ INFORMATION`
                };
        }
    };

    const { bgColor, textColor, text } = getUrgencyDetails();

    return (
        <div className={`p-4 md:p-6 text-center ${bgColor} ${textColor} shadow-lg rounded-lg`}>
            <h2 className="text-2xl md:text-4xl font-extrabold uppercase tracking-wider">{text}</h2>
        </div>
    );
};

export default ResultPage;
