
import { GoogleGenAI } from "@google/genai";
import { AnalysisResult, Urgency } from '../types';

const ai = new GoogleGenAI({ apiKey: process.env.API_KEY });

const DISCLAIMER = "This is a decision support tool, not a medical diagnosis. Please consult a qualified medical professional for any health concerns.";

const systemInstruction = `You are a health and safety decision support tool for sanitation workers. Your role is to analyze symptoms and provide general, non-diagnostic advice and potential risk levels. Prioritize advice relevant to occupational hazards for sanitation workers. Do not, under any circumstances, provide a medical diagnosis. Always end your response with the disclaimer: '${DISCLAIMER}'`;

const parseGeminiResponse = (responseText: string): Omit<AnalysisResult, 'disclaimer'> => {
    const cleanResponse = responseText.replace(DISCLAIMER, '').trim();
    if (!cleanResponse) {
        return {
            urgency: Urgency.None,
            title: "No Response",
            potentialCause: "Unknown",
            reasoning: "The AI did not provide a response.",
            remedies: ["Could not get a response from the AI. Please try again."]
        };
    }
    const lowerResponse = cleanResponse.toLowerCase();

    // 1. Urgency detection (heuristic fallback)
    let urgency = Urgency.Green;
    const redFlags = ['high alert', 'immediate attention', 'emergency', 'critical', 'life-threatening', 'severe bleeding', 'uncontrolled bleeding', 'difficulty breathing', 'go to the hospital now', 'call emergency services', 'immediately'];
    const orangeFlags = ['caution', 'warning', 'monitor closely', 'seek medical attention', 'consult a doctor', 'professional evaluation', 'infection', 'possible infection', 'swelling', 'concerning'];
    
    if (redFlags.some(flag => lowerResponse.includes(flag))) {
        urgency = Urgency.Red;
    } else if (orangeFlags.some(flag => lowerResponse.includes(flag))) {
        urgency = Urgency.Orange;
    }
    
    // 2. Structured parsing based on the new prompt format
    const causeMatch = cleanResponse.match(/(?:1\.|POTENTIAL CAUSE):?\s*(.*)/i);
    const conditionMatch = cleanResponse.match(/(?:2\.|SUSPECTED CONDITION):?\s*(.*)/i);
    const reasonMatch = cleanResponse.match(/(?:3\.|IN SHORT):?\s*(.*)/i);
    const actionsMatch = cleanResponse.match(/(?:4\.|RECOMMENDED ACTIONS):?\s*([\s\S]*)/i);

    const potentialCause = causeMatch ? causeMatch[1].trim() : "Not specified.";
    const title = conditionMatch ? conditionMatch[1].trim() : "General Advice";
    const reasoning = reasonMatch ? reasonMatch[1].trim() : "The AI did not provide a specific reason.";
    let remedies: string[] = [];

    if (actionsMatch) {
        const actionsText = actionsMatch[1].trim();
        remedies = actionsText.split(/\n\s*[-\*\d]+\.?\s*/).map(s => s.trim()).filter(Boolean);
    }

    // 3. Fallback if structured parsing fails
    if (remedies.length === 0) {
        remedies = cleanResponse.split('\n').map(line => line.replace(/^-|^\*|^\d+\.\s*/, '').trim()).filter(Boolean);
    }
    if (remedies.length === 0 && cleanResponse) {
        remedies.push(cleanResponse);
    }
    if (remedies.length === 0) {
        remedies.push("No specific actions provided. Please consult a medical professional for advice.");
    }
    
    // 4. Refine urgency based on parsed title
    if (urgency === Urgency.Green && /poisoning|leptospirosis|stroke|severe|jaundice|exposure/i.test(title)) {
        urgency = Urgency.Orange;
    }
    
    return { urgency, title, potentialCause, reasoning, remedies };
};


export const analyzeSymptoms = async (text: string, imageBase64: string | null): Promise<AnalysisResult> => {
    // 1. Pre-analysis for critical, hardcoded rules
    const lowerText = text.toLowerCase();
    if (lowerText.includes('nausea') && (lowerText.includes('rotten egg') || lowerText.includes('rotten eggs'))) {
        return {
            urgency: Urgency.Red,
            title: "ALERT: SUSPECTED H2S GAS EXPOSURE",
            potentialCause: "Inhaling Sewer Gas (Hydrogen Sulfide)",
            reasoning: "Nausea combined with a distinct rotten egg smell is a classic sign of dangerous H2S gas.",
            remedies: [
                "IMMEDIATELY move to fresh air. This is a life-threatening emergency.",
                "Call emergency services (e.g., 112) right away.",
                "Do NOT attempt to rescue others without proper breathing equipment.",
                "Inform emergency services about potential Hydrogen Sulfide (H2S) gas."
            ],
            disclaimer: DISCLAIMER
        };
    }
    if (lowerText.includes('calf pain') && lowerText.includes('fever')) {
        return {
            urgency: Urgency.Orange,
            title: "ALERT: SUSPECTED LEPTOSPIROSIS",
            potentialCause: "Contact with water contaminated by rat urine.",
            reasoning: "The combination of high fever and specific muscle pain in the calves is a strong indicator for Leptospirosis.",
            remedies: [
                "Stop work immediately and rest.",
                "Seek medical attention from a doctor within 24-48 hours.",
                "Inform the doctor about your occupation and potential exposure to contaminated water or soil.",
                "Do not take any medication without consulting a doctor."
            ],
            disclaimer: DISCLAIMER
        };
    }

    // 2. Gemini API call
const analysisInstructions = `
Analyze the provided information and provide a short, urgent summary. You must strictly follow this format:

1. POTENTIAL CAUSE: Identify the specific occupational hazard that likely caused this. (Examples: Inhaling Sewer Gas, Touching Rat Urine, Drinking Contaminated Water, Heat Exposure)

2. SUSPECTED CONDITION: Name the medical condition or disease. (Examples: Hydrogen Sulfide Poisoning, Leptospirosis, Dehydration, Dermatitis)

3. IN SHORT: Write exactly one simple sentence explaining why the symptoms match the condition. Do not use complex medical words.

4. RECOMMENDED ACTIONS: Provide a short, bulleted list of 3-4 immediate, simple first-aid or safety steps.
`;

    const parts: any[] = [];
    if (text) {
        parts.push({ text: `Symptoms: "${text}".\n\n${analysisInstructions}` });
    }
    if (imageBase64) {
        parts.push({
            inlineData: {
                mimeType: 'image/jpeg',
                data: imageBase64,
            },
        });
        if (!text) {
             parts.push({ text: `Analyze this image for a sanitation worker. Look for jaundice (yellow eyes), rashes, or injuries.\n\n${analysisInstructions}` });
        } else {
             parts.push({ text: `Also consider the attached image in your analysis.` });
        }
    }

    if (parts.length === 0) {
        return {
            urgency: Urgency.None,
            title: "No Input Provided",
            potentialCause: "N/A",
            reasoning: "N/A",
            remedies: ["Please describe your symptoms or provide an image."],
            disclaimer: DISCLAIMER
        };
    }

    const response = await ai.models.generateContent({
        model: 'gemini-3-flash-preview',
        contents: { parts },
        config: {
            systemInstruction
        }
    });

    const responseText = response.text;
    if (!responseText) {
        throw new Error("Received an empty response from the AI.");
    }
    
    // Hardcoded check for yellow eyes, as Gemini might not explicitly state "Jaundice".
    if (imageBase64 && /yellow eyes|jaundice|scleral icterus/i.test(responseText)) {
         return {
            urgency: Urgency.Orange,
            title: "ALERT: POSSIBLE JAUNDICE / LIVER ISSUE",
            potentialCause: "Exposure to contaminated water or food (e.g., Hepatitis A/E).",
            reasoning: "Yellowing of the eyes is a direct sign of jaundice, which points to a potential liver problem.",
            remedies: [
                "The AI noted signs consistent with jaundice (yellowing of eyes/skin).",
                "This can indicate a serious liver issue, possibly from infections like Hepatitis A or E.",
                "It is highly recommended to see a doctor as soon as possible for evaluation.",
                "Avoid alcohol and self-medication."
            ],
            disclaimer: DISCLAIMER
        };
    }

    const parsedResult = parseGeminiResponse(responseText);

    return {
        ...parsedResult,
        disclaimer: DISCLAIMER
    };
};