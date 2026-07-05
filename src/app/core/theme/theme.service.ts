import { Injectable, computed, effect, signal } from '@angular/core';

export type ThemeMode = 'light' | 'dark' | 'system';

const STORAGE_KEY = 'attornatus:theme';

/**
 * Serviço de tema baseado em Signals. Persiste a preferência do usuário
 * (claro / escuro / automático) no localStorage e aplica o tema efetivo
 * via atributo `data-theme` no elemento raiz, que dirige as variáveis CSS
 * globais (ver styles.scss).
 */
@Injectable({ providedIn: 'root' })
export class ThemeService {
  private readonly media = window.matchMedia('(prefers-color-scheme: dark)');

  private readonly systemPrefersDark = signal(this.media.matches);
  readonly mode = signal<ThemeMode>(this.readInitialMode());

  readonly effectiveTheme = computed<'light' | 'dark'>(() => {
    const mode = this.mode();
    if (mode === 'system') {
      return this.systemPrefersDark() ? 'dark' : 'light';
    }
    return mode;
  });

  constructor() {
    this.media.addEventListener('change', (event) => this.systemPrefersDark.set(event.matches));

    effect(() => {
      const theme = this.effectiveTheme();
      document.documentElement.setAttribute('data-theme', theme);
      localStorage.setItem(STORAGE_KEY, this.mode());
    });
  }

  setMode(mode: ThemeMode): void {
    this.mode.set(mode);
  }

  private readInitialMode(): ThemeMode {
    const stored = localStorage.getItem(STORAGE_KEY);
    if (stored === 'light' || stored === 'dark' || stored === 'system') {
      return stored;
    }
    return 'system';
  }
}
