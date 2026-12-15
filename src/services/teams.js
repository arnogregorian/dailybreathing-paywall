import supabase from './supabase.js'

// Company codes (Daily Breathing for Teams). Everything that matters is decided
// in the `start-teams-pilot` edge function; this only passes the answer on.
// Refusals come back as { ok: false, reason }, technical failures throw.
const call = async (action, code) => {
  const { data, error } = await supabase.functions.invoke('start-teams-pilot', {
    body: { action, code }
  })
  if (error) throw error
  return data
}

export const checkTeamsCode = (code) => call('check', code)
export const startTeamsPilot = (code) => call('start', code)

// /register?team=CODE opens the Teams screen with the code filled in
export const teamsCodeFromUrl = () =>
  (new URLSearchParams(window.location.search).get('team') || '').trim()
