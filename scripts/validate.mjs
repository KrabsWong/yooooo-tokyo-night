#!/usr/bin/env node
import fs from 'node:fs';
import path from 'node:path';
import crypto from 'node:crypto';
import { fileURLToPath } from 'node:url';

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');

const PACKAGE_PATH = 'package.json';
const THEME_PATH = 'themes/yooooo-tokyo-night-storm-color-theme.json';
const LIGHT_THEME_PATH = 'themes/yooooo-tokyo-night-light-color-theme.json';
const GRAMMAR_PATH = 'syntaxes/kotlin-enhanced.tmLanguage.json';
const LAUNCH_PATH = '.vscode/launch.json';
const ICON_PATH = 'images/icon.png';
const PNG_MAGIC = Buffer.from([0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a]);
const MIN_ICON_DIMENSION = 128;
const EXPECTED_ICON_DIMENSION = 256;

const failures = [];
let checkCount = 0;

function check(condition, message) {
  checkCount++;
  if (!condition) failures.push(message);
}

function canonical(value) {
  if (Array.isArray(value)) return value.map(canonical);
  if (value && typeof value === 'object') {
    const out = {};
    for (const key of Object.keys(value).sort()) out[key] = canonical(value[key]);
    return out;
  }
  return value;
}

function checkEqual(actual, expected, message) {
  checkCount++;
  const a = JSON.stringify(canonical(actual));
  const e = JSON.stringify(canonical(expected));
  if (a !== e) failures.push(`${message}\n      expected: ${e}\n      actual:   ${a}`);
}

function readText(relativePath) {
  return fs.readFileSync(path.join(ROOT, relativePath), 'utf8');
}

function readJson(relativePath) {
  return JSON.parse(readText(relativePath));
}

function sha256(value) {
  return crypto.createHash('sha256').update(value).digest('hex');
}

const ORIGINAL_TOKEN_RULE_COUNT = 114;
const ORIGINAL_TOKEN_NAMES_DIGEST = '95377502d7bfc1812cf73b1edad814de31726298d9bbad6c5e2c3e24acfb4971';
const ORIGINAL_RULES_DIGEST = '2e3f80aabf461539ee9ff3bc7dae6491b3614e29960a54c188bb69f87bfdb121';
const ORIGINAL_COLOR_COUNT = 354;
const ORIGINAL_COLORS_DIGEST = '090ea5cec6c17a3cd5dd18387330480fa66b09216fd7f6784e35dfe087aee1de';

const SENTINEL_COLORS = {
  'editor.background': '#24283b',
  'sideBar.background': '#1f2335',
  'activityBar.background': '#1f2335',
  'statusBar.background': '#1f2335',
  'titleBar.activeBackground': '#1f2335',
  'terminal.background': '#1f2335',
  'panel.background': '#1f2335',
  'tab.activeBackground': '#1f2335',
  'editor.foreground': '#a9b1d6',
  'editorGroup.border': '#1b1e2e',
  'input.background': '#1b1e2e',
  'button.background': '#3d59a1dd',
};

const SEMANTIC_TOKEN_COLORS = {
  class: { foreground: '#2ac3de' },
  struct: { foreground: '#2ac3de' },
  type: { foreground: '#2ac3de' },
  'class.declaration': { foreground: '#2ac3de' },
  'struct.declaration': { foreground: '#2ac3de' },
  interface: { foreground: '#2ac3de', fontStyle: 'italic' },
  'interface.declaration': { foreground: '#2ac3de', fontStyle: 'italic' },
  enum: { foreground: '#e0af68' },
  'enum.declaration': { foreground: '#e0af68' },
  enumMember: { foreground: '#ff9e64' },
  'enumMember.readonly': { foreground: '#ff9e64' },
  typeParameter: { foreground: '#e0af68' },
  namespace: { foreground: '#7dcfff' },
  function: { foreground: '#7aa2f7' },
  method: { foreground: '#7aa2f7' },
  'function.declaration': { foreground: '#7aa2f7' },
  'method.declaration': { foreground: '#7aa2f7' },
  'function.static': { foreground: '#7aa2f7', fontStyle: 'italic' },
  'method.static': { foreground: '#7aa2f7', fontStyle: 'italic' },
  'function.abstract': { foreground: '#7aa2f7', fontStyle: 'italic' },
  'method.abstract': { foreground: '#7aa2f7', fontStyle: 'italic' },
  'function.defaultLibrary': { foreground: '#2ac3de' },
  'method.defaultLibrary': { foreground: '#2ac3de' },
  property: { foreground: '#73daca' },
  'property.declaration': { foreground: '#73daca' },
  'property.readonly': { foreground: '#73daca' },
  'property.static': { foreground: '#ff9e64' },
  'property.readonly.static': { foreground: '#ff9e64' },
  'variable.static': { foreground: '#ff9e64' },
  'variable.readonly.static': { foreground: '#ff9e64' },
  'property.defaultLibrary': { foreground: '#2ac3de' },
  'variable.defaultLibrary': { foreground: '#2ac3de' },
  '*.defaultLibrary': { foreground: '#2ac3de' },
  variable: { foreground: '#c0caf5' },
  'variable.declaration': { foreground: '#c0caf5' },
  'variable.readonly': { foreground: '#c0caf5' },
  parameter: { foreground: '#e0af68' },
  'parameter.declaration': { foreground: '#e0af68' },
  decorator: { foreground: '#e0af68' },
  annotation: { foreground: '#e0af68' },
  macro: { foreground: '#f7768e' },
  keyword: { foreground: '#bb9af7' },
  modifier: { foreground: '#9d7cd8', fontStyle: 'italic' },
  operator: { foreground: '#89ddff' },
  number: { foreground: '#ff9e64' },
  string: { foreground: '#9ece6a' },
  comment: { foreground: '#5f6996', fontStyle: 'italic' },
  '*.deprecated': { strikethrough: true },
};

const REFINEMENTS = [
  {
    name: 'Refinement: Type Names',
    scope: ['entity.name.type', 'entity.name.type.class', 'entity.name.type.struct', 'entity.name.class', 'entity.name.struct'],
    settings: { foreground: '#2ac3de' },
  },
  {
    name: 'Refinement: Interface Names',
    scope: ['entity.name.type.interface', 'entity.name.interface'],
    settings: { foreground: '#2ac3de', fontStyle: 'italic' },
  },
  {
    name: 'Refinement: Enum Names',
    scope: ['entity.name.type.enum', 'entity.name.enum'],
    settings: { foreground: '#e0af68' },
  },
  {
    name: 'Refinement: Type Parameters',
    scope: ['entity.name.type.type-parameter'],
    settings: { foreground: '#e0af68' },
  },
  {
    name: 'Refinement: Annotations',
    scope: ['entity.name.function.annotation', 'storage.type.annotation', 'punctuation.definition.annotation'],
    settings: { foreground: '#e0af68' },
  },
  {
    name: 'Refinement: Functions',
    scope: ['entity.name.function', 'entity.name.function.call', 'meta.function-call entity.name.function'],
    settings: { foreground: '#7aa2f7' },
  },
  {
    name: 'Refinement: Object Properties',
    scope: ['variable.other.property', 'variable.other.object.property'],
    settings: { foreground: '#73daca' },
  },
  {
    name: 'Refinement: Constants',
    scope: ['variable.other.constant', 'constant.other.caps'],
    settings: { foreground: '#ff9e64' },
  },
  {
    name: 'Refinement: Parameters',
    scope: ['variable.parameter', 'variable.parameter.implicit'],
    settings: { foreground: '#e0af68' },
  },
  {
    name: 'Refinement: Variable Declarations',
    scope: ['variable.other.declaration'],
    settings: { foreground: '#c0caf5' },
  },
];

const LIGHT_ORIGINAL_TOKEN_RULE_COUNT = 116;

const LIGHT_REFINEMENTS = [
  {
    name: 'Refinement: Type Names',
    scope: ['entity.name.type', 'entity.name.type.class', 'entity.name.type.struct', 'entity.name.class', 'entity.name.struct'],
    settings: { foreground: '#007b94' },
  },
  {
    name: 'Refinement: Interface Names',
    scope: ['entity.name.type.interface', 'entity.name.interface'],
    settings: { foreground: '#007b94', fontStyle: 'italic' },
  },
  {
    name: 'Refinement: Enum Names',
    scope: ['entity.name.type.enum', 'entity.name.enum'],
    settings: { foreground: '#a15c07' },
  },
  {
    name: 'Refinement: Type Parameters',
    scope: ['entity.name.type.type-parameter'],
    settings: { foreground: '#a15c07' },
  },
  {
    name: 'Refinement: Annotations',
    scope: ['entity.name.function.annotation', 'storage.type.annotation', 'punctuation.definition.annotation'],
    settings: { foreground: '#a15c07' },
  },
  {
    name: 'Refinement: Functions',
    scope: ['entity.name.function', 'entity.name.function.call', 'meta.function-call entity.name.function'],
    settings: { foreground: '#2457c5' },
  },
  {
    name: 'Refinement: Object Properties',
    scope: ['variable.other.property', 'variable.other.object.property'],
    settings: { foreground: '#0f766e' },
  },
  {
    name: 'Refinement: Constants',
    scope: ['variable.other.constant', 'constant.other.caps'],
    settings: { foreground: '#c2410c' },
  },
  {
    name: 'Refinement: Parameters',
    scope: ['variable.parameter', 'variable.parameter.implicit'],
    settings: { foreground: '#a15c07' },
  },
  {
    name: 'Refinement: Variable Declarations',
    scope: ['variable.other.declaration'],
    settings: { foreground: '#24293d' },
  },
];

const LIGHT_SEMANTIC_TOKEN_COLORS = {
  class: { foreground: '#007b94' },
  struct: { foreground: '#007b94' },
  type: { foreground: '#007b94' },
  'class.declaration': { foreground: '#007b94' },
  'struct.declaration': { foreground: '#007b94' },
  interface: { foreground: '#007b94', fontStyle: 'italic' },
  'interface.declaration': { foreground: '#007b94', fontStyle: 'italic' },
  enum: { foreground: '#a15c07' },
  'enum.declaration': { foreground: '#a15c07' },
  enumMember: { foreground: '#c2410c' },
  'enumMember.readonly': { foreground: '#c2410c' },
  typeParameter: { foreground: '#a15c07' },
  namespace: { foreground: '#0369a1' },
  function: { foreground: '#2457c5' },
  method: { foreground: '#2457c5' },
  'function.declaration': { foreground: '#2457c5' },
  'method.declaration': { foreground: '#2457c5' },
  'function.static': { foreground: '#2457c5', fontStyle: 'italic' },
  'method.static': { foreground: '#2457c5', fontStyle: 'italic' },
  'function.abstract': { foreground: '#2457c5', fontStyle: 'italic' },
  'method.abstract': { foreground: '#2457c5', fontStyle: 'italic' },
  'function.defaultLibrary': { foreground: '#007b94' },
  'method.defaultLibrary': { foreground: '#007b94' },
  property: { foreground: '#0f766e' },
  'property.declaration': { foreground: '#0f766e' },
  'property.readonly': { foreground: '#0f766e' },
  'property.static': { foreground: '#c2410c' },
  'property.readonly.static': { foreground: '#c2410c' },
  'variable.static': { foreground: '#c2410c' },
  'variable.readonly.static': { foreground: '#c2410c' },
  'property.defaultLibrary': { foreground: '#007b94' },
  'variable.defaultLibrary': { foreground: '#007b94' },
  '*.defaultLibrary': { foreground: '#007b94' },
  variable: { foreground: '#24293d' },
  'variable.declaration': { foreground: '#24293d' },
  'variable.readonly': { foreground: '#24293d' },
  parameter: { foreground: '#a15c07' },
  'parameter.declaration': { foreground: '#a15c07' },
  decorator: { foreground: '#a15c07' },
  annotation: { foreground: '#a15c07' },
  macro: { foreground: '#cf224b' },
  keyword: { foreground: '#7c3aed' },
  modifier: { foreground: '#6d28d9', fontStyle: 'italic' },
  operator: { foreground: '#0284c7' },
  number: { foreground: '#c2410c' },
  string: { foreground: '#3f7314' },
  comment: { foreground: '#7c849f', fontStyle: 'italic' },
  '*.deprecated': { strikethrough: true },
};

const LIGHT_THEME_COLORS = {
  'editor.background': '#f7f8fc',
  'editorPane.background': '#f7f8fc',
  'editorGroup.emptyBackground': '#f7f8fc',
  'notebook.editorBackground': '#f7f8fc',
  'editor.foreground': '#24293d',
  foreground: '#2c3248',
  descriptionForeground: '#646b85',
  disabledForeground: '#8c93ab',
  'sideBar.background': '#eef0f6',
  'activityBar.background': '#e8ebf3',
  'panel.background': '#eef0f6',
  'titleBar.activeBackground': '#e8ebf3',
  'titleBar.inactiveBackground': '#eef0f6',
  'statusBar.background': '#e8ebf3',
  'breadcrumb.background': '#f7f8fc',
  'tab.activeBackground': '#f7f8fc',
  'tab.activeForeground': '#24293d',
  'tab.activeBorder': '#2457c5',
  'tab.inactiveBackground': '#e9ecf4',
  'tab.inactiveForeground': '#646b85',
  'tab.hoverBackground': '#f1f3f9',
  'tab.border': '#dce0ec',
  'editorGroupHeader.tabsBackground': '#e9ecf4',
  'editorGroupHeader.tabsBorder': '#dce0ec',
  'sideBar.border': '#dce0ec',
  'panel.border': '#dce0ec',
  'editorGroup.border': '#dce0ec',
  'statusBar.border': '#dce0ec',
  'titleBar.border': '#dce0ec',
  'editorWidget.border': '#dce0ec',
  'editorHoverWidget.border': '#dce0ec',
  'editorSuggestWidget.border': '#dce0ec',
  'dropdown.border': '#dce0ec',
  'menu.border': '#dce0ec',
  'peekView.border': '#dce0ec',
  'input.border': '#cfd4e3',
  focusBorder: '#2457c566',
  'editorHoverWidget.background': '#ffffff',
  'editorSuggestWidget.background': '#ffffff',
  'dropdown.background': '#ffffff',
  'input.background': '#ffffff',
  'notifications.background': '#ffffff',
  'menu.background': '#ffffff',
  'peekViewEditor.background': '#ffffff',
  'list.activeSelectionBackground': '#e4ecfc',
  'list.inactiveSelectionBackground': '#e4ecfc',
  'list.focusBackground': '#e4ecfc',
  'editorSuggestWidget.selectedBackground': '#e4ecfc',
  'list.hoverBackground': '#edf1fa',
  'editorSuggestWidget.hoverBackground': '#edf1fa',
  'menubar.selectionBackground': '#dce6fa',
  'menubar.selectionForeground': '#24293d',
  'menu.selectionBackground': '#dce6fa',
  'menu.selectionForeground': '#24293d',
  'editor.lineHighlightBackground': '#edf0f9',
  'editor.selectionBackground': '#bfd3f866',
  'editor.inactiveSelectionBackground': '#bfd3f83d',
  'selection.background': '#bfd3f866',
  'editor.findMatchBackground': '#f59e0b44',
  'editor.findMatchBorder': '#d97706aa',
  'editor.findMatchHighlightBackground': '#38bdf833',
  'editorLineNumber.foreground': '#9aa0b8',
  'editorLineNumber.activeForeground': '#24293d',
  'editorIndentGuide.background1': '#e2e6f2',
  'editorIndentGuide.activeBackground1': '#c3c9de',
  'editorWhitespace.foreground': '#d2d7e6',
  'editorCursor.foreground': '#2457c5',
  'editorBracketMatch.background': '#bfd3f855',
  'editorBracketMatch.border': '#2457c588',
  'editorBracketHighlight.foreground1': '#2457c5',
  'editorBracketHighlight.foreground2': '#007b94',
  'editorBracketHighlight.foreground3': '#7c3aed',
  'editorBracketHighlight.foreground4': '#0f766e',
  'editorBracketHighlight.foreground5': '#3f7314',
  'editorBracketHighlight.foreground6': '#a15c07',
  'editorBracketHighlight.unexpectedBracket.foreground': '#cf224b',
  'editorBracketPairGuide.activeBackground1': '#2457c5',
  'editorBracketPairGuide.activeBackground2': '#007b94',
  'editorBracketPairGuide.activeBackground3': '#7c3aed',
  'editorBracketPairGuide.activeBackground4': '#0f766e',
  'editorBracketPairGuide.activeBackground5': '#3f7314',
  'editorBracketPairGuide.activeBackground6': '#a15c07',
  'editorInlayHint.foreground': '#747c99',
  'editorInlayHint.background': '#e9ecf599',
  'editorError.foreground': '#cf224b',
  'editorWarning.foreground': '#b45309',
  'editorInfo.foreground': '#0284c7',
  'editorHint.foreground': '#007b94',
  'inputValidation.errorBackground': '#fee2e2',
  'inputValidation.errorForeground': '#991b1b',
  'inputValidation.errorBorder': '#cf224b',
  'inputValidation.warningBackground': '#fef3c7',
  'inputValidation.warningForeground': '#78350f',
  'inputValidation.warningBorder': '#b45309',
  'inputValidation.infoBackground': '#e0f2fe',
  'inputValidation.infoForeground': '#0c4a6e',
  'inputValidation.infoBorder': '#0284c7',
  'diffEditor.insertedTextBackground': '#16a34a1f',
  'diffEditor.insertedLineBackground': '#16a34a1f',
  'diffEditorGutter.insertedLineBackground': '#16a34a1f',
  'diffEditor.removedTextBackground': '#dc26261a',
  'diffEditor.removedLineBackground': '#dc26261a',
  'diffEditorGutter.removedLineBackground': '#dc26261a',
  'button.background': '#2457c5',
  'button.hoverBackground': '#1d46a3',
  'button.foreground': '#ffffff',
  'button.secondaryBackground': '#dce0ec',
  'button.secondaryForeground': '#24293d',
  'terminal.background': '#f2f4fa',
  'terminal.foreground': '#24293d',
  'terminalCursor.foreground': '#2457c5',
  'terminal.ansiBlack': '#24293d',
  'terminal.ansiRed': '#cf224b',
  'terminal.ansiGreen': '#3f7314',
  'terminal.ansiYellow': '#a15c07',
  'terminal.ansiBlue': '#2457c5',
  'terminal.ansiMagenta': '#7c3aed',
  'terminal.ansiCyan': '#007b94',
  'terminal.ansiWhite': '#646b85',
  'terminal.ansiBrightBlack': '#7c849f',
  'terminal.ansiBrightRed': '#e11d48',
  'terminal.ansiBrightGreen': '#4d7c0f',
  'terminal.ansiBrightYellow': '#b45309',
  'terminal.ansiBrightBlue': '#1d46a3',
  'terminal.ansiBrightMagenta': '#6d28d9',
  'terminal.ansiBrightCyan': '#0369a1',
  'terminal.ansiBrightWhite': '#24293d',
  'scrollbarSlider.background': '#646b8524',
  'scrollbarSlider.hoverBackground': '#646b8538',
  'scrollbarSlider.activeBackground': '#646b8552',
};

const LIGHT_RESOLVED_SCOPES = {
  ...Object.fromEntries(LIGHT_REFINEMENTS.flatMap((refinement) => refinement.scope.map((scope) => [scope, refinement.settings]))),
  'variable.other.property': { foreground: '#0f766e' },
  'variable.other.object.property': { foreground: '#0f766e' },
  'meta.function-call variable.other.object.property': { foreground: '#0f766e' },
  'variable.other.declaration': { foreground: '#24293d' },
  'meta.function-call entity.name.function': { foreground: '#2457c5' },
  'entity.name.function.call': { foreground: '#2457c5' },
  'entity.name': { foreground: '#007b94' },
  comment: { foreground: '#7c849f' },
  string: { foreground: '#3f7314' },
  'constant.numeric': { foreground: '#c2410c' },
  'constant.other.caps': { foreground: '#c2410c' },
  keyword: { foreground: '#7c3aed' },
  'keyword.control': { foreground: '#7c3aed' },
  'storage.type': { foreground: '#7c3aed' },
  'storage.modifier': { foreground: '#6d28d9' },
  'keyword.operator': { foreground: '#0284c7' },
  punctuation: { foreground: '#0284c7' },
  'punctuation.definition.block': { foreground: '#5b6380' },
  'meta.block': { foreground: '#5b6380' },
  'entity.name.function': { foreground: '#2457c5' },
  'support.function': { foreground: '#007b94' },
  'support.class': { foreground: '#007b94' },
  'support.type': { foreground: '#007b94' },
  variable: { foreground: '#24293d' },
  'entity.name.tag': { foreground: '#cf224b' },
  'variable.language': { foreground: '#cf224b' },
  'keyword.other.this': { foreground: '#cf224b' },
  invalid: { foreground: '#cf224b' },
  'string.regexp': { foreground: '#0f766e' },
};

function scopesOf(rule) {
  if (typeof rule?.scope === 'string') return [rule.scope];
  return Array.isArray(rule?.scope) ? rule.scope : [];
}

function normalizeSemantic(value) {
  if (typeof value === 'string') return { foreground: value };
  if (!value || typeof value !== 'object') return value;
  const out = {};
  for (const key of ['foreground', 'fontStyle', 'strikethrough']) {
    if (key in value) out[key] = value[key];
  }
  return out;
}

function validatePackage() {
  const pkg = readJson(PACKAGE_PATH);
  checkEqual(pkg.name, 'yooooo-tokyo-night', '[package] name');
  checkEqual(pkg.displayName, 'Yooooo Tokyo Night', '[package] displayName');
  checkEqual(pkg.version, '0.1.2', '[package] version');
  checkEqual(pkg.publisher, 'KrabsWong', '[package] publisher');
  checkEqual(pkg.engines?.vscode, '^1.75.0', '[package] engines.vscode');
  checkEqual(pkg.categories, ['Themes'], '[package] categories');
  check(typeof pkg.description === 'string' && pkg.description.length > 0, '[package] description must be a non-empty string');
  check(/Storm/.test(pkg.description ?? '') && /Daylight/i.test(pkg.description ?? ''), '[package] description must mention both Storm (dark) and Daylight (light) themes');
  checkEqual(
    pkg.contributes?.themes,
    [
      {
        label: 'Yooooo Tokyo Night Storm',
        uiTheme: 'vs-dark',
        path: './themes/yooooo-tokyo-night-storm-color-theme.json',
      },
      {
        label: 'Yooooo Tokyo Night Light',
        uiTheme: 'vs',
        path: './themes/yooooo-tokyo-night-light-color-theme.json',
      },
    ],
    '[package] contributes.themes',
  );
  checkEqual(
    pkg.contributes?.grammars,
    [
      {
        scopeName: 'kotlin.enhanced.injection',
        path: './syntaxes/kotlin-enhanced.tmLanguage.json',
        injectTo: ['source.kotlin'],
      },
    ],
    '[package] contributes.grammars',
  );
  checkEqual(pkg.scripts?.validate, 'node scripts/validate.mjs', '[package] scripts.validate');
  for (const rel of ['./themes/yooooo-tokyo-night-storm-color-theme.json', './themes/yooooo-tokyo-night-light-color-theme.json', './syntaxes/kotlin-enhanced.tmLanguage.json']) {
    check(fs.existsSync(path.join(ROOT, rel)), `[package] contributed path does not exist: ${rel}`);
  }
}

function validateIcon() {
  const pkg = readJson(PACKAGE_PATH);
  checkEqual(pkg.icon, ICON_PATH, `[package] icon must be "${ICON_PATH}"`);

  const iconFile = path.join(ROOT, ICON_PATH);
  check(fs.existsSync(iconFile), `[icon] missing ${ICON_PATH}`);
  if (fs.existsSync(iconFile)) {
    const bytes = fs.readFileSync(iconFile);
    check(bytes.length >= 24, `[icon] ${ICON_PATH} is too small to be a valid PNG (${bytes.length} bytes)`);
    check(
      bytes.length >= PNG_MAGIC.length && bytes.subarray(0, PNG_MAGIC.length).equals(PNG_MAGIC),
      `[icon] ${ICON_PATH} must start with PNG magic bytes 89 50 4E 47 0D 0A 1A 0A`,
    );
    if (bytes.length >= 24) {
      check(bytes.subarray(12, 16).toString('ascii') === 'IHDR', `[icon] ${ICON_PATH} first chunk must be IHDR`);
      const width = bytes.readUInt32BE(16);
      const height = bytes.readUInt32BE(20);
      check(width >= MIN_ICON_DIMENSION, `[icon] ${ICON_PATH} width must be at least ${MIN_ICON_DIMENSION}, got ${width}`);
      check(height >= MIN_ICON_DIMENSION, `[icon] ${ICON_PATH} height must be at least ${MIN_ICON_DIMENSION}, got ${height}`);
      check(
        width === EXPECTED_ICON_DIMENSION && height === EXPECTED_ICON_DIMENSION,
        `[icon] ${ICON_PATH} must be ${EXPECTED_ICON_DIMENSION}x${EXPECTED_ICON_DIMENSION}, got ${width}x${height}`,
      );
    }
  }
}

function validateTheme() {
  const theme = readJson(THEME_PATH);

  checkEqual(
    Object.keys(theme).sort(),
    ['colors', 'name', 'semanticHighlighting', 'semanticTokenColors', 'tokenColors', 'type'],
    '[theme] top-level keys must be exactly name, type, semanticHighlighting, semanticTokenColors, colors and tokenColors',
  );
  checkEqual(theme.name, 'Yooooo Tokyo Night Storm', '[theme] name');
  checkEqual(theme.type, 'dark', '[theme] type');
  check(theme.semanticHighlighting === true, '[theme] semanticHighlighting must be true');
  for (const forbidden of ['author', 'maintainers', 'semanticClass']) {
    check(!(forbidden in theme), `[theme] must not contain original metadata field "${forbidden}"`);
  }

  check(theme.colors && typeof theme.colors === 'object' && !Array.isArray(theme.colors), '[theme] colors must be an object');
  const colorKeys = Object.keys(theme.colors ?? {});
  check(colorKeys.length === ORIGINAL_COLOR_COUNT, `[theme] colors must preserve all ${ORIGINAL_COLOR_COUNT} workbench colors, got ${colorKeys.length}`);
  checkEqual(sha256(JSON.stringify(theme.colors)), ORIGINAL_COLORS_DIGEST, '[theme] colors must match the source Tokyo Night Storm colors object exactly');
  for (const [key, value] of Object.entries(SENTINEL_COLORS)) {
    checkEqual(theme.colors?.[key], value, `[theme] sentinel workbench color ${key}`);
  }

  const semantic = theme.semanticTokenColors;
  check(semantic && typeof semantic === 'object' && !Array.isArray(semantic), '[theme] semanticTokenColors must be an object');
  checkEqual(Object.keys(semantic ?? {}).sort(), Object.keys(SEMANTIC_TOKEN_COLORS).sort(), '[theme] semanticTokenColors must contain exactly the required entries');
  for (const [key, expected] of Object.entries(SEMANTIC_TOKEN_COLORS)) {
    checkEqual(normalizeSemantic(semantic?.[key]), expected, `[theme] semanticTokenColors["${key}"]`);
  }
  checkEqual(semantic?.modifier, { foreground: '#9d7cd8', fontStyle: 'italic' }, '[theme] semanticTokenColors.modifier must keep explicit fontStyle');
  checkEqual(semantic?.comment, { foreground: '#5f6996', fontStyle: 'italic' }, '[theme] semanticTokenColors.comment must keep explicit fontStyle');
  checkEqual(semantic?.['*.deprecated'], { strikethrough: true }, '[theme] semanticTokenColors["*.deprecated"]');

  const tokenColors = theme.tokenColors;
  check(Array.isArray(tokenColors), '[theme] tokenColors must be an array');
  if (!Array.isArray(tokenColors)) return;

  check(tokenColors.length > 100, `[theme] tokenColors must be substantial, got ${tokenColors.length}`);
  checkEqual(tokenColors.length, ORIGINAL_TOKEN_RULE_COUNT + REFINEMENTS.length, `[theme] tokenColors must contain ${ORIGINAL_TOKEN_RULE_COUNT} source rules followed by ${REFINEMENTS.length} refinement rules`);
  checkEqual(
    sha256(JSON.stringify(tokenColors.slice(0, ORIGINAL_TOKEN_RULE_COUNT).map((rule) => rule.name))),
    ORIGINAL_TOKEN_NAMES_DIGEST,
    '[theme] original tokenColors rule names and order must be preserved',
  );
  checkEqual(
    sha256(JSON.stringify(tokenColors.slice(0, ORIGINAL_TOKEN_RULE_COUNT))),
    ORIGINAL_RULES_DIGEST,
    '[theme] original tokenColors rules must stay identical apart from the three intentional edits',
  );

  const sharedObjectProperty = tokenColors.find((rule) => rule.name === 'Object Property' && scopesOf(rule).includes('variable.other.property'));
  check(!!sharedObjectProperty, '[theme] shared "Object Property" rule must exist');
  checkEqual(
    scopesOf(sharedObjectProperty),
    ['variable.other.property', 'support.variable.property', 'support.variable.property.dom', 'meta.function-call variable.other.object.property', 'variable.other.object.property.cs'],
    '[theme] shared "Object Property" rule scopes must be preserved',
  );
  checkEqual(sharedObjectProperty?.settings, { foreground: '#73daca' }, '[theme] shared "Object Property" rule must resolve to #73daca');

  const singleObjectProperty = tokenColors.find((rule) => rule.scope === 'variable.other.object.property');
  check(!!singleObjectProperty, '[theme] single-scope "variable.other.object.property" rule must exist');
  checkEqual(singleObjectProperty?.settings, { foreground: '#73daca' }, '[theme] single-scope "variable.other.object.property" rule must resolve to #73daca');

  const variableDefinition = tokenColors.find((rule) => rule.name === 'Variable Definition');
  check(!!variableDefinition, '[theme] "Variable Definition" rule must exist');
  checkEqual(
    scopesOf(variableDefinition),
    ['meta.definition.variable variable.other.constant', 'meta.definition.variable variable.other.readwrite', 'variable.declaration.hcl variable.other.readwrite.hcl', 'meta.mapping.key.hcl variable.other.readwrite.hcl'],
    '[theme] "Variable Definition" must keep its other scopes and drop variable.other.declaration',
  );
  checkEqual(variableDefinition?.settings, { foreground: '#bb9af7' }, '[theme] "Variable Definition" keeps #bb9af7 for its remaining scopes');
  check(
    !tokenColors.slice(0, ORIGINAL_TOKEN_RULE_COUNT).some((rule) => scopesOf(rule).includes('variable.other.declaration')),
    '[theme] variable.other.declaration must be removed from the original rule block',
  );

  const entityNameIndex = tokenColors.findIndex((rule) => rule.scope === 'entity.name');
  check(entityNameIndex >= 0, '[theme] original "entity.name" rule must exist');
  checkEqual(tokenColors[entityNameIndex]?.settings, { foreground: '#c0caf5' }, '[theme] original "entity.name" rule must stay #c0caf5');
  checkEqual(tokenColors[entityNameIndex]?.name, 'Class Name', '[theme] original "entity.name" rule must stay intact');

  REFINEMENTS.forEach((refinement, offset) => {
    const index = ORIGINAL_TOKEN_RULE_COUNT + offset;
    const rule = tokenColors[index];
    check(!!rule, `[theme] missing refinement rule at index ${index}: ${refinement.name}`);
    checkEqual(rule?.name, refinement.name, `[theme] refinement rule ${offset + 1} name`);
    checkEqual(rule?.scope, refinement.scope, `[theme] ${refinement.name} scope`);
    checkEqual(rule?.settings, refinement.settings, `[theme] ${refinement.name} settings`);
    checkEqual(Object.keys(rule ?? {}).sort(), ['name', 'scope', 'settings'], `[theme] ${refinement.name} must only define name, scope and settings`);
    check(index > entityNameIndex, `[theme] ${refinement.name} must appear after the original entity.name rule`);
    check(index >= ORIGINAL_TOKEN_RULE_COUNT, `[theme] ${refinement.name} must be part of the appended refinement block`);
  });

  const resolveScope = (scope) => {
    let winner = null;
    tokenColors.forEach((rule, index) => {
      if (scopesOf(rule).includes(scope)) winner = { index, name: rule.name, settings: rule.settings };
    });
    return winner;
  };

  const resolvedScopes = {
    ...Object.fromEntries(REFINEMENTS.flatMap((refinement) => refinement.scope.map((scope) => [scope, refinement.settings]))),
    'variable.other.property': { foreground: '#73daca' },
    'variable.other.object.property': { foreground: '#73daca' },
    'meta.function-call variable.other.object.property': { foreground: '#73daca' },
    'variable.other.declaration': { foreground: '#c0caf5' },
    'meta.function-call entity.name.function': { foreground: '#7aa2f7' },
    'entity.name': { foreground: '#c0caf5' },
  };
  for (const [scope, expected] of Object.entries(resolvedScopes)) {
    const winner = resolveScope(scope);
    check(!!winner, `[theme] scope "${scope}" has no tokenColors rule`);
    checkEqual(winner?.settings, expected, `[theme] scope "${scope}" must resolve to the refined settings`);
  }
  for (const scope of ['variable.other.property', 'variable.other.object.property', 'variable.other.declaration']) {
    const winner = resolveScope(scope);
    check(winner !== null && winner.index >= ORIGINAL_TOKEN_RULE_COUNT, `[theme] scope "${scope}" must be resolved by the appended refinement block`);
  }
}

function validateLightTheme() {
  const theme = readJson(LIGHT_THEME_PATH);
  const darkTheme = readJson(THEME_PATH);

  checkEqual(
    Object.keys(theme).sort(),
    ['colors', 'name', 'semanticHighlighting', 'semanticTokenColors', 'tokenColors', 'type'],
    '[light] top-level keys must be exactly name, type, semanticHighlighting, semanticTokenColors, colors and tokenColors',
  );
  checkEqual(theme.name, 'Yooooo Tokyo Night Light', '[light] name');
  checkEqual(theme.type, 'light', '[light] type must be "light"');
  check(theme.semanticHighlighting === true, '[light] semanticHighlighting must be true');
  check(!('tokenColorCustomizations' in theme), '[light] must not contain top-level tokenColorCustomizations');
  for (const forbidden of ['author', 'maintainers', 'semanticClass']) {
    check(!(forbidden in theme), `[light] must not contain original metadata field "${forbidden}"`);
  }

  check(theme.colors && typeof theme.colors === 'object' && !Array.isArray(theme.colors), '[light] colors must be an object');
  const colorEntries = Object.entries(theme.colors ?? {});
  check(colorEntries.length >= 355, `[light] colors must cover every original Tokyo Night Light workbench slot (at least 355), got ${colorEntries.length}`);
  for (const [key, value] of colorEntries) {
    check(typeof value === 'string' && /^#[0-9a-fA-F]{6}([0-9a-fA-F]{2})?$/.test(value), `[light] colors["${key}"] must be a valid 6/8-digit hex color, got ${JSON.stringify(value)}`);
  }
  for (const [key, expected] of Object.entries(LIGHT_THEME_COLORS)) {
    checkEqual(theme.colors?.[key], expected, `[light] colors["${key}"]`);
  }
  checkEqual(theme.colors?.['editor.background'], '#f7f8fc', '[light] crisp light editor.background');
  check(theme.colors?.['tab.activeBackground'] !== theme.colors?.['tab.inactiveBackground'], '[light] active and inactive tab backgrounds must be distinct');
  check(theme.colors?.['tab.activeForeground'] !== theme.colors?.['tab.inactiveForeground'], '[light] active and inactive tab foregrounds must be distinct');

  const semantic = theme.semanticTokenColors;
  check(semantic && typeof semantic === 'object' && !Array.isArray(semantic), '[light] semanticTokenColors must be an object');
  checkEqual(Object.keys(semantic ?? {}).sort(), Object.keys(SEMANTIC_TOKEN_COLORS).sort(), '[light] semanticTokenColors keys must have full parity with the dark theme');
  checkEqual(Object.keys(semantic ?? {}).sort(), Object.keys(darkTheme.semanticTokenColors ?? {}).sort(), '[light] semanticTokenColors keys must match dark theme source');
  for (const [key, expected] of Object.entries(LIGHT_SEMANTIC_TOKEN_COLORS)) {
    checkEqual(normalizeSemantic(semantic?.[key]), expected, `[light] semanticTokenColors["${key}"]`);
  }
  checkEqual(semantic?.modifier, { foreground: '#6d28d9', fontStyle: 'italic' }, '[light] semanticTokenColors.modifier must keep explicit fontStyle');
  checkEqual(semantic?.comment, { foreground: '#7c849f', fontStyle: 'italic' }, '[light] semanticTokenColors.comment must keep explicit fontStyle');
  checkEqual(semantic?.['*.deprecated'], { strikethrough: true }, '[light] semanticTokenColors["*.deprecated"]');

  const tokenColors = theme.tokenColors;
  check(Array.isArray(tokenColors), '[light] tokenColors must be an array');
  if (!Array.isArray(tokenColors)) return;

  checkEqual(tokenColors.length, LIGHT_ORIGINAL_TOKEN_RULE_COUNT + LIGHT_REFINEMENTS.length, `[light] tokenColors must contain ${LIGHT_ORIGINAL_TOKEN_RULE_COUNT} source rules followed by ${LIGHT_REFINEMENTS.length} refinement rules`);
  check(tokenColors.length > 100, `[light] tokenColors must be substantial, got ${tokenColors.length}`);

  const italicComments = tokenColors.slice(0, LIGHT_ORIGINAL_TOKEN_RULE_COUNT).find((rule) => rule.name === 'Italics - Comments, Storage, Keyword Flow, Vue attributes, Decorators');
  check(!!italicComments, '[light] italic comments rule must exist');
  check(scopesOf(italicComments).includes('comment'), '[light] italic rule must include comment scope');
  checkEqual(italicComments?.settings, { fontStyle: 'italic' }, '[light] comments must be italic');
  const commentRule = tokenColors.slice(0, LIGHT_ORIGINAL_TOKEN_RULE_COUNT).find((rule) => rule.name === 'Comment');
  checkEqual(commentRule?.settings, { foreground: '#7c849f' }, '[light] "Comment" rule must resolve to #7c849f');
  const commentDocRule = tokenColors.slice(0, LIGHT_ORIGINAL_TOKEN_RULE_COUNT).find((rule) => rule.name === 'Comment Doc');
  checkEqual(commentDocRule?.settings, { foreground: '#646b85' }, '[light] "Comment Doc" rule must resolve to #646b85');

  const objectPropertyRules = tokenColors.slice(0, LIGHT_ORIGINAL_TOKEN_RULE_COUNT).filter((rule) => rule.name === 'Object Property');
  check(objectPropertyRules.length === 2, '[light] both Object Property source rules must be preserved');
  for (const rule of objectPropertyRules) {
    checkEqual(rule?.settings, { foreground: '#0f766e' }, '[light] Object Property source rules must resolve to #0f766e');
  }

  const entityNameIndex = tokenColors.findIndex((rule) => rule.scope === 'entity.name');
  check(entityNameIndex >= 0, '[light] source "entity.name" rule must exist');
  checkEqual(tokenColors[entityNameIndex]?.settings, { foreground: '#007b94' }, '[light] source "entity.name" rule must stay #007b94');

  LIGHT_REFINEMENTS.forEach((refinement, offset) => {
    const index = LIGHT_ORIGINAL_TOKEN_RULE_COUNT + offset;
    const rule = tokenColors[index];
    check(!!rule, `[light] missing refinement rule at index ${index}: ${refinement.name}`);
    checkEqual(rule?.name, refinement.name, `[light] refinement rule ${offset + 1} name`);
    checkEqual(rule?.scope, refinement.scope, `[light] ${refinement.name} scope`);
    checkEqual(rule?.settings, refinement.settings, `[light] ${refinement.name} settings`);
    checkEqual(Object.keys(rule ?? {}).sort(), ['name', 'scope', 'settings'], `[light] ${refinement.name} must only define name, scope and settings`);
    check(index > entityNameIndex, `[light] ${refinement.name} must appear after the source entity.name rule`);
    check(index >= LIGHT_ORIGINAL_TOKEN_RULE_COUNT, `[light] ${refinement.name} must be part of the appended refinement block`);
  });

  const resolveScope = (scope) => {
    let winner = null;
    tokenColors.forEach((rule, index) => {
      if (scopesOf(rule).includes(scope)) winner = { index, name: rule.name, settings: rule.settings };
    });
    return winner;
  };

  for (const [scope, expected] of Object.entries(LIGHT_RESOLVED_SCOPES)) {
    const winner = resolveScope(scope);
    check(!!winner, `[light] scope "${scope}" has no tokenColors rule`);
    if (!winner) continue;
    if ('foreground' in expected) checkEqual(winner.settings?.foreground, expected.foreground, `[light] scope "${scope}" must resolve to the expected daylight foreground`);
    if ('fontStyle' in expected) checkEqual(winner.settings?.fontStyle, expected.fontStyle, `[light] scope "${scope}" must resolve to the expected daylight fontStyle`);
  }
  for (const scope of ['variable.other.property', 'variable.other.object.property', 'variable.other.declaration']) {
    const winner = resolveScope(scope);
    check(winner !== null && winner.index >= LIGHT_ORIGINAL_TOKEN_RULE_COUNT, `[light] scope "${scope}" must be resolved by the appended refinement block`);
  }
}

const CALL_EXCLUDED_KEYWORDS = 'if|else|when|for|do|while|return|break|continue|throw|try|catch|finally|in|is|as|by|get|set|where|val|var|fun|class|interface|object|companion|constructor|init|package|import|typealias|this|super|true|false|null|override|abstract|final|open|enum|sealed|data|inline|noinline|tailrec|external|const|suspend|expect|actual|private|public|internal|protected|lateinit|vararg|crossinline|operator|infix|reified|value'.split('|');

const EXPECTED_PATTERN_MATCHES = [
  String.raw`(@)([a-zA-Z_][a-zA-Z0-9_]*)`,
  String.raw`\b(fun)\s+(?!interface\b)(?:(<[^>\n]+>)\s+)?(?:([A-Z][a-zA-Z0-9_<>?]*)\s*(\.))?([a-zA-Z_][a-zA-Z0-9_]*)\b`,
  String.raw`\b(interface)\s+([a-zA-Z_][a-zA-Z0-9_]*)\b`,
  String.raw`\b(class|object|typealias)\s+([a-zA-Z_][a-zA-Z0-9_]*)\b`,
  String.raw`\b[A-Z][A-Z0-9]*(?:_[A-Z0-9]+)+\b`,
  String.raw`(?!(?:${CALL_EXCLUDED_KEYWORDS.join('|')})\b)\b([a-z_][a-zA-Z0-9_]*)(?=\s*(?:<[^>\n]+>\s*)?(?:\(|\{))`,
  String.raw`\b[A-Z][a-zA-Z0-9_]*\b`,
  String.raw`(?<=\.)(?!class\b)([a-z_][a-zA-Z0-9_]*)\b(?!\s*(?:<[^>\n]+>\s*)?(?:\(|\{))`,
  String.raw`\bit\b`,
];

const EXPECTED_PATTERN_SCOPES = [
  ['punctuation.definition.annotation.kotlin', 'entity.name.function.annotation.kotlin'],
  ['storage.type.kotlin', 'entity.name.type.type-parameter.kotlin', 'entity.name.type.kotlin', 'punctuation.accessor.kotlin', 'entity.name.function.kotlin'],
  ['storage.type.kotlin', 'entity.name.type.interface.kotlin'],
  ['storage.type.kotlin', 'entity.name.type.class.kotlin'],
  ['variable.other.constant.kotlin'],
  ['entity.name.function.call.kotlin'],
  ['entity.name.type.kotlin'],
  ['variable.other.property.kotlin'],
  ['variable.parameter.implicit.kotlin'],
];

const SCOPE = {
  TYPE: 'entity.name.type.kotlin',
  CLASS_TYPE: 'entity.name.type.class.kotlin',
  INTERFACE_TYPE: 'entity.name.type.interface.kotlin',
  ANNOTATION: 'entity.name.function.annotation.kotlin',
  ANNOTATION_PUNCT: 'punctuation.definition.annotation.kotlin',
  CALL: 'entity.name.function.call.kotlin',
  FUNCTION: 'entity.name.function.kotlin',
  PROPERTY: 'variable.other.property.kotlin',
  CONSTANT: 'variable.other.constant.kotlin',
  PARAMETER: 'variable.parameter.implicit.kotlin',
  STORAGE: 'storage.type.kotlin',
  ACCESSOR: 'punctuation.accessor.kotlin',
};

// Masks Kotlin comments, strings and char literals while preserving offsets.
function maskKotlin(text) {
  const chars = text.split('');
  const blank = (from, to) => {
    for (let k = from; k < Math.min(to, text.length); k++) {
      if (chars[k] !== '\n') chars[k] = ' ';
    }
  };
  let i = 0;
  while (i < text.length) {
    const c = text[i];
    const n = text[i + 1];
    if (c === '/' && n === '/') {
      const start = i;
      while (i < text.length && text[i] !== '\n') i++;
      blank(start, i);
      continue;
    }
    if (c === '/' && n === '*') {
      const start = i;
      let depth = 1;
      i += 2;
      while (i < text.length && depth > 0) {
        if (text[i] === '/' && text[i + 1] === '*') {
          depth++;
          i += 2;
        } else if (text[i] === '*' && text[i + 1] === '/') {
          depth--;
          i += 2;
        } else {
          i++;
        }
      }
      blank(start, i);
      continue;
    }
    if (c === '"') {
      const start = i;
      if (text.startsWith('"""', i)) {
        i += 3;
        while (i < text.length && !text.startsWith('"""', i)) i++;
        i = Math.min(text.length, i + 3);
      } else {
        i++;
        while (i < text.length && text[i] !== '"' && text[i] !== '\n') {
          i += text[i] === '\\' ? 2 : 1;
        }
        if (i < text.length && text[i] === '"') i++;
      }
      blank(start, i);
      continue;
    }
    if (c === "'") {
      const start = i;
      i++;
      while (i < text.length && text[i] !== "'" && text[i] !== '\n') {
        i += text[i] === '\\' ? 2 : 1;
      }
      if (i < text.length && text[i] === "'") i++;
      blank(start, i);
      continue;
    }
    i++;
  }
  return chars.join('');
}

function buildTokenizer(patterns) {
  const compiled = patterns.map((definition, index) => {
    if (typeof definition?.match !== 'string') return null;
    try {
      return { index, definition, regex: new RegExp(definition.match, 'dy') };
    } catch {
      return null;
    }
  });

  return function tokenize(text) {
    const masked = maskKotlin(text);
    const tokens = [];
    let position = 0;
    while (position < masked.length) {
      let hit = null;
      for (const candidate of compiled) {
        if (!candidate) continue;
        candidate.regex.lastIndex = position;
        const match = candidate.regex.exec(masked);
        if (match) {
          hit = { candidate, match };
          break;
        }
      }
      if (!hit) {
        position++;
        continue;
      }
      const { candidate, match } = hit;
      const end = match.index + match[0].length;
      if (end === match.index) {
        position++;
        continue;
      }
      const emit = (group, scope) => {
        const range = match.indices[group];
        if (!range || range[1] <= range[0]) return;
        tokens.push({
          text: text.slice(range[0], range[1]),
          start: range[0],
          end: range[1],
          scope,
          pattern: candidate.index,
        });
      };
      const captures = candidate.definition.captures;
      if (captures && typeof captures === 'object') {
        for (const [key, capture] of Object.entries(captures)) {
          const group = Number(key);
          const scope = typeof capture === 'string' ? capture : capture?.name;
          if (!Number.isInteger(group) || group < 0 || group >= match.length || typeof scope !== 'string') continue;
          emit(group, scope);
        }
      }
      if (typeof candidate.definition.name === 'string') emit(0, candidate.definition.name);
      tokens.sort((a, b) => a.start - b.start || a.end - b.end);
      position = end;
    }
    return tokens;
  };
}

function validateGrammar() {
  const grammar = readJson(GRAMMAR_PATH);
  checkEqual(grammar.scopeName, 'kotlin.enhanced.injection', '[grammar] scopeName');
  checkEqual(grammar.injectionSelector, 'L:source.kotlin - comment - string', '[grammar] injectionSelector');
  check(Array.isArray(grammar.patterns), '[grammar] patterns must be an array');
  const patterns = Array.isArray(grammar.patterns) ? grammar.patterns : [];
  checkEqual(patterns.length, EXPECTED_PATTERN_MATCHES.length, '[grammar] patterns count');

  const regexEntries = [];
  const walk = (node, trail) => {
    if (Array.isArray(node)) {
      node.forEach((item, index) => walk(item, `${trail}[${index}]`));
      return;
    }
    if (!node || typeof node !== 'object') return;
    for (const [key, value] of Object.entries(node)) {
      if (['match', 'begin', 'end', 'while'].includes(key) && typeof value === 'string') {
        regexEntries.push({ trail: `${trail}.${key}`, source: value });
      } else if (value && typeof value === 'object') {
        walk(value, `${trail}.${key}`);
      }
    }
  };
  walk(grammar, 'grammar');
  let compiledCount = 0;
  for (const entry of regexEntries) {
    try {
      new RegExp(entry.source);
      new RegExp(entry.source, 'dy');
      compiledCount++;
    } catch (error) {
      check(false, `[grammar] regex at ${entry.trail} failed to compile: ${error.message}`);
    }
  }
  check(compiledCount === regexEntries.length && regexEntries.length >= patterns.length, `[grammar] compiled ${compiledCount}/${regexEntries.length} regex values`);

  EXPECTED_PATTERN_MATCHES.forEach((expectedMatch, index) => {
    const pattern = patterns[index];
    check(!!pattern, `[grammar] missing pattern #${index}`);
    checkEqual(pattern?.match, expectedMatch, `[grammar] pattern #${index} regex`);
    const scopes = [];
    if (pattern?.captures && typeof pattern.captures === 'object') {
      for (const capture of Object.values(pattern.captures)) {
        scopes.push(typeof capture === 'string' ? capture : capture?.name);
      }
    }
    if (typeof pattern?.name === 'string') scopes.push(pattern.name);
    checkEqual(scopes, EXPECTED_PATTERN_SCOPES[index], `[grammar] pattern #${index} scopes`);
  });

  const tokenize = buildTokenizer(patterns);
  const tokenScopes = (text, value) => tokenize(text).filter((token) => token.text === value).map((token) => token.scope);

  const expectTokens = (code, expected) => {
    const actual = tokenize(code).map((token) => [token.text, token.scope]);
    checkEqual(actual, expected, `[grammar] tokens for ${JSON.stringify(code)}`);
  };
  const expectNoScope = (code, value, scope) => {
    const scopes = tokenScopes(code, value);
    check(!scopes.includes(scope), `[grammar] ${JSON.stringify(code)}: "${value}" must not be ${scope}, got ${JSON.stringify(scopes)}`);
  };

  const {
    TYPE,
    CLASS_TYPE,
    INTERFACE_TYPE,
    ANNOTATION,
    ANNOTATION_PUNCT,
    CALL,
    FUNCTION,
    PROPERTY,
    CONSTANT,
    PARAMETER: IT,
    STORAGE,
    ACCESSOR,
  } = SCOPE;

  expectTokens('fun loadItems() {', [
    ['fun', STORAGE],
    ['loadItems', FUNCTION],
  ]);
  expectNoScope('fun loadItems() {', 'loadItems', CALL);

  expectTokens('val items: List<Record> = ItemRepo.fetchAll()', [
    ['List', TYPE],
    ['Record', TYPE],
    ['ItemRepo', TYPE],
    ['fetchAll', CALL],
  ]);
  expectNoScope('val items: List<Record> = ItemRepo.fetchAll()', 'ItemRepo', CALL);
  expectNoScope('val items: List<Record> = ItemRepo.fetchAll()', 'ItemRepo', CONSTANT);
  expectNoScope('val items: List<Record> = ItemRepo.fetchAll()', 'fetchAll', PROPERTY);
  check(tokenScopes('val items: List<Record> = ItemRepo.fetchAll()', 'val').length === 0, '[grammar] injected grammar must not tokenize "val"');

  expectTokens('val hasActive: Boolean = items.any { it.isActive }', [
    ['Boolean', TYPE],
    ['any', CALL],
    ['it', IT],
    ['isActive', PROPERTY],
  ]);
  expectNoScope('val hasActive: Boolean = items.any { it.isActive }', 'it', CALL);
  expectNoScope('val hasActive: Boolean = items.any { it.isActive }', 'hasActive', CALL);

  expectTokens('val batchSize: Int = max(MAX_BATCH_SIZE, (firstIdx ?: -1) + 1)', [
    ['Int', TYPE],
    ['max', CALL],
    ['MAX_BATCH_SIZE', CONSTANT],
  ]);
  expectNoScope('val batchSize: Int = max(MAX_BATCH_SIZE, (firstIdx ?: -1) + 1)', 'MAX_BATCH_SIZE', TYPE);

  expectTokens('if (hasActive) {', []);
  expectTokens('for (item in items) {', []);
  expectTokens('when (state) {', []);
  expectTokens('while (running) {', []);
  expectTokens('do {', []);
  expectTokens('try {', []);
  expectTokens('else {', []);
  expectTokens('return compute()', [['compute', CALL]]);
  check(tokenScopes('return compute()', 'return').length === 0, '[grammar] "return" must not produce an injection token');

  for (const keyword of CALL_EXCLUDED_KEYWORDS) {
    const code = `${keyword} (arg)`;
    const calls = tokenize(code).filter((token) => token.text === keyword && token.scope === CALL);
    check(calls.length === 0, `[grammar] keyword "${keyword}" must never be classified as ${CALL}`);
  }

  expectTokens('interface Record {', [
    ['interface', STORAGE],
    ['Record', INTERFACE_TYPE],
  ]);
  expectTokens('sealed interface RecordFilter {', [
    ['interface', STORAGE],
    ['RecordFilter', INTERFACE_TYPE],
  ]);
  expectTokens('fun interface ClickHandler {', [
    ['interface', STORAGE],
    ['ClickHandler', INTERFACE_TYPE],
  ]);
  expectTokens('data class ItemRepo(val id: String) : Record {', [
    ['class', STORAGE],
    ['ItemRepo', CLASS_TYPE],
    ['String', TYPE],
    ['Record', TYPE],
  ]);
  expectTokens('enum class Level(val label: String) {', [
    ['class', STORAGE],
    ['Level', CLASS_TYPE],
    ['String', TYPE],
  ]);
  expectTokens('object TimeProvider {', [
    ['object', STORAGE],
    ['TimeProvider', CLASS_TYPE],
  ]);
  expectTokens('typealias Id = String', [
    ['typealias', STORAGE],
    ['Id', CLASS_TYPE],
    ['String', TYPE],
  ]);
  expectTokens('companion object {', []);
  expectNoScope('data class ItemRepo(val id: String) : Record {', 'class', CALL);

  expectTokens('@Marker', [
    ['@', ANNOTATION_PUNCT],
    ['Marker', ANNOTATION],
  ]);
  expectTokens('@Target(AnnotationTarget.CLASS, AnnotationTarget.FUNCTION)', [
    ['@', ANNOTATION_PUNCT],
    ['Target', ANNOTATION],
    ['AnnotationTarget', TYPE],
    ['CLASS', TYPE],
    ['AnnotationTarget', TYPE],
    ['FUNCTION', TYPE],
  ]);
  expectTokens('annotation class Marker', [
    ['class', STORAGE],
    ['Marker', CLASS_TYPE],
  ]);

  expectTokens('fun String.toDisplayName(): String = uppercase()', [
    ['fun', STORAGE],
    ['String', TYPE],
    ['.', ACCESSOR],
    ['toDisplayName', FUNCTION],
    ['String', TYPE],
    ['uppercase', CALL],
  ]);
  expectNoScope('fun String.toDisplayName(): String = uppercase()', 'toDisplayName', CALL);
  expectTokens('fun <T> mapValue(input: T): T = input', [
    ['fun', STORAGE],
    ['<T>', 'entity.name.type.type-parameter.kotlin'],
    ['mapValue', FUNCTION],
    ['T', TYPE],
    ['T', TYPE],
  ]);

  const chain = 'val visible = list.takeIf { it.isNotEmpty() }?.drop(0)?.take(2)';
  expectTokens(chain, [
    ['takeIf', CALL],
    ['it', IT],
    ['isNotEmpty', CALL],
    ['drop', CALL],
    ['take', CALL],
  ]);
  expectNoScope(chain, 'drop', PROPERTY);
  expectNoScope(chain, 'take', PROPERTY);
  expectNoScope(chain, 'it', CALL);

  expectTokens('val firstIdx = items.indexOfFirst { it.isActive }', [
    ['indexOfFirst', CALL],
    ['it', IT],
    ['isActive', PROPERTY],
  ]);
  expectTokens('val activeState = mutableStateOf(false)', [['mutableStateOf', CALL]]);

  expectTokens('val props = user?.profile?.displayName', [
    ['profile', PROPERTY],
    ['displayName', PROPERTY],
  ]);
  expectTokens('val label = item.level.label', [
    ['level', PROPERTY],
    ['label', PROPERTY],
  ]);
  expectTokens('val x = foo.class', []);
  expectTokens('const val MAX_RETRY_COUNT = 3', [['MAX_RETRY_COUNT', CONSTANT]]);

  for (const excludedCall of ['list.get(0)', 'obj.set(1, 2)', 'map.by(key)', 'a.in(b)', 'obj.get() {}', 'foo.if(flag)']) {
    expectTokens(excludedCall, []);
  }
  expectTokens('list.getOrNull(0)', [['getOrNull', CALL]]);
  expectNoScope('list.getOrNull(0)', 'getOrNull', PROPERTY);

  expectTokens('// fakeCall() in comment', []);
  expectTokens('/* fakeCall() block */', []);
  expectTokens('/** KDoc fakeCall() */', []);
  expectTokens('/** fakeCall() */ fun realCall() {}', [
    ['fun', STORAGE],
    ['realCall', FUNCTION],
  ]);
  expectTokens('val s = "fakeCall() ${compute()}"', []);
  expectTokens('val url = "https://example.com/fakeCall()"', []);
  expectTokens("val ch = 'a'", []);
  expectTokens('val total = max(1, 2) // trailing fakeCall()', [['max', CALL]]);
  expectTokens(['// fakeCall() in comment', 'val tip = "fakeCall() ${items.size}"', '/* fakeCall() */', 'val real = compute()'].join('\n'), [['compute', CALL]]);

  const masked = maskKotlin('val s = "abc" // note');
  check(masked.length === 'val s = "abc" // note'.length, '[grammar] maskKotlin must preserve offsets');
  check(!masked.includes('abc') && !masked.includes('note'), '[grammar] maskKotlin must blank comments and strings');

  return { tokenize };
}

function validateLaunch() {
  const launch = readJson(LAUNCH_PATH);
  checkEqual(launch.version, '0.2.0', '[launch] version');
  check(Array.isArray(launch.configurations) && launch.configurations.length > 0, '[launch] configurations must be a non-empty array');
  const config = (launch.configurations ?? []).find((entry) => entry.type === 'extensionHost');
  check(!!config, '[launch] an extensionHost configuration must exist');
  if (!config) return;
  check(typeof config.name === 'string' && config.name.length > 0, '[launch] configuration name must be non-empty');
  checkEqual(config.request, 'launch', '[launch] request');
  check(Array.isArray(config.args), '[launch] args must be an array');
  const args = Array.isArray(config.args) ? config.args : [];
  check(args.some((arg) => arg.startsWith('--extensionDevelopmentPath=')), '[launch] args must include --extensionDevelopmentPath=');
}

try {
  for (const relativePath of [PACKAGE_PATH, THEME_PATH, LIGHT_THEME_PATH, GRAMMAR_PATH, LAUNCH_PATH]) {
    check(fs.existsSync(path.join(ROOT, relativePath)), `[files] missing ${relativePath}`);
  }
  if (failures.length === 0) {
    validatePackage();
    validateIcon();
    validateTheme();
    validateLightTheme();
    validateGrammar();
    validateLaunch();
  }
} catch (error) {
  failures.push(`[unexpected] ${error && error.stack ? error.stack : String(error)}`);
}

if (failures.length > 0) {
  console.error(`Validation failed: ${failures.length} failure(s) out of ${checkCount} checks`);
  for (const failure of failures) console.error(`  ✗ ${failure}`);
  process.exit(1);
}

console.log(`Validation passed: ${checkCount} checks across package.json, icon.png, Storm + Light themes, Kotlin grammar and launch.json`);
