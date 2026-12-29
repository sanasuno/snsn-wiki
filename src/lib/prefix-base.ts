/**
 * @lib/prefix-base.ts
 * 本文中のルート相対 URL に base を補う Sätteri hast プラグイン
 * ※ astro.config.ts から読み込まれるため、エイリアス import 禁止
 */
import type { HastPluginDefinition } from 'satteri';
import { normalizeBase } from './url';

export function prefixBase(base: string | undefined): HastPluginDefinition {
    const b = normalizeBase(base);
    return {
        name: 'prefix-base',
        element: {
            filter: ['a', 'img'],
            visit(node, ctx) {
                const key = node.tagName === 'a' ? 'href' : 'src';
                const url = node.properties?.[key];
                if (!b || typeof url !== 'string') return;
                // 相対・外部・プロトコル相対・付与済みはそのまま
                if (!url.startsWith('/') || url.startsWith('//') || url === b || url.startsWith(`${b}/`)) return;
                ctx.setField(node, 'properties', { ...node.properties, [key]: `${b}${url}` });
            },
        },
    };
}
