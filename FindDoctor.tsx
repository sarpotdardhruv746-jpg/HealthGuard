
import React, { useState } from 'react';
import { MapPinIcon } from './icons/MapPinIcon';

const FindDoctor: React.FC = () => {
    const [status, setStatus] = useState<'idle' | 'locating' | 'error'>('idle');
    const [errorMessage, setErrorMessage] = useState('');

    const handleFindHospital = () => {
        if (!navigator.geolocation) {
            setErrorMessage('Geolocation is not supported by your browser.');
            setStatus('error');
            return;
        }

        setStatus('locating');
        setErrorMessage('');

        navigator.geolocation.getCurrentPosition(
            (position) => {
                const { latitude, longitude } = position.coords;
                const query = "Government Civil Hospital OR Municipal Dispensary";
                const mapsUrl = `https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(query)}&ll=${latitude},${longitude}`;
                
                window.open(mapsUrl, '_blank');
                setStatus('idle');
            },
            (error) => {
                let message = 'An unknown error occurred.';
                if (error.code === error.PERMISSION_DENIED) message = 'You denied the request for Geolocation.';
                else if (error.code === error.POSITION_UNAVAILABLE) message = 'Location information is unavailable.';
                else if (error.code === error.TIMEOUT) message = 'The request to get user location timed out.';
                setErrorMessage(message);
                setStatus('error');
            }
        );
    };

    return (
        <div className="text-center">
            <button
                onClick={handleFindHospital}
                className="w-full bg-industrial-black text-industrial-yellow font-bold text-xl py-6 px-4 rounded-md hover:bg-industrial-grey active:bg-black transition-colors disabled:bg-industrial-grey disabled:cursor-not-allowed flex items-center justify-center"
                disabled={status === 'locating'}
            >
                {status === 'locating' ? (
                    <>
                        <svg className="animate-spin -ml-1 mr-3 h-6 w-6 text-industrial-yellow" xmlns="http://www.w.org/2000/svg" fill="none" viewBox="0 0 24 24">
                            <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4"></circle>
                            <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"></path>
                        </svg>
                        LOCATING...
                    </>
                ) : (
                    <>
                    <MapPinIcon className="h-8 w-8 mr-4" />
                    OPEN MAP TO FIND MEDICAL CENTER
                    </>
                )}
            </button>
            {status === 'error' && (
                <p className="text-industrial-red font-bold mt-2">{errorMessage}</p>
            )}
        </div>
    );
};

export default FindDoctor;
