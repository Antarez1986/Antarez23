
import React, { useState, useCallback } from 'react';
import type { Module, PersonalizedStory } from './types';
import ClassGuideGenerator from './components/ClassGuideGenerator';
import PersonalizedTextGenerator from './components/PersonalizedTextGenerator';
import ActivityWorkshop from './components/ActivityWorkshop';
import SaberTestGenerator from './components/SaberTestGenerator';

const Header: React.FC = () => (
    <header className="bg-white shadow-md sticky top-0 z-10">
        <div className="container mx-auto px-4 sm:px-6 lg:px-8 py-4 flex justify-between items-center">
            <div className="flex items-center space-x-3">
                 <span className="text-2xl text-blue-500">🎓</span>
                <h1 className="text-xl md:text-2xl font-bold text-gray-800">Asistente Pedagógico con IA</h1>
            </div>
        </div>
    </header>
);

const ModuleSelector: React.FC<{ activeModule: Module; onSelect: (module: Module) => void }> = ({ activeModule, onSelect }) => {
    const modules: { id: Module; label: string; icon: string }[] = [
        { id: 'guide', label: 'Guías de Clase', icon: '🧩' },
        { id: 'story', label: 'Textos Personalizados', icon: '📖' },
        { id: 'workshop', label: 'Taller de Actividades', icon: '✍️' },
        { id: 'test', label: 'Prueba Tipo SABER', icon: '📝' },
    ];

    return (
        <nav className="bg-white shadow-sm mb-8">
            <div className="container mx-auto px-4 sm:px-6 lg:px-8">
                <div className="flex justify-center space-x-2 sm:space-x-4 md:space-x-8 -mb-px">
                    {modules.map((mod) => (
                        <button
                            key={mod.id}
                            onClick={() => onSelect(mod.id)}
                            disabled={mod.id === 'workshop' && activeModule !== 'workshop'}
                            className={`py-4 px-2 sm:px-4 font-semibold text-sm sm:text-base border-b-4 transition-colors duration-200 ${
                                activeModule === mod.id
                                    ? 'border-blue-500 text-blue-600'
                                    : 'border-transparent text-gray-500 hover:text-blue-600 hover:border-blue-300'
                            } ${mod.id === 'workshop' && activeModule !== 'workshop' ? 'cursor-not-allowed opacity-50' : ''}`}
                        >
                            <span className="mr-2">{mod.icon}</span>{mod.label}
                        </button>
                    ))}
                </div>
            </div>
        </nav>
    );
};


export default function App() {
    const [activeModule, setActiveModule] = useState<Module>('guide');
    const [workshopData, setWorkshopData] = useState<{ story: PersonalizedStory; studentName: string; } | null>(null);
    const [currentStudentName, setCurrentStudentName] = useState<string>('');

    const handleStartWorkshop = useCallback((story: PersonalizedStory, studentName: string) => {
        setWorkshopData({ story, studentName });
        setCurrentStudentName(studentName);
        setActiveModule('workshop');
    }, []);

    const handleFinishWorkshop = useCallback(() => {
        setWorkshopData(null);
        setCurrentStudentName('');
        setActiveModule('story'); 
    }, []);

    const renderModule = () => {
        switch (activeModule) {
            case 'guide':
                return <ClassGuideGenerator />;
            case 'story':
                return <PersonalizedTextGenerator onStartWorkshop={handleStartWorkshop} />;
            case 'workshop':
                return workshopData ? 
                    <ActivityWorkshop 
                        story={workshopData.story} 
                        studentName={workshopData.studentName} 
                        onFinish={handleFinishWorkshop} 
                    /> : 
                    <div className="text-center p-8 bg-yellow-100 border border-yellow-300 rounded-lg">
                        <p className="text-yellow-800 font-semibold">Primero debes generar un texto personalizado en el módulo 'Textos Personalizados' para poder crear un taller.</p>
                    </div>;
            case 'test':
                return <SaberTestGenerator />;
            default:
                return <ClassGuideGenerator />;
        }
    };

    return (
        <div className="min-h-screen bg-blue-50">
            <Header />
            <ModuleSelector activeModule={activeModule} onSelect={setActiveModule} />
            <main className="container mx-auto px-4 sm:px-6 lg:px-8 py-8">
                {renderModule()}
            </main>
        </div>
    );
}
