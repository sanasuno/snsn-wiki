/**
 * @scripts/datatable.ts
 * データテーブルの初期化スクリプト
 *
 * サーバー描画された `.datatable`（@lib/datatable）に、フィルタボタンと
 * ソートボタンを生成して付ける。ボタンはサニタイザが落とすため
 * HTML側には置かず、data 属性からここで作る。
 * JS無効時は既定ソート済みの表がそのまま読める。
 */

interface FilterState {
    key: string;
    label: string;
    split: string | null;
    options: string[];
}

function compareValues(a: string, b: string, asc: boolean): number {
    const av = a.trim();
    const bv = b.trim();
    if (av === '' && bv === '') return 0;
    if (av === '') return 1;
    if (bv === '') return -1;
    const numeric = /^[+-]?(?:\d+\.?\d*|\.\d+)(?:[eE][+-]?\d+)?$/;
    const cmp =
        numeric.test(av) && numeric.test(bv)
            ? Number(av) - Number(bv)
            : av.localeCompare(bv, 'ja', { numeric: true });
    return asc ? cmp : -cmp;
}

export function setupDatatables() {
    document
        .querySelectorAll<HTMLElement>('.datatable:not(.datatable-ready)')
        .forEach((root) => {
            const table = root.querySelector('table');
            const tbody = table?.querySelector('tbody');
            if (!table || !tbody) return;
            root.classList.add('datatable-ready');

            let filters: FilterState[] = [];
            try {
                filters = JSON.parse(root.dataset.filters ?? '[]') as FilterState[];
            } catch {
                filters = [];
            }
            const selected = new Map<string, string>(
                filters.map((f) => [f.key, '__all__'])
            );
            let sortKey = root.dataset.defaultSort ?? '';
            let sortAsc = root.dataset.defaultAsc !== '0';

            const countNum = root.querySelector('.dt-count-num');
            const rows = () => [...tbody.querySelectorAll('tr')];

            const applyFilter = () => {
                let visible = 0;
                for (const tr of rows()) {
                    const show = filters.every((filter) => {
                        const value = selected.get(filter.key);
                        if (!value || value === '__all__') return true;
                        const raw = tr.getAttribute(`data-raw-${filter.key}`) ?? '';
                        return filter.split
                            ? raw.split(filter.split).map((v) => v.trim()).includes(value)
                            : raw === value;
                    });
                    tr.style.display = show ? '' : 'none';
                    if (show) visible++;
                }
                if (countNum) countNum.textContent = String(visible);
                root.classList.toggle('dt-is-empty', visible === 0);
            };

            // フィルタバー（フィルタ定義がある場合のみ）
            if (filters.length > 0) {
                const bar = document.createElement('div');
                bar.className = 'dt-filter-bar';
                const allButtons: HTMLButtonElement[] = [];
                for (const filter of filters) {
                    const group = document.createElement('div');
                    group.className = 'dt-filter-group';
                    const label = document.createElement('span');
                    label.className = 'dt-filter-label';
                    label.textContent = filter.label;
                    group.appendChild(label);
                    for (const value of ['__all__', ...filter.options]) {
                        const btn = document.createElement('button');
                        btn.type = 'button';
                        btn.className = 'dt-filter-btn';
                        btn.textContent = value === '__all__' ? 'All' : value;
                        btn.setAttribute(
                            'aria-pressed',
                            String(value === '__all__')
                        );
                        btn.addEventListener('click', () => {
                            selected.set(filter.key, value);
                            group
                                .querySelectorAll('.dt-filter-btn')
                                .forEach((b) =>
                                    b.setAttribute('aria-pressed', String(b === btn))
                                );
                            applyFilter();
                        });
                        allButtons.push(btn);
                        group.appendChild(btn);
                    }
                    bar.appendChild(group);
                }
                const reset = document.createElement('button');
                reset.type = 'button';
                reset.className = 'dt-filter-btn dt-reset';
                reset.textContent = 'Reset';
                reset.addEventListener('click', () => {
                    for (const filter of filters) selected.set(filter.key, '__all__');
                    bar.querySelectorAll('.dt-filter-group').forEach((group) => {
                        group.querySelectorAll('.dt-filter-btn').forEach((btn, i) =>
                            btn.setAttribute('aria-pressed', String(i === 0))
                        );
                    });
                    applyFilter();
                });
                bar.appendChild(reset);
                root.prepend(bar);
            }

            // ソートボタン（キーボード操作可、aria-sort は th 側で示す）
            table.querySelectorAll<HTMLElement>('.dt-th').forEach((th) => {
                if (th.dataset.sortable !== '1') return;
                const key = th.dataset.key ?? '';
                const label = th.querySelector('.dt-th-label');
                const btn = document.createElement('button');
                btn.type = 'button';
                btn.className = 'dt-sort-btn';
                if (label) btn.appendChild(label);
                const arrow = document.createElement('span');
                arrow.className = 'dt-arrow';
                arrow.setAttribute('aria-hidden', 'true');
                btn.appendChild(arrow);
                th.appendChild(btn);
                btn.addEventListener('click', () => {
                    if (key === sortKey) {
                        sortAsc = !sortAsc;
                    } else {
                        sortKey = key;
                        sortAsc = true;
                    }
                    table.querySelectorAll('.dt-th').forEach((other) => {
                        if (other === th) {
                            other.setAttribute(
                                'aria-sort',
                                sortAsc ? 'ascending' : 'descending'
                            );
                        } else {
                            other.removeAttribute('aria-sort');
                        }
                    });
                    rows()
                        .sort((a, b) =>
                            compareValues(
                                a.getAttribute(`data-raw-${key}`) ?? '',
                                b.getAttribute(`data-raw-${key}`) ?? '',
                                sortAsc
                            )
                        )
                        .forEach((tr) => tbody.appendChild(tr));
                    applyFilter();
                });
            });

            applyFilter();
        });
}
