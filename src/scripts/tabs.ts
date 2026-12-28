/**
 * @scripts/tabs.ts
 * タブ表示の初期化スクリプト
 *
 * `.tabs` の直接の子である `.tab-panel`（data-label 付き）から
 * ナビゲーションボタンを生成する。JS 無効時は全パネルが縦に並んで
 * 読める形のままで、初期化後にだけ非アクティブパネルを隠す。
 * ネストしたタブは直接の子だけを対象にすることで独立に扱う。
 */

let tabsCounter = 0;

export function setupTabs() {
    document.querySelectorAll<HTMLElement>('.tabs:not(.tabs-ready)').forEach((tabs) => {
        const panels = [...tabs.children].filter(
            (el): el is HTMLElement => el.classList.contains('tab-panel')
        );
        if (panels.length === 0) return;

        const groupId = `tabs-${++tabsCounter}`;
        const nav = document.createElement('div');
        nav.className = 'tabs-nav';
        nav.setAttribute('role', 'tablist');

        const buttons = panels.map((panel, i) => {
            const btn = document.createElement('button');
            btn.type = 'button';
            btn.className = 'tab-btn';
            btn.id = `${groupId}-tab-${i}`;
            btn.setAttribute('role', 'tab');
            btn.setAttribute('aria-controls', `${groupId}-panel-${i}`);
            btn.textContent = panel.dataset.label ?? `Tab ${i + 1}`;

            panel.id = panel.id || `${groupId}-panel-${i}`;
            panel.setAttribute('role', 'tabpanel');
            panel.setAttribute('aria-labelledby', btn.id);
            panel.tabIndex = 0;
            return btn;
        });

        const activate = (index: number, focus = false) => {
            buttons.forEach((btn, i) => {
                const active = i === index;
                btn.classList.toggle('active', active);
                btn.setAttribute('aria-selected', String(active));
                btn.tabIndex = active ? 0 : -1;
                panels[i].classList.toggle('active', active);
            });
            if (focus) buttons[index].focus();
        };

        buttons.forEach((btn, i) => {
            btn.addEventListener('click', () => activate(i));
            btn.addEventListener('keydown', (event) => {
                const last = buttons.length - 1;
                let next: number | null = null;
                if (event.key === 'ArrowRight') next = i === last ? 0 : i + 1;
                else if (event.key === 'ArrowLeft') next = i === 0 ? last : i - 1;
                else if (event.key === 'Home') next = 0;
                else if (event.key === 'End') next = last;
                if (next !== null) {
                    event.preventDefault();
                    activate(next, true);
                }
            });
            nav.appendChild(btn);
        });

        tabs.prepend(nav);
        tabs.classList.add('tabs-ready');
        activate(0);
    });
}
