// node --test 用ローダ登録。エイリアス解決は hooks.mjs が行う。
import { register } from 'node:module';

register('./hooks.mjs', import.meta.url);
