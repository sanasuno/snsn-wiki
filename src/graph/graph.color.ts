/**
 * @graph/graph.color.ts
 * グラフカラー設定
 */

export function getGraphColor(isDark: boolean) {
    return {
        node: isDark ? '#4f46e5' : '#6366f1',
        nodeCurrent: isDark ? '#f59e0b' : '#f97316',
        nodeNeighbor: isDark ? '#10b981' : '#059669',
        nodeMissing: isDark ? '#ef4444' : '#dc2626',
        nodeStroke: isDark ? '#0f0f1a' : '#ffffff',
        nodeStrokeMissing: isDark ? '#4b5563' : '#d1d5db',
        link: isDark ? '#6b7280' : '#9ca3af',
        linkHighlight: isDark ? '#f59e0b' : '#f97316',
        text: isDark ? '#ffffff' : '#000000',
        textMuted: isDark ? '#9ca3af' : '#6b7280',
    }
}