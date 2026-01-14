
export enum MedicalSubject {
  ANATOMY = 'Anatomy',
  PHYSIOLOGY = 'Physiology',
  BIOCHEMISTRY = 'Biochemistry',
  EMBRYOLOGY = 'Embryology',
  PATHOLOGY = 'Pathology',
  MICROBIOLOGY = 'Microbiology'
}

export enum DiagramType {
  ANATOMICAL = 'Anatomical Illustration',
  PATHWAY = 'Metabolic/Signaling Pathway',
  HISTOLOGY = 'Histology Slide',
  FLOWCHART = 'Clinical Flowchart'
}

export interface DiagramResult {
  imageUrl: string;
  clinicalNotes: string;
  subject: MedicalSubject;
  topic: string;
  type: DiagramType;
  isPro: boolean;
  timestamp: number;
}

// Defining AIStudio inside declare global to ensure it matches existing declarations in the environment.
// The 'readonly' modifier is removed to prevent conflicts with pre-configured declarations.
declare global {
  interface AIStudio {
    hasSelectedApiKey(): Promise<boolean>;
    openSelectKey(): Promise<void>;
  }

  interface Window {
    aistudio: AIStudio;
  }
}
