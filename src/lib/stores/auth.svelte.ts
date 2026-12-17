import type { UserSummaryDto } from '#lib/types.ts';

class AuthStore {
	user = $state<UserSummaryDto | null>(null);
	accessToken = $state<string | null>(null);
	initialized = $state(false);
	loading = $state(false);

	get isAuthenticated(): boolean {
		return Boolean(this.user && this.accessToken);
	}

	get isAdmin(): boolean {
		return this.user?.role === 'admin';
	}

	get isEmployee(): boolean {
		return this.user?.role === 'employee';
	}

	get canWrite(): boolean {
		return this.user?.role === 'employee' || this.user?.role === 'admin';
	}

	setSession(accessToken: string, user: UserSummaryDto) {
		this.accessToken = accessToken;
		this.user = user;
		this.initialized = true;
	}

	updateUser(user: UserSummaryDto) {
		this.user = user;
	}

	clearSession() {
		this.accessToken = null;
		this.user = null;
		this.initialized = true;
	}
}

export const authStore = new AuthStore();
