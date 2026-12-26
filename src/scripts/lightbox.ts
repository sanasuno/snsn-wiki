/**
 * @scripts/lightbox.ts
 * 記事内画像の拡大表示（lightbox）スクリプト
 *
 * `.article-content` 内の画像（リンクで包まれていないもの）をボタン化し、
 * クリックでネイティブ <dialog>（showModal）による拡大表示を開く。
 * Esc・背景クリック・閉じるボタンで閉じ、←/→キーと前後ボタンで
 * ページ内の画像を移動できる。ラベル文言は MainLayout が html 要素の
 * data 属性で渡す。JS 無効時は画像がそのまま通常表示される。
 */

/** 前後移動先のインデックス（端では反対側へ回る）。count<=0 なら -1 */
export function lightboxIndex(current: number, delta: number, count: number): number {
    if (count <= 0) return -1;
    return (((current + delta) % count) + count) % count;
}

/** キャプション文言（title 優先、次に alt、どちらも無ければ空） */
export function lightboxCaption(alt: string, title: string): string {
    return title.trim() || alt.trim();
}

export function setupLightbox() {
    const images = [...document.querySelectorAll<HTMLImageElement>('.article-content img')]
        // リンクで包まれた画像はリンク先への遷移を優先し、対象外にする
        .filter((img) => !img.closest('a') && img.getAttribute('src'));
    if (images.length === 0) return;

    const root = document.documentElement;
    const openLabel = root.dataset.lightboxOpenLabel ?? 'Enlarge image';
    const closeLabel = root.dataset.lightboxCloseLabel ?? 'Close';
    const prevLabel = root.dataset.lightboxPrevLabel ?? 'Previous image';
    const nextLabel = root.dataset.lightboxNextLabel ?? 'Next image';

    // --- dialog 本体を組み立てる ---
    const dialog = document.createElement('dialog');
    dialog.className = 'lightbox';
    dialog.setAttribute('aria-label', openLabel);

    const figure = document.createElement('figure');
    figure.className = 'lightbox-figure';
    const view = document.createElement('img');
    view.className = 'lightbox-image';
    const caption = document.createElement('figcaption');
    caption.className = 'lightbox-caption';
    figure.append(view, caption);

    const makeButton = (className: string, label: string, text: string) => {
        const button = document.createElement('button');
        button.type = 'button';
        button.className = className;
        button.setAttribute('aria-label', label);
        button.textContent = text;
        return button;
    };
    const closeButton = makeButton('lightbox-button lightbox-close', closeLabel, '×');
    const prevButton = makeButton('lightbox-button lightbox-prev', prevLabel, '‹');
    const nextButton = makeButton('lightbox-button lightbox-next', nextLabel, '›');

    const counter = document.createElement('p');
    counter.className = 'lightbox-counter';
    counter.setAttribute('aria-live', 'polite');

    dialog.append(figure, closeButton, prevButton, nextButton, counter);
    document.body.append(dialog);

    let current = 0;
    let lastTrigger: HTMLButtonElement | undefined;

    const show = (index: number) => {
        current = lightboxIndex(index, 0, images.length);
        const img = images[current];
        view.src = img.currentSrc || img.src;
        view.alt = img.alt;
        const text = lightboxCaption(img.alt, img.title);
        caption.textContent = text;
        caption.hidden = text === '';
        counter.textContent = images.length > 1 ? `${current + 1} / ${images.length}` : '';
        const multiple = images.length > 1;
        prevButton.hidden = !multiple;
        nextButton.hidden = !multiple;
        counter.hidden = !multiple;
    };

    const move = (delta: number) => show(lightboxIndex(current, delta, images.length));

    closeButton.addEventListener('click', () => dialog.close());
    prevButton.addEventListener('click', () => move(-1));
    nextButton.addEventListener('click', () => move(1));
    // 背景（dialog 自体）クリックで閉じる。Esc は <dialog> 標準動作
    dialog.addEventListener('click', (event) => {
        if (event.target === dialog) dialog.close();
    });
    dialog.addEventListener('keydown', (event) => {
        if (event.key === 'ArrowLeft') {
            event.preventDefault();
            move(-1);
        } else if (event.key === 'ArrowRight') {
            event.preventDefault();
            move(1);
        }
    });
    // 開いている間は背面スクロールを止める（閉じるとフォーカスは
    // <dialog> 標準動作で開いたボタンへ戻る）
    dialog.addEventListener('close', () => {
        document.body.classList.remove('lightbox-open');
        lastTrigger?.focus();
    });

    // --- 画像をボタン化して開けるようにする ---
    images.forEach((img, index) => {
        const trigger = document.createElement('button');
        trigger.type = 'button';
        trigger.className = 'lightbox-trigger';
        trigger.setAttribute('aria-haspopup', 'dialog');
        const text = lightboxCaption(img.alt, img.title);
        trigger.setAttribute('aria-label', text ? `${openLabel}: ${text}` : openLabel);
        img.replaceWith(trigger);
        trigger.append(img);
        trigger.addEventListener('click', () => {
            lastTrigger = trigger;
            show(index);
            document.body.classList.add('lightbox-open');
            dialog.showModal();
            closeButton.focus();
        });
    });
}
