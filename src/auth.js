import { getAuth, signInWithEmailAndPassword } from "firebase/auth";
import { app } from './firebase';

const auth = getAuth(app);

// Ta funkcja bezpiecznie loguje użytkownika przy użyciu serwerów Firebase
export function login(email, password) {
  return signInWithEmailAndPassword(auth, email, password);
}