const en = {
  link: 'Do you have a company code?',
  title: 'Daily Breathing for Teams',
  codeIntro: 'Enter the code you received from your employer.',
  codePlaceholder: 'Company code',
  codeButton: 'Continue',
  checking: 'Checking...',
  free: 'Free through your employer',
  noCard: 'No payment card needed',
  days: (n) => (n === 1 ? '1 day of Premium' : `${n} days of Premium`),
  until: (date) => `Premium until ${date}`,
  detailsTitle: 'Create your account',
  detailsIntro: 'Already have an account? Use the same email address.',
  workEmailIntro: 'Use your work email address.',
  name: 'Name',
  email: 'Email',
  workEmail: 'Work email',
  sendCode: 'Send me a code',
  sending: 'Sending...',
  agree: 'By continuing, you agree to our',
  terms: 'terms',
  and: 'and',
  privacy: 'privacy policy',
  otpIntro: (email) => `We sent a 6-digit code to ${email}.`,
  start: 'Start for free',
  starting: 'One moment...',
  otherEmail: 'Use a different email',
  doneTitle: 'Welcome to Premium!',
  done: (date) => `Your Premium access runs until ${date} and then stops by itself. You don't pay anything.`,
  doneApp: (email) => `Download the Daily Breathing app and log in with ${email}.`,
  back: 'Back to the regular plans',
  otherCode: 'Use a different code',
  errors: {
    invalid_code: "We don't recognise this code. Check it for typos.",
    expired: 'This code has expired. Ask your employer for a new one.',
    full: 'All places for this code are taken. Ask your employer for more places.',
    wrong_domain: 'This code only works with your work email address.',
    already_used: 'You have already used this code.',
    already_active: 'You already have access through your employer that runs at least as long.',
    already_subscribed: 'You already have your own subscription. Email us at hello@daily-breathing.com to switch.',
    already_premium: 'You already have Premium, so you don\'t need this code. Questions? Email us at hello@daily-breathing.com.',
    otp: 'That code is incorrect or has expired. Try again.',
    send: 'We could not send the email. Wait a minute and try again.',
    generic: 'Something went wrong. Please try again.'
  }
}

const nl = {
  link: 'Heb je een bedrijfscode?',
  title: 'Daily Breathing voor Teams',
  codeIntro: 'Vul de code in die je van je werkgever hebt gekregen.',
  codePlaceholder: 'Bedrijfscode',
  codeButton: 'Verder',
  checking: 'Controleren...',
  free: 'Gratis via je werkgever',
  noCard: 'Geen betaalkaart nodig',
  days: (n) => (n === 1 ? '1 dag Premium' : `${n} dagen Premium`),
  until: (date) => `Premium tot en met ${date}`,
  detailsTitle: 'Maak je account aan',
  detailsIntro: 'Heb je al een account? Gebruik dan hetzelfde e-mailadres.',
  workEmailIntro: 'Gebruik je werkmail.',
  name: 'Naam',
  email: 'E-mailadres',
  workEmail: 'Werkmail',
  sendCode: 'Stuur mij een code',
  sending: 'Versturen...',
  agree: 'Door verder te gaan ga je akkoord met onze',
  terms: 'voorwaarden',
  and: 'en ons',
  privacy: 'privacybeleid',
  otpIntro: (email) => `We hebben een code van 6 cijfers gestuurd naar ${email}.`,
  start: 'Start gratis',
  starting: 'Een moment...',
  otherEmail: 'Ander e-mailadres gebruiken',
  doneTitle: 'Welkom bij Premium!',
  done: (date) => `Je hebt Premium tot en met ${date}. Daarna stopt het vanzelf. Je betaalt niets.`,
  doneApp: (email) => `Download de Daily Breathing-app en log in met ${email}.`,
  back: 'Terug naar de gewone abonnementen',
  otherCode: 'Andere code gebruiken',
  errors: {
    invalid_code: 'We kennen deze code niet. Controleer of je hem goed hebt overgenomen.',
    expired: 'Deze code is verlopen. Vraag je werkgever om een nieuwe.',
    full: 'Alle plekken voor deze code zijn bezet. Vraag je werkgever om extra plekken.',
    wrong_domain: 'Deze code werkt alleen met je werkmail.',
    already_used: 'Je hebt deze code al gebruikt.',
    already_active: 'Je hebt via je werkgever al toegang die minstens zo lang loopt.',
    already_subscribed: 'Je hebt al een eigen abonnement. Mail naar hello@daily-breathing.com om over te stappen.',
    already_premium: 'Je hebt al Premium, dus je hebt deze code niet nodig. Vragen? Mail naar hello@daily-breathing.com.',
    otp: 'Deze code klopt niet of is verlopen. Probeer het opnieuw.',
    send: 'De e-mail kon niet worden verstuurd. Wacht een minuut en probeer het opnieuw.',
    generic: 'Er ging iets mis. Probeer het opnieuw.'
  }
}

const isDutch = (navigator.language || '').toLowerCase().startsWith('nl')

export const teamsTexts = isDutch ? nl : en

export const formatTeamsDate = (iso) =>
  new Date(iso).toLocaleDateString(isDutch ? 'nl-NL' : 'en-GB', {
    day: 'numeric',
    month: 'long',
    year: 'numeric'
  })
