<script lang="ts">
	import { onMount } from 'svelte';
	import { goto } from '$app/navigation';
	import { page } from '$app/state';
	import { api } from '#lib/api.ts';
	import BlogEditor from '#lib/components/BlogEditor.svelte';
	import { authStore } from '#lib/stores/auth.svelte.ts';
	import type { CategoryDto, RevisionDetailDto } from '#lib/types.ts';

	let categories = $state<CategoryDto[]>([]);
	let loading = $state(true);

	let defaultCategorySlug = $derived(page.url.searchParams.get('category') ?? '');

	$effect(() => {
		if (authStore.initialized && (!authStore.isAuthenticated || !authStore.canWrite)) {
			void goto('/login');
		}
	});

	onMount(async () => {
		try {
			categories = await api.listCategories();
		} catch {
			categories = [];
		} finally {
			loading = false;
		}
	});

	function handleSaved(rev: RevisionDetailDto) {
		void goto(`/write/${rev.id}`, { replaceState: true });
	}

	function handleStatusChanged() {
		void goto('/profile');
	}
</script>

<svelte:head>
	<title>Write a new article — ColabNow IT</title>
</svelte:head>

<section class="px-4 pt-24 pb-12 sm:px-6 sm:pt-28 sm:pb-16 lg:px-8">
	{#if loading}
		<div class="mx-auto max-w-4xl space-y-4">
			<div class="h-10 w-64 animate-pulse rounded-xl bg-slate-200/70"></div>
			<div class="h-96 animate-pulse rounded-2xl bg-white"></div>
		</div>
	{:else if authStore.canWrite}
		<BlogEditor
			{categories}
			{defaultCategorySlug}
			mode={authStore.isAdmin ? 'admin' : 'employee'}
			onSaved={handleSaved}
			onStatusChanged={handleStatusChanged}
		/>
	{/if}
</section>
