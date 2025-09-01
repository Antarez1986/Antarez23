
export type Module = 'guide' | 'story' | 'workshop' | 'test';

export interface ClassGuide {
  objetivo: string;
  explicacion: string;
  conceptos: { concepto: string; definicion: string; }[];
  taller: {
    nombre: string;
    instrucciones: string;
    ejemplo: string;
  };
  reflexion: string[];
  evaluacion: string;
  imagenUrl?: string;
}

export interface StoryParagraph {
  text: string;
  imageUrl: string;
}

export interface PersonalizedStory {
  paragraphs: StoryParagraph[];
}

export interface SaberQuestion {
  contexto: string;
  enunciado: string;
  opciones: { [key: string]: string };
  respuestaCorrecta: string;
  explicacion: string;
}

export interface ActivityWorkshop {
  preguntasSaber: SaberQuestion[];
  unirColumnas: {
    columnaA: { id: string; texto: string }[];
    columnaB: { id: string; texto: string }[];
    respuestas: { [key: string]: string };
  };
  preguntasAbiertas: string[];
  actividadCreativa: string;
  organizadorGrafico: {
    tipo: string;
    hechosClave: string[];
  };
}
