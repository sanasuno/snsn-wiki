---
title: PostCSS
description: Disvolvigaj notoj pri la partoj uzantaj PostCSS.
order: 1
aliases: [layout.tokens.json, postcss.config.cjs]
tags: [CSS, Aranĝo]
date: 2026-10-30
updated: 2026-12-07
stableId: f17af1ff-9053-49ad-a743-118dcd1a6909
---
Enkondukante `PostCSS`, vi povas libere agordi proprajn media-kondiĉojn (custom media) kaj libere personigi la larĝojn de ĉiu parto de la aranĝo.

## layout.tokens.json
La dosiero, kiu difinas la ekranlarĝajn ĵetonojn por ĉiu parto.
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
- `contentMaxWidth` : La maksimuma larĝo de la ĉefa enhavo.
- `contentMinWidth` : La minimuma larĝo de la ĉefa enhavo.
- `sidebarWidth` : La larĝo de la flankbreto.
- `subpanelWidth` : La larĝo de la subpanelo.
- `headerLabelBreakpoint` : La rompopunkto por la etikedoj de la kaplinia navigado.
- `mobileBreakpoint` : La rompopunkto por poŝtelefonaj medioj.
- `contentPadding` : La remburaĵo de la ĉefa enhavo. Agordata en tri niveloj.

## postcss.config.cjs
`postcss.config.cjs` estas la agorda dosiero de `PostCSS`. Ĝi kalkulas la proprajn media-kondiĉojn por kolumna montro laŭ la ekrana larĝo de la retumilo.

### tokens
Importas la ĵetonojn.
```cjs
const tokens = require('./src/layout.tokens.json');
```

### px
Helpilo, kiu konvertas nombron al px-unuoj.
```cjs
const px = (n) => `${n}px`;
```

### subpanelAt
La minimuma larĝo, ĉe kiu la tri kolumnoj (flankbreto + teksto + subpanelo) eniĝas.
```cjs
const subpanelAt =
    tokens.sidebarWidth +
    tokens.subpanelWidth +
    tokens.contentMinWidth +
    tokens.contentPadding.wide * 2;
```

### noSubpanelAt
La minimuma larĝo, ĉe kiu la larĝa remburaĵo eniĝas en paĝo sen subpanelo.
```cjs
const noSubpanelAt =
    tokens.sidebarWidth +
    tokens.contentMinWidth +
    tokens.contentPadding.wide * 2;
```

### layoutTokens
Propra kromprogramo, kiu injektas `@custom-media` en ĉiujn CSS-dosierojn kaj la dimensiajn variablojn de `:root` en `theme.css`.

#### Injekto de `@custom-media`
Injektas la difinojn de propraj media-kondiĉoj en ĉiujn CSS-dosierojn per `root.prepend`.
```cjs
root.prepend(
    new AtRule({ name: 'custom-media', params: `--subpanel-collapsed (width < ${px(subpanelAt)})` }),
    new AtRule({ name: 'custom-media', params: `--nosub-narrow (width < ${px(noSubpanelAt)})`}),
    new AtRule({ name: 'custom-media', params: `--sidebar-collapsed (width <= ${px(tokens.mobileBreakpoint)})` }),
    new AtRule({ name: 'custom-media', params: `--header-compact (width <= ${px(tokens.headerLabelBreakpoint)})` })
);
```
- `--subpanel-collapsed` : Propra media-kondiĉo indikanta, ke la subpanelo estas faldita.
- `--nosub-narrow` : Propra media-kondiĉo indikanta larĝon, ĉe kiu la larĝa remburaĵo ne eniĝas en la aranĝo sen subpanelo.
- `--sidebar-collapsed` : Propra media-kondiĉo indikanta, ke la flankbreto estas faldita.
- `--header-compact` : Propra media-kondiĉo indikanta, ke la etikedoj de la kaplinia navigado estas falditaj.

#### Injekto de dimensiaj variabloj de `:root`
Injektas la dimensiajn variablojn de `:root` en `theme.css`.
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

#### Specifo de kromprogramo
Specifas ĝin kiel kromprogramon de `PostCSS`.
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
