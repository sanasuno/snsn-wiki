/**
 * @graph/graph.types.ts
 * グラフデータ型定義
 */

export interface GraphNode {
    id: string; // ロケール無しの正規化スラッグ（トップは ''）
    url: string;
    label: string;
    tags: string[];
    category: string;
    linkCount: number; // 被リンク数
}

export interface GraphLink {
    source: string;
    target: string;
}

export interface GraphData {
    nodes: GraphNode[];
    links: GraphLink[];
}