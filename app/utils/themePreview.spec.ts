import { describe, expect, it } from 'vitest';
import type { ThemeContent } from '../themeFamily.js';
import { escapeXml, renderThemePreview } from './themePreview.js';

const theme = (overrides: Partial<ThemeContent> = {}): ThemeContent => ({
  name: 'Theme',
  appearance: 'dark',
  style: { 'editor.background': '#000000', text: '#FFFFFF', syntax: { keyword: { color: '#FF0000' } } },
  ...overrides,
});

describe('escapeXml', () => {
  it('escapes markup and quote characters', () => {
    expect(escapeXml(`<a href="x">'&'</a>`)).toBe('&lt;a href=&quot;x&quot;&gt;&apos;&amp;&apos;&lt;/a&gt;');
  });

  it('drops characters XML cannot represent', () => {
    expect(escapeXml('a\u0000b\u001Fc\uD800d')).toBe('abcd');
  });
});

describe('renderThemePreview', () => {
  it('omits attributes for absent values', () => {
    const svg = renderThemePreview(theme({ style: {} }));
    expect(svg).not.toMatch(/="(undefined|null)?"/);
  });
});
