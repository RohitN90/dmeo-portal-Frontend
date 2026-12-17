import type { LeadSubmission, PostStatus } from '#lib/types.ts';

export function formatDate(isoDate: string): string {
	const d = new Date(isoDate);
	if (Number.isNaN(d.getTime())) return isoDate;
	return d.toLocaleDateString('en-GB', {
		day: 'numeric',
		month: 'short',
		year: 'numeric'
	});
}

export function estimateReadTime(text: string): number {
	const words = text
		.replace(/<[^>]*>/g, ' ')
		.trim()
		.split(/\s+/)
		.filter(Boolean).length;
	return Math.max(1, Math.ceil(words / 200));
}

export function slugify(input: string): string {
	return input
		.toLowerCase()
		.trim()
		.replace(/[^a-z0-9\s-]/g, '')
		.replace(/\s+/g, '-')
		.replace(/-+/g, '-')
		.replace(/^-|-$/g, '');
}

export function statusBadgeMeta(status: PostStatus): {
	label: string;
	classes: string;
} {
	switch (status) {
		case 'draft':
			return {
				label: 'Draft',
				classes: 'bg-slate-100 text-slate-700 border-slate-200'
			};
		case 'pending_review':
			return {
				label: 'Pending review',
				classes: 'bg-amber-50 text-amber-700 border-amber-200'
			};
		case 'approved':
			return {
				label: 'Published',
				classes: 'bg-emerald-50 text-emerald-700 border-emerald-200'
			};
		case 'rejected':
			return {
				label: 'Changes requested',
				classes: 'bg-rose-50 text-rose-700 border-rose-200'
			};
	}
}

// Local-only profile extras (bio & avatar data URL) since backend stores display_name, email, role
export interface LocalProfileMeta {
	bio: string;
	avatarDataUrl?: string;
}

export function getLocalProfileMeta(userId: string): LocalProfileMeta {
	if (typeof window === 'undefined') return { bio: '' };
	try {
		const raw = localStorage.getItem(`colabnow_profile_${userId}`);
		if (!raw) return { bio: '' };
		return JSON.parse(raw) as LocalProfileMeta;
	} catch {
		return { bio: '' };
	}
}

export function saveLocalProfileMeta(userId: string, meta: LocalProfileMeta) {
	if (typeof window === 'undefined') return;
	localStorage.setItem(`colabnow_profile_${userId}`, JSON.stringify(meta));
}

// Local leads persistence for "Talk to our team" -> Admin Dashboard Leads tab
const LEADS_KEY = 'colabnow_contact_leads';

export function getLeads(): LeadSubmission[] {
	if (typeof window === 'undefined') return [];
	try {
		const raw = localStorage.getItem(LEADS_KEY);
		if (!raw) return [];
		return JSON.parse(raw) as LeadSubmission[];
	} catch {
		return [];
	}
}

export function addLead(input: {
	name: string;
	work_email: string;
	company: string;
	message: string;
}): LeadSubmission {
	const lead: LeadSubmission = {
		id: `lead-${Date.now()}`,
		name: input.name.trim(),
		work_email: input.work_email.trim(),
		company: input.company.trim(),
		message: input.message.trim(),
		created_at: new Date().toISOString(),
		status: 'new'
	};
	if (typeof window !== 'undefined') {
		const existing = getLeads();
		localStorage.setItem(LEADS_KEY, JSON.stringify([lead, ...existing]));
	}
	return lead;
}

export function toggleLeadStatus(id: string): LeadSubmission[] {
	const existing = getLeads();
	const updated = existing.map((l) =>
		l.id === id ? { ...l, status: l.status === 'new' ? ('contacted' as const) : ('new' as const) } : l
	);
	if (typeof window !== 'undefined') {
		localStorage.setItem(LEADS_KEY, JSON.stringify(updated));
	}
	return updated;
}
