
export interface ProcessingFile {
  id: string;
  name: string;
  originalContent: string;
  editedContent?: string;
  status: 'pending' | 'processing' | 'completed' | 'error';
  error?: string;
  progress: number;
}

export interface AppSettings {
  delayBetweenFiles: number; // in milliseconds
  modelName: string;
}
