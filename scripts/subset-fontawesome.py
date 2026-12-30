#!/usr/bin/env python3
"""Font Awesome サブセット生成スクリプト（snsn-wiki 向け）

やること:
  1. src/ 以下を走査して実際に使われている fa-* アイコン（fas/far）と
     ユーティリティクラス（fa-fw / fa-spin 等）を収集する
  2. fontawesome.css + solid.css + regular.css から、使用アイコン・使用
     ユーティリティ・ベースルール・必要な @keyframes だけを残した CSS を生成する
  3. pyftsubset で woff2 フォントを使用グリフだけに絞る
  4. 生成物の cmap を検証し、サイズを報告する

使い方:
  python3 subset-fontawesome.py <repo-root> <output-dir>
  リポジトリ内で生成物を直接更新する場合は、ルートで
  python3 scripts/subset-fontawesome.py . .

出力:
  <output-dir>/src/styles/fontawesome-subset.css
  <output-dir>/src/assets/fonts/fa-solid-900.subset.woff2
  <output-dir>/src/assets/fonts/fa-regular-400.subset.woff2

依存: fonttools, brotli（pip install fonttools brotli）
アイコンやユーティリティを追加したらこのスクリプトを再実行して生成物を差し替える。
"""

import gzip
import json
import re
import subprocess
import sys
from pathlib import Path

try:
    import brotli  # noqa: F401  (woff2 生成に必要)
    from fontTools.ttLib import TTFont
except ModuleNotFoundError:
    sys.exit(
        "fonttools が見つかりません。依存をインストールしてから再実行してください:\n"
        "  pip install fonttools brotli"
    )

ICON_USE_RE = re.compile(r"\b(fas|far|fa-solid|fa-regular)\s+(fa-[a-z0-9-]+)")
# classList.toggle('fa-xmark') や icon: 'fa-plus' のように、スタイル接頭辞なしで
# 単独で現れるアイコンクラス文字列（fas 要素への付け替え・テンプレート合成用）
STANDALONE_ICON_RE = re.compile(r"['\"](fa-[a-z0-9-]+)['\"]")
ICON_RULE_RE = re.compile(r"\.(fa-[a-z0-9-]+)\s*\{\s*--fa:\s*\"([^\"]*)\";?\s*\}")
CLASS_RE = re.compile(r"\.(fa-[a-z0-9-]+)")
SCAN_EXTS = {".astro", ".ts", ".tsx", ".js", ".mdx", ".md", ".html"}

BASE_CLASSES = {"fa", "fas", "far", "fab", "fa-solid", "fa-regular",
                "fa-brands", "fa-classic"}

# Font Awesome のユーティリティクラス（アイコン以外）。走査で見つかったものだけ残す。
UTILITY_CLASSES = [
    "fa-1x", "fa-2x", "fa-3x", "fa-4x", "fa-5x", "fa-6x", "fa-7x", "fa-8x",
    "fa-9x", "fa-10x", "fa-2xs", "fa-xs", "fa-sm", "fa-lg", "fa-xl", "fa-2xl",
    "fa-fw", "fa-width-auto", "fa-width-fixed", "fa-ul", "fa-li", "fa-border",
    "fa-pull-left", "fa-pull-right", "fa-inverse", "fa-stack", "fa-stack-1x",
    "fa-stack-2x", "fa-spin", "fa-spin-reverse", "fa-spin-pulse", "fa-pulse",
    "fa-beat", "fa-fade", "fa-beat-fade", "fa-bounce", "fa-flip", "fa-shake",
    "fa-rotate-90", "fa-rotate-180", "fa-rotate-270", "fa-flip-horizontal",
    "fa-flip-vertical", "fa-flip-both", "fa-sr-only", "fa-sr-only-focusable",
    "fa-wag", "fa-swing", "fa-buzz", "fa-jello", "fa-float",
]


def scan_sources(src_dir: Path):
    used = {"solid": set(), "regular": set()}
    utilities = set()
    util_re = re.compile(r"\b(" + "|".join(map(re.escape, UTILITY_CLASSES)) + r")\b")
    for path in src_dir.rglob("*"):
        if path.suffix not in SCAN_EXTS or not path.is_file():
            continue
        text = path.read_text(encoding="utf-8", errors="ignore")
        for style, name in ICON_USE_RE.findall(text):
            key = "solid" if style in ("fas", "fa-solid") else "regular"
            used[key].add(name)
        for name in STANDALONE_ICON_RE.findall(text):
            if name not in UTILITY_CLASSES and name not in BASE_CLASSES:
                used["solid"].add(name)
        utilities.update(util_re.findall(text))
    return used, utilities


def codepoint_of(value: str):
    """--fa の値（"\\f015" / "\\30 " / "\\$" / "Z"）からコードポイントを得る。"""
    if value.startswith("\\"):
        rest = value[1:].strip()
        if re.fullmatch(r"[0-9a-fA-F]+", rest):
            return int(rest, 16)
        return ord(rest[0]) if rest else None
    return ord(value[0]) if value else None


def parse_icon_codepoints(css_text: str):
    result = {}
    for name, value in ICON_RULE_RE.findall(css_text):
        cp = codepoint_of(value)
        if cp is not None:
            result[name] = cp
    return result


# ---------- 最小 CSS パーサ（トップレベル項目への分割） ----------

def split_css_items(css: str):
    """CSS を (prelude, body or None, raw) のトップレベル項目列に分割する。"""
    items = []
    i, n = 0, len(css)
    while i < n:
        # 空白を読み飛ばす
        while i < n and css[i].isspace():
            i += 1
        if i >= n:
            break
        # コメント
        if css.startswith("/*", i):
            end = css.find("*/", i)
            end = n if end == -1 else end + 2
            items.append(("comment", "", css[i:end]))
            i = end
            continue
        # prelude を '{' または ';' まで読む（文字列と括弧を考慮）
        start = i
        depth_paren = 0
        in_str = None
        while i < n:
            c = css[i]
            if in_str:
                if c == "\\":
                    i += 1
                elif c == in_str:
                    in_str = None
            elif c in "\"'":
                in_str = c
            elif c == "(":
                depth_paren += 1
            elif c == ")":
                depth_paren -= 1
            elif depth_paren == 0 and c in "{;":
                break
            i += 1
        prelude = css[start:i].strip()
        if i < n and css[i] == ";":
            items.append((prelude, None, css[start:i + 1]))
            i += 1
            continue
        # body を対応する '}' まで読む
        depth = 0
        in_str = None
        body_start = i
        while i < n:
            c = css[i]
            if in_str:
                if c == "\\":
                    i += 1
                elif c == in_str:
                    in_str = None
            elif c in "\"'":
                in_str = c
            elif c == "{":
                depth += 1
            elif c == "}":
                depth -= 1
                if depth == 0:
                    i += 1
                    break
            i += 1
        items.append((prelude, css[body_start + 1:i - 1], css[start:i]))
    return items


def selector_needed(selector: str, keep_classes: set) -> bool:
    sel = selector.strip()
    if sel in (":root", ":host") or sel.startswith(":root") or sel.startswith(":host"):
        return True
    if "::before" in sel and ":is(" in sel:
        return True  # ベースの content ルール
    classes = set(CLASS_RE.findall(sel))
    if not classes:
        return True  # .fa- を含まないセレクタは保持
    return bool(classes & keep_classes)


def split_selectors(prelude: str):
    parts, depth, cur = [], 0, ""
    for c in prelude:
        if c == "(":
            depth += 1
        elif c == ")":
            depth -= 1
        if c == "," and depth == 0:
            parts.append(cur)
            cur = ""
        else:
            cur += c
    if cur.strip():
        parts.append(cur)
    return parts


def filter_items(items, keep_classes: set, kept_text_parts: list, keyframes: list):
    out = []
    for prelude, body, raw in items:
        if prelude == "comment":
            if "Font Awesome" in raw and "License" in raw:
                out.append(raw)
            continue
        if body is None:
            out.append(raw)  # @charset 等
            continue
        low = prelude.lower()
        if low.startswith("@font-face"):
            out.append(raw)
            kept_text_parts.append(raw)
        elif low.startswith("@keyframes"):
            name = prelude.split(None, 1)[1].strip()
            keyframes.append((name, raw))
        elif low.startswith(("@media", "@supports", "@layer")):
            inner = filter_items(split_css_items(body), keep_classes,
                                 kept_text_parts, keyframes)
            if inner:
                out.append(f"{prelude} {{\n" + "\n".join(inner) + "\n}")
        elif low.startswith("@"):
            out.append(raw)
            kept_text_parts.append(raw)
        else:
            selectors = split_selectors(prelude)
            needed = [s.strip() for s in selectors
                      if selector_needed(s, keep_classes)]
            if needed:
                rebuilt = ", ".join(needed) + " {" + body + "}"
                out.append(rebuilt)
                kept_text_parts.append(rebuilt)
    return out


def filter_css(css: str, keep_classes: set) -> str:
    kept_text_parts, keyframes = [], []
    out = filter_items(split_css_items(css), keep_classes, kept_text_parts, keyframes)
    kept_text = "\n".join(kept_text_parts)
    for name, raw in keyframes:
        if re.search(r"(?<![a-z0-9-])" + re.escape(name) + r"(?![a-z0-9-])", kept_text):
            out.append(raw)
    return "\n\n".join(out) + "\n"


# ---------- フォント ----------

def subset_font(src: Path, codepoints, dst: Path):
    unicodes = ",".join(f"U+{cp:04X}" for cp in sorted(codepoints))
    subprocess.run(
        [sys.executable, "-m", "fontTools.subset", str(src),
         f"--unicodes={unicodes}", "--flavor=woff2", f"--output-file={dst}"],
        check=True,
    )


def verify_font(path: Path, expected_codepoints):
    font = TTFont(path)
    cmap = font.getBestCmap()
    missing = [cp for cp in expected_codepoints if cp not in cmap]
    return len(cmap), missing


def gz_size(data: bytes) -> int:
    return len(gzip.compress(data, compresslevel=9))


def main():
    repo = Path(sys.argv[1]).resolve()
    out = Path(sys.argv[2]).resolve()
    fa_pkg = repo / "node_modules/@fortawesome/fontawesome-free"
    fa_version = json.loads((fa_pkg / "package.json").read_text(encoding="utf-8"))["version"]
    css_dir = fa_pkg / "css"
    fonts_dir = fa_pkg / "webfonts"

    used, utilities = scan_sources(repo / "src")
    all_names = used["solid"] | used["regular"]
    print(f"使用アイコン: solid {len(used['solid'])} / regular {len(used['regular'])}"
          f"（{len(all_names)} 種）")
    print(f"使用ユーティリティ: {sorted(utilities)}")

    fa_css = (css_dir / "fontawesome.css").read_text(encoding="utf-8")
    codepoints = parse_icon_codepoints(fa_css)
    missing = sorted(n for n in all_names if n not in codepoints)
    if missing:
        print(f"エラー: CSS にルールが見つからないアイコン: {missing}", file=sys.stderr)
        print("アイコン名のタイプミスか、Font Awesome の改名を確認してください。", file=sys.stderr)
        sys.exit(1)

    combined_src = (
        fa_css
        + "\n" + (css_dir / "solid.css").read_text(encoding="utf-8").replace(
            'url("../webfonts/fa-solid-900.woff2")',
            'url("../assets/fonts/fa-solid-900.subset.woff2")')
        + "\n" + (css_dir / "regular.css").read_text(encoding="utf-8").replace(
            'url("../webfonts/fa-regular-400.woff2")',
            'url("../assets/fonts/fa-regular-400.subset.woff2")')
    )
    keep_classes = BASE_CLASSES | all_names | utilities
    filtered = filter_css(combined_src, keep_classes)
    combined = (
        "/* Font Awesome Free subset (generated by subset-fontawesome.py)\n"
        f" * Icons: {', '.join(sorted(all_names))}\n"
        f" * Utilities: {', '.join(sorted(utilities))}\n"
        f" * Source: @fortawesome/fontawesome-free {fa_version} (Icons: CC BY 4.0, Fonts: SIL OFL 1.1)\n"
        " */\n" + filtered
    )
    css_out = out / "src/styles/fontawesome-subset.css"
    css_out.parent.mkdir(parents=True, exist_ok=True)
    css_out.write_text(combined, encoding="utf-8")

    fonts_out_dir = out / "src/assets/fonts"
    fonts_out_dir.mkdir(parents=True, exist_ok=True)
    results = {}
    for style, weight in (("solid", "900"), ("regular", "400")):
        cps = sorted({codepoints[n] for n in used[style] if n in codepoints})
        src = fonts_dir / f"fa-{style}-{weight}.woff2"
        dst = fonts_out_dir / f"fa-{style}-{weight}.subset.woff2"
        subset_font(src, cps, dst)
        glyph_count, missing_cps = verify_font(dst, cps)
        if missing_cps:
            print(f"エラー: {style} フォントに欠けたグリフ: {missing_cps}", file=sys.stderr)
            sys.exit(1)
        results[style] = (src.stat().st_size, dst.stat().st_size, glyph_count, missing_cps)

    orig_css_min = sum((css_dir / f).stat().st_size
                       for f in ("fontawesome.min.css", "solid.min.css", "regular.min.css"))
    orig_css_gz = gz_size(b"".join(
        (css_dir / f).read_bytes()
        for f in ("fontawesome.min.css", "solid.min.css", "regular.min.css")))
    new_css = css_out.stat().st_size
    new_css_gz = gz_size(combined.encode())
    print("\n=== サイズ比較 ===")
    print(f"CSS 現行 (min): {orig_css_min:,} B / gzip {orig_css_gz:,} B")
    print(f"CSS サブセット (未minify): {new_css:,} B / gzip {new_css_gz:,} B")
    total_before, total_after = orig_css_min, new_css
    for style, (before, after, glyphs, miss) in results.items():
        print(f"font {style}: {before:,} B -> {after:,} B"
              f"（cmap {glyphs} グリフ, 欠落 {miss if miss else 'なし'}）")
        total_before += before
        total_after += after
    print(f"合計 (CSS未minify換算): {total_before:,} B -> {total_after:,} B")

    svg_total, svg_missing = 0, []
    for style in ("solid", "regular"):
        for name in used[style]:
            svg = fa_pkg / "svgs" / style / f"{name.removeprefix('fa-')}.svg"
            if svg.exists():
                svg_total += svg.stat().st_size
            else:
                svg_missing.append(f"{style}/{name}")
    print(f"\n参考: 使用アイコン {len(all_names)} 種の SVG 合計 {svg_total:,} B")
    if svg_missing:
        print(f"エラー: SVG が見つからない: {svg_missing}", file=sys.stderr)
        sys.exit(1)


if __name__ == "__main__":
    main()
