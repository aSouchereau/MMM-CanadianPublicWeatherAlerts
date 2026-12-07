export const LANGUAGES = ['en', 'fr'] as const
export type Language = (typeof LANGUAGES)[number]

const translations = {
    'started': {
        en: 'Module started',
        fr: 'Module démarré'
    },
    'client.update.received': {
        en: 'Alert received: ',
        fr: 'Alerte reçue : '
    },
    'fetch.failed': {
        en: 'Failed to fetch alerts',
        fr: 'Échec de la récupération des alertes'
    },
    'fetch.ok': {
        en: 'Fetched alerts',
        fr: 'Alertes récupérées'
    },
    'server.subscription.received': {
        en: 'Subscription received: ',
        fr: 'Abonnement reçue : '
    }
} satisfies Record<string, Record<Language, string>>

export type MessageKey = keyof typeof translations

let active: Language | 'off' = 'off'

/**
 * @param value Accepts MagicMirror language codes ("fr", "fr-CA", "en", "en_CA", "en_US", etc.). Unknown values fall back to "off".
 */
export function setLanguage(value?: string | null): void {
    const code = value?.toLowerCase().split(/[-_]/)[0] ?? ''
    active = (LANGUAGES as readonly string[]).includes(code) ? (code as Language) : 'off'
}

/**
 * @param key The translation key
 * @returns The translation for the active language. When 'off', returns the key itself.
 */
export function getTranslation(key: MessageKey): string {
    return active === 'off' ? key : translations[key][active]
}