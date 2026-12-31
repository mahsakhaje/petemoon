export interface ForumAnswer {
  id: string;
  text: string;
  author: string;
  expert: boolean;
  clinic: { id: string; name: string } | null;
  createdAt: string;
  isHidden: boolean;
  reports?: number;
}

export interface ForumQuestion {
  id: string;
  title: string;
  body: string;
  species: string;
  author: string;
  createdAt: string;
  isHidden: boolean;
  reports?: number;
  answers: ForumAnswer[];
}

export const speciesLabels: Record<string, string> = { DOG: 'سگ', CAT: 'گربه', BIRD: 'پرنده', OTHER: 'سایر' };
