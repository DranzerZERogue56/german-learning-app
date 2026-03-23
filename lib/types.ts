export type LessonType = 'phonetics' | 'syntax' | 'semantics' | 'pragmatics' | 'vocabulary' | 'conversation'

export interface VocabItem {
  german: string
  english: string
  article?: string // der/die/das
  plural?: string
}

export interface Example {
  german: string
  english: string
  notes?: string
  breakdown?: Array<{ word: string; translation: string; role: string }>
}

export interface TheorySection {
  heading: string
  content: string
  table?: { columns: string[]; rows: string[][] }
  tip?: string
}

export type ExerciseType = 'multiple-choice' | 'fill-blank' | 'translate' | 'order-words'

export interface MultipleChoiceExercise {
  type: 'multiple-choice'
  id: string
  question: string
  options: string[]
  correct: number
  explanation: string
}

export interface FillBlankExercise {
  type: 'fill-blank'
  id: string
  question: string
  blank: string
  hint?: string
  explanation: string
}

export interface TranslateExercise {
  type: 'translate'
  id: string
  question: string
  direction: 'de-en' | 'en-de'
  acceptable: string[]
  explanation: string
}

export interface OrderWordsExercise {
  type: 'order-words'
  id: string
  question: string
  words: string[]
  correct: string
  explanation: string
}

export type Exercise =
  | MultipleChoiceExercise
  | FillBlankExercise
  | TranslateExercise
  | OrderWordsExercise

export interface Lesson {
  id: string
  unitId: number
  lessonNumber: number
  title: string
  subtitle: string
  type: LessonType
  duration: number
  theory: TheorySection[]
  examples: Example[]
  exercises: Exercise[]
  vocabulary: VocabItem[]
  tips: string[]
  culturalNote?: string
}

export interface Unit {
  id: number
  title: string
  subtitle: string
  description: string
  level: 'A1' | 'A2' | 'B1' | 'B2'
  color: string
  lessons: Lesson[]
}

export interface LessonProgress {
  completed: boolean
  score: number
  completedAt?: string
}

export interface UserProgress {
  completedLessons: Record<string, LessonProgress>
  streak: number
  lastActiveDate: string
  totalXP: number
}
