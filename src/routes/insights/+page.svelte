<script lang="ts">
	import { onMount } from 'svelte';
	import { api } from '#lib/api.ts';
	import ArticleCard from '#lib/components/ArticleCard.svelte';
	import type { CategoryDto, PaginationMeta, PostSummaryDto } from '#lib/types.ts';
	import { ChevronLeft, ChevronRight, Search } from '@lucide/svelte';

	let posts = $state<PostSummaryDto[]>([]);
	let categories = $state<CategoryDto[]>([]);
	let meta = $state<PaginationMeta>({
		current_page: 1,
		per_page: 9,
		total_items: 0,
		total_pages: 1
	});

	let selectedCategory = $state('');
	let searchQuery = $state('');
	let currentPage = $state(1);
	let loading = $state(true);
	let searchTimer: ReturnType<typeof setTimeout> | null = null;

	let topicPills = $derived(categories.filter((c) => c.slug !== 'news'));

	async function fetchArticles(page = 1) {
		loading = true;
		try {
			const [catsRes, postsRes] = await Promise.all([
				categories.length ? Promise.resolve(categories) : api.listCategories(),
				api.listPosts({
					page,
					per_page: 9,
					category: selectedCategory || undefined,
					search: searchQuery.trim() || undefined
				})
			]);
			categories = catsRes;
			posts = postsRes.data;
			meta = postsRes.meta;
			currentPage = postsRes.meta.current_page;
		} catch {
			posts = [];
		} finally {
			loading = false;
		}
	}

	function selectTopic(slug: string) {
		selectedCategory = slug;
		void fetchArticles(1);
	}

	function handleSearchInput() {
		if (searchTimer) clearTimeout(searchTimer);
		searchTimer = setTimeout(() => {
			void fetchArticles(1);
		}, 280);
	}

	onMount(() => {
		void fetchArticles(1);
	});
</script>

<svelte:head>
	<title>Insights — ColabNow IT</title>
</svelte:head>

<!-- Atmospheric Header Banner flowing from Home Hero -->
<section class="bg-twilight-banner pt-28 pb-12 sm:pt-32 sm:pb-14">
	<div class="mx-auto max-w-6xl px-4 sm:px-6 lg:px-8">
		<div class="animate-fade-slide-up">
			<h1 class="text-3xl font-extrabold tracking-tight text-white sm:text-4xl">Insights</h1>
			<p class="mt-2.5 max-w-xl text-sm leading-relaxed text-slate-100/90 sm:text-base">
				Deep dives and field notes on enterprise service management, operations, security and asset
				data.
			</p>
		</div>
	</div>
</section>

<!-- Main Content -->
<section class="py-10 sm:py-12">
	<div class="mx-auto max-w-6xl px-4 sm:px-6 lg:px-8">
		<!-- Filter Pills & Search Row -->
		<div class="flex flex-col gap-4 md:flex-row md:items-center md:justify-between">
			<div class="no-scrollbar flex items-center gap-2 overflow-x-auto pb-1 sm:flex-wrap">
				<button
					type="button"
					onclick={() => selectTopic('')}
					class="btn-micro shrink-0 rounded-full border px-4 py-1.5 text-xs font-semibold shadow-xs transition-colors {selectedCategory ===
					''
						? 'border-[#15a3c7] bg-[#15a3c7] text-white'
						: 'border-slate-200/90 bg-white text-slate-600 hover:border-cyan-300 hover:text-slate-900 dark:border-slate-700 dark:bg-slate-900 dark:text-slate-300 dark:hover:border-cyan-500 dark:hover:text-white'}"
				>
					All topics
				</button>

				{#each topicPills as cat (cat.id)}
					<button
						type="button"
						onclick={() => selectTopic(cat.slug)}
						class="btn-micro shrink-0 rounded-full border px-3.5 py-1.5 text-xs font-medium shadow-xs transition-colors {selectedCategory ===
						cat.slug
							? 'border-[#15a3c7] bg-[#15a3c7] text-white'
							: 'border-slate-200/90 bg-white text-slate-600 hover:border-cyan-300 hover:text-slate-900 dark:border-slate-700 dark:bg-slate-900 dark:text-slate-300 dark:hover:border-cyan-500 dark:hover:text-white'}"
					>
						{cat.name}
					</button>
				{/each}
			</div>

			<div class="relative w-full shrink-0 md:w-72">
				<Search
					class="pointer-events-none absolute top-1/2 left-3.5 h-4 w-4 -translate-y-1/2 text-slate-400"
				/>
				<input
					type="search"
					bind:value={searchQuery}
					oninput={handleSearchInput}
					placeholder="Search articles..."
					class="w-full rounded-xl border border-slate-200/90 bg-white py-2 pr-3.5 pl-9 text-sm text-slate-900 placeholder-slate-400 shadow-sm transition-colors focus:border-[#15a3c7] focus:ring-2 focus:ring-[#15a3c7]/20 focus:outline-none dark:border-slate-700 dark:bg-slate-900 dark:text-white dark:placeholder-slate-500"
				/>
			</div>
		</div>

		<!-- Content Area -->
		{#if loading}
			<div class="mt-8 grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-3">
				{#each [1, 2, 3] as idx (idx)}
					<div
						class="h-80 animate-pulse rounded-2xl border border-slate-200/80 bg-white dark:border-slate-800 dark:bg-[#111520]"
					></div>
				{/each}
			</div>
		{:else if posts.length === 0}
			<div
				class="card-shadow animate-fade-slide-up mt-8 rounded-2xl border border-dashed border-slate-300/80 bg-white px-6 py-16 text-center dark:border-slate-700 dark:bg-[#111520]"
			>
				<p class="text-base font-semibold text-slate-900 dark:text-white">No articles found</p>
				<p class="mt-1.5 text-sm text-slate-500 dark:text-slate-400">
					Try a different topic or search term.
				</p>
			</div>
		{:else}
			<div class="mt-8 grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-3">
				{#each posts as post (post.id)}
					<ArticleCard {post} />
				{/each}
			</div>

			{#if meta.total_pages > 1}
				<div class="mt-10 flex items-center justify-center gap-2">
					<button
						type="button"
						disabled={currentPage <= 1}
						onclick={() => fetchArticles(currentPage - 1)}
						class="btn-micro inline-flex items-center gap-1 rounded-xl border border-slate-200 bg-white px-3.5 py-2 text-sm font-medium text-slate-700 disabled:opacity-40"
					>
						<ChevronLeft class="h-4 w-4" />
						<span>Previous</span>
					</button>
					<span class="px-3 text-sm text-slate-600">
						Page {meta.current_page} of {meta.total_pages}
					</span>
					<button
						type="button"
						disabled={currentPage >= meta.total_pages}
						onclick={() => fetchArticles(currentPage + 1)}
						class="btn-micro inline-flex items-center gap-1 rounded-xl border border-slate-200 bg-white px-3.5 py-2 text-sm font-medium text-slate-700 disabled:opacity-40"
					>
						<span>Next</span>
						<ChevronRight class="h-4 w-4" />
					</button>
				</div>
			{/if}
		{/if}
	</div>
</section>
