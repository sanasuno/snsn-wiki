---
title: PostCSS
description: Development notes on the parts using PostCSS.
order: 1
aliases: [layout.tokens.json, postcss.config.cjs]
tags: [CSS, Layout]
date: 2026-10-30
updated: 2026-12-07
stableId: f17af1ff-9053-49ad-a743-118dcd1a6909
---
By introducing `PostCSS`, you can freely set custom media and freely customize the widths of each part of the layout.

## layout.tokens.json
The file that defines the screen width tokens for each part.
```json
{
    "contentMaxWidth": 1200,
    "contentMinWidth": 800,
    "sidebarWidth": 280,
    "subpanelWidth": 240,
    "headerLabelBreakpoint": 1024,
    "mobileBreakpoint": 768,
    "contentPadding": {
        "wide": 48,
        "medium": 24,
        "narrow": 16
    }
}
```
- `contentMaxWidth` : The maximum width of the main content.
- `contentMinWidth` : The minimum width of the main content.
- `sidebarWidth` : The width of the sidebar.
- `subpanelWidth` : The width of the subpanel.
- `headerLabelBreakpoint` : The breakpoint for the header navigation labels.
- `mobileBreakpoint` : The breakpoint for mobile environments.
- `contentPadding` : The padding of the main content. Set in three levels.

## postcss.config.cjs
`postcss.config.cjs` is the `PostCSS` configuration file. It calculates the custom media for column display according to the browser screen width.

### tokens
Imports the tokens.
```cjs
const tokens = require('./src/layout.tokens.json');
```

### px
A helper that converts a number to px units.
```cjs
const px = (n) => `${n}px`;
```

### subpanelAt
The minimum width at which the three columns (sidebar + body + subpanel) fit.
```cjs
const subpanelAt =
    tokens.sidebarWidth +
    tokens.subpanelWidth +
    tokens.contentMinWidth +
    tokens.contentPadding.wide * 2;
```

### noSubpanelAt
The minimum width at which the wide padding fits on a page without a subpanel.
```cjs
const noSubpanelAt =
    tokens.sidebarWidth +
    tokens.contentMinWidth +
    tokens.contentPadding.wide * 2;
```

### layoutTokens
A custom plugin that injects `@custom-media` into all CSS files and the `:root` dimension variables into `theme.css`.

#### `@custom-media` injection
Injects the custom media definitions into all CSS files with `root.prepend`.
```cjs
root.prepend(
    new AtRule({ name: 'custom-media', params: `--subpanel-collapsed (width < ${px(subpanelAt)})` }),
    new AtRule({ name: 'custom-media', params: `--nosub-narrow (width < ${px(noSubpanelAt)})`}),
    new AtRule({ name: 'custom-media', params: `--sidebar-collapsed (width <= ${px(tokens.mobileBreakpoint)})` }),
    new AtRule({ name: 'custom-media', params: `--header-compact (width <= ${px(tokens.headerLabelBreakpoint)})` })
);
```
- `--subpanel-collapsed` : A custom media indicating that the subpanel is collapsed.
- `--nosub-narrow` : A custom media indicating a width at which the wide padding does not fit in the layout without a subpanel.
- `--sidebar-collapsed` : A custom media indicating that the sidebar is collapsed.
- `--header-compact` : A custom media indicating that the header navigation labels are collapsed.

#### `:root` dimension variable injection
Injects the `:root` dimension variables into `theme.css`.
```cjs
if (/src[\\/]styles[\\/]theme\.css$/.test(root.source?.input.file ?? '')) {
    const decls = {
        '--content-max-width': px(tokens.contentMaxWidth),
        '--sidebar-width': px(tokens.sidebarWidth),
        '--subpanel-width': px(tokens.subpanelWidth),
        '--subpanel-breakpoint': px(subpanelAt),
        '--mobile-breakpoint': px(tokens.mobileBreakpoint),
        '--content-padding-wide': px(tokens.contentPadding.wide),
        '--content-padding-medium': px(tokens.contentPadding.medium),
        '--content-padding-narrow': px(tokens.contentPadding.narrow),
    };
    const rule = new Rule({ selector: ':root', source: root.source });
    for (const [prop, value] of Object.entries(decls)) {
        rule.append(new Declaration({ prop, value, source: root.source }));
    }
    root.prepend(rule);
}
```

#### Plugin specification
Specifies it as a `PostCSS` plugin.
```cjs
layoutTokens.postcss = true;
module.exports = {
    plugins: [
        layoutTokens(),
        require('postcss-custom-media'),
        require('postcss-preset-env'),
    ],
};
```
