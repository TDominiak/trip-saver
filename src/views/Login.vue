<template>
  <div class="login-container">
    <div class="login-box">
      <h1>Witaj podróżniku!</h1>
      <input v-model="email" type="email" placeholder="Wpisz email" />
      <input v-model="password" type="password" placeholder="Wpisz hasło" />
      <button @click="login">Zaloguj</button>
      <p v-if="error" class="error-message">Serio byku, myślałeś, ze masz takie hasło ? xd</p>
    </div>
  </div>
</template>

<script setup>
import { ref } from 'vue'
import { useRouter } from 'vue-router'
import { login as firebaseLogin } from '../auth'

const router = useRouter()
const email = ref('')
const password = ref('')
const error = ref(false)

async function login() {
  error.value = false
  try {
    const userCredential = await firebaseLogin(email.value, password.value)
    const user = userCredential.user;

    // Derive name from email (e.g., tomek@trip.com -> Tomek)
    const name = user.email.split('@')[0]
    const capitalizedName = name.charAt(0).toUpperCase() + name.slice(1)
    
    localStorage.setItem('auth', 'true')
    localStorage.setItem('user', capitalizedName)
    router.push('/dashboard')
  } catch (e) {
    console.error(e);
    error.value = true
  }
}
</script>

<style scoped>
.login-container {
  position: fixed;       /* kontener przyklejony do ekranu */
  top: 0;
  left: 0;
  width: 100vw;
  height: 100vh;
  display: flex;
  justify-content: center;
  align-items: center;

  /* Tło */
  background-image: url('../assets/himalayas.jpg');
  background-size: cover;       /* wypełnia cały ekran, bez pasków przewijania */
  background-position: center;  /* środek obrazu */
  background-repeat: no-repeat;
  background-attachment: fixed; /* pozostaje w miejscu przy scrollu */
  overflow: hidden;
}

/* Opcjonalnie usuń marginesy body/html */
html, body {
  margin: 0;
  padding: 0;
  overflow: hidden; /* uniemożliwia pojawienie się scrolla */
}

/* Box logowania - ZWIĘKSZONY ROZMIAR */
.login-box {
  background-color: rgba(255, 255, 255, 0.9); 
  padding: 50px; /* Większe wypełnienie */
  border-radius: 15px;
  box-shadow: 0 10px 25px rgba(0, 0, 0, 0.5);
  text-align: center;
  max-width: 550px; /* ZWIĘKSZONA MAKSYMALNA SZEROKOŚĆ */
  width: 90%;
  backdrop-filter: blur(8px);
}

/* Nagłówek - WIĘKSZY */
h1 {
  color: #2c3e50;
  margin-bottom: 30px;
  font-size: 2.2em; /* Większy tekst */
  font-weight: 600;
}

/* Input - WIĘKSZY */
input {
  width: 100%;
  padding: 15px;
  margin: 10px 0;
  border: 1px solid #bdc3c7;
  border-radius: 8px;
  box-sizing: border-box;
  font-size: 1.1em; /* Większy tekst w polu */
  transition: border-color 0.3s;
}

input:focus {
  border-color: #3498db;
  outline: none;
}

/* Button - WIĘKSZY */
button {
  background-color: #3498db;
  color: white;
  padding: 15px 25px;
  margin: 20px 0 10px 0;
  border: none;
  border-radius: 8px;
  cursor: pointer;
  font-size: 1.2em; /* Większy tekst na przycisku */
  width: 100%;
  transition: background-color 0.3s ease, transform 0.2s;
}

button:hover {
  background-color: #2980b9;
  transform: translateY(-2px);
}

/* Błąd */
.error-message {
  color: #e74c3c;
  margin-top: 15px;
  font-weight: bold;
}
</style>