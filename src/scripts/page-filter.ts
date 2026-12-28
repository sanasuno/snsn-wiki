/**
 * @scripts/page-filter.ts
 * ページ一覧のタグ絞り込み
 */
export function setupPageFilter() {
    const section = document.getElementById('tag-filter');
    const counter = document.getElementById('page-counter');
    if (!section || !counter) return;

    const chips = [...section.querySelectorAll<HTMLButtonElement>('.tag-filter-chip')];
    const modeButtons = [...section.querySelectorAll<HTMLButtonElement>('[data-mode]')];
    const clearButton = section.querySelector<HTMLButtonElement>('#clear-filters');
    const items = [...document.querySelectorAll<HTMLElement>('.list-page-item[data-tags]')].map((el) => ({
        el,
        tags: new Set<string>(JSON.parse(el.dataset.tags ?? '[]')),
    }));
    const unit = counter.dataset.unit ?? '';
    const selected = new Set<string>();
    let mode = 'and';

    const update = () => {
        const active = [...selected];
        let visible = 0;
        for (const { el, tags } of items) {
            const has = (tag: string) => tags.has(tag);
            const match = active.length === 0 || (mode === 'and' ? active.every(has) : active.some(has));
            el.hidden = !match;
            if (match) visible++;
        }
        for (const chip of chips) chip.setAttribute('aria-pressed', String(selected.has(chip.dataset.tag ?? '')));
        for (const btn of modeButtons) btn.setAttribute('aria-pressed', String(btn.dataset.mode === mode));
        if (clearButton) clearButton.disabled = active.length === 0;
        counter.textContent = active.length === 0
            ? `${items.length} ${unit}`
            : `${visible} / ${items.length} ${unit}`;
    };

    for (const chip of chips) {
        chip.addEventListener('click', () => {
            const tag = chip.dataset.tag ?? '';
            if (!selected.delete(tag)) selected.add(tag);
            update();
        });
    }
    for (const btn of modeButtons) {
        btn.addEventListener('click', () => {
            mode = btn.dataset.mode ?? 'and';
            update();
        });
    }
    clearButton?.addEventListener('click', () => {
        selected.clear();
        update();
    });

    // JS が無効な場合は絞り込みUIを出さない
    section.hidden = false;
    update();
}