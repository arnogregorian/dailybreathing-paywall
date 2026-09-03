import { createApp } from 'vue'
import App from './App.vue'
import './style.css'

const rootEl = document.getElementById('app')
const app = createApp(App)
app.provide('paywallConfig', {
  plans: rootEl ? rootEl.getAttribute('data-plans') : null
})
app.mount('#app')
