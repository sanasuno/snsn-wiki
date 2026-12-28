---
title: Flankbreta skripto
description: Disvolvigaj notoj pri la flankbreta operacia skripto.
order: 2
aliases: [sidebar.ts]
tags: [Aranĝo]
date: 2026-12-07
stableId: 38365ec4-bc69-4113-9bc8-32c73e6bc3d0
---
`@scripts/sidebar.ts` estas la skripto respondeca pri malfermado/fermado kaj faldebleco de la flankbreto kaj rulumado al la nuna paĝo. Ĝi estas vokata el la [[Ĉefa skripto]].

## setSidebarToggleBtnState()
Interna funkcio, kiu agordas la staton de la flankbreta baskula butono.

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
- Sinkronigas `aria-expanded` kaj ŝanĝas la piktogramon inter `fa-bars` (fermita) kaj `fa-xmark` (malfermita).

## setupSidebarToggle()
Funkcio, kiu regas malfermadon kaj fermadon de la poŝtelefona tirkesto.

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
1. Akiras la flankbreton kaj la baskulan butonon ([[Kaplinio]]). Se ili ne ekzistas, faras nenion.
2. Malhelpas duoblan pravalorigon per `dataset.initialized`.
3. Sinkronigas la butonan staton kun la komenca stato (ĉu la klaso `open` ĉeestas).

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
- Klako baskuligas la klason `open`. Kiam malfermita, ĝi elsendas propran eventon `drawer:open` (detail: `sidebar`) por kunordigi ekskluzivecon kun la subpanela flanko.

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
1. Fermas per la klavo Escape kaj revenigas fokuson al la butono.
2. Se la subpanelo malfermiĝis (la detail de `drawer:open` ne estas `sidebar`), fermas la flankbreton.
3. Fermas per klako ekster la flankbreto kaj ekster la butono.
4. Fermas, kiam la ekranlarĝo superas la rompopunkton (la CSS-variablo `--mobile-breakpoint`, derivita de [[PostCSS]]-ĵetono). La tirkesta montro mem estas prizorgata de [[Flankbreta CSS]].

## setupSidebarSections()
Funkcio, kiu pravalorigas malfermadon kaj fermadon de flankbretaj sekcioj.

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
1. Pravalorigas ĉiun sekcian rubrikan butonon, malhelpante duoblan pravalorigon.
2. Malfermas kaj fermas per la klaso `collapsed` de la elemento post la rubriko (la ligila listo), sinkronigante `aria-expanded`. La komenca stato estas decidita servilflanke ([[Flankbreto]]).

## setupRevealCurrentLink()
Funkcio, kiu rulumas la ligilon de la nuna paĝo en la videblan areon.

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
- Nur kiam la ligilo de la nuna paĝo (`aria-current="page"`) estas ekster la videbla areo de la flankbreto, rulumas tiel, ke ĝi venu al la centro.
