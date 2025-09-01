
import React, { useState } from 'react';
import type { ClassGuide } from '../types';
import { GRADES, SUBJECTS } from '../constants';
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
    <textarea {...props} className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500 transition duration-200" rows={6} />
);

const GuideDisplay: React.FC<{ guide: ClassGuide }> = ({ guide }) => (
    <Card className="mt-8 space-y-6">
        <h2 className="text-3xl font-bold text-blue-600 text-center">✨ Guía de Clase Generada ✨</h2>
        
        <div className="p-4 bg-blue-50 rounded-lg">
            <h3 className="text-xl font-bold text-blue-800">🎯 Objetivo de la clase</h3>
            <p className="mt-2">{guide.objetivo}</p>
        </div>
        
        {guide.imagenUrl && (
            <div className="text-center p-4 bg-gray-100 rounded-lg">
                 <h3 className="text-xl font-bold text-gray-800 mb-4">🎨 Guía Visual</h3>
                 <img src={guide.imagenUrl} alt="Guía visual generada" className="mx-auto rounded-lg shadow-md max-w-full h-auto" style={{maxHeight: '400px'}}/>
            </div>
        )}

        <div className="p-4 bg-green-50 rounded-lg">
            <h3 className="text-xl font-bold text-green-800">🧠 Explicación inicial</h3>
            <p className="mt-2 whitespace-pre-wrap">{guide.explicacion}</p>
        </div>

        <div className="p-4 bg-yellow-50 rounded-lg">
            <h3 className="text-xl font-bold text-yellow-800">📌 Conceptos clave</h3>
            <ul className="mt-2 space-y-3 list-disc list-inside">
                {guide.conceptos.map((c, i) => <li key={i}><strong>{c.concepto}:</strong> {c.definicion}</li>)}
            </ul>
        </div>

        <div className="p-4 bg-purple-50 rounded-lg border-2 border-purple-200">
            <h3 className="text-xl font-bold text-purple-800">📝 Taller en clase (40 min): {guide.taller.nombre}</h3>
            <div className="mt-2 space-y-4">
                <div>
                    <h4 className="font-semibold">Instrucciones:</h4>
                    <p className="whitespace-pre-wrap">{guide.taller.instrucciones}</p>
                </div>
                 <div>
                    <h4 className="font-semibold">Ejemplo Guiado:</h4>
                    <p className="whitespace-pre-wrap italic bg-purple-100 p-3 rounded">{guide.taller.ejemplo}</p>
                </div>
                <p className="font-semibold text-gray-600">Espacios para responder: Utiliza tu cuaderno, lápiz, regla y colores.</p>
            </div>
        </div>
        
        <div className="p-4 bg-red-50 rounded-lg">
            <h3 className="text-xl font-bold text-red-800">✍️ Preguntas finales de reflexión</h3>
            <ul className="mt-2 space-y-2 list-decimal list-inside">
                {guide.reflexion.map((p, i) => <li key={i}>{p}</li>)}
            </ul>
        </div>
        
        <div className="p-4 bg-gray-100 rounded-lg">
            <h3 className="text-xl font-bold text-gray-800">✅ Evaluación formativa</h3>
            <p className="mt-2">{guide.evaluacion}</p>
        </div>
    </Card>
);

export default function ClassGuideGenerator() {
    const [formData, setFormData] = useState({
        grade: GRADES[0],
        subject: SUBJECTS[0],
        period: '1',
        planning: '',
        week: '1'
    });
    const [isLoading, setIsLoading] = useState(false);
    const [loadingMessage, setLoadingMessage] = useState('');
    const [error, setError] = useState('');
    const [guide, setGuide] = useState<ClassGuide | null>(null);

    const handleChange = (e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement | HTMLTextAreaElement>) => {
        setFormData({ ...formData, [e.target.name]: e.target.value });
    };

    const handleSubmit = async (e: React.FormEvent) => {
        e.preventDefault();
        if (!formData.planning.trim()) {
            setError('Por favor, ingresa la planeación del periodo.');
            return;
        }
        setError('');
        setIsLoading(true);
        setGuide(null);
        
        try {
            setLoadingMessage('Creando la estructura de la guía...');
            const prompt = `
            Actúa como un diseñador pedagógico experto en educación primaria y secundaria en Colombia.
            Basado en la siguiente planeación académica y los detalles proporcionados, crea una guía de clase completa para la semana especificada.
            - Grado: ${formData.grade}
            - Asignatura: ${formData.subject}
            - Periodo: ${formData.period}
            - Semana a trabajar: ${formData.week}
            - Planeación del periodo: "${formData.planning}"

            La guía debe durar 60 minutos, con un taller de 40 minutos que solo use cuaderno, lápiz, regla y colores.
            El estilo debe ser limpio, infantil, motivador y visual. Basado en los DBA del MEN para el área y grado indicado.
            
            Genera la respuesta en un formato JSON estricto con la siguiente estructura:
            {
              "objetivo": "string",
              "explicacion": "string (clara, con ejemplos de la vida diaria)",
              "conceptos": [{ "concepto": "string", "definicion": "string (simple con ejemplo)" }],
              "taller": { "nombre": "string (creativo)", "instrucciones": "string (claras y por pasos)", "ejemplo": "string (ejemplo guiado)" },
              "reflexion": ["string", "string"],
              "evaluacion": "string (cómo el docente hará seguimiento)"
            }
            No incluyas texto antes o después del JSON.
            `;
            const generatedGuide = await generateStructuredContent<ClassGuide>(prompt);
            
            setLoadingMessage('Generando una guía visual atractiva...');
            const imagePrompt = `Un esquema visual o gráfico simple y colorido sobre: "${generatedGuide.objetivo}" para estudiantes de ${formData.grade}.`;
            const imageUrl = await generateImage(imagePrompt);
            
            setGuide({ ...generatedGuide, imagenUrl: imageUrl });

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
                <h2 className="text-2xl font-bold text-center text-gray-700 mb-6">🧩 Generador de Guías de Clase</h2>
                <form onSubmit={handleSubmit} className="space-y-4">
                    <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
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
                        <div>
                            <label className="font-semibold text-gray-600 block mb-1">Periodo</label>
                             <FormInput type="number" name="period" value={formData.period} onChange={handleChange} min="1" max="4" />
                        </div>
                    </div>
                    <div>
                        <label className="font-semibold text-gray-600 block mb-1">Planeación del Periodo Académico</label>
                        <FormTextarea name="planning" value={formData.planning} onChange={handleChange} placeholder="Pega aquí la planeación completa del periodo..." />
                    </div>
                     <div>
                        <label className="font-semibold text-gray-600 block mb-1">Semana a Desarrollar</label>
                        <FormInput type="number" name="week" value={formData.week} onChange={handleChange} min="1" max="10" />
                    </div>
                    {error && <p className="text-red-500 text-sm">{error}</p>}
                    <div className="text-center pt-4">
                        <button type="submit" disabled={isLoading} className="bg-blue-500 hover:bg-blue-600 text-white font-bold py-3 px-8 rounded-full transition-transform transform hover:scale-105 disabled:bg-gray-400 disabled:cursor-not-allowed">
                            {isLoading ? 'Generando...' : 'Crear Guía de Clase'}
                        </button>
                    </div>
                </form>
            </Card>

            {isLoading && <div className="mt-8"><Loader message={loadingMessage} /></div>}
            {guide && <GuideDisplay guide={guide} />}
        </div>
    );
}
