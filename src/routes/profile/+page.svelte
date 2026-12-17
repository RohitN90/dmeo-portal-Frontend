<script lang="ts">
	import { onMount } from 'svelte';
	import { goto } from '$app/navigation';
	import { api, ApiError } from '#lib/api.ts';
	import { authStore } from '#lib/stores/auth.svelte.ts';
	import { toastStore } from '#lib/stores/toast.svelte.ts';
	import type { EmployeePostListItemDto } from '#lib/types.ts';
	import {
		formatDate,
		getLocalProfileMeta,
		saveLocalProfileMeta,
		statusBadgeMeta
	} from '#lib/utils/format.ts';
	import { AlertTriangle, PenLine, Send, Trash2, User } from '@lucide/svelte';

	let fullName = $state('');
	let bio = $state('');
	let avatarDataUrl = $state<string | undefined>(undefined);
	let savingProfile = $state(false);

	let myPosts = $state<EmployeePostListItemDto[]>([]);
	let loadingPosts = $state(true);
	let actionBusyId = $state<string | null>(null);
	let fileInput: HTMLInputElement | undefined = $state();

	async function loadProfileData() {
		if (!authStore.user) return;
		fullName = authStore.user.display_name;
		const local = getLocalProfileMeta(authStore.user.id);
		bio = local.bio;
		avatarDataUrl = local.avatarDataUrl;

		if (authStore.canWrite) {
			loadingPosts = true;
			try {
				myPosts = await api.listMyPosts();
			} catch {
				myPosts = [];
			} finally {
				loadingPosts = false;
			}
		} else {
			loadingPosts = false;
		}
	}

	$effect(() => {
		if (authStore.initialized && !authStore.isAuthenticated) {
			void goto('/login');
		}
	});

	onMount(() => {
		if (authStore.isAuthenticated) {
			void loadProfileData();
		} else {
			const unwatch = setInterval(() => {
				if (authStore.initialized) {
					clearInterval(unwatch);
					if (authStore.isAuthenticated) void loadProfileData();
				}
			}, 80);
			return () => clearInterval(unwatch);
		}
	});

	function handleAvatarChange(e: Event) {
		const target = e.currentTarget as HTMLInputElement;
		const file = target.files?.[0];
		if (!file) return;
		if (file.size > 1024 * 1024) {
			toastStore.error('Please pick an avatar image smaller than 1 MB.');
			return;
		}
		const reader = new FileReader();
		reader.onload = () => {
			avatarDataUrl = String(reader.result);
			if (authStore.user) {
				saveLocalProfileMeta(authStore.user.id, { bio, avatarDataUrl });
			}
			toastStore.success('Avatar updated.');
		};
		reader.readAsDataURL(file);
	}

	async function handleSaveProfile(e: SubmitEvent) {
		e.preventDefault();
		if (!authStore.user) return;
		if (fullName.trim().length < 2) {
			toastStore.error('Full name must be at least 2 characters.');
			return;
		}

		savingProfile = true;
		try {
			await api.updateMe(fullName.trim());
			saveLocalProfileMeta(authStore.user.id, { bio: bio.trim(), avatarDataUrl });
			toastStore.success('Profile saved.');
		} catch (err) {
			toastStore.error(err instanceof ApiError ? err.message : 'Failed to save profile.');
		} finally {
			savingProfile = false;
		}
	}

	async function handleSubmitPost(id: string) {
		actionBusyId = id;
		try {
			await api.submitMyPost(id);
			toastStore.success('Article submitted for admin review.');
			myPosts = await api.listMyPosts();
		} catch (err) {
			toastStore.error(err instanceof ApiError ? err.message : 'Could not submit article.');
		} finally {
			actionBusyId = null;
		}
	}

	async function handleDeleteDraft(id: string) {
		actionBusyId = id;
		try {
			await api.deleteMyPost(id);
			toastStore.success('Draft deleted.');
			myPosts = myPosts.filter((p) => p.id !== id);
		} catch (err) {
			toastStore.error(err instanceof ApiError ? err.message : 'Could not delete draft.');
		} finally {
			actionBusyId = null;
		}
	}
</script>

<svelte:head>
	<title>My profile — ColabNow IT</title>
</svelte:head>

<section class="pt-24 pb-12 sm:pt-28 sm:pb-16">
	<div class="mx-auto max-w-4xl px-4 sm:px-6 lg:px-8">
		<h1 class="animate-fade-slide-up text-2xl font-extrabold tracking-tight text-slate-900 sm:text-3xl dark:text-white">
			My profile
		</h1>

		{#if authStore.user}
			<!-- Profile Card -->
			<form
				onsubmit={handleSaveProfile}
				class="card-shadow animate-fade-slide-up mt-6 rounded-2xl border border-slate-200/90 bg-white p-5 sm:p-8 dark:border-slate-800 dark:bg-[#111520]"
			>
				<div class="flex flex-col gap-6 sm:flex-row sm:items-start">
					<!-- Avatar Column -->
					<div class="flex flex-col items-center gap-2.5 sm:w-32">
						<div
							class="flex h-24 w-24 items-center justify-center overflow-hidden rounded-full bg-[#d9f3fa] text-[#15a3c7] dark:bg-cyan-950 dark:text-[#7ce0fa]"
						>
							{#if avatarDataUrl}
								<img src={avatarDataUrl} alt="Avatar" class="h-full w-full object-cover" />
							{:else}
								<User class="h-9 w-9" />
							{/if}
						</div>
						<input
							bind:this={fileInput}
							type="file"
							accept="image/*"
							onchange={handleAvatarChange}
							class="hidden"
						/>
						<button
							type="button"
							onclick={() => fileInput?.click()}
							class="text-xs font-semibold text-[#15a3c7] transition-colors hover:text-[#118dad] dark:text-[#7ce0fa]"
						>
							Change avatar
						</button>
					</div>

					<!-- Fields Column -->
					<div class="flex-1 space-y-4">
						<div>
							<label for="profile-name" class="block text-sm font-semibold text-slate-800 dark:text-slate-200">
								Full name
							</label>
							<input
								id="profile-name"
								type="text"
								required
								bind:value={fullName}
								class="mt-1.5 w-full rounded-xl border border-slate-200 bg-white px-3.5 py-2.5 text-sm text-slate-900 transition-colors focus:border-[#15a3c7] focus:ring-2 focus:ring-[#15a3c7]/20 focus:outline-none dark:border-slate-700 dark:bg-slate-900 dark:text-white"
							/>
						</div>

						<div>
							<label for="profile-bio" class="block text-sm font-semibold text-slate-800 dark:text-slate-200">
								Bio
							</label>
							<textarea
								id="profile-bio"
								rows="3"
								bind:value={bio}
								placeholder="A line or two about what you work on..."
								class="mt-1.5 w-full rounded-xl border border-slate-200 bg-white px-3.5 py-2.5 text-sm text-slate-900 placeholder-slate-400 transition-colors focus:border-[#15a3c7] focus:ring-2 focus:ring-[#15a3c7]/20 focus:outline-none dark:border-slate-700 dark:bg-slate-900 dark:text-white dark:placeholder-slate-500"
							></textarea>
						</div>

						<div class="flex flex-col items-start gap-3 pt-1 sm:flex-row sm:flex-wrap sm:items-center sm:gap-4">
							<button
								type="submit"
								disabled={savingProfile}
								class="btn-micro w-full rounded-xl bg-[#15a3c7] px-5 py-2.5 text-sm font-semibold text-white shadow-xs hover:bg-[#118dad] disabled:opacity-60 sm:w-auto"
							>
								{savingProfile ? 'Saving...' : 'Save profile'}
							</button>

							<span class="text-xs text-slate-500 dark:text-slate-400">
								Signed in as {authStore.user.email} · role: {authStore.user.role}
							</span>
						</div>
					</div>
				</div>
			</form>

			<!-- My articles section -->
			{#if authStore.canWrite}
				<div class="mt-10">
					<div class="flex items-center justify-between gap-4">
						<h2 class="text-xl font-bold tracking-tight text-slate-900 dark:text-white">
							My articles
						</h2>

						<a
							href="/write"
							class="btn-micro inline-flex items-center gap-2 rounded-xl bg-[#15a3c7] px-4 py-2 text-sm font-semibold text-white shadow-xs hover:bg-[#118dad]"
						>
							<PenLine class="h-4 w-4" />
							<span>New article</span>
						</a>
					</div>

					{#if loadingPosts}
						<div class="mt-5 space-y-3">
							{#each [1, 2] as idx (idx)}
								<div class="h-24 animate-pulse rounded-2xl border border-slate-200 bg-white dark:border-slate-800 dark:bg-[#111520]"></div>
							{/each}
						</div>
					{:else if myPosts.length === 0}
						<div
							class="card-shadow mt-5 rounded-2xl border border-dashed border-slate-300/80 bg-white px-6 py-14 text-center dark:border-slate-700 dark:bg-[#111520]"
						>
							<p class="text-base font-semibold text-slate-900 dark:text-white">No articles yet</p>
							<p class="mt-1 text-sm text-slate-500 dark:text-slate-400">
								Start your first draft and share what you know.
							</p>
						</div>
					{:else}
						<div class="mt-5 space-y-3.5">
							{#each myPosts as post (post.id)}
								{@const badge = statusBadgeMeta(post.status)}
								<div
									class="card-hover rounded-2xl border border-slate-200/90 bg-white p-5 dark:border-slate-800 dark:bg-[#111520]"
								>
									<div class="flex flex-wrap items-start justify-between gap-4">
										<div class="min-w-0 flex-1">
											<div class="flex flex-wrap items-center gap-2 text-xs">
												<span
													class="rounded-full border px-2.5 py-0.5 font-semibold {badge.classes}"
												>
													{badge.label}
												</span>
												<span
													class="rounded-md bg-[#e0f5fa] px-2 py-0.5 font-semibold text-[#15a3c7] dark:bg-cyan-950/70 dark:text-[#7ce0fa]"
												>
													{post.category.name}
												</span>
												<span class="text-slate-400">Updated {formatDate(post.updated_at)}</span>
											</div>

											<h3 class="mt-2 text-base font-bold text-slate-900 dark:text-white">
												{post.title}
											</h3>
											<p class="mt-1 line-clamp-2 text-sm text-slate-500 dark:text-slate-400">
												{post.summary}
											</p>
										</div>

										<div class="flex shrink-0 flex-wrap items-center gap-2">
											<a
												href="/write/{post.id}"
												class="btn-micro inline-flex items-center gap-1.5 rounded-xl border border-slate-200 bg-white px-3.5 py-2 text-xs font-semibold text-slate-700 hover:border-cyan-300 hover:text-[#15a3c7] dark:border-slate-700 dark:bg-slate-900 dark:text-slate-200"
											>
												<PenLine class="h-3.5 w-3.5" />
												<span>
													{post.status === 'draft' || post.status === 'rejected'
														? 'Edit'
														: 'View'}
												</span>
											</a>

											{#if post.status === 'draft' || post.status === 'rejected'}
												<button
													type="button"
													disabled={actionBusyId === post.id}
													onclick={() => handleSubmitPost(post.id)}
													class="btn-micro inline-flex items-center gap-1.5 rounded-xl bg-[#15a3c7] px-3.5 py-2 text-xs font-semibold text-white hover:bg-[#118dad] disabled:opacity-50"
												>
													<Send class="h-3.5 w-3.5" />
													<span>Submit</span>
												</button>
											{/if}

											{#if post.status === 'draft'}
												<button
													type="button"
													disabled={actionBusyId === post.id}
													onclick={() => handleDeleteDraft(post.id)}
													aria-label="Delete draft"
													class="btn-micro rounded-xl border border-slate-200 p-2 text-slate-400 hover:border-rose-200 hover:bg-rose-50 hover:text-rose-600 disabled:opacity-50 dark:border-slate-700 dark:hover:border-rose-800 dark:hover:bg-rose-950/60"
												>
													<Trash2 class="h-3.5 w-3.5" />
												</button>
											{/if}
										</div>
									</div>

									{#if post.status === 'rejected' && post.latest_feedback}
										<div
											class="mt-3 flex items-start gap-2 rounded-xl border border-rose-200 bg-rose-50/70 px-3.5 py-2.5 text-xs text-rose-800"
										>
											<AlertTriangle class="mt-0.5 h-3.5 w-3.5 shrink-0 text-rose-600" />
											<span><strong>Feedback:</strong> {post.latest_feedback}</span>
										</div>
									{/if}
								</div>
							{/each}
						</div>
					{/if}
				</div>
			{/if}
		{/if}
	</div>
</section>
