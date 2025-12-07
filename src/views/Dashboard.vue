<template>
  <div class="dash-container">
    <img class="bg" src="../assets/himalayas2.jpg" alt="Tło">

    <div class="dash">
      <h1>Siemanko {{ displayName }}!</h1>

      <section class="countdown">
        <h2>Dni do wycieczki:</h2>
        <p>{{ daysLeft }} dni</p>
      </section>

      <section class="progress">
        <h2>Postęp zbiórki</h2>
        <div v-for="c in userTotals" :key="c.user" class="user-progress">
          <p>{{ c.user }} — {{ c.total }} / {{ GOAL }} zł</p>
          <ProgressBar :percent="c.percent" />
        </div>
      </section>

      <section class="add-money">
        <h2>Dodaj wpłatę</h2>
        <input v-model.number="amount" type="number" placeholder="Kwota" />
        <button @click="addMoney">Dodaj</button>
      </section>

      <section class="history">
        <h2>Historia wpłat</h2>
        <ul>
          <li v-for="c in contributions.slice(-10).reverse()" :key="c.date">
            {{ userDisplayNames[c.user]?.displayName || c.user }} 
            — {{ c.amount }} zł 
            ({{ new Date(c.date).toLocaleString() }})
          </li>
        </ul>
      </section>
    </div>
  </div>
</template>

<script setup>
import { ref, reactive, computed, onMounted } from 'vue'
import { db } from '../firebase'
import { doc, updateDoc, onSnapshot, collection, getDocs } from 'firebase/firestore' 
import { getAuth, onAuthStateChanged } from "firebase/auth";
import ProgressBar from '../components/ProgressBar.vue'

const amount = ref(0)
const total = ref(0)
const contributions = ref([])
const GOAL = 15000
const currentUser = ref(null) 
const userDisplayNames = reactive({}) // { UID: { BoxName, displayName, email } }

const docRef = doc(db, 'savings', 'trip')
const daysLeft = ref(0)

function updateDaysLeft() {
  const tripDate = new Date('2030-01-01T00:00:00')
  const today = new Date()
  const diffTime = tripDate - today
  daysLeft.value = Math.max(0, Math.ceil(diffTime / (1000 * 60 * 60 * 24)))
}

onMounted(async () => {
  const auth = getAuth()

  onAuthStateChanged(auth, async (user) => {
    if (user) {
      currentUser.value = user.uid
      console.log("Zalogowany UID:", currentUser.value)

      // Pobranie wszystkich użytkowników
      const usersCollection = collection(db, 'users')
      const usersSnapshot = await getDocs(usersCollection)
      usersSnapshot.forEach(doc => {
        userDisplayNames[doc.id] = doc.data()
        console.log("Załadowano użytkownika:", doc.id, doc.data())
      })

      // Nasłuchiwanie zmian w zbiórce
      onSnapshot(docRef, (snap) => {
        if (snap.exists()) {
          const data = snap.data()
          total.value = data.total || 0
          contributions.value = data.contributions || []
        } else {
          console.warn("Dokument zbiórki nie istnieje!")
        }
      })

      updateDaysLeft()
      setInterval(updateDaysLeft, 1000 * 60 * 60)
    }
  })
})

// Zawsze wyświetlamy displayName (nagłówek, progress, historia)
const displayName = computed(() => {
  if (!currentUser.value) return ""
  const userDoc = userDisplayNames[currentUser.value]
  return userDoc?.displayName || currentUser.value
})

async function addMoney() {
  if (!amount.value || amount.value <= 0 || !currentUser.value) return

  const newContribution = {
    user: currentUser.value,
    amount: amount.value,
    date: new Date().toISOString()
  }

  try {
    await updateDoc(docRef, {
      total: total.value + amount.value,
      contributions: [...contributions.value, newContribution]
    })

    // Alert tylko z BoxName
    const boxName = userDisplayNames[currentUser.value]?.BoxName || displayName.value
    alert(`Czy ${boxName} wie o twojej wpłacie? :D`)

    amount.value = 0
  } catch (error) {
    console.error("Błąd podczas dodawania wpłaty:", error)
    alert("Wystąpił błąd podczas dodawania wpłaty.")
  }
}

// Computed do postępu użytkowników - wyświetla displayName
const userTotals = computed(() => {
  const users = {}
  contributions.value.forEach(c => {
    if (!users[c.user]) users[c.user] = 0
    users[c.user] += c.amount
  })
  return Object.keys(users).map(userId => {
    const userDoc = userDisplayNames[userId] || {}
    const name = userDoc.displayName || userId
    return {
      user: name,
      total: users[userId],
      percent: Math.min(100, Math.round((users[userId] / GOAL) * 100))
    }
  })
})
</script>

<style scoped>
/* To jest styl dla okna z dniami (countdown) */
.countdown {
  margin: 20px 0;
  text-align: center;
  background-color: #f1c40f; /* Żółty kolor, żeby się wyróżniał */
  padding: 15px;
  border-radius: 8px;
  color: #2c3e50;
  font-weight: bold;
  font-size: 1.2em;
}

/* Kontener całego dashboardu */
.dash-container {
  position: relative;
  width: 100%;
  min-height: 100vh;
  display: flex;
  justify-content: center;
  align-items: flex-start;
  padding: 0;              
  box-sizing: border-box;
  overflow: hidden;
}

/* Obrazek tła */
.dash-container img.bg {
  position: fixed;         
  top: 0;
  left: 0;
  width: 100vw;           
  height: 100vh;          
  object-fit: cover;      
  z-index: -1;
}

/* Główny dashboard */
.dash {
  width: 90%;               
  max-width: 900px;         
  margin: 20px auto;       
  background-color: rgba(255,255,255,0.95);
  border-radius: 12px;
  box-shadow: 0 10px 20px rgba(0,0,0,0.3);
  padding: 30px;
  font-family: 'Segoe UI', sans-serif;
}

/* Nagłówki */
h1, h2 {
  color: #2c3e50;
}

/* Postęp użytkowników */
.user-progress {
  margin-bottom: 15px;
}

/* Input i button */
input {
  width: 100%;
  padding: 10px;
  margin: 10px 0;
  border-radius: 6px;
  border: 1px solid #ccc;
  font-size: 1em;
}

button {
  padding: 10px 20px;
  border: none;
  border-radius: 6px;
  background-color: #3498db;
  color: white;
  cursor: pointer;
  transition: 0.2s;
}

button:hover {
  background-color: #2980b9;
}

/* Lista historii wpłat */
ul {
  list-style: none;
  padding: 0;
}

li {
  padding: 5px 0;
  border-bottom: 1px solid #eee;
}

/* Responsywność dla urządzeń mobilnych */
@media (max-width: 600px) {
  .dash {
    padding: 20px;
  }

  input, button {
    font-size: 0.9em;
  }
}
</style>