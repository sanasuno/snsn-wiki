---
title: Piedlinia CSS
description: Disvolvigaj notoj pri la piedlinia CSS.
order: 9
tags: [CSS]
date: 2026-12-07
updated: 2026-12-07
isSubpage: true
stableId: 30f59748-8c61-4160-a9f3-b3ec524fec8f
---
`@styles/footer.css` estas la dosiero, kiu priskribas la stilojn de la [[Piedlinio]].

```css
.site-footer {
    padding: 24px var(--content-padding);
    font-size: 0.8rem;
    color: var(--color-text-muted);
    border-top: 1px solid var(--color-border);
}

.site-footer-links {
    display: flex;
    justify-content: center;
    align-items: center;
    gap: 16px;
}

.site-footer-links a {
    color: var(--color-text-muted);
    text-decoration: none;
    transition: var(--transition);
}

.site-footer-links a:hover {
    color: var(--color-accent-text);
}

.site-footer-credit {
    display: flex;
    justify-content: center;
    align-items: center;
}
```
- `.site-footer`: La piedlinio mem. Disiga linio estas metita supre, kaj la sama maldekstra/dekstra remburaĵo kiel la ĉefa teksto (`--content-padding`) estas uzata.
- `.site-footer-links`: La vico de piedliniaj navigadaj ligiloj. Ili estas centritaj kaj aranĝitaj horizontale. Ligiloj ne havas substrekon kaj ekhavas la akcentan koloron ĉe ŝvebo.
- `.site-footer-credit`: La kredita montro. Ĝi estas centrita.
