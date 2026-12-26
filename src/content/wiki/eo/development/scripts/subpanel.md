---
title: Subpanela skripto
description: Disvolvigaj notoj pri la subpanela operacia skripto.
order: 7
aliases: [subpanel.ts]
tags: [Aranĝo]
date: 2026-12-07
updated: 2026-12-20
stableId: 082e6af3-98c6-4b5a-97e5-f59e38f5e301
---
`@scripts/subpanel.ts` estas la skripto, kiu malfermas kaj fermas la subpanelon kiel tirkeston sur mallarĝaj ekranoj. Ĝi estas vokata el la [[Ĉefa skripto]]. La aspekto de la tirkesto estas prizorgata de [[Aranĝa CSS]].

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
1. Akiras la subpanelon kaj la tirkestan butonon. Se ili ne ekzistas, faras nenion.
2. `syncState()` sinkronigas `aria-expanded` kaj `aria-label` de la butono (la teksto de `data-label-open` / `data-label-close`).
3. `setOpen()` baskuligas la klason `open` kaj, kiam malfermita, elsendas propran eventon `drawer:open` (detail: `subpanel`). La [[Flankbreta skripto]] ankaŭ kunordigas ekskluzivecon per la sama evento.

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
1. Butonklako baskuligas malfermadon kaj fermadon.
2. Se la flankbreto malfermiĝis, fermas la subpanelon.
3. Fermas per klako ekster la subpanelo, aŭ per klako sur ligilo ene de la subpanelo (kiel la enhavtabelo).
4. Aŭtomate fermas, kiam la ekranlarĝo fariĝas almenaŭ la rompopunkto (la CSS-variablo `--subpanel-breakpoint`, derivita de [[PostCSS]]-ĵetono).
5. Fermas per la klavo Escape kaj revenigas fokuson al la butono.
