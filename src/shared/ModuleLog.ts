import Log from 'logger'
import { getTranslation, type MessageKey } from './Translations';

type Level = 'debug' | 'info' | 'warn' | 'error';

let debugOverride = false;

/**
 *
 * @param enabled Whether debug override should be enabled or not
 */
export function setDebugOverride(enabled: boolean) {
    debugOverride = enabled;
}

/**
 *
 * @param key Translation key
 * @param data Custom log message data
 */
export function  debug(key: MessageKey, data?: unknown): void {
    emit('debug', key, data);
}

/**
 *
 * @param key Translation key
 * @param data Custom log message data
 */
export function  info(key: MessageKey, data?: unknown): void {
    emit('info', key, data);
}

/**
 *
 * @param key Translation key
 * @param data Custom log message data
 */
export function  warn(key: MessageKey, data?: unknown): void {
    emit('warn', key, data);
}

/**
 *
 * @param key Translation key
 * @param data Custom log message data
 */
export function  error(key: MessageKey, data?: unknown): void {
    emit('error', key, data);
}

/**
 *
 * @param level Log level
 * @param data Custom log message data
 */
export function  raw(level?: Level, data?: unknown): void {
    Log[level ?? 'log'](`[${__MODULE_NAME__}]`, data);
}

/**
 *
 * @param level Log level
 * @param key Translation key
 * @param data Custom log message data
 */
export function  emit(level: Level, key: MessageKey, data?: unknown): void {
    const override = debugOverride && level === 'debug';
    const message = `[${__MODULE_NAME__}] ${override ? '[DEBUG] ' : ''}${getTranslation(key)}`;

    level = override ? 'info' : level;
    if (data === undefined) {
        Log[level](message)
    } else {
        Log[level](message, data)
    }
}