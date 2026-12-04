// Builds the Orca theme plugin in orca/ from the VS Code theme. Run: bun run build:orca
// Token mapping follows stablyai/orca-plugins tools/import-vscode-theme (color-map.mjs), naming the
// one VS Code key this theme sets for each row; check color-map.mjs when the theme gains new keys.
import pkg from "../package.json";

export const at = (path: string) => `${import.meta.dir}/../${path}`;
const ID = "arctic-night";

// Orca app theme token <- VS Code workbench color. Tokens left out are derived by Orca.
// --ring is left out on purpose: focusBorder (#46689450) is ~1.35:1 on the editor, under Orca's 2:1
// ring floor, so Orca would drop it; Orca derives --ring from --primary instead.
const APP_TOKENS: Record<string, string> = {
  "--background": "editor.background",
  "--editor-surface": "editor.background",
  "--foreground": "editor.foreground",
  "--card": "editorGroupHeader.tabsBackground",
  "--popover": "menu.background",
  "--popover-foreground": "menu.foreground",
  "--primary": "button.background",
  "--primary-foreground": "button.foreground",
  "--muted": "input.background",
  "--accent": "list.hoverBackground",
  "--border": "panel.border",
  "--input": "input.border",
  "--sidebar": "sideBar.background",
  "--sidebar-foreground": "sideBar.foreground",
  "--worktree-sidebar-active": "list.inactiveSelectionBackground",
  "--host-badge": "badge.background",
  "--host-badge-foreground": "badge.foreground",
  "--tab-bar": "editorGroupHeader.tabsBackground",
  "--tab-active": "tab.activeBackground",
  "--tab-active-foreground": "tab.activeForeground",
  "--tab-active-indicator": "tab.activeBorderTop",
  "--tab-inactive": "tab.inactiveBackground",
  "--tab-inactive-foreground": "tab.inactiveForeground",
  "--split-divider": "editorGroup.border",
  "--text-link": "textLink.foreground",
  "--editor-selection": "editor.selectionBackground", // needs Orca 1.4.260; opaque, as in VS Code
  "--diff-removed": "gitDecoration.deletedResourceForeground",
  "--git-decoration-modified": "gitDecoration.modifiedResourceForeground",
  "--git-decoration-deleted": "gitDecoration.deletedResourceForeground",
  "--git-decoration-untracked": "gitDecoration.untrackedResourceForeground",
  "--git-decoration-ignored": "gitDecoration.ignoredResourceForeground",
};

// Orca-only colors, applied over the VS Code mapping: surfaces use the side-menu gray (SIDE), bot side
// panels and inputs (--muted) sit a step darker, and hover/selection rows, borders and menus take SIDE's
// hue (at their own lightness) instead of VS Code's blue grays. Orca paints its dark chat pane as 5% --foreground
// over --background and chat text as 88% --foreground over the pane, so a white --foreground gives the
// brightest chat text it allows (#e3e3e4) and #0b0c0e keeps the pane #17181a.
const TEXT = "#f0f6fc";
const SIDE = "#212225";
const ORCA_TOKENS: Record<string, string> = {
  "--background": "#0b0c0e",
  "--editor-surface": SIDE,
  "--card": SIDE,
  "--sidebar": SIDE,
  "--tab-bar": SIDE,
  "--tab-inactive": SIDE,
  "--tab-inactive-foreground": "#828a94", // #7d8590 is 4.26:1 on SIDE, under Orca's 4.5:1
  "--muted": "#1c1d20",
  "--accent": "#292a2e",
  "--worktree-sidebar-active": "#2e2f33",
  "--border": "#33353a",
  "--input": "#33353a",
  "--split-divider": "#33353a",
  "--popover": "#1a1b1d",
  "--foreground": "#ffffff",
  "--popover-foreground": TEXT,
  "--sidebar-foreground": TEXT,
  "--tab-active-foreground": TEXT,
};

const ANSI = ["black", "red", "green", "yellow", "blue", "magenta", "cyan", "white"];
const cap = (name: string) => name[0].toUpperCase() + name.slice(1);
const json = (value: unknown) => `${JSON.stringify(value, null, 2)}\n`;

type Rule = { scope?: string | string[]; settings: { foreground?: string; fontStyle?: string } };

/** The orca/ text files, keyed by repo-relative path. */
export async function buildOrca(): Promise<Record<string, string>> {
  const vs = Bun.JSONC.parse(await Bun.file(at("themes/ksPr-color-theme.json")).text()) as {
    name: string;
    colors: Record<string, string>;
    tokenColors: Rule[];
  };
  const colors = vs.colors;
  const pick = (entries: [string, string][]) =>
    Object.fromEntries(entries.filter(([, key]) => colors[key]).map(([slot, key]) => [slot, colors[key]]));

  // Orca reads only plain scopes with foreground/fontStyle (no semanticTokenColors); dropping the
  // descendant selectors ("a b") it ignores also keeps the file under its 16 KiB limit.
  const tokenColors = vs.tokenColors.flatMap(({ scope, settings: { foreground, fontStyle } }) => {
    const scopes = ([] as string[])
      .concat(scope ?? [])
      .flatMap((entry) => entry.split(","))
      .map((entry) => entry.trim())
      .filter((entry) => entry && !/\s/.test(entry));
    return scopes.length && (foreground || fontStyle !== undefined)
      ? [{ scope: scopes.length === 1 ? scopes[0] : scopes, settings: { foreground, fontStyle } }]
      : [];
  });

  const terminal = {
    ...pick([
      ["background", "terminal.background"],
      ["foreground", "terminal.foreground"],
      ["cursor", "editorCursor.foreground"],
      ["selectionBackground", "editor.selectionBackground"],
      ...ANSI.map((name): [string, string] => [name, `terminal.ansi${cap(name)}`]),
      ...ANSI.map((name): [string, string] => [`bright${cap(name)}`, `terminal.ansiBright${cap(name)}`]),
    ]),
    background: SIDE, // Orca-only, see SIDE
    foreground: TEXT,
  };

  const manifest = {
    manifestVersion: 2,
    id: pkg.name,
    name: pkg.displayName,
    // Orca can ship listing updates independently of the VS Code extension.
    version: "1.0.8",
    description:
      "A minimal dark theme for Orca with deep charcoal surfaces and cool blue accents. Includes editor syntax highlighting and a matching terminal palette.",
    license: "MIT",
    repository: pkg.repository.url,
    icon: "icon.png",
    cover: {
      path: "images/cover.jpg",
      alt: "Arctic Night cover with a blue aurora, an editor code sample, and standard and bright ANSI swatches",
    },
    screenshots: [
      {
        path: "images/palette.png",
        alt: "Arctic Night editor syntax, terminal output, and standard and bright ANSI color swatches",
        caption: "Editor syntax and terminal palette",
      },
    ],
    engines: { orca: ">=1.4.260" },
    execution: "data",
    contributes: {
      themes: [{ id: ID, title: vs.name, path: `themes/${ID}.json` }],
      terminalThemes: [{ id: ID, title: vs.name, path: `terminal/${ID}.json` }],
    },
  };

  return {
    "orca/orca-plugin.json": json(manifest),
    [`orca/themes/${ID}.json`]: json({
      schemaVersion: 1,
      base: "dark",
      tokens: { ...pick(Object.entries(APP_TOKENS)), ...ORCA_TOKENS },
      tokenColors,
    }),
    [`orca/terminal/${ID}.json`]: json({ schemaVersion: 1, mode: "dark", terminal }),
  };
}

if (import.meta.main) {
  for (const [path, text] of Object.entries(await buildOrca())) {
    await Bun.write(at(path), text);
    console.log(`${path} (${Buffer.byteLength(text)} bytes)`);
  }
  await Bun.write(at("orca/icon.png"), Bun.file(at("img/icon.png")));
}
