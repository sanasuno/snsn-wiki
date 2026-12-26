---
title: Subpanel script
description: Development notes on the subpanel operation script.
order: 7
aliases: [subpanel.ts]
tags: [Layout]
date: 2026-12-07
updated: 2026-12-20
stableId: 082e6af3-98c6-4b5a-97e5-f59e38f5e301
---
`@scripts/subpanel.ts` is the script that opens and closes the subpanel as a drawer on narrow screens. It is called from the [[Main script]]. The drawer's appearance is handled by [[Layout CSS]].

## setupSubpanelDrawer()
```ts
export function setupSubpanelDrawer() {
    const subpanel = document.getElementById('subpanel');
    const button = document.getElementById('subpanel-drawer-button');
    if (!subpanel || !button) return;

    const syncState = (open: boolean) => {
        button.setAttribute('aria-expanded', String(open));
        const label = open ? button.dataset.labelClose : button.dataset.labelOpen;
        if (label) button.setAttribute('aria-label', label);
    };

    const setOpen = (open: boolean) => {
        subpanel.classList.toggle('open', open);
        syncState(open);
        if (open) document.dispatchEvent(new CustomEvent('drawer:open', { detail: 'subpanel' }));
    };
    // ...
}
```
1. Gets the subpanel and the drawer button. If they do not exist, does nothing.
2. `syncState()` synchronizes the button's `aria-expanded` and `aria-label` (the text of `data-label-open` / `data-label-close`).
3. `setOpen()` toggles the `open` class and, when opened, fires a `drawer:open` custom event (detail: `subpanel`). The [[Sidebar script]] also coordinates exclusivity with the same event.

```ts
button.addEventListener('click', (e) => {
    e.stopPropagation();
    setOpen(!subpanel.classList.contains('open'));
});

document.addEventListener('drawer:open', (e) => {
    if ((e as CustomEvent<string>).detail !== 'subpanel') {
        subpanel.classList.remove('open');
        syncState(false);
    }
});

document.addEventListener('click', (e) => {
    if (!(e.target instanceof Element) || !subpanel.classList.contains('open')) return;
    const outside = !subpanel.contains(e.target) && !button.contains(e.target);
    if (outside || e.target.closest('.subpanel a')) setOpen(false);
});

const bp = getComputedStyle(document.documentElement).getPropertyValue('--subpanel-breakpoint').trim() || '768px';
matchMedia(`(width >= ${bp})`).addEventListener('change', (e) => {
    if (e.matches) setOpen(false);
});

document.addEventListener('keydown', (e) => {
    if (e.key === 'Escape' && subpanel.classList.contains('open')) {
        setOpen(false);
        button.focus();
    }
});
```
1. A button click toggles opening and closing.
2. If the sidebar opened, closes the subpanel.
3. Closes on a click outside the subpanel, or on a click on a link inside the subpanel (such as the table of contents).
4. Automatically closes when the screen width becomes at least the breakpoint (the CSS variable `--subpanel-breakpoint`, derived from a [[PostCSS]] token).
5. Closes on the Escape key and returns focus to the button.
