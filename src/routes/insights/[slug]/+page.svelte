<script lang="ts">
	import { onMount } from 'svelte';
	import { page } from '$app/state';
	import { api, ApiError } from '#lib/api.ts';
	import { toastStore } from '#lib/stores/toast.svelte.ts';
	import type { PostDetailDto } from '#lib/types.ts';
	import { estimateReadTime, formatDate } from '#lib/utils/format.ts';
	import { ArrowLeft, ChevronDown, Clock, Eye, List, PenTool, Share2, Type } from '@lucide/svelte';

	interface TocItem {
		id: string;
		text: string;
		level: number;
	}

	let post = $state<PostDetailDto | null>(null);
	let loading = $state(true);
	let notFound = $state(false);
	let processedHtml = $state('');
	let toc = $state<TocItem[]>([]);
	let activeId = $state('');
	let mobileTocOpen = $state(false);
	let readerFont = $state<'default' | 'handwritten'>('default');

	function setReaderFont(style: 'default' | 'handwritten') {
		readerFont = style;
		if (typeof window !== 'undefined') {
			localStorage.setItem('colabnow_reader_font', style);
		}
	}

	function enhanceHtmlWithToc(rawHtml: string): { html: string; items: TocItem[] } {
		if (typeof DOMParser === 'undefined') {
			return { html: rawHtml, items: [] };
		}
		const parser = new DOMParser();
		const doc = parser.parseFromString(rawHtml, 'text/html');
		const headings = doc.querySelectorAll('h2, h3');
		const items: TocItem[] = [];

		headings.forEach((el, index) => {
			const text = (el.textContent ?? '').trim();
			if (!text) return;
			const id =
				text
					.toLowerCase()
					.replace(/[^a-z0-9\s-]/g, '')
					.replace(/\s+/g, '-') || `section-${index + 1}`;
			el.id = id;
			items.push({
				id,
				text,
				level: el.tagName === 'H3' ? 3 : 2
			});
		});

		return { html: doc.body.innerHTML, items };
	}

	async function loadArticle(slug: string) {
		loading = true;
		notFound = false;
		try {
			const detail = await api.getPostBySlug(slug);
			post = detail;
			const enhanced = enhanceHtmlWithToc(detail.content_html);
			processedHtml = enhanced.html;
			toc = enhanced.items;
			activeId = enhanced.items[0]?.id ?? '';
		} catch (err) {
			if (err instanceof ApiError && err.status === 404) {
				notFound = true;
			}
			post = null;
		} finally {
			loading = false;
		}
	}

	async function handleShare() {
		try {
			await navigator.clipboard.writeText(window.location.href);
			toastStore.success('Article link copied to clipboard!');
		} catch {
			toastStore.info(window.location.href);
		}
	}

	$effect(() => {
		const slug = page.params.slug;
		if (slug) {
			void loadArticle(slug);
		}
	});

	onMount(() => {
		if (typeof window !== 'undefined') {
			const savedFont = localStorage.getItem('colabnow_reader_font');
			if (savedFont === 'handwritten' || savedFont === 'default') {
				readerFont = savedFont;
			}
		}
		const onScroll = () => {
			if (toc.length === 0) return;
			for (let i = toc.length - 1; i >= 0; i--) {
				const el = document.getElementById(toc[i].id);
				if (el && el.getBoundingClientRect().top <= 130) {
					activeId = toc[i].id;
					break;
				}
			}
		};
		window.addEventListener('scroll', onScroll, { passive: true });
		return () => window.removeEventListener('scroll', onScroll);
	});

	let readTime = $derived(post ? Math.max(3, estimateReadTime(post.content_markdown)) : 3);
	let authorInitial = $derived(post?.author.display_name?.charAt(0).toUpperCase() || 'C');
</script>

<svelte:head>
	<title>{post ? `${post.title} — ColabNow IT` : 'Article — ColabNow IT'}</title>
</svelte:head>

<section class="pt-24 pb-14 sm:pt-28 sm:pb-16">
	<div class="mx-auto max-w-6xl px-4 sm:px-6 lg:px-8">
		<a
			href="/insights"
			class="btn-micro inline-flex items-center gap-1.5 rounded-full border border-slate-200/90 bg-white px-3.5 py-1.5 text-xs font-medium text-slate-600 shadow-sm hover:border-cyan-300 hover:text-[#15a3c7] dark:border-slate-700 dark:bg-slate-900 dark:text-slate-300 dark:hover:border-cyan-500 dark:hover:text-[#7ce0fa]"
		>
			<ArrowLeft class="h-3.5 w-3.5" />
			<span>All insights</span>
		</a>

		{#if loading}
			<div class="mt-8 space-y-4">
				<div class="h-8 w-2/3 animate-pulse rounded-lg bg-slate-200/70"></div>
				<div class="h-4 w-1/2 animate-pulse rounded-lg bg-slate-200/70"></div>
				<div class="mt-8 h-96 animate-pulse rounded-2xl bg-white/90"></div>
			</div>
		{:else if notFound || !post}
			<div
				class="mt-8 rounded-2xl border border-dashed border-slate-300/80 bg-white/95 px-6 py-16 text-center"
			>
				<h1 class="text-xl font-bold text-slate-900">Article not found</h1>
				<p class="mt-2 text-sm text-slate-500">
					This insight may have been moved or is not yet published.
				</p>
				<a
					href="/insights"
					class="btn-micro mt-5 inline-flex items-center gap-2 rounded-xl bg-[#15a3c7] px-4 py-2 text-sm font-semibold text-white"
				>
					Browse all insights
				</a>
			</div>
		{:else}
			<div class="animate-fade-slide-up mt-6 flex flex-col gap-8 lg:flex-row lg:items-start lg:gap-10">
				<!-- Main Article Sheet -->
				<article
					class="card-shadow min-w-0 flex-1 rounded-2xl border border-slate-200/90 bg-white p-5 transition-all duration-200 sm:p-8 lg:p-10 dark:border-slate-800 dark:bg-[#111520] {readerFont ===
					'handwritten'
						? 'font-handwritten-article'
						: ''}"
				>
					<!-- Meta Row -->
					<div class="flex flex-wrap items-center gap-2.5 text-xs text-slate-500 sm:gap-3 dark:text-slate-400">
						<span class="rounded-md bg-[#e0f5fa] px-2.5 py-1 font-semibold text-[#15a3c7] dark:bg-cyan-950/70 dark:text-[#7ce0fa]">
							{post.category.name}
						</span>
						<span>{formatDate(post.published_at)}</span>
						<span class="inline-flex items-center gap-1">
							<Clock class="h-3.5 w-3.5" />
							{readTime} min read
						</span>
						<span class="inline-flex items-center gap-1">
							<Eye class="h-3.5 w-3.5" />
							{post.view_count} views
						</span>
					</div>

					<h1
						class="mt-4 text-2xl leading-[1.18] font-extrabold tracking-tight text-slate-900 sm:text-3xl lg:text-4xl dark:text-white"
					>
						{post.title}
					</h1>

					<p class="article-summary mt-4 text-base leading-relaxed text-slate-500 sm:text-lg dark:text-slate-400">
						{post.summary}
					</p>

					<!-- Author, Font Style Toggle & Share bar -->
					<div
						class="mt-6 flex flex-wrap items-center justify-between gap-4 border-y border-slate-200/80 py-4 dark:border-slate-800"
					>
						<div class="flex items-center gap-3">
							<div
								class="flex h-10 w-10 items-center justify-center rounded-full bg-[#d9f3fa] text-sm font-bold text-[#15a3c7] dark:bg-cyan-950 dark:text-[#7ce0fa]"
							>
								{authorInitial}
							</div>
							<div>
								<p class="text-sm font-semibold text-slate-900 dark:text-white">
									{post.author.display_name}
								</p>
								<p class="text-xs text-slate-500 dark:text-slate-400">ColabNow IT Solutions</p>
							</div>
						</div>

						<div class="flex flex-wrap items-center gap-2.5">
							<!-- Reading Font Style Switcher -->
							<div
								role="group"
								aria-label="Reading font style"
								class="inline-flex items-center rounded-xl border border-slate-200 bg-slate-50/90 p-1 shadow-2xs dark:border-slate-700 dark:bg-slate-900"
							>
								<button
									type="button"
									aria-pressed={readerFont === 'default'}
									onclick={() => setReaderFont('default')}
									class="btn-micro inline-flex items-center gap-1.5 rounded-lg px-2.5 py-1.5 text-xs font-semibold transition-all {readerFont ===
									'default'
										? 'bg-white text-slate-900 shadow-xs dark:bg-slate-800 dark:text-white'
										: 'text-slate-500 hover:text-slate-800 dark:text-slate-400 dark:hover:text-slate-200'}"
								>
									<Type class="h-3.5 w-3.5" />
									<span>Default</span>
								</button>
								<button
									type="button"
									aria-pressed={readerFont === 'handwritten'}
									onclick={() => setReaderFont('handwritten')}
									class="btn-micro inline-flex items-center gap-1.5 rounded-lg px-2.5 py-1.5 text-xs font-semibold transition-all {readerFont ===
									'handwritten'
										? 'bg-[#15a3c7] text-white shadow-xs'
										: 'text-slate-500 hover:text-slate-800 dark:text-slate-400 dark:hover:text-slate-200'}"
								>
									<PenTool class="h-3.5 w-3.5" />
									<span>Handwritten</span>
								</button>
							</div>

							<button
								type="button"
								onclick={handleShare}
								class="btn-micro inline-flex items-center gap-2 rounded-xl border border-slate-200 bg-white px-3.5 py-2 text-xs font-semibold text-slate-700 shadow-xs hover:border-cyan-300 hover:text-[#15a3c7] dark:border-slate-700 dark:bg-slate-900 dark:text-slate-200 dark:hover:border-cyan-500"
							>
								<Share2 class="h-3.5 w-3.5" />
								<span>Share link</span>
							</button>
						</div>
					</div>

					<!-- Mobile & Tablet Inline Collapsible TOC (< lg) -->
					{#if toc.length > 0}
						<div class="mt-6 rounded-xl border border-slate-200/80 bg-slate-50/70 p-4 lg:hidden dark:border-slate-800 dark:bg-slate-900/70">
							<button
								type="button"
								onclick={() => (mobileTocOpen = !mobileTocOpen)}
								class="flex w-full items-center justify-between text-xs font-bold tracking-wider text-slate-500 uppercase dark:text-slate-400"
							>
								<span class="inline-flex items-center gap-2">
									<List class="h-3.5 w-3.5" />
									On this page ({toc.length})
								</span>
								<ChevronDown
									class="h-4 w-4 transition-transform duration-200 {mobileTocOpen
										? 'rotate-180'
										: ''}"
								/>
							</button>

							{#if mobileTocOpen}
								<nav class="mt-3 space-y-2 border-t border-slate-200/70 pt-3 dark:border-slate-800">
									{#each toc as item (item.id)}
										<a
											href="#{item.id}"
											onclick={() => (mobileTocOpen = false)}
											class="block text-sm {item.level === 3
												? 'pl-3'
												: ''} {activeId === item.id
												? 'font-semibold text-[#15a3c7] dark:text-[#7ce0fa]'
												: 'text-slate-600 dark:text-slate-400'}"
										>
											{item.text}
										</a>
									{/each}
								</nav>
							{/if}
						</div>
					{/if}

					{#if post.cover_image_url}
						<div class="mt-6 overflow-hidden rounded-2xl border border-slate-200">
							<img
								src={post.cover_image_url}
								alt={post.title}
								class="max-h-96 w-full object-cover"
							/>
						</div>
					{/if}

					<!-- Sanitized Server-Rendered HTML Body -->
					<div class="colab-prose prose prose-slate mt-8 max-w-none">
						{@html processedHtml}
					</div>

					<!-- Bottom Topic Tags -->
					<div class="mt-10 flex flex-wrap items-center gap-2 border-t border-slate-200/80 pt-6">
						<span class="rounded-lg bg-slate-100 px-3 py-1 text-xs font-medium text-slate-600">
							#{post.category.slug}
						</span>
						<span class="rounded-lg bg-slate-100 px-3 py-1 text-xs font-medium text-slate-600">
							#enterprise-it
						</span>
						<span class="rounded-lg bg-slate-100 px-3 py-1 text-xs font-medium text-slate-600">
							#colabnow
						</span>
					</div>
				</article>

				<!-- Desktop Right Sticky TOC ("On this page") -->
				<aside class="hidden w-72 shrink-0 lg:block">
					{#if toc.length > 0}
						<div
							class="card-shadow sticky top-24 rounded-2xl border border-slate-200/90 bg-white p-5 transition-colors dark:border-slate-800 dark:bg-[#111520]"
						>
							<div
								class="flex items-center gap-2 text-xs font-bold tracking-wider text-slate-400 uppercase"
							>
								<List class="h-3.5 w-3.5" />
								<span>On this page</span>
							</div>

							<nav class="mt-3.5 space-y-2" aria-label="Table of contents">
								{#each toc as item (item.id)}
									<a
										href="#{item.id}"
										class="block text-sm leading-snug transition-colors {item.level === 3
											? 'pl-3'
											: ''} {activeId === item.id
											? 'font-semibold text-[#15a3c7] dark:text-[#7ce0fa]'
											: 'text-slate-600 hover:text-slate-900 dark:text-slate-400 dark:hover:text-white'}"
									>
										{item.text}
									</a>
								{/each}
							</nav>
						</div>
					{/if}
				</aside>
			</div>
		{/if}
	</div>
</section>
