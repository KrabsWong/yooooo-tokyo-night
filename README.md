# Yooooo Tokyo Night

A dual Dark & Light Visual Studio Code theme pack built on **Tokyo Night**, featuring full multi-language LSP semantic highlighting (Rust, Kotlin, TypeScript, Go, Python, Swift, Java, C/C++, and more) and a redesigned high-contrast Daylight theme.

## Included Themes

| Theme | Base | Description |
| --- | --- | --- |
| **Yooooo Tokyo Night Storm** | `vs-dark` | Faithful Tokyo Night Storm workbench palette (`#24283b` / `#1f2335`) with complete semantic highlighting and refined token hierarchy. |
| **Yooooo Tokyo Night Light** | `vs` | A crisp, high-contrast Daylight redesign of Tokyo Night Light with clear surface elevation, readable menus/popups, and matching semantic color roles. |

<img width="800" alt="image" src="https://github.com/user-attachments/assets/219406e2-afb3-4ce6-a20c-e6d3e634839c" />
<br /><br />
<img width="800" alt="image" src="https://github.com/user-attachments/assets/75c3d453-7319-4088-acba-02ae6e47aa43" />


## Highlights

### Full Semantic Highlighting Across Languages
Both themes enable `"semanticHighlighting": true` and share a complete `semanticTokenColors` & refined `tokenColors` mapping so modern LSP-powered languages (**Rust**, **Kotlin**, **TypeScript/JavaScript**, **Go**, **Python**, **Swift**, **Java**, **C/C++**, etc.) clearly distinguish types, traits/interfaces, structs, enums, macros, methods, properties, constants, parameters, and local variables:

| Symbol Role | Storm (Dark) | Light (Daylight) |
| --- | --- | --- |
| Local variables / editor foreground | `#c0caf5` | `#24293d` |
| Keywords / modifiers | `#bb9af7` / `#9d7cd8` *italic* | `#7c3aed` / `#6d28d9` *italic* |
| Functions / methods | `#7aa2f7` | `#2457c5` |
| Classes / structs / types / stdlib | `#2ac3de` | `#007b94` |
| Interfaces | `#2ac3de` *italic* | `#007b94` *italic* |
| Object properties / fields | `#73daca` | `#0f766e` |
| Strings | `#9ece6a` | `#3f7314` |
| Parameters / `it` / annotations / enums / generics | `#e0af68` | `#a15c07` |
| Numbers / constants / enum members / statics | `#ff9e64` | `#c2410c` |
| Macros / HTML tags / `this` | `#f7768e` | `#cf224b` |
| Operators | `#89ddff` | `#0284c7` |
| Comments | `#5f6996` *italic* | `#7c849f` *italic* |

### Bonus: Kotlin TextMate Fallback
In addition to cross-language LSP semantic highlighting, this extension bundles a lightweight TextMate grammar injection (`syntaxes/kotlin-enhanced.tmLanguage.json`, scoped to `L:source.kotlin - comment - string`) so Kotlin stays richly highlighted even before the Kotlin language server finishes indexing or when semantic highlighting is disabled:
- Function declarations (including generics and extension receivers)
- Function & method calls, including Kotlin trailing lambda calls (`any { ... }`, `indexOfFirst { ... }`, `takeIf { ... }`)
- Class, interface, object, and typealias declarations
- PascalCase types, dot-accessed properties, `SCREAMING_SNAKE_CASE` constants, annotations, and the implicit `it` lambda parameter
- Safely excludes comments and string literals

### Redesigned Daylight Mode (`Yooooo Tokyo Night Light`)
- Fixes upstream light theme issues (`"type": "light"`, `"semanticHighlighting": true`, removes invalid top-level `tokenColorCustomizations`).
- Replaces muddy grey surfaces with clean porcelain tones: editor `#f7f8fc`, sidebar & panel `#eef0f6`, activity/title/status bar `#e8ebf3`, hairline borders `#dce0ec`, and pure `#ffffff` elevated widgets (hover, suggest, dropdowns, menus, notifications).
- Clear active vs. inactive tab contrast (`#f7f8fc` with `#2457c5` accent vs. `#e9ecf4` / `#646b85`), readable menu selections, daylight-tuned bracket pair colors, crisp selection/find highlights, soft diff tints, and a matching light terminal ANSI palette.

## Recommended VS Code Settings

### Enable Semantic Highlighting
Semantic highlighting is enabled by default in both themes. If you previously disabled it in your user `settings.json`, set it to `"configuredByTheme"` or `true`:

```json
{
  "editor.semanticHighlighting.enabled": "configuredByTheme"
}
```

### Auto-Switch Between Storm and Light
Pair both themes with your OS dark/light appearance:

```json
{
  "window.autoDetectColorScheme": true,
  "workbench.preferredDarkColorTheme": "Yooooo Tokyo Night Storm",
  "workbench.preferredLightColorTheme": "Yooooo Tokyo Night Light"
}
```

## Credits

Inspired by and derived from **Tokyo Night** by [Enkia](https://github.com/enkia/tokyo-night-vscode-theme) (MIT License).
