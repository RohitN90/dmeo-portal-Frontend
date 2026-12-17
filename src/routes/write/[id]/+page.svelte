<script lang="ts">
	import { goto } from '$app/navigation';
	import { page } from '$app/state';
	import { api, ApiError } from '#lib/api.ts';
	import BlogEditor from '#lib/components/BlogEditor.svelte';
	import { authStore } from '#lib/stores/auth.svelte.ts';
	import type { CategoryDto, RevisionDetailDto } from '#lib/types.ts';
	import { ArrowLeft } from '@lucide/svelte';

	let categories = $state<CategoryDto[]>([]);
	let revision = $state<RevisionDetailDto | null>(null);
	let loading = $state(true);
	let loadError = $state('');

	let requestedMode = $derived(page.url.searchParams.get('mode') === 'admin' ? 'admin' : null);
	let effectiveMode = $derived<'employee' | 'admin'>(
		authStore.isAdmin && requestedMode === 'admin'
			? 'admin'
			: authStore.isAdmin
				? 'admin'
				: 'employee'
	);

	async function loadEditorData(id: string) {
		if (!authStore.isAuthenticated) return;
		loading = true;
		loadError = '';
		try {
			const catsPromise = categories.length ? Promise.resolve(categories) : api.listCategories();
			const revPromise =
				authStore.isAdmin && requestedMode === 'admin'
					? api.getReviewQueueItem(id)
					: api.getMyPost(id).catch(async (err) => {
							// If admin opens an employee's post without ?mode=admin, fall back to admin endpoint
							if (authStore.isAdmin && err instanceof ApiError && err.status === 403) {
								return api.getReviewQueueItem(id);
							}
							throw err;
						});

			const [cats, rev] = await Promise.all([catsPromise, revPromise]);
			categories = cats;
			revision = rev;
		} catch (err) {
			loadError = err instanceof ApiError ? err.message : 'Unable to load article.';
			revision = null;
		} finally {
			loading = false;
		}
	}

	$effect(() => {
		if (authStore.initialized && (!authStore.isAuthenticated || !authStore.canWrite)) {
			void goto('/login');
			return;
		}
		const id = page.params.id;
		if (authStore.isAuthenticated && id) {
			void loadEditorData(id);
		}
	});

	function handleDeleted() {
		void goto(effectiveMode === 'admin' && revision?.author.id !== authStore.user?.id ? '/admin' : '/profile');
	}

	function handleStatusChanged() {
		if (effectiveMode === 'admin' && revision?.author.id !== authStore.user?.id) {
			void goto('/admin');
		} else {
			void goto('/profile');
		}
	}
</script>

<svelte:head>
	<title>{revision ? `${revision.title} — Editor` : 'Edit article — ColabNow IT'}</title>
</svelte:head>

<section class="px-4 pt-24 pb-12 sm:px-6 sm:pt-28 sm:pb-16 lg:px-8">
	<div class="mx-auto max-w-4xl">
		<a
			href={effectiveMode === 'admin' && revision?.author.id !== authStore.user?.id
				? '/admin'
				: '/profile'}
			class="btn-micro mb-5 inline-flex items-center gap-1.5 text-xs font-medium text-slate-500 hover:text-[#15a3c7]"
		>
			<ArrowLeft class="h-3.5 w-3.5" />
			<span>
				{effectiveMode === 'admin' && revision?.author.id !== authStore.user?.id
					? 'Back to Admin dashboard'
					: 'Back to My articles'}
			</span>
		</a>
	</div>

	{#if loading}
		<div class="mx-auto max-w-4xl space-y-4">
			<div class="h-10 w-64 animate-pulse rounded-xl bg-slate-200/70"></div>
			<div class="h-96 animate-pulse rounded-2xl bg-white"></div>
		</div>
	{:else if loadError}
		<div
			class="mx-auto max-w-4xl rounded-2xl border border-rose-200 bg-white p-8 text-center text-sm text-rose-700"
		>
			{loadError}
		</div>
	{:else if revision}
		<BlogEditor
			{categories}
			{revision}
			mode={effectiveMode}
			onSaved={(saved) => (revision = saved)}
			onDeleted={handleDeleted}
			onStatusChanged={handleStatusChanged}
		/>
	{/if}
</section>
