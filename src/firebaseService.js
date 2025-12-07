import { db } from './firebase';
import { collection, addDoc, getDocs, query, where } from 'firebase/firestore';

const SAVINGS_COLLECTION = 'savings';

export const addSaving = async (saving) => {
  const user = localStorage.getItem('user');
  if (!user) {
    throw new Error('User not logged in');
  }
  await addDoc(collection(db, SAVINGS_COLLECTION), {
    ...saving,
    user,
    createdAt: new Date(),
  });
};

export const getSavings = async () => {
  const user = localStorage.getItem('user');
  if (!user) {
    throw new Error('User not logged in');
  }
  const q = query(collection(db, SAVINGS_COLLECTION), where('user', '==', user));
  const querySnapshot = await getDocs(q);
  const savings = [];
  querySnapshot.forEach((doc) => {
    savings.push({ id: doc.id, ...doc.data() });
  });
  return savings;
};
