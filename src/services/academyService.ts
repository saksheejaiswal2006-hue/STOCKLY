import { 
  collection, 
  getDocs, 
  query, 
  where, 
  doc, 
  getDoc, 
  setDoc, 
  serverTimestamp 
} from 'firebase/firestore';
import { db, auth } from './firebase';

export interface AcademyModule {
  id: string;
  title: string;
  description: string;
  tier: number;
  icon: string;
}

export interface Lesson {
  id: string;
  moduleId: string;
  title: string;
  content: string;
  type: 'ARTICLE' | 'VIDEO';
  duration: number;
}

export interface QuizQuestion {
  question: string;
  options: string[];
  correctIndex: number;
  explanation: string;
}

export const getModules = async (): Promise<AcademyModule[]> => {
  const q = collection(db, 'academy');
  const snap = await getDocs(q);
  return snap.docs.map(d => ({ id: d.id, ...d.data() } as AcademyModule));
};

export const getLessons = async (moduleId: string): Promise<Lesson[]> => {
  const q = collection(db, 'academy', moduleId, 'lessons');
  const snap = await getDocs(q);
  return snap.docs.map(d => ({ id: d.id, ...d.data() } as Lesson));
};

export const completeLesson = async (lessonId: string, quizScore?: number) => {
  const user = auth.currentUser;
  if (!user) return;

  const progressRef = doc(db, 'progress', `${user.uid}_${lessonId}`);
  await setDoc(progressRef, {
    userId: user.uid,
    lessonId,
    completed: true,
    quizScore: quizScore !== undefined ? quizScore : null,
    completedAt: serverTimestamp()
  });
};
