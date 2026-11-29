import type { GeneratedContent } from "@/lib/ai/schemas";

export type QuizAttempt = {
  id: string;
  date: string;
  score: number;
  total: number;
  durationSeconds: number;
  answers: Record<string, string | null>;
};

export type StudyDocument = {
  id: string;
  title: string;
  filename: string;
  size: number;
  createdAt: string;
  status: "ready" | "failed";
  error?: string;
  text: string;
  content: GeneratedContent;
  notes: string;
  attempts: QuizAttempt[];
};

export type Podcast = {
  id: string;
  documentId: string;
  title: string;
  createdAt: string;
  blob: Blob | null;
  durationSeconds: number;
  script: string;
};
