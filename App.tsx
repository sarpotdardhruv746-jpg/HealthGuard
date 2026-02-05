
import React, { useState } from 'react';
import CheckSymptoms from './components/CheckSymptoms';
import ResultLayout from './components/ResultLayout';
import { AnalysisResult, View } from './types';

interface UserInput {
  text: string;
  image: File | null;
}

const App: React.FC = () => {
  const [view, setView] = useState<View>('symptoms');
  const [analysisResult, setAnalysisResult] = useState<AnalysisResult | null>(null);
  const [userInput, setUserInput] = useState<UserInput>({ text: '', image: null });

  const handleAnalysisComplete = (input: UserInput, result: AnalysisResult) => {
    setUserInput(input);
    setAnalysisResult(result);
    setView('result');
  };

  const handleBackToSymptoms = () => {
    setAnalysisResult(null);
    setUserInput({ text: '', image: null });
    setView('symptoms');
  };

  const renderHeader = () => (
    <header className="bg-industrial-yellow text-industrial-black p-4 text-center sticky top-0 z-10 border-b-4 border-industrial-black">
      <h1 className="text-3xl md:text-4xl font-extrabold tracking-wider uppercase">
        HealthGuard
      </h1>
    </header>
  );

  const renderView = () => {
    switch (view) {
      case 'result':
        return analysisResult ? (
          <ResultLayout userInput={userInput} result={analysisResult} onNewAnalysis={handleBackToSymptoms} />
        ) : (
          <p className="text-center">No result to display. Please go back and submit your symptoms.</p>
        );
      case 'symptoms':
      default:
        return <CheckSymptoms onAnalysisComplete={handleAnalysisComplete} />;
    }
  };

  return (
    <div className="min-h-screen font-sans">
      {renderHeader()}
      <main className="p-4 md:p-6">
        {renderView()}
      </main>
    </div>
  );
};

export default App;
