import { createApp } from 'vue'
import App from './App.vue'
import './style.css'

const rootEl = document.getElementById('app')
const attr = (name) => rootEl ? rootEl.getAttribute(name) : null
const app = createApp(App)
app.provide('paywallConfig', {
  plans: attr('data-plans'),
  promoId: attr('data-promo-id'),
  promoCode: attr('data-promo-code'),
  promoPercent: attr('data-promo-percent')
})
app.mount('#app')
