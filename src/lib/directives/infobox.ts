/**
 * @lib/directives/infobox.ts
 * :::infobox 記法の変換（データ解決は @lib/infobox）
 * ※ astro.config.ts から読み込まれるため、エイリアス import 禁止
 */
import { loadDataJson } from '../data';
import { resolveInfoboxData, type InfoboxData, type InfoboxField } from '../infobox';
import { element, text, type MdNode } from './mdast';

const ALLOWED_ATTRS = new Set(['src', 'id', 'title', 'image']);

/**
 * 「ラベル: 値」形式の箇条書きをフィールド行に変換する。
 * 全項目が形式に合う場合のみ変換し、合わなければ null（通常の本文として扱う）。
 * 値側のインライン記法（強調・ウィキリンク等）はそのまま残す。
 */
function listToFields(node: MdNode): { label: string; value: MdNode[] }[] | null {
    if (node.type !== 'list' || node.ordered) return null;
    const fields: { label: string; value: MdNode[] }[] = [];
    for (const item of node.children ?? []) {
        const para = item.children?.length === 1 ? item.children[0] : undefined;
        const first = para?.type === 'paragraph' ? para.children?.[0] : undefined;
        if (!para || first?.type !== 'text' || typeof first.value !== 'string') return null;
        const m = first.value.match(/^([^:：]{1,60})[:：]\s*/);
        if (!m) return null;
        const rest = first.value.slice(m[0].length);
        const value: MdNode[] = [
            ...(rest ? [text(rest)] : []),
            ...((para.children ?? []).slice(1) as MdNode[]),
        ];
        fields.push({ label: m[1].trim(), value });
    }
    return fields.length > 0 ? fields : null;
}

export interface ParsedDirective {
    attrs: Record<string, string>;
    labelTitle?: string;
    body: MdNode[];
    listFields?: { label: string; value: MdNode[] }[];
}

export function parseDirective(
    node: { attributes?: Record<string, string | null | undefined> | null; children?: unknown[] },
    textContent: (n: never) => string
): ParsedDirective {
    const attrs: Record<string, string> = {};
    for (const [key, value] of Object.entries(node.attributes ?? {})) {
        if (!ALLOWED_ATTRS.has(key)) {
            throw new Error(`[infobox] unknown attribute "${key}" (allowed: src, id, title, image)`);
        }
        if (typeof value !== 'string' || value === '') {
            throw new Error(`[infobox] attribute "${key}" requires a value`);
        }
        attrs[key] = value;
    }

    let labelTitle: string | undefined;
    const body: MdNode[] = [];
    let listFields: ParsedDirective['listFields'];
    for (const child of (node.children ?? []) as MdNode[]) {
        if (child.data?.directiveLabel) {
            labelTitle = textContent(child as never).trim() || undefined;
            continue;
        }
        const fields = listFields === undefined ? listToFields(child) : null;
        if (fields) {
            listFields = fields;
            continue;
        }
        body.push(child);
    }
    return { attrs, labelTitle, body, listFields };
}

export function buildInfobox(parsed: ParsedDirective, base: string): MdNode {
    const { attrs, labelTitle, body, listFields } = parsed;
    const data: InfoboxData = attrs.src
        ? resolveInfoboxData(loadDataJson(attrs.src), attrs.src, attrs.id)
        : {};
    if (!attrs.src && attrs.id) {
        throw new Error('[infobox] "id" requires "src"');
    }

    const title = labelTitle ?? attrs.title ?? data.title ?? '';
    const rawImage = attrs.image ?? data.image ?? '';
    const image =
        rawImage.startsWith('/') && base && !rawImage.startsWith(`${base}/`)
            ? `${base}${rawImage}`
            : rawImage;

    const children: MdNode[] = [];
    if (image) {
        children.push({
            type: 'paragraph',
            data: {
                hName: 'img',
                hProperties: {
                    className: ['infobox-image'],
                    src: image,
                    alt: title,
                    loading: 'lazy',
                    decoding: 'async',
                },
            },
            children: [],
        });
    }
    if (title) children.push(element('div', 'infobox-title', [text(title)]));

    if (body.length > 0) {
        children.push({
            type: 'blockquote',
            data: { hName: 'div', hProperties: { className: ['infobox-body'] } },
            children: body,
        });
    } else if (data.body) {
        children.push(element('div', 'infobox-body', [text(data.body)]));
    }

    const fields: { label: string; value: MdNode[] }[] =
        listFields ??
        (data.fields ?? []).map((field: InfoboxField) => ({
            label: field.label,
            value: [text(field.value)],
        }));
    if (fields.length > 0) {
        children.push({
            type: 'blockquote',
            data: { hName: 'dl', hProperties: { className: ['infobox-fields'] } },
            children: fields.map((field) => ({
                type: 'blockquote',
                data: { hName: 'div', hProperties: { className: ['infobox-field'] } },
                children: [
                    element('dt', 'infobox-field-label', [text(field.label)]),
                    element('dd', 'infobox-field-value', field.value),
                ],
            })),
        });
    }

    return {
        type: 'blockquote',
        data: { hName: 'aside', hProperties: { className: ['infobox'] } },
        children,
    };
}
