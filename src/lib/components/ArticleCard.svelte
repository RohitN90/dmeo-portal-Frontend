<script lang="ts">
	import type { PostSummaryDto } from '#lib/types.ts';
	import { estimateReadTime, formatDate } from '#lib/utils/format.ts';
	import { Clock } from '@lucide/svelte';

	interface Props {
		post: PostSummaryDto;
	}

	let { post }: Props = $props();

	let readTime = $derived(estimateReadTime(post.summary) + 2);
</script>

<a
	href="/insights/{post.slug}"
	class="card-hover group flex flex-col overflow-hidden rounded-2xl border border-slate-200/90 bg-white transition-colors dark:border-slate-800 dark:bg-[#111520]"
>
	<!-- Cover area -->
	<div
		class="relative h-44 w-full overflow-hidden bg-gradient-to-br from-[#cff1fa] via-[#dbeafe] to-[#f3e8ff] dark:from-[#0f293d] dark:via-[#172554] dark:to-[#2e1065]"
	>
		{#if post.cover_image_url}
			<img
				src={post.cover_image_url}
				alt={post.title}
				class="h-full w-full object-cover transition-transform duration-500 group-hover:scale-105"
			/>
		{:else}
			<div
				class="absolute inset-0 bg-[radial-gradient(circle_at_30%_20%,rgba(21,163,199,0.22),transparent_60%)] transition-opacity duration-300 group-hover:opacity-90"
			></div>
		{/if}
	</div>

	<!-- Body -->
	<div class="flex flex-1 flex-col p-5">
		<div class="flex items-center gap-2.5 text-xs">
			<span
				class="rounded-md bg-[#e0f5fa] px-2.5 py-1 font-semibold text-[#15a3c7] dark:bg-cyan-950/70 dark:text-[#7ce0fa]"
			>
				{post.category.name}
			</span>
			<span class="text-slate-400">{formatDate(post.published_at)}</span>
		</div>

		<h3
			class="mt-3 line-clamp-2 text-[17px] leading-snug font-bold text-slate-900 transition-colors group-hover:text-[#15a3c7] dark:text-white dark:group-hover:text-[#7ce0fa]"
		>
			{post.title}
		</h3>

		<p class="mt-2 line-clamp-2 flex-1 text-sm leading-relaxed text-slate-500 dark:text-slate-400">
			{post.summary}
		</p>

		<div class="mt-4 flex items-center gap-1.5 text-xs font-medium text-slate-400">
			<Clock class="h-3.5 w-3.5" />
			<span>{readTime} min read</span>
		</div>
	</div>
</a>
