
import React, { useState, useRef, useEffect } from 'react';
import { AnalysisResult } from '../types';
import useSpeechRecognition from '../hooks/useSpeechRecognition';
import { fileToBase64 } from '../utils/fileUtils';
import { analyzeSymptoms } from '../services/geminiService';
import { MicrophoneIcon } from './icons/MicrophoneIcon';
import { CameraIcon } from './icons/CameraIcon';

const MAX_TEXT_LENGTH = 2000;
const MAX_IMAGE_SIZE_MB = 5;
const MAX_IMAGE_SIZE_BYTES = MAX_IMAGE_SIZE_MB * 1024 * 1024;

interface CheckSymptomsProps {
    onAnalysisComplete: (input: { text: string; image: File | null }, result: AnalysisResult) => void;
}

const CheckSymptoms: React.FC<CheckSymptomsProps> = ({ onAnalysisComplete }) => {
    const [text, setText] = useState('');
    const [image, setImage] = useState<{ file: File, base64: string } | null>(null);
    const [isLoading, setIsLoading] = useState(false);
    const [error, setError] = useState<string | null>(null);
    const fileInputRef = useRef<HTMLInputElement>(null);

    const { transcript, isListening, startListening, stopListening } = useSpeechRecognition();

    useEffect(() => {
        if (transcript) {
            setText(prev => {
                const newText = prev ? `${prev} ${transcript}` : transcript;
                return newText.length > MAX_TEXT_LENGTH ? newText.substring(0, MAX_TEXT_LENGTH) : newText;
            });
        }
    }, [transcript]);

    const handleImageChange = async (event: React.ChangeEvent<HTMLInputElement>) => {
        const file = event.target.files?.[0];
        if (file) {
            if (file.size > MAX_IMAGE_SIZE_BYTES) {
                setError(`Image size exceeds ${MAX_IMAGE_SIZE_MB}MB. Please upload a smaller file.`);
                if (fileInputRef.current) {
                    fileInputRef.current.value = ""; // Clear the input
                }
                setImage(null);
                return;
            }

            setError(null); // Clear previous errors
            try {
                const base64 = await fileToBase64(file);
                setImage({ file, base64 });
            } catch (err) {
                setError('Failed to load image. Please try again.');
            }
        }
    };

    const handleAnalysisClick = async () => {
        setError(null);

        if (!text && !image) {
            setError('Please describe your symptoms or upload an image.');
            return;
        }

        if (text.length > MAX_TEXT_LENGTH) {
            setError(`Symptom description cannot exceed ${MAX_TEXT_LENGTH} characters.`);
            return;
        }

        setIsLoading(true);

        try {
            const result = await analyzeSymptoms(text, image?.base64 || null);
            onAnalysisComplete({ text, image: image?.file || null }, result);
        } catch (err) {
            setError('Failed to analyze symptoms. Check your connection or API key and try again.');
            console.error(err);
        } finally {
            setIsLoading(false);
        }
    };

    const handleSubmit = (event: React.FormEvent) => {
        event.preventDefault();
        handleAnalysisClick();
    };
    
    const handleVoiceClick = () => {
        if (isListening) {
            stopListening();
        } else {
            startListening();
        }
    }

    return (
        <div className="max-w-2xl mx-auto border-4 border-industrial-black p-6 rounded-lg shadow-2xl bg-industrial-yellow">
            <h2 className="text-2xl font-bold mb-6 text-center uppercase">Describe Your Symptoms</h2>
            <form onSubmit={handleSubmit} className="space-y-6">
                <div>
                    <div className="relative">
                        <textarea
                            value={text}
                            onChange={(e) => setText(e.target.value)}
                            placeholder="Type symptoms here, e.g., 'feeling nauseous, smell of rotten eggs' or 'calf pain and high fever'..."
                            className="w-full h-40 p-4 bg-white text-industrial-black border-2 border-industrial-black rounded-md focus:ring-2 focus:ring-industrial-black focus:outline-none placeholder-industrial-grey"
                            disabled={isLoading}
                            maxLength={MAX_TEXT_LENGTH}
                        />
                        <button
                            type="button"
                            onClick={handleVoiceClick}
                            className={`absolute bottom-3 right-3 p-3 rounded-full transition-colors border-2 border-industrial-black ${isListening ? 'bg-industrial-red animate-pulse' : 'bg-industrial-yellow hover:bg-yellow-200'}`}
                            aria-label={isListening ? 'Stop recording' : 'Start recording'}
                            disabled={isLoading}
                        >
                            <MicrophoneIcon className={`h-6 w-6 ${isListening ? 'text-white' : 'text-industrial-black'}`} />
                        </button>
                    </div>
                    <div className="text-right text-xs text-industrial-grey mt-1 px-1">
                        {text.length} / {MAX_TEXT_LENGTH}
                    </div>
                </div>


                <div className="flex flex-col items-center">
                    <input
                        type="file"
                        accept="image/*"
                        capture="environment"
                        ref={fileInputRef}
                        onChange={handleImageChange}
                        className="hidden"
                        disabled={isLoading}
                    />
                    <button
                        type="button"
                        onClick={() => fileInputRef.current?.click()}
                        className="w-full flex items-center justify-center space-x-2 bg-industrial-grey hover:bg-black text-industrial-yellow font-bold py-3 px-4 rounded-md transition-colors"
                        disabled={isLoading}
                    >
                        <CameraIcon />
                        <span>{image ? 'Change Photo' : 'Add Photo (e.g., of eyes, skin)'}</span>
                    </button>
                    {image && <img src={URL.createObjectURL(image.file)} alt="Symptom preview" className="mt-4 max-h-48 rounded-md border-2 border-industrial-black" />}
                </div>

                {error && <p className="text-industrial-red font-bold text-center bg-yellow-200 p-2 rounded">{error}</p>}

                <div>
                    <button
                        type="submit"
                        className="w-full bg-industrial-black text-industrial-yellow font-bold text-xl py-4 px-4 rounded-md hover:bg-industrial-grey transition-colors disabled:bg-industrial-grey disabled:cursor-not-allowed flex items-center justify-center"
                        disabled={isLoading}
                    >
                        {isLoading ? (
                            <>
                                <svg className="animate-spin -ml-1 mr-3 h-5 w-5 text-industrial-yellow" xmlns="http://www.w.org/2000/svg" fill="none" viewBox="0 0 24 24">
                                    <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4"></circle>
                                    <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"></path>
                                </svg>
                                Analyzing...
                            </>
                        ) : 'Analyze Symptoms'}
                    </button>
                </div>
            </form>
        </div>
    );
};

export default CheckSymptoms;
