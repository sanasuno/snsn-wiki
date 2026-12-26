---
title: Footer CSS
description: Development notes on the footer CSS.
order: 9
tags: [CSS]
date: 2026-12-07
updated: 2026-12-07
isSubpage: true
stableId: 30f59748-8c61-4160-a9f3-b3ec524fec8f
---
`@styles/footer.css` is the file that describes the styles for the [[Footer]].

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
- `.site-footer`: The footer itself. A divider line is placed on top, and the same left/right padding as the body (`--content-padding`) is used.
- `.site-footer-links`: The row of footer navigation links. They are centered and laid out horizontally. Links have no underline and take the accent color on hover.
- `.site-footer-credit`: The credit display. It is centered.
