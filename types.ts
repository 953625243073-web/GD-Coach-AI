export type DifficultyLevel = "beginner" | "intermediate" | "advanced";

export interface VocabularyWord {
  word: string;
  meaning: string;
  usage: string;
}

export interface TopicAnalysis {
  introduction: string;
  supportingPoints: string[];
  opposingPoints: string[];
  conclusion: string;
  vocabulary: VocabularyWord[];
}

export interface GrammarCorrection {
  original: string;
  corrected: string;
  explanation: string;
}

export interface VocabularyImprovement {
  originalWord: string;
  betterWord: string;
  sentenceWithImprovement: string;
}

export interface Scores {
  content: number;
  grammar: number;
  vocabulary: number;
  confidence: number;
}

export interface OpinionEvaluation {
  grammarCorrections: GrammarCorrection[];
  vocabularyImprovements: VocabularyImprovement[];
  majorMistakesExplanation: string;
  scores: Scores;
  practicalSuggestions: string[];
  professionalFluentRewrite: string;
  challengeQuestion: string;
}

export interface SuggestedTopic {
  title: string;
  description: string;
}

export interface Category {
  categoryName: string;
  topics: SuggestedTopic[];
}

export interface PracticeHistoryItem {
  id: string;
  topic: string;
  opinion: string;
  difficulty: DifficultyLevel;
  date: string;
  evaluation: OpinionEvaluation;
}
