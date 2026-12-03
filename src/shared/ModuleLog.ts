import Log from 'logger'
import { getTranslation, type MessageKey } from './Translations';

type Level = 'debug' | 'info' | 'warn' | 'error';

export class ModuleLog {
    private static debugOverride: boolean = false;

    static setDebugOverride(value: boolean) {
        ModuleLog.debugOverride = value;
    }

    static debug(key: MessageKey, data?: unknown): void {
        ModuleLog.emit('debug', key, data);
    }

    static info(key: MessageKey, data?: unknown): void {
        ModuleLog.emit('info', key, data);
    }

    static warn(key: MessageKey, data?: unknown): void {
        ModuleLog.emit('warn', key, data);
    }

    static error(key: MessageKey, data?: unknown): void {
        ModuleLog.emit('error', key, data);
    }

    static raw(level?: Level, data?: unknown): void {
        Log[level ?? 'log'](`[${__MODULE_NAME__}]`, data);
    }

    private static emit(level: Level, key: MessageKey, data?: unknown): void {
        const debugOverride = ModuleLog.debugOverride && level === 'debug';
        const message = `[${__MODULE_NAME__}] ${debugOverride ? '[DEBUG] ' : ''}${getTranslation(key)}`;

        level = debugOverride ? 'info' : level;
        if (data === undefined) {
            Log[level](message)
        } else {
            Log[level](message, data)
        }
    }
}