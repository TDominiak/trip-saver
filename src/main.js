import { createApp } from 'vue'
import './style.css'
import App from './App.vue'
import { router } from './routeres.js'  // <-- import routera

const app = createApp(App)
app.use(router)   // <-- podłączenie routera
app.mount('#app')
