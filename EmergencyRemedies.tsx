
import React from 'react';

const remedies = [
    {
        title: "Minor Cuts and Scrapes",
        steps: [
            "Wash your hands thoroughly with soap and water.",
            "Gently clean the wound with clean water. Avoid using hydrogen peroxide or iodine on simple cuts.",
            "Apply pressure with a clean cloth to stop bleeding.",
            "Apply an antibiotic ointment and cover with a sterile bandage.",
            "Seek medical attention if the cut is deep, doesn't stop bleeding, or shows signs of infection (redness, pus, swelling)."
        ]
    },
    {
        title: "Suspected Gas Exposure (e.g., H2S)",
        steps: [
            "IMMEDIATELY move to an area with fresh air. Do not try to rescue others without proper breathing apparatus.",
            "If someone has collapsed, call emergency services (e.g., 112) immediately.",
            "Remove contaminated clothing if possible, without touching contaminated areas with bare skin.",
            "Seek emergency medical evaluation, even if symptoms seem to improve."
        ]
    },
    {
        title: "Heat-Related Illness: Exhaustion vs. Stroke",
        steps: [
            "HEAT EXHAUSTION Signs: Heavy sweating, weakness, cold/pale/clammy skin, fast/weak pulse, nausea.",
            "Action for Exhaustion: Move to a cooler place, loosen clothes, apply cool wet cloths, and sip water slowly. Seek medical help if symptoms worsen or last over 1 hour.",
            "HEAT STROKE Signs (EMERGENCY): High body temperature (103°F+), hot/red/dry or moist skin, confusion, losing consciousness.",
            "Action for Stroke: CALL 112 IMMEDIATELY. Move to a cooler area. Help lower temperature with cool cloths or a cool bath. DO NOT give anything to drink."
        ]
    },
    {
        title: "Eye Contamination (Chemicals/Debris)",
        steps: [
            "ACTION IS URGENT. Immediately flush the eye with clean, lukewarm water for at least 15-20 minutes. Use an eyewash station, shower, or tap.",
            "Position your head with the affected eye down and to the side to prevent contaminating the other eye.",
            "Hold the eyelid open to ensure water rinses underneath it.",
            "DO NOT rub the eye. Do not attempt to remove any object that is stuck.",
            "After flushing, seek professional medical help immediately, even if your vision seems normal. If possible, bring the chemical container with you."
        ]
    },
    {
        title: "Animal or Insect Bites (e.g., Rat, Spider)",
        steps: [
            "Move away from the animal/insect to avoid further harm.",
            "For minor bites/stings, wash the area thoroughly with soap and water.",
            "Apply a cold pack or cloth to reduce swelling and pain.",
            "Cover with a sterile bandage. Watch for signs of infection.",
            "WHEN TO SEEK HELP: Get medical help immediately for deep wounds, bites from wild animals (rabies risk), or signs of severe allergic reaction (trouble breathing, swelling of face/lips/tongue)."
        ]
    }
];

const EmergencyRemedies: React.FC = () => {
    return (
        <div className="max-w-2xl mx-auto bg-charcoal-black text-safety-yellow p-6 rounded-lg shadow-2xl space-y-6">
            <h2 className="text-3xl font-bold text-center border-b-2 border-safety-yellow pb-2">Emergency First-Aid</h2>
            {remedies.map((remedy, index) => (
                <div key={index} className="bg-gray-800 p-4 rounded-md">
                    <h3 className="text-xl font-semibold mb-2">{remedy.title}</h3>
                    <ul className="list-decimal list-inside space-y-1 text-white">
                        {remedy.steps.map((step, stepIndex) => (
                            <li key={stepIndex}>{step}</li>
                        ))}
                    </ul>
                </div>
            ))}
        </div>
    );
};

export default EmergencyRemedies;
