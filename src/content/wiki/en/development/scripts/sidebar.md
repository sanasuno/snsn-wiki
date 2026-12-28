---
title: Sidebar script
description: Development notes on the sidebar operation script.
order: 2
aliases: [sidebar.ts]
tags: [Layout]
date: 2026-12-07
stableId: 38365ec4-bc69-4113-9bc8-32c73e6bc3d0
---
`@scripts/sidebar.ts` is the script responsible for opening/closing and collapsing the sidebar and scrolling to the current page. It is called from the [[Main script]].

## setSidebarToggleBtnState()
An internal function that sets the state of the sidebar toggle button.

```ts
function setSidebarToggleBtnState(btn: HTMLButtonElement, isOpen: boolean) {
    btn.setAttribute('aria-expanded', isOpen.toString());
    const icon = btn.querySelector('i');
    if (icon) {
        icon.classList.toggle('fa-bars', !isOpen);
        icon.classList.toggle('fa-xmark', isOpen);
    }
}
```
- Synchronizes `aria-expanded` and switches the icon between `fa-bars` (closed) and `fa-xmark` (open).

## setupSidebarToggle()
A function that controls opening and closing the mobile drawer.

```ts
export function setupSidebarToggle() {
    const sidebar = document.getElementById('sidebar');
    if (!sidebar) return;
    const setupSidebarToggleBtn = document.getElementById('sidebar-toggle');
    if (!(setupSidebarToggleBtn instanceof HTMLButtonElement)) return;

    if (setupSidebarToggleBtn.dataset.initialized === 'true') return;
    setupSidebarToggleBtn.dataset.initialized = 'true';

    const initialOpen = sidebar.classList.contains('open');
    setSidebarToggleBtnState(setupSidebarToggleBtn, initialOpen);
    // ...
}
```
1. Gets the sidebar and the toggle button ([[Header]]). If they do not exist, does nothing.
2. Prevents double initialization with `dataset.initialized`.
3. Synchronizes the button state with the initial state (whether the `open` class is present).

```ts
setupSidebarToggleBtn.addEventListener('click', (e) => {
    e.stopPropagation();
    sidebar.classList.toggle('open');
    const isOpen = sidebar.classList.contains('open');
    setSidebarToggleBtnState(setupSidebarToggleBtn, isOpen);
    if (isOpen) {
        document.dispatchEvent(new CustomEvent('drawer:open', { detail: 'sidebar' }));
    }
});
```
- A click toggles the `open` class. When opened, it fires a `drawer:open` custom event (detail: `sidebar`) to coordinate exclusivity with the subpanel side.

```ts
document.addEventListener('keydown', (e) => {
    if (e.key === 'Escape' && sidebar.classList.contains('open')) {
        sidebar.classList.remove('open');
        setSidebarToggleBtnState(setupSidebarToggleBtn, false);
        setupSidebarToggleBtn.focus();
    }
});

document.addEventListener('drawer:open', (e) => {
    if ((e as CustomEvent<string>).detail !== 'sidebar') {
        sidebar.classList.remove('open');
        setSidebarToggleBtnState(setupSidebarToggleBtn, false);
    }
});

document.addEventListener('click', (e) => {
    if (
        e.target instanceof Element &&
        sidebar.classList.contains('open') &&
        !sidebar.contains(e.target) &&
        !setupSidebarToggleBtn.contains(e.target)
    ) {
        sidebar.classList.remove('open');
        setSidebarToggleBtnState(setupSidebarToggleBtn, false);
    }
});

const bp = getComputedStyle(document.documentElement).getPropertyValue('--mobile-breakpoint').trim() || '768px';
window.matchMedia(`(width <= ${bp})`).addEventListener('change', (e) => {
    if (!e.matches) {
        sidebar.classList.remove('open');
        setSidebarToggleBtnState(setupSidebarToggleBtn, false);
    }
});
```
1. Closes on the Escape key and returns focus to the button.
2. If the subpanel opened (the `drawer:open` detail is not `sidebar`), closes the sidebar.
3. Closes on a click outside the sidebar and outside the button.
4. Closes when the screen width exceeds the breakpoint (the CSS variable `--mobile-breakpoint`, derived from a [[PostCSS]] token). The drawer display itself is handled by [[Sidebar CSS]].

## setupSidebarSections()
A function that initializes opening and closing of sidebar sections.

```ts
export function setupSidebarSections() {
    document.querySelectorAll<HTMLButtonElement>('.sidebar-section-title').forEach((btn) => {
        if (btn.dataset.initialized === 'true') return;
        btn.dataset.initialized = 'true';

        const body = btn.nextElementSibling;
        if (!(body instanceof HTMLElement)) return;

        const sync = () => btn.setAttribute('aria-expanded', String(!body.classList.contains('collapsed')));
        sync();

        btn.addEventListener('click', () => {
            body.classList.toggle('collapsed');
            sync();
        });
    });
}
```
1. Initializes each section heading button while preventing double initialization.
2. Opens and closes via the `collapsed` class of the element after the heading (the link list), synchronizing `aria-expanded`. The initial state is decided on the server side ([[Sidebar]]).

## setupRevealCurrentLink()
A function that scrolls the current page link into the visible area.

```ts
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
```
- Only when the current page link (`aria-current="page"`) is outside the sidebar's visible area, scrolls so that it comes to the center.
