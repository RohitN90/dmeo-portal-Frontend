export type UserRole = 'client' | 'employee' | 'admin';

export type PostStatus = 'draft' | 'pending_review' | 'approved' | 'rejected';

export type ReviewDecision = 'approved' | 'rejected';

export interface UserSummaryDto {
	id: string;
	email: string;
	display_name: string;
	role: UserRole;
	is_active: boolean;
}

export interface AuthResponse {
	access_token: string;
	token_type: string;
	expires_in_seconds: number;
	user: UserSummaryDto;
}

export interface CategoryDto {
	id: string;
	slug: string;
	name: string;
}

export interface AuthorSummaryDto {
	id: string;
	display_name: string;
	role: UserRole;
}

export interface PostSummaryDto {
	id: string;
	slug: string;
	title: string;
	summary: string;
	cover_image_url: string | null;
	category: CategoryDto;
	author: AuthorSummaryDto;
	published_at: string;
	view_count: number;
}

export interface PostDetailDto extends PostSummaryDto {
	content_markdown: string;
	content_html: string;
	current_revision_id: string | null;
}

export interface PaginationMeta {
	current_page: number;
	per_page: number;
	total_items: number;
	total_pages: number;
}

export interface PaginatedResponse<T> {
	data: T[];
	meta: PaginationMeta;
}

export interface ApiResponse<T> {
	data: T;
}

export interface ReviewHistoryDto {
	id: string;
	admin_id: string;
	admin_name: string;
	decision: ReviewDecision;
	feedback: string | null;
	decided_at: string;
}

export interface RevisionDetailDto {
	id: string;
	post_id: string | null;
	title: string;
	summary: string;
	content_markdown: string;
	cover_image_url: string | null;
	status: PostStatus;
	category: CategoryDto;
	author: AuthorSummaryDto;
	submitted_at: string | null;
	version_number: number;
	created_at: string;
	latest_feedback: string | null;
	reviews: ReviewHistoryDto[];
}

export interface EmployeePostListItemDto {
	id: string;
	post_id: string | null;
	title: string;
	summary: string;
	status: PostStatus;
	category: CategoryDto;
	version_number: number;
	submitted_at: string | null;
	updated_at: string;
	latest_feedback: string | null;
}

export interface EmployeeStatsDto {
	written_count: number;
	pending_count: number;
	approved_count: number;
	rejected_count: number;
}

export interface AdminUserDto {
	id: string;
	email: string;
	display_name: string;
	role: UserRole;
	is_active: boolean;
	failed_login_count: number;
	locked_until: string | null;
	last_login_at: string | null;
	created_at: string;
}

export interface EmployeeAnalyticsDto {
	employee_id: string;
	employee_name: string;
	written_count: number;
	approved_count: number;
	rejected_count: number;
	approval_rate_percent: number;
	avg_review_time_hours: number;
}

export interface AdminAnalyticsDto {
	total_posts: number;
	total_reviews: number;
	employee_analytics: EmployeeAnalyticsDto[];
}

export interface AuditLogEntryDto {
	id: string;
	actor_id: string | null;
	actor_name: string | null;
	action: string;
	entity_type: string;
	entity_id: string | null;
	ip: string | null;
	metadata: Record<string, unknown>;
	created_at: string;
}

export interface CreateDraftPayload {
	title: string;
	summary: string;
	content_markdown: string;
	category_id: string;
	cover_image_url?: string | null;
}

export interface LeadSubmission {
	id: string;
	name: string;
	work_email: string;
	company: string;
	message: string;
	created_at: string;
	status: 'new' | 'contacted';
}
