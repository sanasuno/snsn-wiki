/**
 * @scripts/code-block.ts
 * コードブロックのコピーボタン有効化スクリプト
 *
 * ヘッダー（言語名＋ボタン）はビルド時に @lib/code-block が付ける。
 * ボタンはこのスクリプトが有効化するまで CSS で隠れているため、
 * JS 無効時に押せないボタンは表示されない。
 * ラベル文言は MainLayout が html 要素の data 属性で渡す。
 */

/** クリップボードへ書き込む。Clipboard API が使えない環境では旧来の方法に落とす */
async function copyText(text: string): Promise<boolean> {
    try {
        await navigator.clipboard.writeText(text);
        return true;
    } catch {
        const textarea = document.createElement('textarea');
        textarea.value = text;
        textarea.style.position = 'fixed';
        textarea.style.opacity = '0';
        document.body.appendChild(textarea);
        textarea.select();
        let ok = false;
        try {
            ok = document.execCommand('copy');
        } catch {
            ok = false;
        }
        textarea.remove();
        return ok;
    }
}

/**
 * コピーボタンを有効化する。
 * 対象が無いページでは何もしない。
 */
export function setupCodeBlockCopy() {
    const buttons = document.querySelectorAll<HTMLButtonElement>('.code-block-copy');
    if (buttons.length === 0) return;

    const root = document.documentElement;
    const copyLabel = root.dataset.copyLabel ?? 'Copy';
    const copiedLabel = root.dataset.copiedLabel ?? 'Copied';
    const failedLabel = root.dataset.copyFailedLabel ?? 'Copy failed';

    for (const button of buttons) {
        const block = button.closest('.code-block');
        const code = block?.querySelector('pre code') ?? block?.querySelector('pre');
        if (!block || !code) continue;

        button.textContent = copyLabel;
        button.setAttribute('aria-label', copyLabel);
        block.classList.add('is-ready');

        let timer: ReturnType<typeof setTimeout> | undefined;
        button.addEventListener('click', async () => {
            const ok = await copyText(code.textContent ?? '');
            button.textContent = ok ? copiedLabel : failedLabel;
            button.classList.toggle('is-copied', ok);
            clearTimeout(timer);
            timer = setTimeout(() => {
                button.textContent = copyLabel;
                button.classList.remove('is-copied');
            }, 2000);
        });
    }
}
