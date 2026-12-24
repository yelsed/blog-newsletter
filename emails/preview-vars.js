/**
 * Preview variables surfaced to both Maizzle (for `{{ page.* }}` rendering)
 * and Laravel's dev preview route (via `scripts/copy-to-laravel.js`).
 * Single source of truth: add new template variables here.
 * The sentences come from backend/lang when Laravel sends the mail.
 */
export default {
  appName: 'Yelsed',
  assetUrl: 'http://localhost:3000',
  verificationUrl: 'http://localhost:3000/newsletter/verify?token=preview-token-abc123',
  greeting: 'Hoi!',
  intro: 'Fijn dat je mee wil lezen. Bevestig je adres met de knop hieronder, dan krijg je de volgende brief.',
  frequency: 'Geen vast ritme, hooguit twee brieven per maand.',
  action: 'Bevestig mijn adres',
  ignore: 'Heb je je niet aangemeld? Dan hoef je niets te doen. Zonder bevestiging krijg je geen brieven.',
  trouble: 'Werkt de knop niet? Open dan dit adres in je browser:',
  reason: 'Je krijgt deze brief omdat je je hebt aangemeld op yelsed.nl.',
  unsubscribeLabel: 'Afmelden',
  privacyLabel: 'Privacy',
  privacyUrl: 'http://localhost:3000/privacy',
}
