/**
 * @graph/neighborhood.ts
 * 近傍（現在ページと隣接ページ）抽出。API側で使う純関数。
 */
import type { GraphData } from '@graph/types';

/** 現在のページと隣接ページだけの部分グラフを作る関数 */
export function getNeighborhood(data: GraphData, slug: string): GraphData {
    const ids = new Set([slug]);
    for (const { source, target } of data.links) {
        if (source === slug) ids.add(target);
        if (target === slug) ids.add(source);
    }
    return {
        nodes: data.nodes.filter((n) => ids.has(n.id)),
        links: data.links.filter((l) => ids.has(l.source) && ids.has(l.target)),
    };
}
