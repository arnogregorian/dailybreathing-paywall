<template>
  <div class="app">
    <TeamsFlow v-if="teamsOpen" :initial-code="teamsCode" @back="teamsOpen = false" />
    <template v-else>
      <SubscriptionFlow />
      <p class="teams-link">
        <button type="button" @click="openTeams">{{ t.link }}</button>
      </p>
    </template>
  </div>
</template>

<script setup>
import { ref } from 'vue'
import SubscriptionFlow from './components/SubscriptionFlow.vue'
import TeamsFlow from './components/TeamsFlow.vue'
import { teamsCodeFromUrl } from './services/teams.js'
import { teamsTexts as t } from './teamsTexts.js'

const teamsCode = ref(teamsCodeFromUrl())
const teamsOpen = ref(teamsCode.value !== '')

const openTeams = () => {
  teamsCode.value = ''
  teamsOpen.value = true
}
</script>

<style scoped>
.app {
  width: 100%;
}

.teams-link {
  text-align: center;
  margin-top: 1.5rem;
}

.teams-link button {
  background: none;
  border: none;
  padding: 0;
  font-family: "Poppins", sans-serif;
  font-size: 1rem;
  letter-spacing: -0.03em;
  color: white;
  text-decoration: underline;
  cursor: pointer;
}
</style>
