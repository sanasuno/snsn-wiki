/**
 * @lib/search/text.ts
 * Markdownから検索用プレーンテキストを取り出す処理
 * コードブロックの中身は取り除かず、code として分けて保持する。
 */

interface FenceBlock {
    /** 開始フェンス行の先頭位置 */
    start: number;
    /** 終了フェンス行の末尾位置（改行は含めない。閉じていない場合は末尾まで） */
    end: number;
    /** フェンスの中身（開始・終了フェンス行は含めない） */
    content: string;
}

/**
 * マークダウン中のコードフェンスブロックを行単位で探す関数
 * CommonMark に合わせ、終了フェンスは開始フェンスと同じ文字で
 * 開始以上に長ければ閉じ、短いフェンスや別文字のフェンスでは閉じない。
 * バッククォートフェンスの情報文字列にバッククォートを含む行は
 * フェンス開始とみなさない。閉じていないフェンスは末尾までを中身とする。
 * @param md マークダウンテキスト
 * @returns フェンスブロックの配列
 */
function findFenceBlocks(md: string): FenceBlock[] {
    const blocks: FenceBlock[] = [];
    const lines = md.split('\n');
    let offset = 0;
    let open: { char: string; length: number; start: number; contentStart: number } | null = null;
    for (const line of lines) {
        const lineStart = offset;
        offset += line.length + 1;
        const trimmed = line.replace(/\r$/, '');
        if (!open) {
            const m = trimmed.match(/^[ \t]{0,3}(`{3,}|~{3,})(.*)$/);
            if (m && !(m[1][0] === '`' && m[2].includes('`'))) {
                open = { char: m[1][0], length: m[1].length, start: lineStart, contentStart: offset };
            }
        } else {
            const m = trimmed.match(/^[ \t]{0,3}(`{3,}|~{3,})[ \t]*$/);
            if (m && m[1][0] === open.char && m[1].length >= open.length) {
                blocks.push({
                    start: open.start,
                    end: lineStart + line.length,
                    content: md.slice(open.contentStart, lineStart),
                });
                open = null;
            }
        }
    }
    if (open) {
        blocks.push({ start: open.start, end: md.length, content: md.slice(open.contentStart) });
    }
    return blocks;
}

/**
 * マークダウン中のコードブロックの中身を取り出す関数
 * フェンス（``` / ~~~）と言語名は含めず、中身の文字はそのまま残す。
 * 検索インデックス用に空白（改行・字下げ）は1つに畳む。
 * @param md マークダウンテキスト
 * @returns コードブロックの中身を連結したテキスト（無ければ空文字列）
 */
export function extractCodeText(md: string | undefined): string {
    if (!md) {
        return '';
    }
    return findFenceBlocks(md)
        .map((block) => block.content)
        .join('\n')
        .replace(/\s+/g, ' ')
        .trim();
}

/**
 * マークダウンテキストを本文プレーンテキストに変換する関数
 * コードブロックは body からは外すが、extractCodeText() で別途
 * 検索対象に保持する（文字を取り除くわけではない）。
 * インラインコードは中身を残し、画像は alt テキストを残し、HTMLタグは除去し、
 * リンクと wikilink は表示ラベル、自動リンクは URL・メールアドレス自体を残す。
 * @param md マークダウンテキスト
 * @returns テキスト
 */
/**
 * 独自記法（ディレクティブ）の構造部分だけを取り除く関数
 * `:::infobox{src="…"}` のような記法名・属性は検索対象にせず、ラベルと
 * 本文は残す（属性値での誤ヒットとスニペットへの記法混入を防ぐ）。
 * コードブロック・インラインコードの中身は対象外（呼び出し側で退避済み）。
 * 未知のインラインディレクティブは描画でも元の文字列として残るため、
 * ここでも残す（既知の記法名だけを構造として扱う）。
 * @param text コード退避済みの本文
 * @returns 記法の構造部分を取り除いたテキスト
 */
export function stripDirectiveSyntax(text: string): string {
    return text
        // コンテナ／葉形式の行: :::infobox[タイトル]{src="…"} / :::tab[ラベル] / ::include{slug="…"}
        // ラベル（タイトル・タブ名）は残し、記法名と属性は落とす
        .replace(
            /^[ \t]{0,3}:{2,}(?:infobox|tabs|tab|columns|col|include|navbox|datatable)(?:\[([^\]]*)\])?(?:\{[^}]*\})?[ \t]*$/gm,
            '$1',
        )
        // 閉じ行 ::: / ::::
        .replace(/^[ \t]{0,3}:{3,}[ \t]*$/gm, '')
        // インライン形式: :kbd[Ctrl+P] / :color[炎]{keyword="fire"} / :ps[×]
        // ラベルだけ残し、記法名と属性は落とす
        .replace(/:(?:kbd|color|ps|xb|ns|ruby)\[([^\]]*)\](?:\{[^}]*\})?/g, '$1');
}

export function mdToText(md: string | undefined): string {
    if (!md) {
        return '';
    }
    const inlineCode: string[] = [];
    // コードブロックを body から外す（code 側に保持）
    let withoutCode = '';
    let cursor = 0;
    for (const block of findFenceBlocks(md)) {
        withoutCode += md.slice(cursor, block.start);
        cursor = block.end;
    }
    withoutCode += md.slice(cursor);
    // インラインコードを退避してから記法の構造部分を除去する
    // （コード中の :kbd[…] 等の引用は文字として残す）
    const withoutDirectives = stripDirectiveSyntax(
        withoutCode.replace(/`([^`]+)`/g, (_, code: string) => `\uE000${inlineCode.push(code) - 1}\uE001`),
    );
    return withoutDirectives
        .replace(/\[\[([^\]|#]+)#[^\]|]*\|([^\]]+)\]\]/g, '$2') // アンカー付き表示ラベルを残す
        .replace(/\[\[([^\]|#]+)#[^\]|]*\]\]/g, '$1') // アンカー付きページ名を残す
        .replace(/\[\[([^\]|]+)\|([^\]]+)\]\]/g, '$2') // 表示ラベルを残す
        .replace(/\[\[([^\]]+)\]\]/g, '$1') // ページ名を残す
        .replace(/!\[([^\]]*)\]\([^)]*\)/g, '$1') // マークダウンの画像埋め込み (![alt](url)) は alt テキストを残す
        .replace(/\[([^\]]+)\]\([^)]*\)/g, '$1') // マークダウンの通常のハイパーリンク ([label](url)) を label ($1) に変換してURLテキストを除去
        .replace(/<((?:https?|ftp):\/\/[^<>\s]+|[A-Za-z0-9._%+-]+@[A-Za-z0-9.-]+\.[A-Za-z]{2,})>/g, '$1') // 自動リンク (<https://…> / <user@example.com>) は中身を残す
        .replace(/<\/?[A-Za-z][^<>]*>/g, '') // HTMLタグ (<script>や<div>など) を丸ごと除去
        .replace(/^#{1,6}\s+/gm, '') // 行頭の見出し記号 (#) とそれに続く空白を除去
        .replace(/(\*{1,2})([^*_]+)(\1)/g, '$2') // 太字・斜体 (* や **) を除去して中身のテキスト ($2) を残す
        .replace(/(?<![\p{L}\p{N}_])(_{1,2})([^_]+)\1(?![\p{L}\p{N}_])/gu, '$2') // 強調記号 (_ や __) を除去して中身のテキスト ($2) を残す
        .replace(/^[-*_]{3,}\s*$/gm, '') // 3つ以上のハイフン・アスタリスクによる水平線を除去
        .replace(/^[\s]*[-*+]\s+/gm, '') // リスト（箇条書き）の行頭記号 (- または * または +) を除去
        .replace(/^[\s]*\d+\.\s+/gm, '') // 連番リストの行頭番号 (1. など) を除去
        .replace(/\n{3,}/g, '\n\n') // 3つ以上の連続する改行を2つの改行に圧縮して余分な空白行を削除
        .replace(/\uE000(\d+)\uE001/g, (_, i: string) => inlineCode[Number(i)]) // インラインコードを復元
        .trim();
}

