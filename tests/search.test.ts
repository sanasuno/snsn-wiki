import assert from 'node:assert/strict';
import { describe, it } from 'node:test';
import {
    isSearchEntry,
    parseSearchIndex,
    tokenizeQuery,
    type SearchEntry,
} from '@lib/search/entry';
import {
    extractEntrySnippet,
    extractSnippet,
    highlightMatches,
    splitMatches,
} from '@lib/search/highlight';
import { extractCodeText, mdToText, stripDirectiveSyntax } from '@lib/search/text';
import { toSearchEntry } from '@lib/search/entry-build';
import { searchEntries } from '@lib/search/query';
import { getPageNumbers, paginate } from '@lib/pagination';

const entry = (partial: Partial<SearchEntry>): SearchEntry => ({
    id: 'a',
    locale: 'ja',
    isSubpage: false,
    title: '題名',
    body: '本文です',
    tags: [],
    ...partial,
});

describe('tokenizeQuery', () => {
    it('空白（全角含む）で分割し小文字化する', () => {
        assert.deepEqual(tokenizeQuery(' Foo　Bar  baz '), ['foo', 'bar', 'baz']);
        assert.deepEqual(tokenizeQuery('   '), []);
    });
});

describe('searchEntries', () => {
    const index = [
        entry({ id: 'title-hit', title: '検索の仕組み', body: '関係ない本文' }),
        entry({ id: 'tag-hit', title: '別の頁', body: '関係ない本文', tags: ['検索'] }),
        entry({ id: 'body-hit', title: '別の頁2', body: 'ここに検索が出てくる' }),
        entry({ id: 'no-hit', title: '無関係', body: '何もない' }),
    ];

    it('タイトル > タグ > 本文の順に並ぶ', () => {
        assert.deepEqual(
            searchEntries(index, '検索').map((e) => e.id),
            ['title-hit', 'tag-hit', 'body-hit'],
        );
    });

    it('複数語は AND 条件になる', () => {
        const idx = [
            entry({ id: 'both', title: '検索と索引' }),
            entry({ id: 'one', title: '検索だけ' }),
        ];
        assert.deepEqual(searchEntries(idx, '検索 索引').map((e) => e.id), ['both']);
    });

    it('大文字小文字と全角半角を区別しない', () => {
        const idx = [entry({ id: 'x', title: 'Astro 入門' })];
        assert.equal(searchEntries(idx, 'ＡＳＴＲＯ').length, 1);
    });

    it('空クエリと空インデックスは空配列', () => {
        assert.deepEqual(searchEntries(index, ''), []);
        assert.deepEqual(searchEntries([], '検索'), []);
    });

    it('maxResults で件数を制限する', () => {
        assert.equal(searchEntries(index, '検索', 2).length, 2);
    });

    it('コードブロックの中身でもヒットする', () => {
        const idx = [
            entry({ id: 'code-hit', body: '本文だけ', code: 'const answer = computeAnswer();' }),
            entry({ id: 'no-hit', body: '本文だけ' }),
        ];
        assert.deepEqual(
            searchEntries(idx, 'const').map((e) => e.id),
            ['code-hit'],
        );
        assert.deepEqual(
            searchEntries(idx, 'computeanswer').map((e) => e.id),
            ['code-hit'],
        );
    });

    it('本文とコードにまたがる複数語も AND でヒットする', () => {
        const idx = [entry({ id: 'both', body: '検索の説明', code: 'const x = 1;' })];
        assert.equal(searchEntries(idx, '検索 const').length, 1);
        assert.equal(searchEntries(idx, '検索 missing').length, 0);
    });

    it('aliases はタイトルと同じ重みでヒットする', () => {
    const idx = [
        entry({ id: 'body', title: '別', body: 'keys.ts を参照' }),
        entry({ id: 'alias', title: '翻訳キー', aliases: ['keys.ts'], body: '' }),
    ];
    assert.deepEqual(searchEntries(idx, 'keys.ts').map((e) => e.id), ['alias', 'body']);
});
});

describe('mdToText / extractCodeText', () => {
    it('コードブロックは body から外し、インラインコードは中身を残す', () => {
        const text = mdToText('本文\n```ts\nconst secret = 1;\n```\n`inline` の後');
        assert.ok(!text.includes('secret'));
        assert.ok(text.includes('inline'));
        assert.ok(text.includes('本文'));
    });

    it('コードブロックの中身を取り除かずに取り出す（言語名は含めない）', () => {
        const code = extractCodeText('本文\n```ts\nconst secret = 1;\nfunction run() {}\n```\n後');
        assert.equal(code, 'const secret = 1; function run() {}');
        assert.ok(!code.includes('ts'));
    });

    it('~~~ フェンスと閉じていないフェンスも中身を残す', () => {
        assert.equal(extractCodeText('~~~js\nlet a = 1;\n~~~'), 'let a = 1;');
        assert.equal(extractCodeText('```\nconst tail = 2;'), 'const tail = 2;');
        assert.equal(extractCodeText('コードなし'), '');
        assert.equal(extractCodeText(undefined), '');
    });

    it('リンクと wikilink は表示ラベルだけ残す', () => {
        assert.equal(mdToText('[[ページ名|表示]] と [ラベル](https://example.com)'), '表示 と ラベル');
    });

    it('開始より長い終了フェンスでも閉じ、短いフェンスや別文字では閉じない', () => {
        assert.equal(extractCodeText('```ts\nconst a = 1;\n````\n後'), 'const a = 1;');
        assert.equal(mdToText('前\n```ts\nconst a = 1;\n````\n後'), '前\n\n後');
        // 開始4つに対して3つでは閉じず、その行もコードの中身になる
        assert.equal(extractCodeText('````\n```\ninner\n````'), '``` inner');
        // ~~~ の中では ``` では閉じない
        assert.equal(extractCodeText('~~~\n```\ninner\n~~~'), '``` inner');
    });

    it('画像の alt テキストと自動リンクの中身を残す', () => {
        assert.equal(mdToText('![図の説明](/img/a.png) と ![](b.png)'), '図の説明 と');
        assert.equal(
            mdToText('<https://example.com/path> と <user@example.com> と <span>本文</span>'),
            'https://example.com/path と user@example.com と 本文',
        );
    });

    it('見出し・強調記号を除去する', () => {
        assert.equal(mdToText('# 見出し\n**太字**'), '見出し\n太字');
    });
});

describe('splitMatches / highlightMatches / extractSnippet', () => {
    it('複数語の一致部分を分割する', () => {
        assert.deepEqual(splitMatches('検索と索引', '検索 索引'), [
            { text: '検索', match: true },
            { text: 'と', match: false },
            { text: '索引', match: true },
        ]);
    });

    it('全角英字を半角クエリでハイライトする（NFKC 追随）', () => {
        assert.deepEqual(splitMatches('ＡＢＣです', 'abc'), [
            { text: 'ＡＢＣ', match: true },
            { text: 'です', match: false },
        ]);
        assert.equal(highlightMatches('ＡＢＣです', 'abc'), '<mark>ＡＢＣ</mark>です');
    });

    it('合字・半角カナ・結合文字も正規化後の一致でハイライトする', () => {
        assert.deepEqual(splitMatches('ﬁle', 'fi'), [
            { text: 'ﬁ', match: true },
            { text: 'le', match: false },
        ]);
        assert.deepEqual(splitMatches('ｶﾞｷﾞ', 'ガ'), [
            { text: 'ｶﾞ', match: true },
            { text: 'ｷﾞ', match: false },
        ]);
        assert.deepEqual(splitMatches('か\u3099く', 'が'), [
            { text: 'か\u3099', match: true },
            { text: 'く', match: false },
        ]);
    });

    it('正規化で一致する箇所からスニペットを取る', () => {
        const text = `${'あ'.repeat(50)}ＡＢＣ${'い'.repeat(50)}`;
        const snippet = extractSnippet(text, 'abc', 10);
        assert.ok(snippet.startsWith('…'));
        assert.ok(snippet.includes('ＡＢＣ'));
        assert.ok(snippet.endsWith('…'));
    });

    it('スニペットの切り取りでサロゲートペアを割らない', () => {
        const text = `あ${'😀'.repeat(20)}検索${'😀'.repeat(20)}`;
        const snippet = extractSnippet(text, '検索', 11);
        assert.ok(snippet.includes('検索'));
        // 孤立サロゲートが無いこと
        assert.ok(!/[\uD800-\uDBFF](?![\uDC00-\uDFFF])|(?<![\uD800-\uDBFF])[\uDC00-\uDFFF]/.test(snippet));
        // 一致なしの先頭切り取りでも割らない
        const head = extractSnippet('😀'.repeat(30), '無い語', 5);
        assert.ok(!/[\uD800-\uDBFF](?![\uDC00-\uDFFF])|(?<![\uD800-\uDBFF])[\uDC00-\uDFFF]/.test(head));
    });

    it('HTML をエスケープしてから mark で囲む', () => {
        assert.equal(highlightMatches('<検索>', '検索'), '&lt;<mark>検索</mark>&gt;');
    });

    it('最初に見つかった語の周辺を切り取る', () => {
        const text = `${'あ'.repeat(50)}検索${'い'.repeat(50)}`;
        const snippet = extractSnippet(text, '検索', 10);
        assert.ok(snippet.startsWith('…'));
        assert.ok(snippet.includes('検索'));
        assert.ok(snippet.endsWith('…'));
    });

    it('本文の深い位置（300字より後ろ）の語でもヒットし、スニペットを取る', () => {
        const e = entry({ id: 'deep', body: `${'あ'.repeat(1000)}深部の語${'い'.repeat(1000)}` });
        assert.equal(searchEntries([e], '深部の語').length, 1);
        assert.ok(extractEntrySnippet(e, '深部の語', 10).includes('深部の語'));
    });

    it('コードにしか一致が無ければコードからスニペットを取る', () => {
        const e = entry({ body: '関係ない本文', code: 'const answer = computeAnswer();' });
        assert.ok(extractEntrySnippet(e, 'computeAnswer', 10).includes('computeAnswer'));
        const both = entry({ body: '検索の本文', code: 'const search = 1;' });
        assert.ok(extractEntrySnippet(both, '検索', 10).includes('検索の本文'));
    });
});

describe('isSearchEntry / parseSearchIndex', () => {
    it('DTO の形を検証する', () => {
        assert.equal(isSearchEntry(entry({ date: '2026-12-16' })), true);
        assert.equal(isSearchEntry(entry({ code: 'const x = 1;' })), true);
        assert.equal(isSearchEntry(entry({ code: 42 as unknown as string })), false);
        assert.equal(isSearchEntry(entry({ locale: 'xx' as SearchEntry['locale'] })), false);
        assert.equal(isSearchEntry({ page: {}, body: 'x' }), false);
        assert.equal(isSearchEntry(null), false);
    });

    it('不正な要素を取り除く', () => {
        assert.equal(parseSearchIndex([entry({}), { bad: true }, 'x']).length, 1);
        assert.deepEqual(parseSearchIndex({ not: 'array' }), []);
    });
});

describe('paginate / getPageNumbers', () => {
    it('指定ページを切り出し、範囲外は補正する', () => {
        const items = Array.from({ length: 120 }, (_, i) => i);
        const last = paginate(items, 99, 50);
        assert.equal(last.page, 3);
        assert.equal(last.totalPages, 3);
        assert.deepEqual([last.start, last.end], [101, 120]);
        assert.equal(paginate(items, 0, 50).page, 1);
        assert.deepEqual(paginate([], 1, 50), { items: [], page: 1, totalPages: 1, start: 0, end: 0 });
    });

    it('離れた番号は省略する', () => {
        assert.deepEqual(getPageNumbers(1, 1), [1]);
        assert.deepEqual(getPageNumbers(5, 10), [1, null, 4, 5, 6, null, 10]);
        assert.deepEqual(getPageNumbers(4, 10), [1, 2, 3, 4, 5, null, 10]);
    });
});

describe('stripDirectiveSyntax / mdToText（独自記法）', () => {
    it('コンテナ記法は記法名・属性を落とし、ラベルと本文を残す', () => {
        const md = [
            ':::infobox[キャラ名]{src="characters" id="1"}',
            '- HP: 10',
            '本文です。',
            ':::',
        ].join('\n');
        const text = mdToText(md);
        assert.ok(text.includes('キャラ名'));
        assert.ok(text.includes('HP: 10'));
        assert.ok(text.includes('本文です。'));
        assert.ok(!text.includes('infobox'));
        assert.ok(!text.includes('characters'));
    });

    it('タブ・カラム・include の構造部分を落とす', () => {
        const md = [
            '::::tabs',
            ':::tab[概要]',
            'タブ本文',
            ':::',
            '::::',
            '::::columns{cols=2}',
            ':::col',
            '左カラム',
            ':::',
            '::::',
            '::include{slug="guide/writing"}',
        ].join('\n');
        const text = mdToText(md);
        assert.ok(text.includes('概要'));
        assert.ok(text.includes('タブ本文'));
        assert.ok(text.includes('左カラム'));
        assert.ok(!text.includes('tabs'));
        assert.ok(!text.includes('columns'));
        assert.ok(!text.includes('guide/writing'));
        assert.ok(!text.includes(':::'));
    });

    it('インライン記法はラベルだけ残す', () => {
        const text = mdToText('保存は :kbd[Ctrl+Shift+P]、:color[炎属性]{keyword="fire"}、:ps[×] です');
        assert.equal(text, '保存は Ctrl+Shift+P、炎属性、× です');
    });

    it('コードブロック・インラインコード内の記法引用は残す', () => {
        const md = '例: `:kbd[Ctrl+P]`\n```md\n:::infobox{src="characters"}\n```';
        assert.ok(mdToText(md).includes(':kbd[Ctrl+P]'));
        assert.ok(extractCodeText(md).includes(':::infobox{src="characters"}'));
    });

    it('未知のインラインディレクティブと通常の文章は残す', () => {
        assert.equal(stripDirectiveSyntax('node:test の :foo[bar]{baz=1}'), 'node:test の :foo[bar]{baz=1}');
        assert.equal(mdToText('時刻は 12:30 です'), '時刻は 12:30 です');
    });
});

describe('toSearchEntry（検索インデックスDTO）', () => {
    const page = {
        id: 'ja/guide/writing',
        body: ':::infobox[題]{src="characters"}\n本文です。\n:::\n```ts\nconst x = 1;\n```',
        data: {
            title: '記事の書き方',
            aliases: ['書き方'],
            tags: ['ガイド'],
            isSubpage: false,
            date: new Date('2026-12-28T00:00:00Z'),
            updated: undefined,
        },
    };

    it('記法の構造部分を含まない body と、コードを保持した code を作る', () => {
        const entry = toSearchEntry(page, page.id);
        assert.equal(entry.locale, 'ja');
        assert.equal(entry.category, 'guide');
        assert.deepEqual(entry.aliases, ['書き方']);
        assert.ok(entry.body.includes('本文です。'));
        assert.ok(!entry.body.includes('characters'));
        assert.equal(entry.code, 'const x = 1;');
        assert.equal(entry.date, '2026-12-28');
        assert.equal(entry.updated, undefined);
    });

    it('本文・コードに文字数上限がない（全文検索）', () => {
        const longBody = 'あ'.repeat(30000) + '末尾の語';
        const longCode = 'x'.repeat(12000) + 'codeEnd';
        const entry = toSearchEntry(
            { ...page, body: longBody + '\n```\n' + longCode + '\n```' },
            page.id,
        );
        assert.ok(entry.body.includes('末尾の語'));
        assert.ok(entry.code?.includes('codeEnd'));
    });

    it('alias・コードが無ければ省略する', () => {
        const entry = toSearchEntry(
            { ...page, body: '本文だけ', data: { ...page.data, aliases: [] } },
            page.id,
        );
        assert.equal(entry.aliases, undefined);
        assert.equal(entry.code, undefined);
        assert.equal(entry.body, '本文だけ');
    });
});
