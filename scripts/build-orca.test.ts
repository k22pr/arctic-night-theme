import { expect, test } from "bun:test";
import { at, buildOrca } from "./build-orca";

const files = await buildOrca();
const theme = JSON.parse(files["orca/themes/arctic-night.json"]);
const terminal = JSON.parse(files["orca/terminal/arctic-night.json"]).terminal;
const tokens: Record<string, string> = theme.tokens;

const HEX = /^#[0-9a-f]{6}$/i;
const luminance = (hex: string) =>
  [1, 3, 5]
    .map((i) => parseInt(hex.slice(i, i + 2), 16) / 255)
    .map((c) => (c <= 0.03928 ? c / 12.92 : ((c + 0.055) / 1.055) ** 2.4))
    .reduce((sum, c, i) => sum + c * [0.2126, 0.7152, 0.0722][i], 0);
const contrast = (a: string, b: string) => {
  const [hi, lo] = [luminance(a), luminance(b)].sort((x, y) => y - x);
  return (hi + 0.05) / (lo + 0.05);
};

test("orca/ matches the VS Code theme (run: bun run build:orca)", async () => {
  for (const [path, text] of Object.entries(files)) expect(await Bun.file(at(path)).text()).toBe(text);
  expect(await Bun.file(at("orca/icon.png")).bytes()).toEqual(await Bun.file(at("img/icon.png")).bytes());
});

test("theme files fit Orca's 16 KiB limit", () => {
  for (const text of Object.values(files)) expect(Buffer.byteLength(text)).toBeLessThanOrEqual(16 * 1024);
});

// Orca needs opaque text and surfaces, and rejects a terminal palette with alpha.
test("colors are opaque #rrggbb", () => {
  for (const value of [...Object.values(tokens), ...Object.values(terminal)]) expect(value).toMatch(HEX);
});

// Orca fills the tokens we leave out (completePluginAppThemeTokens) and checks them too; mirror the
// fills the pairs below read. shortcut: diff tints and other derived pairs are not checked here.
const mix = (a: string, b: string, p: number) =>
  "#" + [1, 3, 5].map((i) => Math.round(parseInt(a.slice(i, i + 2), 16) * p + parseInt(b.slice(i, i + 2), 16) * (1 - p)).toString(16).padStart(2, "0")).join("");
const colors: Record<string, string> = {
  "--muted-foreground": mix(tokens["--foreground"], tokens["--background"], 0.7),
  "--card-foreground": tokens["--foreground"],
  "--accent-foreground": tokens["--foreground"],
  "--ring": tokens["--primary"],
  ...tokens,
};

// Orca's renderer silently drops tokens under these floors (plugin-theme-contrast-rules.ts in Orca 1.4.282).
const PAIRS: [string, string, number][] = [
  ["--background", "--foreground", 4.5],
  ["--editor-surface", "--foreground", 4.5],
  ["--background", "--muted-foreground", 4.5],
  ["--editor-surface", "--muted-foreground", 4.5],
  ["--muted", "--muted-foreground", 4.5],
  ["--card", "--card-foreground", 4.5],
  ["--accent", "--accent-foreground", 4.5],
  ["--popover", "--popover-foreground", 4.5],
  ["--primary", "--primary-foreground", 4.5],
  ["--sidebar", "--sidebar-foreground", 4.5],
  ["--worktree-sidebar-active", "--sidebar-foreground", 4.5],
  ["--host-badge", "--host-badge-foreground", 4.5],
  ["--tab-active", "--tab-active-foreground", 4.5],
  ["--tab-inactive", "--tab-inactive-foreground", 4.5],
  ["--tab-inactive", "--tab-active-foreground", 4.5],
  ["--editor-surface", "--text-link", 4.5],
  ["--editor-selection", "--foreground", 4.5],
  ...["modified", "deleted", "untracked", "ignored"].map((s): [string, string, number] => ["--sidebar", `--git-decoration-${s}`, 3]),
  ["--background", "--ring", 2],
  ["--tab-active", "--tab-active-indicator", 2],
  ["--sidebar", "--tab-active-indicator", 2],
];

test.each(PAIRS.filter(([surface, text]) => colors[surface] && colors[text]))(
  "%s / %s >= %d:1",
  (surface, text, min) => expect(contrast(colors[surface], colors[text])).toBeGreaterThanOrEqual(min),
);

// Under 3:1 Orca swaps a code color for its built-in one; if Monaco's own dark colors fail on the
// editor background, Orca ignores the whole editor theme.
test("code colors are >= 3:1 on the editor", () => {
  const editor = tokens["--editor-surface"];
  const monaco = ["#608b4e", "#ce9178", "#569cd6", "#3dc9b0", "#b5cea8"];
  const code = theme.tokenColors.map((rule: { settings: { foreground?: string } }) => rule.settings.foreground);
  for (const color of [...monaco, ...code.filter(Boolean)]) {
    expect(color).toMatch(HEX);
    expect(contrast(color, editor)).toBeGreaterThanOrEqual(3);
  }
});
