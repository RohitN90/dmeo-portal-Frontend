export type ThemeMode = 'light' | 'dark';

const THEME_KEY = 'colabnow_theme';

function readInitialTheme(): ThemeMode {
	if (typeof window === 'undefined') return 'light';
	try {
		const saved = localStorage.getItem(THEME_KEY);
		if (saved === 'dark' || saved === 'light') return saved;
	} catch {
		// Ignore storage access failures
	}
	return typeof document !== 'undefined' && document.documentElement.classList.contains('dark')
		? 'dark'
		: 'light';
}

class ThemeStore {
	mode = $state<ThemeMode>(readInitialTheme());

	get isDark(): boolean {
		return this.mode === 'dark';
	}

	init() {
		if (typeof window === 'undefined') return;
		this.mode = readInitialTheme();
		this.applyDomClass();
	}

	set(next: ThemeMode) {
		this.mode = next;
		if (typeof window !== 'undefined') {
			localStorage.setItem(THEME_KEY, next);
		}
		this.applyDomClass();
	}

	toggle() {
		this.set(this.mode === 'light' ? 'dark' : 'light');
	}

	private applyDomClass() {
		if (typeof document === 'undefined') return;
		const isDark = this.mode === 'dark';
		document.documentElement.classList.toggle('dark', isDark);
		document.documentElement.style.colorScheme = isDark ? 'dark' : 'light';
	}
}

export const themeStore = new ThemeStore();
