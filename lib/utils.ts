export function cn(...classes: Array<string | false | null | undefined>): string {
  return classes.filter(Boolean).join(" ");
}

export type DocumentRow = {
  id: string;
  title: string;
  file_name: string;
  page_count: number;
  char_count: number;
  created_at: string;
};

export type QuizPublic = {
  id: string;
  title: string;
  question_count: number;
  created_at: string;
};

export type QuizQuestionPublic = {
  id: string;
  order_index: number;
  topic: string;
  question: string;
  options: string[];
};

export type AttemptResultQuestion = {
  questionId: string;
  correctIndex: number;
  selectedIndex: number;
  isCorrect: boolean;
  explanation: string;
  topic: string;
};

export type AttemptResult = {
  attemptId: string;
  score: number;
  total: number;
  results: AttemptResultQuestion[];
  weakTopics: { topic: string; accuracy: number; total: number }[];
};
