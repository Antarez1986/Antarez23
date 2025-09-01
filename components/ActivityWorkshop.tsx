
import React, { useState, useEffect, useCallback } from 'react';
import type { PersonalizedStory, ActivityWorkshop as WorkshopType } from '../types';
import { generateStructuredContent } from '../services/geminiService';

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

const WorkshopDisplay: React.FC<{ workshop: WorkshopType; studentName: string; onFinish: () => void }> = ({ workshop, studentName, onFinish }) => (
    <Card className="space-y-8">
        <h2 className="text-3xl font-bold text-center text-green-600">✍️ Taller de Actividades para {studentName}</h2>
        
        {/* Preguntas Saber */}
        <div className="p-4 bg-blue-50 rounded-lg">
            <h3 className="text-xl font-bold text-blue-800">1. Preguntas Tipo SABER</h3>
            {workshop.preguntasSaber.map((q, i) => (
                <div key={i} className="mt-4 p-4 bg-white rounded-md shadow-sm">
                    <p className="text-gray-600 italic">"{q.contexto}"</p>
                    <p className="font-semibold my-2">{i+1}. {q.enunciado}</p>
                    <div className="space-y-1">
                        {Object.entries(q.opciones).map(([key, value]) => (
                            <p key={key} className={`p-2 rounded ${key === q.respuestaCorrecta ? 'bg-green-100 font-bold' : ''}`}>
                                {key}) {value}
                            </p>
                        ))}
                    </div>
                    <details className="mt-2 text-sm">
                        <summary className="cursor-pointer font-semibold text-blue-600">Ver explicación</summary>
                        <p className="mt-1 p-2 bg-gray-100 rounded">{q.explicacion}</p>
                    </details>
                </div>
            ))}
        </div>

        {/* Unir Columnas */}
        <div className="p-4 bg-yellow-50 rounded-lg">
            <h3 className="text-xl font-bold text-yellow-800">2. ¡A Relacionar! Une las columnas</h3>
            <div className="mt-4 grid grid-cols-1 md:grid-cols-2 gap-6">
                <div>
                    <h4 className="font-bold text-center mb-2">Columna A</h4>
                    <ul className="space-y-2">
                        {workshop.unirColumnas.columnaA.map(item => <li key={item.id} className="p-3 bg-white rounded-md shadow-sm">{item.id}. {item.texto}</li>)}
                    </ul>
                </div>
                 <div>
                    <h4 className="font-bold text-center mb-2">Columna B</h4>
                     <ul className="space-y-2">
                        {workshop.unirColumnas.columnaB.map(item => <li key={item.id} className="p-3 bg-white rounded-md shadow-sm">({item.id}) {item.texto}</li>)}
                    </ul>
                </div>
            </div>
             <details className="mt-4 text-sm">
                <summary className="cursor-pointer font-semibold text-yellow-700">Ver respuestas</summary>
                <div className="mt-1 p-2 bg-yellow-100 rounded">
                    {Object.entries(workshop.unirColumnas.respuestas).map(([key, val]) => <p key={key}>{key} → {val}</p>)}
                </div>
            </details>
        </div>
        
        {/* Preguntas Abiertas */}
        <div className="p-4 bg-purple-50 rounded-lg">
            <h3 className="text-xl font-bold text-purple-800">3. Para Reflexionar</h3>
            <ul className="mt-2 space-y-2 list-decimal list-inside">
                {workshop.preguntasAbiertas.map((p, i) => <li key={i}>{p}</li>)}
            </ul>
        </div>
        
        {/* Actividad Creativa */}
        <div className="p-4 bg-red-50 rounded-lg">
            <h3 className="text-xl font-bold text-red-800">4. ¡Usa tu Imaginación!</h3>
            <p className="mt-2">{workshop.actividadCreativa}</p>
        </div>

        {/* Organizador Gráfico */}
        <div className="p-4 bg-gray-100 rounded-lg">
            <h3 className="text-xl font-bold text-gray-800">5. Organiza tus Ideas</h3>
            <p className="mt-2">Completa un(a) <strong>{workshop.organizadorGrafico.tipo}</strong> en tu cuaderno usando estos 5 hechos clave de la historia:</p>
            <ul className="mt-2 space-y-1 list-disc list-inside">
                {workshop.organizadorGrafico.hechosClave.map((h, i) => <li key={i}>{h}</li>)}
            </ul>
        </div>

        <div className="text-center pt-6">
            <button onClick={onFinish} className="bg-gray-500 hover:bg-gray-600 text-white font-bold py-2 px-6 rounded-full">
                Finalizar o continuar con otro estudiante
            </button>
        </div>
    </Card>
);

interface ActivityWorkshopProps {
    story: PersonalizedStory;
    studentName: string;
    onFinish: () => void;
}

export default function ActivityWorkshop({ story, studentName, onFinish }: ActivityWorkshopProps) {
    const [workshop, setWorkshop] = useState<WorkshopType | null>(null);
    const [isLoading, setIsLoading] = useState(true);
    const [error, setError] = useState('');

    const generateWorkshop = useCallback(async () => {
        setIsLoading(true);
        setError('');
        try {
            const storyText = story.paragraphs.map(p => p.text).join('\n\n');
            const prompt = `
            Actúa como un diseñador pedagógico experto. Basado en el siguiente texto generado para el estudiante "${studentName}", crea un taller de actividades.

            Texto:
            ---
            ${storyText}
            ---

            El taller debe contener exactamente las siguientes secciones. Genera la respuesta en un formato JSON estricto:
            {
              "preguntasSaber": [
                {
                  "contexto": "string de >=150 caracteres",
                  "enunciado": "string",
                  "opciones": { "A": "string", "B": "string", "C": "string", "D": "string" },
                  "respuestaCorrecta": "string (A, B, C, o D)",
                  "explicacion": "string (explicación pedagógica clara)"
                },
                {
                  "contexto": "string de >=150 caracteres",
                  "enunciado": "string",
                  "opciones": { "A": "string", "B": "string", "C": "string", "D": "string" },
                  "respuestaCorrecta": "string (A, B, C, o D)",
                  "explicacion": "string (explicación pedagógica clara)"
                }
              ],
              "unirColumnas": {
                "columnaA": [
                  { "id": "1", "texto": "string (4 conceptos/eventos clave)" },
                  { "id": "2", "texto": "string" },
                  { "id": "3", "texto": "string" },
                  { "id": "4", "texto": "string" }
                ],
                "columnaB": [
                  { "id": "a", "texto": "string (5 descripciones, una es un distractor)" },
                  { "id": "b", "texto": "string" },
                  { "id": "c", "texto": "string" },
                  { "id": "d", "texto": "string" },
                  { "id": "e", "texto": "string" }
                ],
                "respuestas": { "1": "letra", "2": "letra", "3": "letra", "4": "letra" }
              },
              "preguntasAbiertas": ["string (pregunta de reflexión 1)", "string (pregunta de reflexión 2)"],
              "actividadCreativa": "string (instrucción para imaginar un final alternativo o qué haría en esa situación)",
              "organizadorGrafico": {
                "tipo": "string (Mapa conceptual, Línea de tiempo o Esquema visual)",
                "hechosClave": ["string (5 hechos clave del texto para usar)"]
              }
            }
            No incluyas texto antes o después del JSON.
            `;
            const generatedWorkshop = await generateStructuredContent<WorkshopType>(prompt);
            setWorkshop(generatedWorkshop);
        } catch (err) {
            setError(err instanceof Error ? err.message : 'Ocurrió un error desconocido.');
        } finally {
            setIsLoading(false);
        }
    }, [story, studentName]);

    useEffect(() => {
        generateWorkshop();
        // eslint-disable-next-line react-hooks/exhaustive-deps
    }, []);

    if (isLoading) return <Loader message={`Creando un taller increíble para ${studentName}...`} />;
    if (error) return <p className="text-red-500 text-center">{error}</p>;
    if (!workshop) return <p className="text-center">No se pudo generar el taller.</p>;

    return <WorkshopDisplay workshop={workshop} studentName={studentName} onFinish={onFinish} />;
}
