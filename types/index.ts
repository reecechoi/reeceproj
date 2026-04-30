export type Category = 'work' | 'physical' | 'productivity';

export type Character = {
  id: string;
  name: string;
  emoji: string;
  color: string;
  description: string;
};

export type Goal = {
  id: string;
  title: string;
  category: Category;
  isPriority: boolean;
  completed: boolean;
};

export type DayRecord = {
  date: string;
  goals: Goal[];
  submitted: boolean;
  stepsChange: number;
};

export type CategoryScores = {
  work: number;
  physical: number;
  productivity: number;
};

export type UserState = {
  characterId: string;
  steps: number;
  categoryScores: CategoryScores;
  totalDays: number;
};

export type RootStackParamList = {
  CharacterSelect: undefined;
  Home: undefined;
  GoalSet: undefined;
  GoalComplete: undefined;
};
