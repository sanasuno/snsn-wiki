/**
 * @lib/locale.ts
 * ロケール解決の共通部品
 * ※ astro.config.ts から読み込まれる経路でも使うため、エイリアス import 禁止
 */
import { translations, defaultLocale } from '../i18n/i18n.config';

/** 利用可能なロケール一覧 */
export const locales = Object.keys(translations);

/** 値が利用可能なロケールかどうかを判定する関数 */
export function isLocale(value: string | undefined | null): value is string {
    return !!value && locales.includes(value);
}

/**
 * 候補を優先順に検証し、最初に有効なロケールを返す関数。
 * どれも有効でなければデフォルトロケール。
 */
export function resolveLocale(...candidates: (string | undefined | null)[]): string {
    for (const candidate of candidates) {
        if (isLocale(candidate)) return candidate;
    }
    return defaultLocale;
}

/** コンテンツファイルパス（src/content/wiki|talk/<locale>/...）からロケールを取る関数 */
export function localeFromContentPath(filePath: string): string | undefined {
    return filePath.match(/src[\\/]content[\\/](?:wiki|talk)[\\/]([^\\/]+)/)?.[1];
}
