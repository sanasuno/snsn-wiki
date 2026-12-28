/**
 * @lib/controller.ts
 * コントローラーボタンの定義と入力正規化ライブラリ
 *
 * 色はインラインstyleではなくクラス名で持つ。記事描画のサニタイザは
 * style属性を許可リストで濾すため、CSS変数渡しでは色が消える。
 * 実際の色は @styles/controller.css の .ctrl-btn--<color> が決める。
 */

export type ControllerPlatform = 'PS' | 'XB' | 'NS';

export interface ControllerButtonDef {
    /** 正規化後のボタン名（例: '×', 'L1'） */
    name: string;
    symbol: string;
    /** 色クラス名の接尾辞（blue / red / pink / green / yellow / gray / darkgray） */
    color: string;
    shape: 'circle' | 'pill';
    /** 読み上げ用ラベル */
    label: string;
}

type ButtonEntry = [symbol: string, color: string, shape: 'circle' | 'pill', label?: string];

const DEFS: Record<ControllerPlatform, Record<string, ButtonEntry>> = {
    PS: {
        '×': ['✕', 'blue', 'circle', 'バツボタン'],
        '○': ['○', 'red', 'circle', 'マルボタン'],
        '□': ['□', 'pink', 'circle', 'シカクボタン'],
        '△': ['△', 'green', 'circle', 'サンカクボタン'],
        L1: ['L1', 'darkgray', 'pill'],
        L2: ['L2', 'darkgray', 'pill'],
        R1: ['R1', 'darkgray', 'pill'],
        R2: ['R2', 'darkgray', 'pill'],
        L3: ['L3', 'darkgray', 'pill', '左スティック押し込み'],
        R3: ['R3', 'darkgray', 'pill', '右スティック押し込み'],
        '↑': ['↑', 'gray', 'circle', '十字キー上'],
        '↓': ['↓', 'gray', 'circle', '十字キー下'],
        '←': ['←', 'gray', 'circle', '十字キー左'],
        '→': ['→', 'gray', 'circle', '十字キー右'],
        OPTIONS: ['OPTIONS', 'darkgray', 'pill', 'オプションボタン'],
        CREATE: ['CREATE', 'darkgray', 'pill', 'クリエイトボタン'],
        PS: ['PS', 'darkgray', 'circle', 'PSボタン'],
    },
    XB: {
        A: ['A', 'green', 'circle'],
        B: ['B', 'red', 'circle'],
        X: ['X', 'blue', 'circle'],
        Y: ['Y', 'yellow', 'circle'],
        LB: ['LB', 'darkgray', 'pill'],
        LT: ['LT', 'darkgray', 'pill'],
        RB: ['RB', 'darkgray', 'pill'],
        RT: ['RT', 'darkgray', 'pill'],
        LS: ['LS', 'darkgray', 'pill', '左スティック押し込み'],
        RS: ['RS', 'darkgray', 'pill', '右スティック押し込み'],
        '↑': ['↑', 'gray', 'circle', '十字キー上'],
        '↓': ['↓', 'gray', 'circle', '十字キー下'],
        '←': ['←', 'gray', 'circle', '十字キー左'],
        '→': ['→', 'gray', 'circle', '十字キー右'],
        MENU: ['≡', 'darkgray', 'circle', 'メニューボタン'],
        VIEW: ['⧉', 'darkgray', 'circle', 'ビューボタン'],
    },
    NS: {
        // 実機はグレー地に白文字だが、位置対応の色分けとして意図的に色を付けている
        A: ['A', 'red', 'circle'],
        B: ['B', 'yellow', 'circle'],
        X: ['X', 'blue', 'circle'],
        Y: ['Y', 'green', 'circle'],
        L: ['L', 'darkgray', 'pill'],
        R: ['R', 'darkgray', 'pill'],
        ZL: ['ZL', 'darkgray', 'pill'],
        ZR: ['ZR', 'darkgray', 'pill'],
        SL: ['SL', 'darkgray', 'pill'],
        SR: ['SR', 'darkgray', 'pill'],
        LS: ['LS', 'darkgray', 'pill', '左スティック押し込み'],
        RS: ['RS', 'darkgray', 'pill', '右スティック押し込み'],
        '↑': ['↑', 'gray', 'circle', '十字キー上'],
        '↓': ['↓', 'gray', 'circle', '十字キー下'],
        '←': ['←', 'gray', 'circle', '十字キー左'],
        '→': ['→', 'gray', 'circle', '十字キー右'],
        '+': ['+', 'darkgray', 'circle', 'プラスボタン'],
        '-': ['−', 'darkgray', 'circle', 'マイナスボタン'],
        HOME: ['HOME', 'darkgray', 'pill', 'ホームボタン'],
        CAPTURE: ['CAPTURE', 'darkgray', 'pill', 'キャプチャーボタン'],
    },
};

/** 別名 → 正規名（プラットフォーム共通分は全てに適用する） */
const ALIASES: Record<ControllerPlatform, Record<string, string>> = {
    PS: {
        X: '×', '✕': '×', '✗': '×', CROSS: '×', 'バツ': '×',
        O: '○', '〇': '○', '◯': '○', CIRCLE: '○', 'マル': '○', '丸': '○',
        SQUARE: '□', 'シカク': '□', '四角': '□',
        TRIANGLE: '△', 'サンカク': '△', '三角': '△',
        UP: '↑', DOWN: '↓', LEFT: '←', RIGHT: '→',
        '上': '↑', '下': '↓', '左': '←', '右': '→',
    },
    XB: {
        UP: '↑', DOWN: '↓', LEFT: '←', RIGHT: '→',
        '上': '↑', '下': '↓', '左': '←', '右': '→',
    },
    NS: {
        UP: '↑', DOWN: '↓', LEFT: '←', RIGHT: '→',
        '上': '↑', '下': '↓', '左': '←', '右': '→',
        PLUS: '+', MINUS: '-', '−': '-',
    },
};

/**
 * ボタン名を正規化して定義を引く関数
 * 大小文字・全角半角・別名（PSの X → × など）を吸収する。
 * @param platform プラットフォーム
 * @param button ボタン名
 * @param locale 読み上げラベルのロケール（ja / en / eo。他は日本語）
 * @returns 定義。未知のボタンなら null
 */
export function resolveControllerButton(
    platform: ControllerPlatform,
    button: string,
    locale: string = 'ja'
): ControllerButtonDef | null {
    const normalized = button.trim().normalize('NFKC').toUpperCase();
    const name = ALIASES[platform][normalized] ?? normalized;
    const entry = DEFS[platform][name];
    if (!entry) return null;
    const [symbol, color, shape, label] = entry;
    return {
        name,
        symbol,
        color,
        shape,
        label: localizedLabel(label, name, locale),
    };
}

/** 読み上げラベルのロケール別訳（キーは日本語ラベル。無いロケールは日本語に落とす） */
const LABEL_TRANSLATIONS: Record<string, Record<string, string>> = {
    en: {
        'バツボタン': 'Cross button',
        'マルボタン': 'Circle button',
        'シカクボタン': 'Square button',
        'サンカクボタン': 'Triangle button',
        '左スティック押し込み': 'Left stick press',
        '右スティック押し込み': 'Right stick press',
        '十字キー上': 'D-pad up',
        '十字キー下': 'D-pad down',
        '十字キー左': 'D-pad left',
        '十字キー右': 'D-pad right',
        'オプションボタン': 'Options button',
        'クリエイトボタン': 'Create button',
        'PSボタン': 'PS button',
        'メニューボタン': 'Menu button',
        'ビューボタン': 'View button',
        'プラスボタン': 'Plus button',
        'マイナスボタン': 'Minus button',
        'ホームボタン': 'Home button',
        'キャプチャーボタン': 'Capture button',
    },
    eo: {
        'バツボタン': 'Krucbutono',
        'マルボタン': 'Cirklobutono',
        'シカクボタン': 'Kvadratbutono',
        'サンカクボタン': 'Triangulbutono',
        '左スティック押し込み': 'Premo de maldekstra stirstango',
        '右スティック押し込み': 'Premo de dekstra stirstango',
        '十字キー上': 'Krucbutonaro supren',
        '十字キー下': 'Krucbutonaro malsupren',
        '十字キー左': 'Krucbutonaro maldekstren',
        '十字キー右': 'Krucbutonaro dekstren',
        'オプションボタン': 'Options-butono',
        'クリエイトボタン': 'Create-butono',
        'PSボタン': 'PS-butono',
        'メニューボタン': 'Menubutono',
        'ビューボタン': 'View-butono',
        'プラスボタン': 'Plusbutono',
        'マイナスボタン': 'Minusbutono',
        'ホームボタン': 'Home-butono',
        'キャプチャーボタン': 'Capture-butono',
    },
};

function localizedLabel(label: string | undefined, name: string, locale: string): string {
    if (label) return LABEL_TRANSLATIONS[locale]?.[label] ?? label;
    if (locale === 'en') return `${name} button`;
    if (locale === 'eo') return `${name}-butono`;
    return `${name}ボタン`;
}

/** プラットフォームの表示名（読み上げ・title用） */
export const PLATFORM_LABELS: Record<ControllerPlatform, string> = {
    PS: 'PlayStation',
    XB: 'Xbox',
    NS: 'Nintendo Switch',
};
