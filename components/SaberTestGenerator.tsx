
import React, { useState } from 'react';
import type { SaberQuestion } from '../types';
import { generateStructuredContent, generateImage } from '../services/geminiService';
import { GRADES, SUBJECTS } from '../constants';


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


const QuestionDisplay: React.FC<{ question: SaberQuestion; questionNumber: number; totalQuestions: number; onNext: () => void; onReset: () => void; }> = ({ question, questionNumber, totalQuestions, onNext, onReset }) => {
    const [showImagePrompt, setShowImagePrompt] = useState(true);
    const [imageUrl, setImageUrl] = useState('');
    const [isImageLoading, setIsImageLoading] = useState(false);

    const handleGenerateImage = async () => {
        setIsImageLoading(true);
        setShowImagePrompt(false);
        try {
            const prompt = `Crea una imagen de apoyo visual simple y clara para esta pregunta de examen: "${question.enunciado}"`;
            const url = await generateImage(prompt);
            setImageUrl(url);
        } catch (error) {
            console.error(error);
        } finally {
            setIsImageLoading(false);
        }
    };
    
    return (
        <Card className="mt-8">
            <h3 className="text-2xl font-bold text-gray-700 text-center mb-4">Pregunta {questionNumber} de {totalQuestions}</h3>
            <div className="space-y-4">
                <p className="p-4 bg-gray-100 rounded-lg italic text-gray-600">"{question.contexto}"</p>
                <p className="font-bold text-lg">{question.enunciado}</p>
                <div className="space-y-2">
                    {Object.entries(question.opciones).map(([key, value]) => (
                        <p key={key} className={`p-3 rounded-lg border ${key === question.respuestaCorrecta ? 'bg-green-100 border-green-300 font-bold' : 'bg-white'}`}>
                            {key}) {value}
                        </p>
                    ))}
                </div>
                <div className="p-4 bg-blue-50 rounded-lg">
                    <p className="font-semibold text-blue-800">Explicación Pedagógica:</p>
                    <p className="mt-1">{question.explicacion}</p>
                </div>
                
                {showImagePrompt && (
                     <div className="text-center p-4 bg-yellow-100 rounded-lg">
                        <p className="font-semibold text-yellow-800 mb-2">¿Deseas generar una imagen de apoyo visual para esta pregunta?</p>
                        <button onClick={handleGenerateImage} className="bg-yellow-500 hover:bg-yellow-600 text-white font-bold py-2 px-4 rounded-full text-sm">
                            Sí, generar imagen
                        </button>
                    </div>
                )}

                {isImageLoading && <Loader message="Creando imagen de apoyo..." />}
                {imageUrl && (
                    <div className="text-center p-4">
                        <img src={imageUrl} alt="Apoyo visual" className="mx-auto rounded-lg shadow-md max-w-sm"/>
                    </div>
                )}

                <div className="text-center pt-4">
                    {questionNumber < totalQuestions ? (
                        <button onClick={onNext} className="bg-blue-500 hover:bg-blue-600 text-white font-bold py-2 px-6 rounded-full">
                            Siguiente Pregunta
                        </button>
                    ) : (
                         <button onClick={onReset} className="bg-green-500 hover:bg-green-600 text-white font-bold py-2 px-6 rounded-full">
                            ¡Examen Completado! Crear uno nuevo
                        </button>
                    )}
                </div>
            </div>
        </Card>
    );
};

export default function SaberTestGenerator() {
    const [formData, setFormData] = useState({
        topic: '',
        grade: GRADES[0],
        subject: SUBJECTS[0],
    });
    const [isLoading, setIsLoading] = useState(false);
    const [error, setError] = useState('');
    const [questions, setQuestions] = useState<SaberQuestion[]>([]);
    const [currentQuestionIndex, setCurrentQuestionIndex] = useState(0);

    const handleChange = (e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement>) => {
        setFormData({ ...formData, [e.target.name]: e.target.value });
    };
    
    const handleReset = () => {
        setQuestions([]);
        setCurrentQuestionIndex(0);
        setFormData(prev => ({...prev, topic: ''}));
    };

    const handleSubmit = async (e: React.FormEvent) => {
        e.preventDefault();
        if (!formData.topic.trim()) {
            setError('Por favor, especifica un tema para el examen.');
            return;
        }
        setError('');
        setIsLoading(true);
        setQuestions([]);
        
        try {
            const prompt = `
            Actúa como un experto en evaluación educativa y creador de pruebas SABER - ICFES en Colombia.
            Genera un examen de 10 preguntas de opción múltiple con única respuesta sobre el siguiente tema:
            - Tema: ${formData.topic}
            - Grado: ${formData.grade}
            - Asignatura: ${formData.subject}

            Cada pregunta debe incluir:
            1. Una introducción contextualizada (>=150 caracteres).
            2. Un enunciado claro y detallado.
            3. 4 opciones de respuesta (A, B, C, D).
            4. Una única respuesta correcta.
            5. Una explicación pedagógica paso a paso.

            Genera la respuesta en un formato de array JSON estricto, donde cada elemento es un objeto pregunta.
            [
              {
                "contexto": "string",
                "enunciado": "string",
                "opciones": { "A": "string", "B": "string", "C": "string", "D": "string" },
                "respuestaCorrecta": "string (A, B, C, o D)",
                "explicacion": "string"
              },
              ... (10 preguntas en total)
            ]
            No incluyas texto antes o después del JSON.
            `;
            const generatedQuestions = await generateStructuredContent<SaberQuestion[]>(prompt);
            setQuestions(generatedQuestions);
            setCurrentQuestionIndex(0);

        } catch (err) {
            setError(err instanceof Error ? err.message : 'Ocurrió un error desconocido.');
        } finally {
            setIsLoading(false);
        }
    };

    if (isLoading) {
        return <Loader message="Construyendo un examen desafiante..." />;
    }

    if (questions.length > 0) {
        return (
            <QuestionDisplay
                question={questions[currentQuestionIndex]}
                questionNumber={currentQuestionIndex + 1}
                totalQuestions={questions.length}
                onNext={() => setCurrentQuestionIndex(i => i + 1)}
                onReset={handleReset}
            />
        );
    }

    return (
        <Card>
            <h2 className="text-2xl font-bold text-center text-gray-700 mb-6">📝 Generador de Pruebas Tipo SABER</h2>
            <form onSubmit={handleSubmit} className="space-y-4 max-w-lg mx-auto">
                <div>
                    <label className="font-semibold text-gray-600 block mb-1">Tema del Examen</label>
                    <FormInput type="text" name="topic" value={formData.topic} onChange={handleChange} placeholder="Ej: La Célula y sus partes" />
                </div>
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                     <div>
                        <label className="font-semibold text-gray-600 block mb-1">Grado</label>
                        <FormSelect name="grade" value={formData.grade} onChange={handleChange}>
                            {GRADES.map(g => <option key={g} value={g}>{g}</option>)}
                        </FormSelect>
                    </div>
                     <div>
                        <label className="font-semibold text-gray-600 block mb-1">Asignatura</label>
                        <FormSelect name="subject" value={formData.subject} onChange={handleChange}>
                            {SUBJECTS.map(s => <option key={s} value={s}>{s}</option>)}
                        </FormSelect>
                    </div>
                </div>
                {error && <p className="text-red-500 text-sm">{error}</p>}
                <div className="text-center pt-4">
                    <button type="submit" disabled={isLoading} className="bg-blue-500 hover:bg-blue-600 text-white font-bold py-3 px-8 rounded-full transition-transform transform hover:scale-105 disabled:bg-gray-400">
                        {isLoading ? 'Generando...' : 'Crear Examen'}
                    </button>
                </div>
            </form>
        </Card>
    );
}
