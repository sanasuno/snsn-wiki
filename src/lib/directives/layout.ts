/**
 * @lib/directives/layout.ts
 * ::::tabs / ::::columns 記法の変換
 * ※ astro.config.ts から読み込まれるため、エイリアス import 禁止
 */
import { assertNoAttributes, element, hasDirectiveLabel, text, type MdNode } from './mdast';
import { resolveNavbox, type NavboxLink } from '../navbox';
import { resolveDatatable, renderDatatableHtml } from '../datatable';

/**
 * ::::tabs / :::tab[ラベル] をタブ表示に変換する。
 * ナビゲーション生成と表示切替は @scripts/tabs が行う。
 * JS無効時は全パネルが縦に並んで読める。
 */
export function buildTabs(node: MdNode, textContent: (n: never) => string): MdNode {
    assertNoAttributes(node, '::::tabs');
    if (hasDirectiveLabel(node)) {
        throw new Error('[tabs] ::::tabs does not take a label');
    }
    const children = (node.children ?? []).filter(
        (child) => !(child.type === 'paragraph' && (child.data as { directiveLabel?: boolean })?.directiveLabel)
    );
    const panels: MdNode[] = [];
    for (const child of children) {
        if (child.type !== 'containerDirective' || child.name !== 'tab') {
            throw new Error('[tabs] ::::tabs may only contain :::tab[ラベル] panels');
        }
        assertNoAttributes(child, ':::tab');
        const labelNode = child.children?.find(
            (c) => c.type === 'paragraph' && (c.data as { directiveLabel?: boolean })?.directiveLabel
        );
        const label = labelNode ? textContent(labelNode as never).trim() : '';
        if (!label) {
            throw new Error('[tabs] :::tab requires a label: :::tab[ラベル]');
        }
        panels.push({
            type: 'paragraph',
            data: {
                hName: 'div',
                hProperties: { className: ['tab-panel'], dataLabel: label },
            },
            children: (child.children ?? []).filter((c) => c !== labelNode),
        });
    }
    if (panels.length === 0) {
        throw new Error('[tabs] ::::tabs requires at least one :::tab[ラベル] panel');
    }
    return {
        type: 'paragraph',
        data: { hName: 'div', hProperties: { className: ['tabs'] } },
        children: panels,
    };
}


/**
 * ::::columns{cols=2} / :::col をカラムレイアウトに変換する。
 * cols は data-cols 属性で持つ（サニタイザが grid-template-columns を落とすため）。
 */
export function buildColumns(node: MdNode): MdNode {
    if (hasDirectiveLabel(node)) {
        throw new Error('[columns] ::::columns does not take a label');
    }
    const attrs = (node.attributes ?? {}) as Record<string, string | null | undefined>;
    for (const key of Object.keys(attrs)) {
        if (key !== 'cols') {
            throw new Error(`[columns] unknown attribute "${key}" (allowed: cols)`);
        }
    }
    let cols: string | undefined;
    if (attrs.cols !== undefined && attrs.cols !== null) {
        const n = Number(attrs.cols);
        if (!Number.isInteger(n) || n < 2 || n > 4) {
            throw new Error(`[columns] cols must be an integer between 2 and 4: "${attrs.cols}"`);
        }
        cols = String(n);
    }
    const children = (node.children ?? []).filter(
        (child) => !(child.type === 'paragraph' && (child.data as { directiveLabel?: boolean })?.directiveLabel)
    );
    const columns: MdNode[] = [];
    for (const child of children) {
        if (child.type !== 'containerDirective' || child.name !== 'col') {
            throw new Error('[columns] ::::columns may only contain :::col columns');
        }
        assertNoAttributes(child, ':::col');
        if (hasDirectiveLabel(child)) {
            throw new Error('[columns] :::col does not take a label');
        }
        columns.push({
            type: 'paragraph',
            data: { hName: 'div', hProperties: { className: ['column'] } },
            children: child.children ?? [],
        });
    }
    if (columns.length === 0) {
        throw new Error('[columns] ::::columns requires at least one :::col column');
    }
    return {
        type: 'paragraph',
        data: {
            hName: 'div',
            hProperties: {
                className: ['columns'],
                ...(cols ? { dataCols: cols } : {}),
            },
        },
        children: columns,
    };
}

function navboxLinkNode(link: NavboxLink): MdNode {
    const classes = ['wikilink'];
    if (link.missing) classes.push('wikilink-missing');
    return {
        type: 'paragraph',
        data: {
            hName: 'a',
            hProperties: {
                className: link.external ? [] : classes,
                href: link.href,
                ...(link.external ? { target: '_blank', rel: ['noopener'] } : {}),
            },
        },
        children: [text(link.text)],
    };
}

/**
 * ::navbox{id="sample"} をナビゲーションボックスに変換する。
 * データは src/data/navboxes.json（@lib/navbox）。
 */
export function buildNavbox(id: string, base: string, locale: string): MdNode {
    const navbox = resolveNavbox(id, base, locale);
    const titleChildren: MdNode[] = [];
    if (navbox.icon) {
        titleChildren.push({
            type: 'paragraph',
            data: { hName: 'i', hProperties: { className: navbox.icon.split(/\s+/) } },
            children: [],
        });
    }
    titleChildren.push(
        navbox.titleHref
            ? {
                  type: 'paragraph',
                  data: {
                      hName: 'a',
                      hProperties: {
                          href: navbox.titleHref,
                          ...(navbox.titleExternal
                              ? { target: '_blank', rel: ['noopener'] }
                              : {}),
                      },
                  },
                  children: [text(navbox.title)],
              }
            : element('span', '', [text(navbox.title)])
    );
    return element('nav', 'navbox', [
        element('div', 'navbox-title', titleChildren),
        element(
            'div',
            'navbox-body',
            navbox.rows.map((row) =>
                element('div', 'navbox-row', [
                    element('div', 'navbox-label', [text(row.label)]),
                    element(
                        'div',
                        'navbox-links',
                        row.links.flatMap((link, i) =>
                            i === 0
                                ? [navboxLinkNode(link)]
                                : [element('span', 'navbox-sep', [text(' ・ ')]), navboxLinkNode(link)]
                        )
                    ),
                ])
            )
        ),
    ]);
}

/**
 * ::datatable{src="datatable-sample"} をデータテーブルに変換する。
 * データは src/data/<src>.json と src/data/<src>-table.json（@lib/datatable）。
 * 生成HTMLはサニタイザを通る形（クラス・data属性のみ、ボタンは
 * @scripts/datatable が生成する）。
 */
export function buildDatatable(
    src: string,
    id: string | undefined,
    base: string,
    locale: string
): MdNode {
    return {
        type: 'html',
        value: renderDatatableHtml(resolveDatatable(src), base, locale, id),
    };
}
