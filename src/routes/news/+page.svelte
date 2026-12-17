<script lang="ts">
	import { onMount } from 'svelte';
	import { api } from '#lib/api.ts';
	import type { PostSummaryDto } from '#lib/types.ts';
	import { formatDate } from '#lib/utils/format.ts';
	import { ArrowRight, Megaphone } from '@lucide/svelte';

	let newsItems = $state<PostSummaryDto[]>([]);
	let loading = $state(true);

	onMount(async () => {
		try {
			newsItems = await api.listNews();
		} catch {
			newsItems = [];
		} finally {
			loading = false;
		}
	});
</script>

<svelte:head>
	<title>News — ColabNow IT</title>
</svelte:head>

<section class="bg-twilight-banner pt-28 pb-12 sm:pt-32 sm:pb-14">
	<div class="mx-auto max-w-4xl px-4 sm:px-6 lg:px-8">
		<div class="animate-fade-slide-up">
			<h1 class="text-3xl font-extrabold tracking-tight text-white sm:text-4xl">News</h1>
			<p class="mt-2 text-sm text-slate-100/90 sm:text-base">
				What we've been up to at ColabNow.
			</p>
		</div>
	</div>
</section>

<section class="py-10 sm:py-12">
	<div class="mx-auto max-w-4xl px-4 sm:px-6 lg:px-8">
		<div class="space-y-4">
			{#if loading}
				{#each [1, 2, 3, 4] as idx (idx)}
					<div
						class="h-24 animate-pulse rounded-2xl border border-slate-200/80 bg-white shadow-2xs dark:border-slate-800 dark:bg-[#111520]"
					></div>
				{/each}
			{:else if newsItems.length === 0}
				<div
					class="card-shadow animate-fade-slide-up rounded-2xl border border-dashed border-slate-300/80 bg-white px-6 py-16 text-center dark:border-slate-700 dark:bg-[#111520]"
				>
					<div
						class="mx-auto flex h-11 w-11 items-center justify-center rounded-xl bg-[#e0f5fa] text-[#15a3c7] dark:bg-cyan-950/70 dark:text-[#7ce0fa]"
					>
						<Megaphone class="h-5 w-5" />
					</div>
					<p class="mt-3 text-base font-semibold text-slate-900 dark:text-white">
						No announcements published yet
					</p>
					<p class="mt-1 text-sm text-slate-500 dark:text-slate-400">
						Company updates and release notes published under News will appear here.
					</p>
				</div>
			{:else}
				{#each newsItems as item (item.id)}
					<a
						href="/insights/{item.slug}"
						class="card-hover group flex flex-col justify-between gap-4 rounded-2xl border border-slate-200/90 bg-white p-5 sm:flex-row sm:items-center sm:p-6 dark:border-slate-800 dark:bg-[#111520]"
					>
						<div class="min-w-0 flex-1">
							<div class="flex flex-wrap items-center gap-2 text-xs">
								<span class="rounded-md bg-[#e0f5fa] px-2.5 py-0.5 font-semibold text-[#15a3c7] dark:bg-cyan-950/70 dark:text-[#7ce0fa]">
									News
								</span>
								<span class="text-slate-400">{formatDate(item.published_at)}</span>
								<span class="text-slate-300 dark:text-slate-700">·</span>
								<span class="text-slate-500 dark:text-slate-400">{item.author.display_name}</span>
							</div>
							<h2
								class="mt-2 text-lg font-bold text-slate-900 transition-colors group-hover:text-[#15a3c7] dark:text-white dark:group-hover:text-[#7ce0fa]"
							>
								{item.title}
							</h2>
							<p class="mt-1 line-clamp-2 text-sm text-slate-500 dark:text-slate-400">
								{item.summary}
							</p>
						</div>

						<div
							class="inline-flex shrink-0 items-center gap-1.5 text-sm font-semibold text-[#15a3c7]"
						>
							<span>Read</span>
							<ArrowRight
								class="h-4 w-4 transition-transform duration-200 group-hover:translate-x-1"
							/>
						</div>
					</a>
				{/each}
			{/if}
		</div>
	</div>
</section>
