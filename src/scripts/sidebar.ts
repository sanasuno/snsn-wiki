/**
 * @scripts/sidebar.ts
 * サイドバー操作スクリプト
 */

/**
 * サイドバー切り替えボタンの状態を設定する関数
 * @param btn ボタン要素
 * @param isOpen 開いているかどうか
 */
function setSidebarToggleBtnState(btn: HTMLButtonElement, isOpen: boolean) {
    btn.setAttribute('aria-expanded', isOpen.toString());
    const icon = btn.querySelector('i');
    if (icon) {
        icon.classList.toggle('fa-bars', !isOpen);
        icon.classList.toggle('fa-xmark', isOpen);
    }
}

/**
 * サイドバー切り替えボタンの動作を制御する関数
 */
export function setupSidebarToggle() {
    const sidebar = document.getElementById('sidebar');
    if (!sidebar) return;
    const sidebarToggleBtn = document.getElementById('sidebar-toggle');
    if (!(sidebarToggleBtn instanceof HTMLButtonElement)) return;

    if (sidebarToggleBtn.dataset.initialized === 'true') return;
    sidebarToggleBtn.dataset.initialized = 'true';

    const initialOpen = sidebar.classList.contains('is-open');
    setSidebarToggleBtnState(sidebarToggleBtn, initialOpen);

    sidebarToggleBtn.addEventListener('click', (e) => {
        e.stopPropagation();
        sidebar.classList.toggle('is-open');
        const isOpen = sidebar.classList.contains('is-open');
        setSidebarToggleBtnState(sidebarToggleBtn, isOpen);
        if (isOpen) {
            document.dispatchEvent(new CustomEvent('drawer:open', { detail: 'sidebar' }));
        }
    });

    document.addEventListener('keydown', (e) => {
        if (e.key === 'Escape' && sidebar.classList.contains('is-open')) {
            sidebar.classList.remove('is-open');
            setSidebarToggleBtnState(sidebarToggleBtn, false);
            sidebarToggleBtn.focus();
        }
    })

    document.addEventListener('drawer:open', (e) => {
        if ((e as CustomEvent<string>).detail !== 'sidebar') {
            sidebar.classList.remove('is-open');
            setSidebarToggleBtnState(sidebarToggleBtn, false);
        }
    });

    document.addEventListener('click', (e) => {
        if (
            e.target instanceof Element &&
            sidebar.classList.contains('is-open') &&
            !sidebar.contains(e.target) &&
            !sidebarToggleBtn.contains(e.target)
        ) {
            sidebar.classList.remove('is-open');
            setSidebarToggleBtnState(sidebarToggleBtn, false);
        }
    });

    const bp = getComputedStyle(document.documentElement).getPropertyValue('--mobile-breakpoint').trim() || '768px';
    window.matchMedia(`(width <= ${bp})`).addEventListener('change', (e) => {
        if (!e.matches) {
            sidebar.classList.remove('is-open');
            setSidebarToggleBtnState(sidebarToggleBtn, false);
        }
    });
}

/**
 * サイドバーセクションの開閉を初期化する関数
 */
export function setupSidebarSections() {
    document.querySelectorAll<HTMLButtonElement>('.sidebar-section-title').forEach((btn) => {
        if (btn.dataset.initialized === 'true') return;
        btn.dataset.initialized = 'true';

        const body = btn.nextElementSibling;
        if (!(body instanceof HTMLElement)) return;

        const sync = () => btn.setAttribute('aria-expanded', String(!body.classList.contains('is-collapsed')));
        sync();

        btn.addEventListener('click', () => {
            body.classList.toggle('is-collapsed');
            sync();
        });
    });
}

/**
 * 現在のページリンクを表示領域内にスクロールする関数
 */
export function setupRevealCurrentLink() {
    const sidebar = document.getElementById('sidebar');
    const current = sidebar?.querySelector<HTMLElement>('[aria-current="page"]');
    if (!sidebar || !current) return;
    const s = sidebar.getBoundingClientRect();
    const c = current.getBoundingClientRect();
    if (c.top < s.top || c.bottom > s.bottom) {
        sidebar.scrollTop += c.top - s.top - (s.height - c.height) / 2;
    }
}