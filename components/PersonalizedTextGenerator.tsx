
import React, { useState } from 'react';
import type { PersonalizedStory } from '../types';
import { GRADES, TEXT_TYPES, DIFFICULTY_LEVELS } from '../constants';
import { generateStructuredContent, generateImage } from '../services/geminiService';

const Card: React.FC<{ children: React.ReactNode, className?: string }> = ({ children, className }) => (
    <div className={`bg-white shadow-lg rounded-2xl p-6 sm:p-8 ${className}`}>
        {children}
    </div>
);

const Loader: React.FC<{ message: string }> = ({ message }) => (
    <div className="flex flex-col items-center justify-center space-y-3 p-8 bg-blue-100 rounded-lg">
        <svg className="animate-spin h-8 w-8 text-blue-500" xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24">
            <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4"></circle>
            <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"></path>
        </svg>
        <p className="text-blue-700 font-semibold">{message}</p>
    </div>
);

const FormInput: React.FC<React.InputHTMLAttributes<HTMLInputElement>> = (props) => (
    <input {...props} className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500 transition duration-200" />
);

const FormSelect: React.FC<React.SelectHTMLAttributes<HTMLSelectElement>> = (props) => (
    <select {...props} className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500 transition duration-200 bg-white" />
);

const FormTextarea: React.FC<React.TextareaHTMLAttributes<HTMLTextAreaElement>> = (props) => (
    <textarea {...props} className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500 transition duration-200" rows={3} />
);

const StoryDisplay: React.FC<{ story: PersonalizedStory; studentName: string, onContinue: () => void }> = ({ story, studentName, onContinue }) => (
    <Card className="mt-8">
        <h2 className="text-3xl font-bold text-center text-purple-600 mb-6">Una Aventura para {studentName}</h2>
        <div className="space-y-8">
            {story.paragraphs.map((p, i) => (
                <div key={i} className={`flex flex-col ${i % 2 === 0 ? 'md:flex-row' : 'md:flex-row-reverse'} gap-6 items-center`}>
                    <div className="md:w-1/2">
                        <p className="text-lg leading-relaxed">{p.text}</p>
                    </div>
                    <div className="md:w-1/2">
                        {p.imageUrl ? (
                             <img src={p.imageUrl} alt={`Ilustración para el párrafo ${i + 1}`} className="rounded-xl shadow-lg w-full h-auto" />
                        ) : (
                            <div className="w-full h-48 bg-gray-200 rounded-xl flex items-center justify-center">
                                <p className="text-gray-500">Cargando imagen...</p>
                            </div>
                        )}
                    </div>
                </div>
            ))}
        </div>
        <div className="mt-10 text-center p-6 bg-yellow-100 rounded-lg border-2 border-yellow-300">
            <p className="text-lg font-semibold text-yellow-800 mb-4">👉 ¿Deseas que continúe con el taller de actividades para {studentName}?</p>
            <button onClick={onContinue} className="bg-green-500 hover:bg-green-600 text-white font-bold py-2 px-6 rounded-full transition-transform transform hover:scale-105">
                Sí, ¡vamos!
            </button>
        </div>
    </Card>
);


interface PersonalizedTextGeneratorProps {
    onStartWorkshop: (story: PersonalizedStory, studentName: string) => void;
}

export default function PersonalizedTextGenerator({ onStartWorkshop }: PersonalizedTextGeneratorProps) {
    const [formData, setFormData] = useState({
        studentName: '',
        grade: GRADES[0],
        topic: '',
        textType: TEXT_TYPES[0],
        details: '',
        difficulty: DIFFICULTY_LEVELS[0],
    });
    const [isLoading, setIsLoading] = useState(false);
    const [loadingMessage, setLoadingMessage] = useState('');
    const [error, setError] = useState('');
    const [story, setStory] = useState<PersonalizedStory | null>(null);

    const handleChange = (e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement | HTMLTextAreaElement>) => {
        setFormData({ ...formData, [e.target.name]: e.target.value });
    };

    const handleSubmit = async (e: React.FormEvent) => {
        e.preventDefault();
        if (!formData.studentName.trim() || !formData.topic.trim()) {
            setError('El nombre del estudiante y el tema son obligatorios.');
            return;
        }
        setError('');
        setIsLoading(true);
        setStory(null);

        try {
            setLoadingMessage('Creando una historia única...');
            const prompt = `
            Actúa como un creador de experiencias narrativas personalizadas y pedagogo experto.
            Genera un(a) ${formData.textType} para un estudiante con los siguientes detalles:
            - Nombre: ${formData.studentName} (debe aparecer como personaje)
            - Grado: ${formData.grade}
            - Tema a tratar: ${formData.topic} (desarrollar con hechos reales y definiciones claras)
            - Nivel de dificultad: ${formData.difficulty}
            - Detalles adicionales (gustos, intereses): ${formData.details}

            El texto debe ser divertido, educativo y con lenguaje apropiado para el grado.
            Debe tener un mínimo de 4 párrafos.
            
            Genera la respuesta en un formato JSON estricto con la siguiente estructura:
            {
              "parrafos": [
                "párrafo 1...",
                "párrafo 2...",
                "párrafo 3...",
                "párrafo 4..."
              ]
            }
            No incluyas texto antes o después del JSON.
            `;
            const { parrafos } = await generateStructuredContent<{ parrafos: string[] }>(prompt);
            
            const initialStory: PersonalizedStory = {
                paragraphs: parrafos.map(text => ({ text, imageUrl: '' }))
            };
            setStory(initialStory);

            for (let i = 0; i < parrafos.length; i++) {
                setLoadingMessage(`Generando ilustración ${i + 1} de ${parrafos.length}...`);
                const imagePrompt = `Una ilustración estilo cuento infantil que represente esta escena: "${parrafos[i]}"`;
                const imageUrl = await generateImage(imagePrompt);
                setStory(prevStory => {
                    if (!prevStory) return null;
                    const newParagraphs = [...prevStory.paragraphs];
                    newParagraphs[i].imageUrl = imageUrl;
                    return { paragraphs: newParagraphs };
                });
            }

        } catch (err) {
            setError(err instanceof Error ? err.message : 'Ocurrió un error desconocido.');
        } finally {
            setIsLoading(false);
            setLoadingMessage('');
        }
    };

    return (
        <div>
            <Card>
                <h2 className="text-2xl font-bold text-center text-gray-700 mb-6">📖 Generador de Textos Personalizados</h2>
                <form onSubmit={handleSubmit} className="space-y-4">
                     <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                        <div>
                            <label className="font-semibold text-gray-600 block mb-1">Nombre del estudiante</label>
                            <FormInput type="text" name="studentName" value={formData.studentName} onChange={handleChange} placeholder="Ej: Sofía" />
                        </div>
                         <div>
                            <label className="font-semibold text-gray-600 block mb-1">Grado</label>
                            <FormSelect name="grade" value={formData.grade} onChange={handleChange}>
                                {GRADES.map(g => <option key={g} value={g}>{g}</option>)}
                            </FormSelect>
                        </div>
                     </div>
                     <div>
                        <label className="font-semibold text-gray-600 block mb-1">Tema a tratar</label>
                        <FormInput type="text" name="topic" value={formData.topic} onChange={handleChange} placeholder="Ej: El ciclo del agua" />
                    </div>
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                        <div>
                             <label className="font-semibold text-gray-600 block mb-1">Tipo de texto</label>
                            <FormSelect name="textType" value={formData.textType} onChange={handleChange}>
                                {TEXT_TYPES.map(t => <option key={t} value={t}>{t}</option>)}
                            </FormSelect>
                        </div>
                        <div>
                            <label className="font-semibold text-gray-600 block mb-1">Nivel de dificultad</label>
                            <FormSelect name="difficulty" value={formData.difficulty} onChange={handleChange}>
                                {DIFFICULTY_LEVELS.map(d => <option key={d} value={d}>{d}</option>)}
                            </FormSelect>
                        </div>
                    </div>
                    <div>
                        <label className="font-semibold text-gray-600 block mb-1">Detalles adicionales (gustos, intereses)</label>
                        <FormTextarea name="details" value={formData.details} onChange={handleChange} placeholder="Ej: Le encantan los dinosaurios y el color azul." />
                    </div>
                    {error && <p className="text-red-500 text-sm">{error}</p>}
                    <div className="text-center pt-4">
                        <button type="submit" disabled={isLoading} className="bg-purple-500 hover:bg-purple-600 text-white font-bold py-3 px-8 rounded-full transition-transform transform hover:scale-105 disabled:bg-gray-400 disabled:cursor-not-allowed">
                            {isLoading ? 'Creando Magia...' : 'Generar Texto'}
                        </button>
                    </div>
                </form>
            </Card>

            {(isLoading && !story) && <div className="mt-8"><Loader message={loadingMessage} /></div>}
            
            {story && (
                <StoryDisplay 
                    story={story} 
                    studentName={formData.studentName} 
                    onContinue={() => onStartWorkshop(story, formData.studentName)}
                />
            )}
        </div>
    );
}
