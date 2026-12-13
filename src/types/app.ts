export interface LessonProgressRecord {
  id: number;
  lessonId: string;
  completed: boolean;
  quizScore: number;
  updatedAt: string;
}

export interface UserSummaryData {
  user: {
    id: number;
    firebaseUid: string;
    email: string;
    displayName: string;
    role: string;
    xp: number;
  };
  lessons: LessonProgressRecord[];
}
