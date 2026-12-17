import { authStore } from '#lib/stores/auth.svelte.ts';
import type {
	AdminAnalyticsDto,
	AdminUserDto,
	ApiResponse,
	AuditLogEntryDto,
	AuthResponse,
	CategoryDto,
	CreateDraftPayload,
	EmployeePostListItemDto,
	EmployeeStatsDto,
	PaginatedResponse,
	PostDetailDto,
	PostSummaryDto,
	RevisionDetailDto,
	UserRole,
	UserSummaryDto
} from '#lib/types.ts';

const API_BASE = (import.meta.env.VITE_API_BASE_URL as string | undefined)?.replace(/\/$/, '') ?? '';

export class ApiError extends Error {
	status: number;
	code: string;
	details?: unknown;

	constructor(status: number, code: string, message: string, details?: unknown) {
		super(message);
		this.name = 'ApiError';
		this.status = status;
		this.code = code;
		this.details = details;
	}
}

let refreshPromise: Promise<string | null> | null = null;

export async function silentRefreshSession(): Promise<string | null> {
	if (refreshPromise) {
		return refreshPromise;
	}

	refreshPromise = (async () => {
		try {
			const res = await fetch(`${API_BASE}/api/v1/auth/refresh`, {
				method: 'POST',
				credentials: 'include',
				headers: {
					'X-Requested-With': 'XMLHttpRequest'
				}
			});

			if (!res.ok) {
				authStore.clearSession();
				return null;
			}

			const payload = (await res.json()) as ApiResponse<AuthResponse>;
			authStore.setSession(payload.data.access_token, payload.data.user);
			return payload.data.access_token;
		} catch {
			authStore.clearSession();
			return null;
		} finally {
			refreshPromise = null;
		}
	})();

	return refreshPromise;
}

async function parseError(res: Response): Promise<ApiError> {
	try {
		const body = (await res.json()) as {
			error?: { code?: string; message?: string; details?: unknown };
		};
		if (body?.error) {
			let msg = body.error.message || `Request failed (${res.status})`;
			// Surface validator field details clearly if present
			if (body.error.details && typeof body.error.details === 'object') {
				const entries = Object.entries(body.error.details as Record<string, unknown>);
				const firstField = entries[0]?.[1];
				if (Array.isArray(firstField) && firstField[0] && typeof firstField[0] === 'object') {
					const firstMsg = (firstField[0] as { message?: string }).message;
					if (firstMsg) msg = firstMsg;
				}
			}
			return new ApiError(res.status, body.error.code ?? 'API_ERROR', msg, body.error.details);
		}
	} catch {
		// fall through
	}
	return new ApiError(res.status, 'HTTP_ERROR', `Request failed with status ${res.status}`);
}

async function request<T>(
	path: string,
	options: RequestInit & { skipAuthRetry?: boolean } = {}
): Promise<T> {
	const { skipAuthRetry = false, headers: customHeaders, ...rest } = options;

	const headers = new Headers(customHeaders);
	if (!headers.has('Content-Type') && rest.body && !(rest.body instanceof FormData)) {
		headers.set('Content-Type', 'application/json');
	}
	if (authStore.accessToken && !headers.has('Authorization')) {
		headers.set('Authorization', `Bearer ${authStore.accessToken}`);
	}

	const res = await fetch(`${API_BASE}${path}`, {
		...rest,
		credentials: 'include',
		headers
	});

	if (res.status === 401 && !skipAuthRetry && !path.startsWith('/api/v1/auth/')) {
		const newToken = await silentRefreshSession();
		if (newToken) {
			headers.set('Authorization', `Bearer ${newToken}`);
			const retryRes = await fetch(`${API_BASE}${path}`, {
				...rest,
				credentials: 'include',
				headers
			});
			if (!retryRes.ok) {
				throw await parseError(retryRes);
			}
			return (await retryRes.json()) as T;
		}
	}

	if (!res.ok) {
		throw await parseError(res);
	}

	return (await res.json()) as T;
}

export const api = {
	// Public
	health: () => request<{ status: string }>('/api/v1/health'),

	listCategories: async (): Promise<CategoryDto[]> => {
		const res = await request<ApiResponse<CategoryDto[]>>('/api/v1/categories');
		return res.data;
	},

	listPosts: async (params?: {
		page?: number;
		per_page?: number;
		category?: string;
		search?: string;
	}): Promise<PaginatedResponse<PostSummaryDto>> => {
		const qs = new URLSearchParams();
		if (params?.page) qs.set('page', String(params.page));
		if (params?.per_page) qs.set('per_page', String(params.per_page));
		if (params?.category) qs.set('category', params.category);
		if (params?.search) qs.set('search', params.search);
		const query = qs.toString();
		return request<PaginatedResponse<PostSummaryDto>>(
			`/api/v1/posts${query ? `?${query}` : ''}`
		);
	},

	getPostBySlug: async (slug: string): Promise<PostDetailDto> => {
		const res = await request<ApiResponse<PostDetailDto>>(
			`/api/v1/posts/${encodeURIComponent(slug)}`
		);
		return res.data;
	},

	listNews: async (): Promise<PostSummaryDto[]> => {
		const res = await request<ApiResponse<PostSummaryDto[]>>('/api/v1/news');
		return res.data;
	},

	// Auth
	login: async (email: string, password: string): Promise<AuthResponse> => {
		const res = await request<ApiResponse<AuthResponse>>('/api/v1/auth/login', {
			method: 'POST',
			body: JSON.stringify({ email, password }),
			skipAuthRetry: true
		});
		authStore.setSession(res.data.access_token, res.data.user);
		return res.data;
	},

	register: async (
		email: string,
		display_name: string,
		password: string
	): Promise<UserSummaryDto> => {
		const res = await request<ApiResponse<UserSummaryDto>>('/api/v1/auth/register', {
			method: 'POST',
			body: JSON.stringify({ email, display_name, password }),
			skipAuthRetry: true
		});
		return res.data;
	},

	logout: async (): Promise<void> => {
		try {
			await request('/api/v1/auth/logout', { method: 'POST', skipAuthRetry: true });
		} finally {
			authStore.clearSession();
		}
	},

	getMe: async (): Promise<UserSummaryDto> => {
		const res = await request<ApiResponse<UserSummaryDto>>('/api/v1/auth/me');
		authStore.updateUser(res.data);
		return res.data;
	},

	updateMe: async (display_name: string): Promise<UserSummaryDto> => {
		const res = await request<ApiResponse<UserSummaryDto>>('/api/v1/auth/me', {
			method: 'PATCH',
			body: JSON.stringify({ display_name })
		});
		authStore.updateUser(res.data);
		return res.data;
	},

	// Employee
	listMyPosts: async (): Promise<EmployeePostListItemDto[]> => {
		const res = await request<ApiResponse<EmployeePostListItemDto[]>>('/api/v1/me/posts');
		return res.data;
	},

	getMyPost: async (id: string): Promise<RevisionDetailDto> => {
		const res = await request<ApiResponse<RevisionDetailDto>>(`/api/v1/me/posts/${id}`);
		return res.data;
	},

	createMyPost: async (payload: CreateDraftPayload): Promise<RevisionDetailDto> => {
		const res = await request<ApiResponse<RevisionDetailDto>>('/api/v1/me/posts', {
			method: 'POST',
			body: JSON.stringify(payload)
		});
		return res.data;
	},

	updateMyPost: async (id: string, payload: CreateDraftPayload): Promise<RevisionDetailDto> => {
		const res = await request<ApiResponse<RevisionDetailDto>>(`/api/v1/me/posts/${id}`, {
			method: 'PUT',
			body: JSON.stringify(payload)
		});
		return res.data;
	},

	deleteMyPost: async (id: string): Promise<void> => {
		await request(`/api/v1/me/posts/${id}`, { method: 'DELETE' });
	},

	submitMyPost: async (id: string): Promise<RevisionDetailDto> => {
		const res = await request<ApiResponse<RevisionDetailDto>>(`/api/v1/me/posts/${id}/submit`, {
			method: 'POST'
		});
		return res.data;
	},

	getMyStats: async (): Promise<EmployeeStatsDto> => {
		const res = await request<ApiResponse<EmployeeStatsDto>>('/api/v1/me/stats');
		return res.data;
	},

	// Admin
	listReviewQueue: async (): Promise<RevisionDetailDto[]> => {
		const res = await request<ApiResponse<RevisionDetailDto[]>>('/api/v1/admin/review-queue');
		return res.data;
	},

	getReviewQueueItem: async (id: string): Promise<RevisionDetailDto> => {
		const res = await request<ApiResponse<RevisionDetailDto>>(`/api/v1/admin/review-queue/${id}`);
		return res.data;
	},

	approveRevision: async (id: string): Promise<RevisionDetailDto> => {
		const res = await request<ApiResponse<RevisionDetailDto>>(
			`/api/v1/admin/review-queue/${id}/approve`,
			{ method: 'POST' }
		);
		return res.data;
	},

	rejectRevision: async (id: string, feedback: string): Promise<RevisionDetailDto> => {
		const res = await request<ApiResponse<RevisionDetailDto>>(
			`/api/v1/admin/review-queue/${id}/reject`,
			{
				method: 'POST',
				body: JSON.stringify({ feedback })
			}
		);
		return res.data;
	},

	listAllRevisions: async (): Promise<RevisionDetailDto[]> => {
		const res = await request<ApiResponse<RevisionDetailDto[]>>('/api/v1/admin/revisions');
		return res.data;
	},

	adminUpdateRevision: async (
		id: string,
		payload: CreateDraftPayload
	): Promise<RevisionDetailDto> => {
		const res = await request<ApiResponse<RevisionDetailDto>>(`/api/v1/admin/revisions/${id}`, {
			method: 'PUT',
			body: JSON.stringify(payload)
		});
		return res.data;
	},

	adminDeleteRevision: async (id: string): Promise<void> => {
		await request(`/api/v1/admin/revisions/${id}`, { method: 'DELETE' });
	},

	adminDeletePost: async (id: string): Promise<void> => {
		await request(`/api/v1/admin/posts/${id}`, { method: 'DELETE' });
	},

	listUsers: async (): Promise<AdminUserDto[]> => {
		const res = await request<ApiResponse<AdminUserDto[]>>('/api/v1/admin/users');
		return res.data;
	},

	createUser: async (payload: {
		email: string;
		display_name: string;
		password: string;
		role: UserRole;
	}): Promise<AdminUserDto> => {
		const res = await request<ApiResponse<AdminUserDto>>('/api/v1/admin/users', {
			method: 'POST',
			body: JSON.stringify(payload)
		});
		return res.data;
	},

	updateUser: async (
		id: string,
		payload: { role?: UserRole; is_active?: boolean }
	): Promise<AdminUserDto> => {
		const res = await request<ApiResponse<AdminUserDto>>(`/api/v1/admin/users/${id}`, {
			method: 'PATCH',
			body: JSON.stringify(payload)
		});
		return res.data;
	},

	getAnalytics: async (): Promise<AdminAnalyticsDto> => {
		const res = await request<ApiResponse<AdminAnalyticsDto>>('/api/v1/admin/analytics');
		return res.data;
	},

	getAuditLog: async (): Promise<AuditLogEntryDto[]> => {
		const res = await request<ApiResponse<AuditLogEntryDto[]>>('/api/v1/admin/audit-log');
		return res.data;
	}
};
