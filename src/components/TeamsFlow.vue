<template>
  <div class="teams-flow">
    <h2>{{ t.title }}</h2>

    <!-- Step 1: company code -->
    <form v-if="step === 'code'" @submit.prevent="handleCode">
      <p>{{ t.codeIntro }}</p>
      <div v-if="error" class="error-message" role="alert">{{ error }}</div>
      <input
        v-model="code"
        type="text"
        required
        autocomplete="off"
        autocapitalize="characters"
        spellcheck="false"
        :placeholder="t.codePlaceholder"
        :aria-label="t.codePlaceholder"
        class="form-input"
      />
      <button type="submit" class="btn-primary" :disabled="busy">
        {{ busy ? t.checking : t.codeButton }}
      </button>
    </form>

    <template v-else>
      <div class="offer">
        <div v-if="offer.company" class="offer-company">{{ offer.company }}</div>
        <div class="offer-free">{{ t.free }}</div>
        <div v-if="step !== 'done'">
          {{ offer.endsAt ? t.until(formatTeamsDate(offer.endsAt)) : t.days(offer.days) }} · {{ t.noCard }}
        </div>
      </div>

      <!-- Step 2: name and email -->
      <form v-if="step === 'details'" @submit.prevent="handleDetails">
        <h3>{{ t.detailsTitle }}</h3>
        <p>{{ offer.workEmail ? t.workEmailIntro : t.detailsIntro }}</p>
        <div v-if="error" class="error-message" role="alert">{{ error }}</div>
        <input
          v-model="name"
          type="text"
          required
          autocomplete="name"
          :placeholder="t.name"
          :aria-label="t.name"
          class="form-input"
        />
        <input
          v-model="email"
          type="email"
          required
          autocomplete="email"
          :placeholder="offer.workEmail ? t.workEmail : t.email"
          :aria-label="offer.workEmail ? t.workEmail : t.email"
          class="form-input"
        />
        <button type="submit" class="btn-primary" :disabled="busy">
          {{ busy ? t.sending : t.sendCode }}
        </button>
        <p class="small-text">
          {{ t.agree }}
          <a href="https://daily-breathing.com/terms-conditions/" target="_blank" rel="noopener noreferrer">{{ t.terms }}</a>
          {{ t.and }}
          <a href="https://daily-breathing.com/privacypolicy/" target="_blank" rel="noopener noreferrer">{{ t.privacy }}</a>.
        </p>
      </form>

      <!-- Step 3: 6-digit code from the email -->
      <form v-else-if="step === 'otp'" @submit.prevent="handleOtp">
        <p>{{ t.otpIntro(email) }}</p>
        <div v-if="error" class="error-message" role="alert">{{ error }}</div>
        <OtpInput v-if="!verified" v-model="otp" />
        <button type="submit" class="btn-primary" :disabled="busy || (!verified && otp.length !== 6)">
          {{ busy ? t.starting : t.start }}
        </button>
        <p class="small-text">
          <button type="button" class="link-button" :disabled="busy" @click="goTo('details')">{{ t.otherEmail }}</button>
        </p>
      </form>

      <!-- Done -->
      <div v-else>
        <h3>{{ t.doneTitle }}</h3>
        <p>{{ t.done(formatTeamsDate(endsAt)) }}</p>
        <p>{{ t.doneApp(email) }}</p>
      </div>
    </template>

    <p v-if="step !== 'done'" class="small-text">
      <button v-if="step !== 'code'" type="button" class="link-button" :disabled="busy" @click="goTo('code')">{{ t.otherCode }}</button>
      <span v-if="step !== 'code'"> · </span>
      <button type="button" class="link-button" :disabled="busy" @click="emit('back')">{{ t.back }}</button>
    </p>
  </div>
</template>

<script setup>
import { ref, onMounted } from 'vue'
import OtpInput from './OtpInput.vue'
import supabase from '../services/supabase.js'
import { checkTeamsCode, startTeamsPilot } from '../services/teams.js'
import { teamsTexts as t, formatTeamsDate } from '../teamsTexts.js'

const props = defineProps({
  initialCode: { type: String, default: '' }
})
const emit = defineEmits(['back'])

const step = ref('code') // code -> details -> otp -> done
const busy = ref(false)
const error = ref(null)
const code = ref(props.initialCode)
const offer = ref(null)
const name = ref('')
const email = ref('')
const otp = ref('')
const verified = ref(false) // mailbox proven; a retry must not ask for a new code
const endsAt = ref(null)

const goTo = (next) => {
  step.value = next
  error.value = null
  otp.value = ''
  verified.value = false
}

// Refusals about the code itself belong on the code step, so the message is
// shown next to the field that can fix it.
const CODE_REASONS = ['invalid_code', 'expired', 'full']

const showRefusal = (reason) => {
  if (CODE_REASONS.includes(reason)) goTo('code')
  else if (!['already_used', 'already_active', 'already_premium'].includes(reason)) goTo('details')
  error.value = t.errors[reason] || t.errors.generic
}

const run = async (fallback, action) => {
  busy.value = true
  error.value = null
  try {
    await action()
  } catch (err) {
    console.error('Teams flow error:', err)
    error.value = fallback
  } finally {
    busy.value = false
  }
}

const handleCode = () => run(t.errors.generic, async () => {
  code.value = code.value.trim()
  const result = await checkTeamsCode(code.value)
  if (!result.ok) return showRefusal(result.reason)
  offer.value = result
  goTo('details')
})

const handleDetails = () => run(t.errors.send, async () => {
  email.value = email.value.trim()
  // Also for existing accounts: the 6-digit code proves the mailbox is theirs.
  const { error: otpError } = await supabase.auth.signInWithOtp({
    email: email.value,
    options: { shouldCreateUser: true, data: { name: name.value.trim() } }
  })
  if (otpError) throw otpError
  goTo('otp')
})

const handleOtp = () => run(t.errors.generic, async () => {
  if (!verified.value) {
    const { error: verifyError } = await supabase.auth.verifyOtp({
      email: email.value,
      token: otp.value,
      type: 'email'
    })
    if (verifyError) {
      otp.value = ''
      error.value = t.errors.otp
      return
    }
    verified.value = true
  }
  const result = await startTeamsPilot(code.value)
  if (!result.ok) return showRefusal(result.reason)
  endsAt.value = result.endsAt
  step.value = 'done'
})

onMounted(() => {
  if (code.value) handleCode()
})
</script>

<style scoped>
.teams-flow {
  max-width: 600px;
  margin: 0 auto;
  font-family: "Poppins", sans-serif;
  letter-spacing: -0.03em;
  color: white;
}

.teams-flow h2,
.teams-flow h3,
.teams-flow p {
  color: white;
}

.offer {
  background: rgba(242, 67, 1, 0.4);
  border: 2px solid rgba(255, 255, 255, 0.25);
  border-radius: 16px;
  padding: 1.5rem;
  margin-bottom: 1.5rem;
  font-size: 1.125rem;
}

.offer-company {
  font-size: 1rem;
  opacity: 0.9;
}

.offer-free {
  font-size: 1.65rem;
  font-weight: 700;
  line-height: 1.2;
  margin: 0.15rem 0 0.35rem;
}

.form-input {
  display: block;
  width: 100%;
  box-sizing: border-box;
  padding: 1rem;
  margin-bottom: 1rem;
  font-family: inherit;
  font-size: 1.4rem;
  color: #111;
  background: white;
  border: 1px solid rgba(255, 255, 255, 0.4);
  border-radius: 6px;
}

.btn-primary {
  width: 100%;
  padding: 1rem 1.5rem;
  font-family: inherit;
  font-size: 1.4rem;
  font-weight: 600;
  text-transform: uppercase;
  letter-spacing: 0.05em;
  background: #F24301;
  color: white;
  border: none;
  border-radius: 6px;
  cursor: pointer;
  transition: background 0.2s;
}

.btn-primary:hover:not(:disabled) {
  background: #d63900;
}

.btn-primary:disabled {
  opacity: 0.6;
  cursor: not-allowed;
}

.error-message {
  color: #991b1b;
  background: #fee2e2;
  padding: 0.75rem;
  border-radius: 6px;
  margin-bottom: 1rem;
}

.small-text {
  font-size: 0.875rem;
  text-align: center;
  margin-top: 1rem;
}

.small-text a,
.link-button {
  color: white;
  text-decoration: underline;
}

.link-button {
  background: none;
  border: none;
  padding: 0;
  font: inherit;
  cursor: pointer;
}
</style>
