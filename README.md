# Arctic Night Theme 🌌

[![Visual Studio Marketplace Version](https://img.shields.io/visual-studio-marketplace/v/k22pr.arctic-night-theme?style=flat-square&label=VS%20Marketplace)](https://marketplace.visualstudio.com/items?itemName=k22pr.arctic-night-theme)
[![Visual Studio Marketplace Installs](https://img.shields.io/visual-studio-marketplace/i/k22pr.arctic-night-theme?style=flat-square)](https://marketplace.visualstudio.com/items?itemName=k22pr.arctic-night-theme)

A minimal dark theme for Visual Studio Code, inspired by the deep, calm night sky of the Arctic.

![Arctic Night Preview](img/preview.png)

## Features

- **Deep Arctic Background**: A soothing dark slate background (`#1a1d21`) that is easy on the eyes.
- **Cool Blue Accents**: A carefully curated palette of blues (`#58a6ff`, `#79c0ff`) for a modern, frosty look.
- **Monochromatic & Minimal**: Reduced visual noise for better focus.
- **Semantic Highlighting**: Full support for modern semantic syntax highlighting.

## Installation

1. Open **Extensions** sidebar in VS Code.
2. Search for `Arctic Night`.
3. Click **Install**.
4. Press `Ctrl+K Ctrl+T` and select **Arctic Night**.

## Recommended Settings

For the best experience, we recommend these settings:

```json
{
  "editor.renderLineHighlight": "gutter",
  "editor.fontFamily": "'JetBrains Mono', Consolas, 'Courier New', monospace",
  "editor.lineHeight": 1.6
}
```

## Orca

Arctic Night also ships as an [Orca](https://github.com/stablyai/orca) theme plugin
(app theme and terminal palette; needs Orca 1.4.260 or later).

[![Arctic Night cover with a blue aurora, an editor code sample, and standard and bright ANSI swatches](orca/images/cover.jpg)](https://orca.dev/plugins/k22pr/arctic-night-theme)

[See the Orca theme preview and setup guide](orca/README.md).
[View the Orca plugin page](https://orca.dev/plugins/k22pr/arctic-night-theme), or:

```sh
orca plugin install k22pr.arctic-night-theme   # from Orca's community catalog
orca plugin install ./orca                     # from a clone of this repository
```

Choose **Arctic Night** in **Settings → Appearance** for the app theme and **Settings → Terminal** for the terminal theme.

## Development

Requires [Bun](https://bun.sh).

```sh
bun install
bun run package      # build the .vsix
bun run build:orca   # regenerate orca/ from themes/ksPr-color-theme.json
bun test             # check orca/ is up to date and its main color pairs pass Orca's contrast floors
orca plugin validate orca   # Orca's own schema check
```

Run `bun run build:orca` after every theme change, and commit `orca/` with it.

## Contributing

Issues and Pull Requests are welcome!

- **GitHub**: [k22pr/arctic-night-theme](https://github.com/k22pr/arctic-night-theme)

## License

MIT
