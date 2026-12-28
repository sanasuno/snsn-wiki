import assert from 'node:assert/strict';
import { describe, it } from 'node:test';
import { parseKeys } from '@lib/kbd';

describe('parseKeys', () => {
    it('+ 区切りで分解し、前後の空白を無視する', () => {
        assert.deepEqual(parseKeys('Ctrl+Shift+P'), ['Ctrl', 'Shift', 'P']);
        assert.deepEqual(parseKeys('Ctrl + Shift + P'), ['Ctrl', 'Shift', 'P']);
        assert.deepEqual(parseKeys('Enter'), ['Enter']);
    });

    it('++ はキー名中のリテラルな + になる', () => {
        assert.deepEqual(parseKeys('Ctrl++'), ['Ctrl+']);
        assert.deepEqual(parseKeys('++'), ['+']);
    });

    it('+ キー自体は単独、または Ctrl+ ++ と書く', () => {
        assert.deepEqual(parseKeys('+'), ['+']);
        assert.deepEqual(parseKeys('Ctrl+ ++'), ['Ctrl', '+']);
    });

    it('空文字列は空配列になる', () => {
        assert.deepEqual(parseKeys(''), []);
        assert.deepEqual(parseKeys('  '), []);
    });
});
