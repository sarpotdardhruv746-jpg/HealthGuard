
import React from 'react';
import { View } from '../types';
import { StethoscopeIcon } from './icons/StethoscopeIcon';
import { FirstAidIcon } from './icons/FirstAidIcon';
import { MapPinIcon } from './icons/MapPinIcon';

interface DashboardProps {
    setView: (view: View) => void;
}

const DashboardCard: React.FC<{ onClick: () => void; icon: React.ReactNode; title: string, className?: string }> = ({ onClick, icon, title, className = "" }) => (
    <button
        onClick={onClick}
        className={`bg-charcoal-black text-safety-yellow p-6 rounded-2xl shadow-lg flex flex-col items-center justify-center space-y-4 transition-transform transform hover:scale-105 focus:outline-none focus:ring-4 focus:ring-safety-yellow focus:ring-opacity-50 ${className}`}
        style={{ minHeight: '150px' }}
    >
        {icon}
        <span className="text-xl md:text-2xl font-bold uppercase tracking-wider text-center">{title}</span>
    </button>
);

const Dashboard: React.FC<DashboardProps> = ({ setView }) => {
    return (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4 md:gap-6">
            <DashboardCard
                onClick={() => setView('symptoms')}
                icon={<StethoscopeIcon />}
                title="Check Symptoms"
                className="md:col-span-2"
            />
            <DashboardCard
                onClick={() => setView('remedies')}
                icon={<FirstAidIcon />}
                title="Emergency Remedies"
            />
            <DashboardCard
                onClick={() => setView('doctor')}
                icon={<MapPinIcon />}
                title="Find Doctor"
            />
        </div>
    );
};

export default Dashboard;
