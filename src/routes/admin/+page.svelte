<script lang="ts">
	import { goto } from '$app/navigation';
	import { api, ApiError } from '#lib/api.ts';
	import { authStore } from '#lib/stores/auth.svelte.ts';
	import { toastStore } from '#lib/stores/toast.svelte.ts';
	import type {
		AdminAnalyticsDto,
		AdminUserDto,
		LeadSubmission,
		PostSummaryDto,
		RevisionDetailDto,
		UserRole
	} from '#lib/types.ts';
	import { formatDate, getLeads, statusBadgeMeta, toggleLeadStatus } from '#lib/utils/format.ts';
	import {
		CheckCircle2,
		FileText,
		Inbox,
		Mail,
		Megaphone,
		PenLine,
		Plus,
		Trash2,
		UserPlus,
		Users,
		XCircle
	} from '@lucide/svelte';

	type TabKey = 'queue' | 'posts' | 'team' | 'news' | 'leads';

	let activeTab = $state<TabKey>('queue');
	let loading = $state(true);

	let reviewQueue = $state<RevisionDetailDto[]>([]);
	let allRevisions = $state<RevisionDetailDto[]>([]);
	let publishedPosts = $state<PostSummaryDto[]>([]);
	let users = $state<AdminUserDto[]>([]);
	let analytics = $state<AdminAnalyticsDto | null>(null);
	let newsPosts = $state<PostSummaryDto[]>([]);
	let leads = $state<LeadSubmission[]>([]);

	// Inline reject dialog state
	let rejectingId = $state<string | null>(null);
	let rejectFeedback = $state('');
	let busyId = $state<string | null>(null);

	// Create team member form
	let showCreateUser = $state(false);
	let newEmail = $state('');
	let newName = $state('');
	let newPassword = $state('');
	let newRole = $state<UserRole>('employee');
	let creatingUser = $state(false);

	async function loadDashboard() {
		if (!authStore.isAdmin) return;
		loading = true;
		try {
			const [q, revs, postsRes, usrs, stats, news] = await Promise.all([
				api.listReviewQueue(),
				api.listAllRevisions(),
				api.listPosts({ page: 1, per_page: 50 }),
				api.listUsers(),
				api.getAnalytics(),
				api.listNews()
			]);
			reviewQueue = q;
			allRevisions = revs;
			publishedPosts = postsRes.data;
			users = usrs;
			analytics = stats;
			newsPosts = news;
			leads = getLeads();
		} catch (err) {
			toastStore.error(err instanceof ApiError ? err.message : 'Failed to load admin data.');
		} finally {
			loading = false;
		}
	}

	$effect(() => {
		if (authStore.initialized) {
			if (!authStore.isAuthenticated) {
				void goto('/login');
			} else if (!authStore.isAdmin) {
				void goto('/profile');
			} else {
				void loadDashboard();
			}
		}
	});

	async function handleApprove(id: string) {
		busyId = id;
		try {
			await api.approveRevision(id);
			toastStore.success('Submission approved and published live!');
			await loadDashboard();
		} catch (err) {
			toastStore.error(err instanceof ApiError ? err.message : 'Could not approve submission.');
		} finally {
			busyId = null;
		}
	}

	async function handleRejectSubmit(id: string) {
		if (rejectFeedback.trim().length < 10) {
			toastStore.error('Feedback must be at least 10 characters.');
			return;
		}
		busyId = id;
		try {
			await api.rejectRevision(id, rejectFeedback.trim());
			toastStore.info('Submission rejected with feedback (not published).');
			rejectingId = null;
			rejectFeedback = '';
			await loadDashboard();
		} catch (err) {
			toastStore.error(err instanceof ApiError ? err.message : 'Could not reject submission.');
		} finally {
			busyId = null;
		}
	}

	async function handleDeleteRevision(id: string) {
		busyId = id;
		try {
			await api.adminDeleteRevision(id);
			toastStore.success('Unpublished submission deleted.');
			await loadDashboard();
		} catch (err) {
			toastStore.error(err instanceof ApiError ? err.message : 'Could not delete submission.');
		} finally {
			busyId = null;
		}
	}

	async function handleDeletePublished(id: string) {
		busyId = id;
		try {
			await api.adminDeletePost(id);
			toastStore.success('Published post deleted.');
			await loadDashboard();
		} catch (err) {
			toastStore.error(err instanceof ApiError ? err.message : 'Could not delete published post.');
		} finally {
			busyId = null;
		}
	}

	async function handleCreateUser(e: SubmitEvent) {
		e.preventDefault();
		if (newPassword.length < 12) {
			toastStore.error('Password must be at least 12 characters.');
			return;
		}
		creatingUser = true;
		try {
			await api.createUser({
				email: newEmail.trim(),
				display_name: newName.trim(),
				password: newPassword,
				role: newRole
			});
			toastStore.success(`Created ${newRole} account for ${newEmail.trim()}.`);
			newEmail = '';
			newName = '';
			newPassword = '';
			newRole = 'employee';
			showCreateUser = false;
			await loadDashboard();
		} catch (err) {
			toastStore.error(err instanceof ApiError ? err.message : 'Failed to create user.');
		} finally {
			creatingUser = false;
		}
	}

	async function handleToggleActive(u: AdminUserDto) {
		try {
			await api.updateUser(u.id, { is_active: !u.is_active });
			toastStore.success(`${u.display_name} ${u.is_active ? 'deactivated' : 'activated'}.`);
			await loadDashboard();
		} catch (err) {
			toastStore.error(err instanceof ApiError ? err.message : 'Failed to update user.');
		}
	}

	async function handleRoleChange(u: AdminUserDto, role: UserRole) {
		try {
			await api.updateUser(u.id, { role });
			toastStore.success(`Updated ${u.display_name} role to ${role}.`);
			await loadDashboard();
		} catch (err) {
			toastStore.error(err instanceof ApiError ? err.message : 'Failed to update role.');
		}
	}

	function handleToggleLead(id: string) {
		leads = toggleLeadStatus(id);
	}
</script>

<svelte:head>
	<title>Admin dashboard — ColabNow IT</title>
</svelte:head>

<section class="pt-24 pb-12 sm:pt-28 sm:pb-16">
	<div class="mx-auto max-w-6xl px-4 sm:px-6 lg:px-8">
		<div class="animate-fade-slide-up">
			<h1 class="text-2xl font-extrabold tracking-tight text-slate-900 sm:text-3xl dark:text-white">
				Admin dashboard
			</h1>
			<p class="mt-1.5 text-sm text-slate-600 dark:text-slate-400">
				Review submissions, manage the team, publish news and follow up on leads.
			</p>
		</div>

		<!-- Tabs bar: horizontally scrollable on mobile, wrapping cleanly on tablet+ -->
		<div
			class="card-shadow no-scrollbar mt-6 flex items-center gap-1 overflow-x-auto rounded-2xl border border-slate-200/90 bg-white p-1.5 sm:flex-wrap dark:border-slate-800 dark:bg-[#111520]"
			role="tablist"
		>
			<button
				type="button"
				role="tab"
				aria-selected={activeTab === 'queue'}
				onclick={() => (activeTab = 'queue')}
				class="btn-micro inline-flex shrink-0 items-center gap-2 rounded-xl px-3.5 py-2 text-xs font-medium transition-all sm:px-4 sm:text-sm {activeTab ===
				'queue'
					? 'bg-[#15a3c7] text-white shadow-xs'
					: 'text-slate-600 hover:bg-slate-100 hover:text-slate-900 dark:text-slate-300 dark:hover:bg-slate-800 dark:hover:text-white'}"
			>
				<Inbox class="h-4 w-4" />
				<span>Review queue</span>
				{#if reviewQueue.length > 0}
					<span
						class="rounded-full px-2 py-0.5 text-xs font-bold {activeTab === 'queue'
							? 'bg-white/25 text-white'
							: 'bg-[#e0f5fa] text-[#15a3c7] dark:bg-cyan-950 dark:text-[#7ce0fa]'}"
					>
						{reviewQueue.length}
					</span>
				{/if}
			</button>

			<button
				type="button"
				role="tab"
				aria-selected={activeTab === 'posts'}
				onclick={() => (activeTab = 'posts')}
				class="btn-micro inline-flex shrink-0 items-center gap-2 rounded-xl px-3.5 py-2 text-xs font-medium transition-all sm:px-4 sm:text-sm {activeTab ===
				'posts'
					? 'bg-[#15a3c7] text-white shadow-xs'
					: 'text-slate-600 hover:bg-slate-100 hover:text-slate-900 dark:text-slate-300 dark:hover:bg-slate-800 dark:hover:text-white'}"
			>
				<FileText class="h-4 w-4" />
				<span>All posts</span>
			</button>

			<button
				type="button"
				role="tab"
				aria-selected={activeTab === 'team'}
				onclick={() => (activeTab = 'team')}
				class="btn-micro inline-flex shrink-0 items-center gap-2 rounded-xl px-3.5 py-2 text-xs font-medium transition-all sm:px-4 sm:text-sm {activeTab ===
				'team'
					? 'bg-[#15a3c7] text-white shadow-xs'
					: 'text-slate-600 hover:bg-slate-100 hover:text-slate-900 dark:text-slate-300 dark:hover:bg-slate-800 dark:hover:text-white'}"
			>
				<Users class="h-4 w-4" />
				<span>Team</span>
			</button>

			<button
				type="button"
				role="tab"
				aria-selected={activeTab === 'news'}
				onclick={() => (activeTab = 'news')}
				class="btn-micro inline-flex shrink-0 items-center gap-2 rounded-xl px-3.5 py-2 text-xs font-medium transition-all sm:px-4 sm:text-sm {activeTab ===
				'news'
					? 'bg-[#15a3c7] text-white shadow-xs'
					: 'text-slate-600 hover:bg-slate-100 hover:text-slate-900 dark:text-slate-300 dark:hover:bg-slate-800 dark:hover:text-white'}"
			>
				<Megaphone class="h-4 w-4" />
				<span>News</span>
			</button>

			<button
				type="button"
				role="tab"
				aria-selected={activeTab === 'leads'}
				onclick={() => (activeTab = 'leads')}
				class="btn-micro inline-flex shrink-0 items-center gap-2 rounded-xl px-3.5 py-2 text-xs font-medium transition-all sm:px-4 sm:text-sm {activeTab ===
				'leads'
					? 'bg-[#15a3c7] text-white shadow-xs'
					: 'text-slate-600 hover:bg-slate-100 hover:text-slate-900 dark:text-slate-300 dark:hover:bg-slate-800 dark:hover:text-white'}"
			>
				<Mail class="h-4 w-4" />
				<span>Leads</span>
				{#if leads.filter((l) => l.status === 'new').length > 0}
					<span
						class="rounded-full px-2 py-0.5 text-xs font-bold {activeTab === 'leads'
							? 'bg-white/25 text-white'
							: 'bg-[#e0f5fa] text-[#15a3c7] dark:bg-cyan-950 dark:text-[#7ce0fa]'}"
					>
						{leads.filter((l) => l.status === 'new').length}
					</span>
				{/if}
			</button>
		</div>

		<!-- Tab Panels -->
		<div class="mt-6">
			{#if loading}
				<div class="h-52 animate-pulse rounded-2xl border border-slate-200 bg-white dark:border-slate-800 dark:bg-[#111520]"></div>
			{:else if activeTab === 'queue'}
				{#if reviewQueue.length === 0}
					<div
						class="card-shadow animate-fade-slide-up rounded-2xl border border-dashed border-slate-300/80 bg-white px-6 py-16 text-center dark:border-slate-700 dark:bg-[#111520]"
					>
						<p class="text-base font-semibold text-slate-900 dark:text-white">
							Review queue is clear
						</p>
						<p class="mt-1.5 text-sm text-slate-500 dark:text-slate-400">
							New submissions from authors will appear here.
						</p>
					</div>
				{:else}
					<div class="space-y-4">
						{#each reviewQueue as item (item.id)}
							{@const isOwn = item.author.id === authStore.user?.id}
							<div
								class="card-hover rounded-2xl border border-slate-200/80 bg-white p-6 dark:border-slate-800 dark:bg-[#111520]"
							>
								<div class="flex flex-wrap items-start justify-between gap-4">
									<div class="min-w-0 flex-1">
										<div class="flex flex-wrap items-center gap-2 text-xs">
											<span class="rounded-md bg-[#e0f5fa] px-2.5 py-0.5 font-semibold text-[#15a3c7] dark:bg-cyan-950/70 dark:text-[#7ce0fa]">
												{item.category.name}
											</span>
											<span class="font-medium text-slate-700 dark:text-slate-200">
												{item.author.display_name}
											</span>
											{#if item.submitted_at}
												<span class="text-slate-400">Submitted {formatDate(item.submitted_at)}</span>
											{/if}
										</div>
										<h2 class="mt-2 text-lg font-bold text-slate-900 dark:text-white">
											{item.title}
										</h2>
										<p class="mt-1 text-sm text-slate-500 dark:text-slate-400">{item.summary}</p>
									</div>

									<div class="flex flex-wrap items-center gap-2">
										<a
											href="/write/{item.id}?mode=admin"
											class="btn-micro inline-flex items-center gap-1.5 rounded-xl border border-slate-200 bg-white px-3.5 py-2 text-xs font-semibold text-slate-700 hover:border-cyan-300 hover:text-[#15a3c7] dark:border-slate-700 dark:bg-slate-900 dark:text-slate-200"
										>
											<PenLine class="h-3.5 w-3.5" />
											<span>Read & edit in Editor.js</span>
										</a>

										{#if !isOwn}
											<button
												type="button"
												disabled={busyId === item.id}
												onclick={() => handleApprove(item.id)}
												class="btn-micro inline-flex items-center gap-1.5 rounded-xl bg-[#15a3c7] px-3.5 py-2 text-xs font-semibold text-white hover:bg-[#118dad] disabled:opacity-50"
											>
												<CheckCircle2 class="h-3.5 w-3.5" />
												<span>Approve</span>
											</button>

											<button
												type="button"
												disabled={busyId === item.id}
												onclick={() => {
													rejectingId = rejectingId === item.id ? null : item.id;
													rejectFeedback = '';
												}}
												class="btn-micro inline-flex items-center gap-1.5 rounded-xl border border-rose-200 bg-rose-50 px-3.5 py-2 text-xs font-semibold text-rose-700 hover:bg-rose-100"
											>
												<XCircle class="h-3.5 w-3.5" />
												<span>Reject</span>
											</button>

											<button
												type="button"
												disabled={busyId === item.id}
												onclick={() => handleDeleteRevision(item.id)}
												aria-label="Delete submission"
												class="btn-micro rounded-xl border border-slate-200 p-2 text-slate-400 hover:border-rose-200 hover:bg-rose-50 hover:text-rose-600"
											>
												<Trash2 class="h-3.5 w-3.5" />
											</button>
										{:else}
											<span class="rounded-lg bg-slate-100 px-2.5 py-1.5 text-xs text-slate-500">
												Own post (requires peer admin)
											</span>
										{/if}
									</div>
								</div>

								{#if rejectingId === item.id}
									<div class="animate-fade-slide-up mt-4 rounded-xl border border-rose-200 bg-rose-50/70 p-4">
										<label
											for="reject-{item.id}"
											class="block text-xs font-semibold text-rose-900"
										>
											Rejection feedback (10–2000 chars, post will stay unpublished)
										</label>
										<textarea
											id="reject-{item.id}"
											rows="2"
											bind:value={rejectFeedback}
											placeholder="Explain what needs revision before publication..."
											class="mt-2 w-full rounded-lg border border-rose-200 bg-white px-3 py-2 text-sm focus:border-rose-400 focus:outline-none"
										></textarea>
										<div class="mt-2.5 flex justify-end gap-2">
											<button
												type="button"
												onclick={() => (rejectingId = null)}
												class="rounded-lg border border-slate-200 bg-white px-3 py-1.5 text-xs font-medium text-slate-600"
											>
												Cancel
											</button>
											<button
												type="button"
												disabled={busyId === item.id}
												onclick={() => handleRejectSubmit(item.id)}
												class="rounded-lg bg-rose-600 px-3.5 py-1.5 text-xs font-semibold text-white hover:bg-rose-700"
											>
												Confirm reject
											</button>
										</div>
									</div>
								{/if}
							</div>
						{/each}
					</div>
				{/if}
			{:else if activeTab === 'posts'}
				<div class="space-y-6">
					<!-- Unpublished / Employee Revisions -->
					<div>
						<h2 class="text-sm font-bold tracking-wide text-slate-500 uppercase">
							Submissions & drafts ({allRevisions.length})
						</h2>
						{#if allRevisions.length === 0}
							<div
								class="mt-3 rounded-2xl border border-dashed border-slate-200 bg-white px-6 py-10 text-center text-sm text-slate-500"
							>
								No revisions found yet.
							</div>
						{:else}
							<div class="mt-3 space-y-3">
								{#each allRevisions as rev (rev.id)}
									{@const badge = statusBadgeMeta(rev.status)}
									<div
										class="card-shadow flex flex-wrap items-center justify-between gap-4 rounded-2xl border border-slate-200/90 bg-white p-4 dark:border-slate-800 dark:bg-[#111520]"
									>
										<div class="min-w-0 flex-1">
											<div class="flex flex-wrap items-center gap-2 text-xs">
												<span class="rounded-full border px-2.5 py-0.5 font-semibold {badge.classes}">
													{badge.label}
												</span>
												<span class="rounded-md bg-[#e0f5fa] px-2 py-0.5 font-semibold text-[#15a3c7] dark:bg-cyan-950/70 dark:text-[#7ce0fa]">
													{rev.category.name}
												</span>
												<span class="text-slate-500 dark:text-slate-400">by {rev.author.display_name}</span>
											</div>
											<h3 class="mt-1.5 font-bold text-slate-900 dark:text-white">{rev.title}</h3>
										</div>

										<div class="flex items-center gap-2">
											{#if rev.status !== 'approved'}
												<a
													href="/write/{rev.id}?mode=admin"
													class="btn-micro inline-flex items-center gap-1.5 rounded-xl border border-slate-200 bg-white px-3 py-1.5 text-xs font-semibold text-slate-700 hover:border-cyan-300 hover:text-[#15a3c7]"
												>
													<PenLine class="h-3.5 w-3.5" />
													<span>Edit / Review</span>
												</a>
												<button
													type="button"
													onclick={() => handleDeleteRevision(rev.id)}
													class="btn-micro rounded-xl border border-slate-200 p-1.5 text-slate-400 hover:border-rose-200 hover:bg-rose-50 hover:text-rose-600"
													title="Delete unpublished post"
												>
													<Trash2 class="h-3.5 w-3.5" />
												</button>
											{/if}
										</div>
									</div>
								{/each}
							</div>
						{/if}
					</div>

					<!-- Live Published Posts -->
					<div>
						<h2 class="text-sm font-bold tracking-wide text-slate-500 uppercase">
							Live published posts ({publishedPosts.length})
						</h2>
						{#if publishedPosts.length === 0}
							<div
								class="mt-3 rounded-2xl border border-dashed border-slate-200 bg-white px-6 py-10 text-center text-sm text-slate-500"
							>
								No published posts yet.
							</div>
						{:else}
							<div class="mt-3 space-y-3">
								{#each publishedPosts as post (post.id)}
									<div
										class="card-shadow flex flex-wrap items-center justify-between gap-4 rounded-2xl border border-slate-200/90 bg-white/95 p-4"
									>
										<div class="min-w-0 flex-1">
											<div class="flex items-center gap-2 text-xs">
												<span class="rounded-md bg-[#e0f5fa] px-2 py-0.5 font-semibold text-[#15a3c7]">
													{post.category.name}
												</span>
												<span class="text-slate-400">{formatDate(post.published_at)}</span>
												<span class="text-slate-500">· {post.view_count} views</span>
											</div>
											<a
												href="/insights/{post.slug}"
												class="mt-1 block font-bold text-slate-900 hover:text-[#15a3c7]"
											>
												{post.title}
											</a>
										</div>

										<button
											type="button"
											disabled={busyId === post.id}
											onclick={() => handleDeletePublished(post.id)}
											class="btn-micro inline-flex items-center gap-1.5 rounded-xl border border-rose-200 bg-rose-50 px-3 py-1.5 text-xs font-semibold text-rose-700 hover:bg-rose-100"
										>
											<Trash2 class="h-3.5 w-3.5" />
											<span>Delete</span>
										</button>
									</div>
								{/each}
							</div>
						{/if}
					</div>
				</div>
			{:else if activeTab === 'team'}
				<div class="space-y-6">
					<!-- Analytics Strip -->
					{#if analytics}
						<div class="grid grid-cols-1 gap-4 sm:grid-cols-3">
							<div class="card-shadow rounded-2xl border border-slate-200/90 bg-white p-5 dark:border-slate-800 dark:bg-[#111520]">
								<p class="text-xs font-semibold text-slate-400 uppercase">Published posts</p>
								<p class="mt-1 text-2xl font-extrabold text-slate-900 dark:text-white">{analytics.total_posts}</p>
							</div>
							<div class="card-shadow rounded-2xl border border-slate-200/90 bg-white p-5 dark:border-slate-800 dark:bg-[#111520]">
								<p class="text-xs font-semibold text-slate-400 uppercase">Total reviews</p>
								<p class="mt-1 text-2xl font-extrabold text-slate-900 dark:text-white">{analytics.total_reviews}</p>
							</div>
							<div class="card-shadow rounded-2xl border border-slate-200/90 bg-white p-5 dark:border-slate-800 dark:bg-[#111520]">
								<p class="text-xs font-semibold text-slate-400 uppercase">Team accounts</p>
								<p class="mt-1 text-2xl font-extrabold text-slate-900 dark:text-white">{users.length}</p>
							</div>
						</div>
					{/if}

					<div class="flex items-center justify-between">
						<h2 class="text-lg font-bold text-slate-900 dark:text-white">Team accounts</h2>
						<button
							type="button"
							onclick={() => (showCreateUser = !showCreateUser)}
							class="btn-micro inline-flex items-center gap-2 rounded-xl bg-[#15a3c7] px-4 py-2 text-xs font-semibold text-white hover:bg-[#118dad]"
						>
							<UserPlus class="h-4 w-4" />
							<span>Add team member</span>
						</button>
					</div>

					{#if showCreateUser}
						<form
							onsubmit={handleCreateUser}
							class="animate-fade-slide-up rounded-2xl border border-cyan-200 bg-white p-6 shadow-xs"
						>
							<h3 class="text-sm font-bold text-slate-900">Create employee or admin account</h3>
							<div class="mt-4 grid grid-cols-1 gap-4 sm:grid-cols-2">
								<input
									type="text"
									required
									bind:value={newName}
									placeholder="Full name"
									class="rounded-xl border border-slate-200 px-3.5 py-2 text-sm focus:border-[#15a3c7] focus:outline-none"
								/>
								<input
									type="email"
									required
									bind:value={newEmail}
									placeholder="Email address"
									class="rounded-xl border border-slate-200 px-3.5 py-2 text-sm focus:border-[#15a3c7] focus:outline-none"
								/>
								<input
									type="password"
									required
									minlength="12"
									bind:value={newPassword}
									placeholder="Password (min 12 chars)"
									class="rounded-xl border border-slate-200 px-3.5 py-2 text-sm focus:border-[#15a3c7] focus:outline-none"
								/>
								<select
									bind:value={newRole}
									class="rounded-xl border border-slate-200 px-3.5 py-2 text-sm focus:border-[#15a3c7] focus:outline-none"
								>
									<option value="employee">Employee (Author)</option>
									<option value="admin">Administrator</option>
								</select>
							</div>
							<div class="mt-4 flex justify-end gap-2">
								<button
									type="button"
									onclick={() => (showCreateUser = false)}
									class="rounded-xl border border-slate-200 px-4 py-2 text-xs font-medium text-slate-600"
								>
									Cancel
								</button>
								<button
									type="submit"
									disabled={creatingUser}
									class="btn-micro rounded-xl bg-[#15a3c7] px-4 py-2 text-xs font-semibold text-white hover:bg-[#118dad]"
								>
									{creatingUser ? 'Creating...' : 'Create account'}
								</button>
							</div>
						</form>
					{/if}

					<div class="card-shadow overflow-x-auto rounded-2xl border border-slate-200/90 bg-white dark:border-slate-800 dark:bg-[#111520]">
						<table class="w-full min-w-[560px] text-left text-sm">
							<thead class="border-b border-slate-100 bg-slate-50/70 text-xs text-slate-500 uppercase dark:border-slate-800 dark:bg-slate-900/70 dark:text-slate-400">
								<tr>
									<th class="px-5 py-3">Member</th>
									<th class="px-5 py-3">Role</th>
									<th class="px-5 py-3">Status</th>
									<th class="px-5 py-3 text-right">Actions</th>
								</tr>
							</thead>
							<tbody class="divide-y divide-slate-100 dark:divide-slate-800">
								{#each users as u (u.id)}
									<tr class="hover:bg-slate-50/50 dark:hover:bg-slate-900/50">
										<td class="px-5 py-3.5">
											<p class="font-semibold text-slate-900 dark:text-white">{u.display_name}</p>
											<p class="text-xs text-slate-500 dark:text-slate-400">{u.email}</p>
										</td>
										<td class="px-5 py-3.5">
											<select
												value={u.role}
												disabled={u.id === authStore.user?.id}
												onchange={(e) =>
													handleRoleChange(u, e.currentTarget.value as UserRole)}
												class="rounded-lg border border-slate-200 bg-white px-2.5 py-1 text-xs font-medium text-slate-700 disabled:opacity-60 dark:border-slate-700 dark:bg-slate-900 dark:text-slate-200"
											>
												<option value="employee">employee</option>
												<option value="admin">admin</option>
												<option value="client">client</option>
											</select>
										</td>
										<td class="px-5 py-3.5">
											<span
												class="rounded-full px-2.5 py-0.5 text-xs font-semibold {u.is_active
													? 'bg-emerald-50 text-emerald-700'
													: 'bg-rose-50 text-rose-700'}"
											>
												{u.is_active ? 'Active' : 'Inactive'}
											</span>
										</td>
										<td class="px-5 py-3.5 text-right">
											{#if u.id !== authStore.user?.id}
												<button
													type="button"
													onclick={() => handleToggleActive(u)}
													class="btn-micro rounded-lg border border-slate-200 px-3 py-1 text-xs font-medium text-slate-700 hover:bg-slate-50"
												>
													{u.is_active ? 'Deactivate' : 'Activate'}
												</button>
											{/if}
										</td>
									</tr>
								{/each}
							</tbody>
						</table>
					</div>
				</div>
			{:else if activeTab === 'news'}
				<div class="space-y-4">
					<div class="flex items-center justify-between">
						<h2 class="text-lg font-bold text-slate-900">Company news</h2>
						<a
							href="/write?category=news"
							class="btn-micro inline-flex items-center gap-1.5 rounded-xl bg-[#15a3c7] px-4 py-2 text-xs font-semibold text-white hover:bg-[#118dad]"
						>
							<Plus class="h-4 w-4" />
							<span>Publish news</span>
						</a>
					</div>

					{#if newsPosts.length === 0}
						<div
							class="card-shadow rounded-2xl border border-dashed border-slate-300/80 bg-white/95 px-6 py-14 text-center"
						>
							<p class="text-base font-semibold text-slate-900">No news published yet</p>
							<p class="mt-1 text-sm text-slate-500">
								Publish an announcement under the News category to share company updates.
							</p>
						</div>
					{:else}
						<div class="space-y-3">
							{#each newsPosts as item (item.id)}
								<div
									class="flex items-center justify-between gap-4 rounded-2xl border border-slate-200/80 bg-white p-4"
								>
									<div>
										<span class="text-xs text-slate-400">{formatDate(item.published_at)}</span>
										<a
											href="/insights/{item.slug}"
											class="block font-bold text-slate-900 hover:text-[#15a3c7]"
										>
											{item.title}
										</a>
									</div>
									<button
										type="button"
										onclick={() => handleDeletePublished(item.id)}
										class="btn-micro rounded-xl border border-rose-200 bg-rose-50 px-3 py-1.5 text-xs font-semibold text-rose-700"
									>
										Delete
									</button>
								</div>
							{/each}
						</div>
					{/if}
				</div>
			{:else if activeTab === 'leads'}
				{#if leads.length === 0}
					<div
						class="card-shadow rounded-2xl border border-dashed border-slate-300/80 bg-white/95 px-6 py-14 text-center"
					>
						<p class="text-base font-semibold text-slate-900">No leads yet</p>
						<p class="mt-1 text-sm text-slate-500">
							Inquiries submitted through "Talk to our team" will show up here.
						</p>
					</div>
				{:else}
					<div class="space-y-3">
						{#each leads as lead (lead.id)}
							<div
								class="flex flex-wrap items-start justify-between gap-4 rounded-2xl border border-slate-200/80 bg-white p-5"
							>
								<div class="space-y-1">
									<div class="flex items-center gap-2 text-xs">
										<span
											class="rounded-full px-2.5 py-0.5 font-semibold {lead.status === 'new'
												? 'bg-[#e0f5fa] text-[#15a3c7]'
												: 'bg-slate-100 text-slate-600'}"
										>
											{lead.status === 'new' ? 'New lead' : 'Contacted'}
										</span>
										<span class="text-slate-400">{formatDate(lead.created_at)}</span>
									</div>
									<h3 class="font-bold text-slate-900">
										{lead.name}
										{#if lead.company}
											<span class="font-normal text-slate-500">· {lead.company}</span>
										{/if}
									</h3>
									<p class="text-xs font-medium text-[#15a3c7]">{lead.work_email}</p>
									<p class="pt-1 text-sm text-slate-600">{lead.message}</p>
								</div>

								<button
									type="button"
									onclick={() => handleToggleLead(lead.id)}
									class="btn-micro rounded-xl border border-slate-200 bg-white px-3.5 py-1.5 text-xs font-semibold text-slate-700 hover:border-cyan-300"
								>
									{lead.status === 'new' ? 'Mark contacted' : 'Reopen'}
								</button>
							</div>
						{/each}
					</div>
				{/if}
			{/if}
		</div>
	</div>
</section>
