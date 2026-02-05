
import React from 'react';
import { AnalysisResult, Urgency } from '../types';
import FindDoctor from './FindDoctor';
import { PhoneIcon } from './icons/PhoneIcon';

interface ResultLayoutProps {
    userInput: {
        text: string;
        image: File | null;
    };
    result: AnalysisResult;
    onNewAnalysis: () => void;
}

const Section: React.FC<{ title: string, children: React.ReactNode }> = ({ title, children }) => (
    <section className="mb-8">
        <h2 className="text-2xl font-extrabold uppercase border-b-4 border-industrial-black pb-2 mb-4">
            {title}
        </h2>
        <div className="space-y-4">
            {children}
        </div>
    </section>
);

const ResultLayout: React.FC<ResultLayoutProps> = ({ userInput, result, onNewAnalysis }) => {
    
    const getUrgencyDetails = () => {
        switch (result.urgency) {
            case Urgency.Red:
                return {
                    bgColor: 'bg-industrial-red',
                    textColor: 'text-white',
                    text: `⛔ ${result.title}`
                };
            case Urgency.Orange:
                return {
                    bgColor: 'bg-yellow-500',
                    textColor: 'text-industrial-black',
                    text: `⚠️ ${result.title}`
                };
            case Urgency.Green:
                 return {
                    bgColor: 'bg-green-600',
                    textColor: 'text-white',
                    text: `✅ ANALYSIS COMPLETE`
                };
            default:
                return {
                    bgColor: 'bg-industrial-grey',
                    textColor: 'text-industrial-yellow',
                    text: `ℹ️ INFORMATION`
                };
        }
    };

    const { bgColor, textColor, text: bannerText } = getUrgencyDetails();

    return (
        <div className="max-w-2xl mx-auto pb-24">
            
            <div className={`p-4 mb-6 text-center ${bgColor} ${textColor} shadow-lg rounded-lg`}>
                <h2 className="text-2xl md:text-3xl font-extrabold uppercase tracking-wider">{bannerText}</h2>
            </div>
            
            <Section title="Your Input">
                {userInput.text && (
                     <p className="text-lg bg-white p-4 border-2 border-industrial-black rounded">
                        "{userInput.text}"
                    </p>
                )}
                {userInput.image && (
                     <img 
                        src={URL.createObjectURL(userInput.image)} 
                        alt="User submitted symptom" 
                        className="max-h-60 rounded-md border-2 border-industrial-black" 
                    />
                )}
            </Section>

            <Section title="Health Analysis">
                <h3 className="text-xl font-bold">{result.title}</h3>
                <div>
                    <p className="font-bold">Potential Cause:</p>
                    <p>{result.potentialCause}</p>
                </div>
                <div>
                    <p className="font-bold">Reasoning:</p>
                    <p>{result.reasoning}</p>
                </div>
            </Section>

            <Section title="First-Aid Remedy">
                <ol className="list-decimal list-inside space-y-3 text-lg">
                    {result.remedies.map((step, i) => (
                        <li key={i} className="bg-white p-3 border-2 border-industrial-black rounded">{step}</li>
                    ))}
                </ol>
                <p className="text-sm font-bold bg-industrial-black text-industrial-yellow p-3 rounded">
                    Disclaimer: This is first-aid guidance, not a diagnosis.
                </p>
            </Section>

            <Section title="Nearest Medical Centers">
                <FindDoctor />
            </Section>

            <button
              onClick={onNewAnalysis}
              className="w-full bg-industrial-black text-industrial-yellow font-bold text-xl py-4 px-4 rounded-md hover:bg-industrial-grey transition-colors"
            >
                Start New Analysis
            </button>

            {/* Emergency Footer */}
            <div className="fixed bottom-0 left-0 right-0 p-2 bg-industrial-black/80 backdrop-blur-sm border-t border-industrial-grey">
                <a 
                    href="tel:108" 
                    className="w-full bg-industrial-red text-industrial-yellow font-bold text-lg py-4 px-4 rounded-lg shadow-lg flex items-center justify-center animate-pulse"
                >
                    <PhoneIcon className="h-6 w-6 mr-3"/>
                    <span>TAP TO CALL AMBULANCE (108)</span>
                </a>
            </div>
        </div>
    );
};

export default ResultLayout;
