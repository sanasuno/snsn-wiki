---
title: Enhavtabelo
description: Disvolvigaj notoj pri la enhavtabela komponanto.
order: 5
aliases: [Toc.astro]
tags: [Aranĝo]
date: 2026-12-07
updated: 2026-12-20
stableId: 14af8e78-a5d1-4995-a2e8-3166dd100eea
---
`@layouts/Toc.astro` estas la enhavtabela komponanto montrata en la subpanelo.

## Props
```ts
interface Props {
    headings: Array<{
        slug: string;
        depth: number;
        text: string;
    }>;
    locale: Locale;
}
```
- `headings`: Rubrikaj informoj akiritaj per `render()` ([[Vikipaĝo]])
- `locale`: La paĝa lokaĵo

## Montro
```ts
const filtered = headings.filter(h => h.depth >= 2 && h.depth <= 4);
```
```astro
{filtered.length > 0 && (
    <nav aria-label={t('toc.title', locale)}>
        <div class="toc-title">
            <i class="fas fa-list-ul" aria-hidden="true"></i>
            {t('toc.title', locale)}
        </div>
        <ol class="toc-nav">
            {filtered.map(heading => (
                <li class={`depth-${heading.depth}`}>
                    <a href={`#${heading.slug}`}>
                        {heading.text}
                    </a>
                </li>
            ))}
        </ol>
    </nav>
)}
```
1. Nur rubrikoj je profundoj 2–4 (`h2`–`h4`) estas celataj. Se neniuj ekzistas, nenio estas montrata.
2. Ankriligiloj al ĉiu rubriko estas listigitaj, kun krommarĝena klaso laŭ profundo (kiel `depth-2`). La krommarĝena larĝo estas decidata en [[Enhavtabela CSS]].
- Emfazadon de la nuna pozicio faras la [[Enhavtabela skripto]] per la klaso `active`.
- Ĉu montri la enhavtabelon (la subpanelon mem) estas determinata flanke de [[MainLayout.astro]].
