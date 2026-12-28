/**
 * @scripts/page-sort.ts
 * ページ一覧の並び替え
 */
type SortKey = 'title' | 'created' | 'updated';
type SortOrder = 'asc' | 'desc';

/** キーを切り替えたときの既定の向き（日付は新しい順） */
const defaultOrder: Record<SortKey, SortOrder> = { title: 'asc', created: 'desc', updated: 'desc' };

export function setupPageSort() {
    const bar = document.getElementById('page-sort');
    const list = document.getElementById('page-list');
    const keySelect = document.getElementById('page-sort-key');
    const orderButton = document.getElementById('sort-order');
    if (
        !bar || !list ||
        !(keySelect instanceof HTMLSelectElement) ||
        !(orderButton instanceof HTMLButtonElement)
    ) return;

    const collator = new Intl.Collator(document.documentElement.lang || undefined);
    const toTime = (v: string | undefined) => (v === undefined ? null : Number(v));
    const items = [...list.querySelectorAll<HTMLElement>(':scope > .list-page-item')].map((el) => ({
        el,
        title: el.dataset.title ?? '',
        created: toTime(el.dataset.date),
        updated: toTime(el.dataset.updated),
        shownDate: el.querySelector<HTMLElement>('.list-page-item-date-shown'),
        createdDate: el.querySelector<HTMLElement>('.list-page-item-date-created'),
    }));
    const icon = orderButton.querySelector('i');
    const text = orderButton.querySelector('span');
    let order: SortOrder = 'asc';

    const apply = () => {
        const key = keySelect.value as SortKey;
        const sign = order === 'asc' ? 1 : -1;
        items.sort((a, b) => {
            if (key === 'title') return collator.compare(a.title, b.title) * sign;
            const x = a[key];
            const y = b[key];
            if (x === null || y === null) {
                // 日付なしは昇順・降順どちらでも末尾に置く
                if (x !== y) return x === null ? 1 : -1;
            } else if (x !== y) {
                return (x - y) * sign;
            }
            // 同値はタイトル昇順で安定させる
            return collator.compare(a.title, b.title);
        });
        // 絞り込みで付いた hidden はそのまま引き継がれる
        list.append(...items.map((i) => i.el));

        // 作成日で並び替えたときは作成日を表示する（作成日がない項目は日付なし）
        const showCreated = key === 'created';
        for (const item of items) {
            if (item.shownDate) item.shownDate.hidden = showCreated;
            if (item.createdDate) item.createdDate.hidden = !showCreated;
        }

        if (text) text.textContent = (order === 'asc' ? bar.dataset.labelAsc : bar.dataset.labelDesc) ?? '';
        icon?.classList.toggle('fa-arrow-up-wide-short', order === 'asc');
        icon?.classList.toggle('fa-arrow-down-wide-short', order === 'desc');
    };

    keySelect.addEventListener('change', () => {
        order = defaultOrder[keySelect.value as SortKey];
        apply();
    });
    orderButton.addEventListener('click', () => {
        order = order === 'asc' ? 'desc' : 'asc';
        apply();
    });

    // JS が無効な場合は並び替え UI を出さない
    bar.hidden = false;
    // ブラウザが select の値を復元している場合に表示と並びを合わせる
    order = defaultOrder[keySelect.value as SortKey];
    apply();
}