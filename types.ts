export interface Article {
  id: string;
  title: string;
  description: string;
  category: string;
  uploadDate: number;
  fileBlob: Blob; // Stored in IndexedDB
}

export type ViewState = 'HOME' | 'ADMIN' | 'READER' | 'LOGIN';