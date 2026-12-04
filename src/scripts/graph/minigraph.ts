/**
 * @scripts/graph/minigraph.ts
 * ミニグラフを表示するスクリプト
 */
import * as d3 from 'd3';

interface Node {
    id: string;
    x?: number;
    y?: number;
    label: string;
    exists?: boolean;
}

const _graphDataCache = new Map<string, Promise<any>>();
