/**
 * @lib/directives/mdast.ts
 * 独自記法プラグインの共通部品（mdastノード生成・属性検証）
 * ※ astro.config.ts から読み込まれるため、エイリアス import 禁止
 */

/** mdast ノードの最小限の型（hName で任意タグとして描画させる） */
export type MdNode = {
    type: string;
    children?: MdNode[];
    value?: string;
    data?: Record<string, unknown>;
    [key: string]: unknown;
};


export function element(tag: string, className: string, children: MdNode[]): MdNode {
    return {
        type: 'paragraph',
        data: { hName: tag, hProperties: className ? { className: [className] } : {} },
        children,
    };
}

export function text(value: string): MdNode {
    return { type: 'text', value };
}

/** 属性を取らないディレクティブの未知属性をエラーにする */
export function assertNoAttributes(node: MdNode, notation: string): void {
    const attrs = (node.attributes ?? {}) as Record<string, unknown>;
    const keys = Object.keys(attrs);
    if (keys.length > 0) {
        throw new Error(`[directives] ${notation} does not take attributes: "${keys[0]}"`);
    }
}

export function hasDirectiveLabel(node: MdNode): boolean {
    return (node.children ?? []).some(
        (child) =>
            child.type === 'paragraph' &&
            (child.data as { directiveLabel?: boolean })?.directiveLabel
    );
}
