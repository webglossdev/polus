import { describe, expect, it } from 'vitest';
import { resolveQuizTheme } from '../src/hooks/useQuizTheme';

describe('resolveQuizTheme', () => {
  it('defaults to dark when nothing was chosen', () => {
    expect(resolveQuizTheme(null)).toBe('dark');
  });

  it('honors a stored choice of dark or light', () => {
    expect(resolveQuizTheme('dark')).toBe('dark');
    expect(resolveQuizTheme('light')).toBe('light');
  });

  it('ignores unknown values in storage and falls back to dark', () => {
    expect(resolveQuizTheme('purple')).toBe('dark');
    expect(resolveQuizTheme('')).toBe('dark');
  });
});
