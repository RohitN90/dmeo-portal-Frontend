<script lang="ts">
	import { onMount } from 'svelte';
	import gsap from 'gsap';
	import heroBg from '#lib/assets/images/Dreamy Stargazing Meadow Journal.png';
	import { api } from '#lib/api.ts';
	import ArticleCard from '#lib/components/ArticleCard.svelte';
	import { toastStore } from '#lib/stores/toast.svelte.ts';
	import type { CategoryDto, PostSummaryDto } from '#lib/types.ts';
	import { addLead } from '#lib/utils/format.ts';
	import { ArrowRight, Layers, Mail, MapPin, Phone, ShieldCheck, Workflow } from '@lucide/svelte';

	let posts = $state<PostSummaryDto[]>([]);
	let categories = $state<CategoryDto[]>([]);
	let selectedCategory = $state<string>('');
	let loadingPosts = $state(true);
	let heroContentEl = $state<HTMLDivElement | null>(null);

	// Contact form state
	let contactName = $state('');
	let contactEmail = $state('');
	let contactCompany = $state('');
	let contactMessage = $state('');
	let sendingContact = $state(false);
	let contactSent = $state(false);

	let topicPills = $derived(categories.filter((c) => c.slug !== 'news'));

	async function loadData(categorySlug = '') {
		loadingPosts = true;
		try {
			const [catsRes, postsRes] = await Promise.all([
				categories.length ? Promise.resolve(categories) : api.listCategories(),
				api.listPosts({
					page: 1,
					per_page: 6,
					category: categorySlug || undefined
				})
			]);
			categories = catsRes;
			posts = postsRes.data;
		} catch {
			// Leave empty gracefully if backend is offline
		} finally {
			loadingPosts = false;
		}
	}

	function selectTopic(slug: string) {
		selectedCategory = selectedCategory === slug ? '' : slug;
		void loadData(selectedCategory);
	}

	function handleContactSubmit(e: SubmitEvent) {
		e.preventDefault();
		if (!contactName.trim() || !contactEmail.trim() || !contactMessage.trim()) {
			toastStore.error('Please fill in your name, work email, and message.');
			return;
		}
		sendingContact = true;
		addLead({
			name: contactName,
			work_email: contactEmail,
			company: contactCompany,
			message: contactMessage
		});
		setTimeout(() => {
			sendingContact = false;
			contactSent = true;
			contactName = '';
			contactEmail = '';
			contactCompany = '';
			contactMessage = '';
			toastStore.success('Message sent! A ColabNow engineer will reply shortly.');
		}, 280);
	}

	onMount(() => {
		void loadData();

		if (!heroContentEl) return;

		const prefersReducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
		const ctx = gsap.context(() => {
			const revealTargets = ['.gs-hero-badge', '.gs-hero-line', '.gs-hero-subtitle', '.gs-hero-cta'];

			if (prefersReducedMotion) {
				gsap.set(revealTargets, { opacity: 1, y: 0, yPercent: 0 });
				return;
			}

			const tl = gsap.timeline({
				defaults: {
					ease: 'power3.out',
					force3D: true
				}
			});

			tl.fromTo('.gs-hero-badge', { opacity: 0, y: 14 }, { opacity: 1, y: 0, duration: 0.75 }, 0.06)
				.fromTo(
					'.gs-hero-line',
					{ opacity: 0, yPercent: 105 },
					{
						opacity: 1,
						yPercent: 0,
						duration: 1.05,
						stagger: 0.18,
						ease: 'power4.out'
					},
					0.16
				)
				.fromTo('.gs-hero-subtitle', { opacity: 0, y: 18 }, { opacity: 1, y: 0, duration: 0.9 }, 0.56)
				.fromTo('.gs-hero-cta', { opacity: 0, y: 16 }, { opacity: 1, y: 0, duration: 0.85 }, 0.74);

			gsap.fromTo(
				'.gs-green-ring',
				{ scale: 0.9, opacity: 0.8 },
				{ scale: 2.35, opacity: 0, duration: 1.6, ease: 'power2.out', repeat: -1, force3D: true }
			);

			gsap.to('.gs-green-dot', {
				scale: 1.18,
				duration: 1.1,
				ease: 'sine.inOut',
				yoyo: true,
				repeat: -1,
				force3D: true
			});
		}, heroContentEl);

		return () => ctx.revert();
	});
</script>

<svelte:head>
	<title>ColabNow IT — Enterprise IT Insights</title>
</svelte:head>

<!-- Full-Bleed Hero with Dreamy Stargazing Meadow Journal Background -->
<section class="relative isolate overflow-hidden bg-[#0c1438]">
	<img
		src={heroBg}
		alt=""
		aria-hidden="true"
		class="absolute inset-0 -z-20 h-full w-full object-cover object-center"
	/>
	<!-- Atmospheric twilight gradient scrim for crisp contrast across sky & meadow -->
	<div
		aria-hidden="true"
		class="absolute inset-0 -z-10 bg-gradient-to-b from-[#0b1335]/65 via-[#131d4c]/45 to-[#0b1335]/80"
	></div>

	<!-- Sequential Looping Shooting Stars (3 stars, one-by-one with 4s staggered delays) -->
	<div aria-hidden="true" class="pointer-events-none absolute inset-0 -z-10 overflow-hidden">
		<div class="shooting-star absolute top-[10%] left-[8%] flex items-center" style="animation-delay: 0.6s;">
			<span class="h-[1.5px] w-24 rounded-full bg-gradient-to-r from-transparent via-[#7ce0fa]/70 to-white sm:w-32"></span>
			<span class="h-1.5 w-1.5 rounded-full bg-white shadow-[0_0_8px_2px_rgba(255,255,255,0.95),0_0_16px_4px_rgba(124,224,250,0.65)]"></span>
		</div>

		<div class="shooting-star absolute top-[15%] left-[46%] flex items-center" style="animation-delay: 4.6s;">
			<span class="h-[1.5px] w-20 rounded-full bg-gradient-to-r from-transparent via-[#fbcfe8]/70 to-white sm:w-28"></span>
			<span class="h-1.5 w-1.5 rounded-full bg-white shadow-[0_0_8px_2px_rgba(255,255,255,0.95),0_0_16px_4px_rgba(251,207,232,0.65)]"></span>
		</div>

		<div class="shooting-star absolute top-[22%] left-[20%] flex items-center" style="animation-delay: 8.6s;">
			<span class="h-[1.5px] w-24 rounded-full bg-gradient-to-r from-transparent via-[#7ce0fa]/70 to-white sm:w-36"></span>
			<span class="h-1.5 w-1.5 rounded-full bg-white shadow-[0_0_8px_2px_rgba(255,255,255,0.95),0_0_16px_4px_rgba(124,224,250,0.65)]"></span>
		</div>
	</div>

	<div
		class="mx-auto max-w-6xl px-4 pt-28 pb-16 sm:px-6 sm:pt-36 sm:pb-24 lg:px-8 lg:pt-44 lg:pb-28"
	>
		<div bind:this={heroContentEl} class="mx-auto max-w-3xl text-center">
			<div
				class="gs-hero-badge inline-flex items-center gap-2.5 rounded-full border border-white/25 bg-white/12 px-4 py-1.5 text-xs font-medium text-white/95 opacity-0 shadow-sm backdrop-blur-md"
			>
				<span class="relative flex h-2.5 w-2.5 items-center justify-center">
					<span class="gs-green-ring absolute inline-flex h-2 w-2 rounded-full bg-emerald-400"></span>
					<span
						class="gs-green-dot relative inline-flex h-2 w-2 rounded-full bg-emerald-400 shadow-[0_0_8px_rgba(52,211,153,0.85)]"
					></span>
				</span>
				<span>The ColabNow engineering journal</span>
			</div>

			<h1
				class="mt-6 text-4xl leading-[1.08] font-extrabold tracking-tight text-white drop-shadow-sm sm:text-5xl lg:text-6xl"
			>
				<span class="block overflow-hidden pb-1">
					<span class="gs-hero-line inline-block opacity-0">Enterprise IT,</span>
				</span>
				<span class="block overflow-hidden pb-1.5">
					<span
						class="gs-hero-line inline-block bg-gradient-to-r from-[#7ce0fa] via-[#a5f3fc] to-[#fbcfe8] bg-clip-text text-transparent opacity-0"
					>
						explained plainly.
					</span>
				</span>
			</h1>

			<p
				class="gs-hero-subtitle mx-auto mt-5 max-w-2xl text-base leading-relaxed text-slate-100/90 opacity-0 drop-shadow-xs sm:text-lg"
			>
				Field notes on ITSM, ITOM, SecOps and asset management — written by the people who implement
				these platforms for a living.
			</p>

			<div
				class="gs-hero-cta mt-8 flex flex-col items-center justify-center gap-3 opacity-0 sm:flex-row sm:gap-4"
			>
				<a
					href="/insights"
					class="btn-micro inline-flex w-full items-center justify-center gap-2 rounded-full bg-white px-6 py-3 text-sm font-semibold text-slate-900 shadow-lg hover:bg-cyan-50 sm:w-auto"
				>
					<span>Read the Insights</span>
					<ArrowRight class="h-4 w-4" />
				</a>

				<a
					href="#contact"
					class="btn-micro inline-flex w-full items-center justify-center rounded-full border border-white/30 bg-white/12 px-6 py-3 text-sm font-semibold text-white backdrop-blur-md hover:bg-white/20 sm:w-auto"
				>
					Talk to our team
				</a>
			</div>
		</div>
	</div>
</section>

<!-- 3-Column Capability Strip -->
<section class="border-b border-slate-200/80 bg-white shadow-sm transition-colors dark:border-slate-800 dark:bg-[#0e121b]">
	<div class="mx-auto max-w-6xl px-4 py-10 sm:px-6 lg:px-8">
		<div class="grid grid-cols-1 gap-7 sm:grid-cols-2 lg:grid-cols-3 lg:gap-8">
			<div class="group flex items-start gap-4">
				<div
					class="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-[#e0f5fa] text-[#15a3c7] transition-transform duration-200 group-hover:scale-105 dark:bg-cyan-950/70 dark:text-[#7ce0fa]"
				>
					<Workflow class="h-5 w-5" />
				</div>
				<div>
					<h2 class="text-sm font-bold text-slate-900 dark:text-white">ITSM & ITOM</h2>
					<p class="mt-1 text-sm leading-relaxed text-slate-600 dark:text-slate-400">
						Service workflows, operations visibility and automation that actually ships.
					</p>
				</div>
			</div>

			<div class="group flex items-start gap-4">
				<div
					class="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-[#e0f5fa] text-[#15a3c7] transition-transform duration-200 group-hover:scale-105 dark:bg-cyan-950/70 dark:text-[#7ce0fa]"
				>
					<ShieldCheck class="h-5 w-5" />
				</div>
				<div>
					<h2 class="text-sm font-bold text-slate-900 dark:text-white">SecOps</h2>
					<p class="mt-1 text-sm leading-relaxed text-slate-600 dark:text-slate-400">
						Security operations practices baked into everyday delivery, not bolted on.
					</p>
				</div>
			</div>

			<div class="group flex items-start gap-4 sm:col-span-2 lg:col-span-1">
				<div
					class="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-[#e0f5fa] text-[#15a3c7] transition-transform duration-200 group-hover:scale-105 dark:bg-cyan-950/70 dark:text-[#7ce0fa]"
				>
					<Layers class="h-5 w-5" />
				</div>
				<div>
					<h2 class="text-sm font-bold text-slate-900 dark:text-white">HAM, SAM & CMDB</h2>
					<p class="mt-1 text-sm leading-relaxed text-slate-600 dark:text-slate-400">
						Clean asset data and a trustworthy CMDB as the backbone of every decision.
					</p>
				</div>
			</div>
		</div>
	</div>
</section>

<!-- Latest Insights -->
<section class="py-14 sm:py-20">
	<div class="mx-auto max-w-6xl px-4 sm:px-6 lg:px-8">
		<div class="flex flex-wrap items-end justify-between gap-4">
			<div>
				<h2 class="text-2xl font-bold tracking-tight text-slate-900 sm:text-3xl dark:text-white">
					Latest insights
				</h2>
				<p class="mt-1.5 text-sm text-slate-600 dark:text-slate-400">
					Fresh thinking from the ColabNow team.
				</p>
			</div>

			<a
				href="/insights"
				class="btn-micro inline-flex items-center gap-1.5 rounded-full border border-slate-200/90 bg-white px-4 py-1.5 text-sm font-semibold text-slate-700 shadow-sm hover:border-cyan-300 hover:text-[#15a3c7] dark:border-slate-700 dark:bg-slate-900 dark:text-slate-200 dark:hover:border-cyan-500 dark:hover:text-[#7ce0fa]"
			>
				<span>View all</span>
				<ArrowRight class="h-4 w-4" />
			</a>
		</div>

		<!-- Category Filter Pills -->
		{#if topicPills.length > 0}
			<div class="no-scrollbar mt-6 flex items-center gap-2 overflow-x-auto pb-1 sm:flex-wrap">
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
		{/if}

		<!-- Articles Grid -->
		{#if loadingPosts}
			<div class="mt-8 grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-3">
				{#each [1, 2, 3] as idx (idx)}
					<div
						class="h-80 animate-pulse rounded-2xl border border-slate-200/80 bg-white dark:border-slate-800 dark:bg-[#111520]"
					></div>
				{/each}
			</div>
		{:else if posts.length === 0}
			<div
				class="card-shadow mt-8 rounded-2xl border border-dashed border-slate-300/80 bg-white px-6 py-14 text-center dark:border-slate-700 dark:bg-[#111520]"
			>
				<p class="text-base font-semibold text-slate-900 dark:text-white">
					No articles published yet
				</p>
				<p class="mt-1 text-sm text-slate-500 dark:text-slate-400">
					Check back soon for deep dives from our engineering team.
				</p>
			</div>
		{:else}
			<div class="mt-8 grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-3">
				{#each posts as post (post.id)}
					<ArticleCard {post} />
				{/each}
			</div>
		{/if}
	</div>
</section>

<!-- Talk to our team -->
<section
	id="contact"
	class="border-t border-slate-200/80 bg-white py-16 transition-colors sm:py-24 dark:border-slate-800 dark:bg-[#0c0f17]"
>
	<div class="mx-auto max-w-6xl px-4 sm:px-6 lg:px-8">
		<div class="grid grid-cols-1 items-stretch gap-10 lg:grid-cols-12 lg:gap-14">
			<!-- Left info (heading/subtitle top, icon contact rows anchored cleanly at bottom) -->
			<div class="flex flex-col justify-between py-1 lg:col-span-5">
				<div>
					<h2
						class="text-4xl leading-[1.08] font-bold tracking-tight text-slate-900 sm:text-5xl dark:text-white"
					>
						Talk to our<br />team
					</h2>
					<p class="mt-4 max-w-md text-sm leading-relaxed text-slate-500 sm:text-base dark:text-slate-400">
						Have a question about an article, or a platform challenge you'd like a second pair of
						eyes on? Drop us a line — a real engineer replies.
					</p>
				</div>

				<div class="mt-10 space-y-3.5 text-sm lg:mt-12">
					<a
						href="mailto:info@ColabNowIT.com"
						class="group flex items-center gap-3.5 text-slate-700 transition-colors hover:text-[#15a3c7] dark:text-slate-300 dark:hover:text-[#7ce0fa]"
					>
						<span
							class="flex h-9 w-9 shrink-0 items-center justify-center rounded-lg bg-slate-100 text-slate-600 transition-colors group-hover:bg-[#e0f5fa] group-hover:text-[#15a3c7] dark:bg-slate-800/90 dark:text-slate-300 dark:group-hover:bg-cyan-950/70 dark:group-hover:text-[#7ce0fa]"
						>
							<Mail class="h-4 w-4" />
						</span>
						<span class="font-medium">info@ColabNowIT.com</span>
					</a>

					<div class="flex items-start gap-3.5 text-slate-700 dark:text-slate-300">
						<span
							class="flex h-9 w-9 shrink-0 items-center justify-center rounded-lg bg-slate-100 text-slate-600 dark:bg-slate-800/90 dark:text-slate-300"
						>
							<MapPin class="h-4 w-4" />
						</span>
						<span class="pt-1 leading-relaxed font-medium">
							MIG-678, Midhilapuri Vuda Colony, Madhurawada, Visakhapatnam, Andhra Pradesh, India
						</span>
					</div>

					<a
						href="tel:+918985387979"
						class="group flex items-center gap-3.5 text-slate-700 transition-colors hover:text-[#15a3c7] dark:text-slate-300 dark:hover:text-[#7ce0fa]"
					>
						<span
							class="flex h-9 w-9 shrink-0 items-center justify-center rounded-lg bg-slate-100 text-slate-600 transition-colors group-hover:bg-[#e0f5fa] group-hover:text-[#15a3c7] dark:bg-slate-800/90 dark:text-slate-300 dark:group-hover:bg-cyan-950/70 dark:group-hover:text-[#7ce0fa]"
						>
							<Phone class="h-4 w-4" />
						</span>
						<span class="font-medium">+91-898-538-7979</span>
					</a>
				</div>
			</div>

			<!-- Right form card -->
			<div class="lg:col-span-7">
				<form
					onsubmit={handleContactSubmit}
					class="rounded-[1.5rem] bg-slate-100/90 p-6 shadow-sm transition-colors sm:p-8 dark:border dark:border-slate-800/80 dark:bg-[#131824]"
				>
					{#if contactSent}
						<div
							class="animate-fade-slide-up mb-5 rounded-xl border border-emerald-200 bg-emerald-50 px-4 py-3 text-sm font-medium text-emerald-800 dark:border-emerald-800 dark:bg-emerald-950/60 dark:text-emerald-300"
						>
							Thanks for reaching out! Your message has been logged for our engineering team.
						</div>
					{/if}

					<div class="space-y-4">
						<div>
							<label
								for="lead-name"
								class="block text-xs font-medium text-slate-700 dark:text-slate-300"
							>
								Name
							</label>
							<input
								id="lead-name"
								type="text"
								required
								placeholder="Enter your name"
								bind:value={contactName}
								class="mt-1.5 w-full rounded-xl border border-slate-200/70 bg-white px-4 py-3 text-sm text-slate-900 placeholder:text-slate-400 transition-colors focus:border-[#15a3c7] focus:ring-2 focus:ring-[#15a3c7]/20 focus:outline-none dark:border-slate-700/80 dark:bg-[#0c1018] dark:text-white dark:placeholder:text-slate-500"
							/>
						</div>

						<div>
							<label
								for="lead-email"
								class="block text-xs font-medium text-slate-700 dark:text-slate-300"
							>
								Work email
							</label>
							<input
								id="lead-email"
								type="email"
								required
								placeholder="Enter your work email"
								bind:value={contactEmail}
								class="mt-1.5 w-full rounded-xl border border-slate-200/70 bg-white px-4 py-3 text-sm text-slate-900 placeholder:text-slate-400 transition-colors focus:border-[#15a3c7] focus:ring-2 focus:ring-[#15a3c7]/20 focus:outline-none dark:border-slate-700/80 dark:bg-[#0c1018] dark:text-white dark:placeholder:text-slate-500"
							/>
						</div>

						<div>
							<label
								for="lead-company"
								class="block text-xs font-medium text-slate-700 dark:text-slate-300"
							>
								Company (optional)
							</label>
							<input
								id="lead-company"
								type="text"
								placeholder="Enter your company name"
								bind:value={contactCompany}
								class="mt-1.5 w-full rounded-xl border border-slate-200/70 bg-white px-4 py-3 text-sm text-slate-900 placeholder:text-slate-400 transition-colors focus:border-[#15a3c7] focus:ring-2 focus:ring-[#15a3c7]/20 focus:outline-none dark:border-slate-700/80 dark:bg-[#0c1018] dark:text-white dark:placeholder:text-slate-500"
							/>
						</div>

						<div>
							<label
								for="lead-message"
								class="block text-xs font-medium text-slate-700 dark:text-slate-300"
							>
								How can we help?
							</label>
							<textarea
								id="lead-message"
								rows="4"
								required
								placeholder="Write your message here"
								bind:value={contactMessage}
								class="mt-1.5 w-full rounded-xl border border-slate-200/70 bg-white px-4 py-3 text-sm text-slate-900 placeholder:text-slate-400 transition-colors focus:border-[#15a3c7] focus:ring-2 focus:ring-[#15a3c7]/20 focus:outline-none dark:border-slate-700/80 dark:bg-[#0c1018] dark:text-white dark:placeholder:text-slate-500"
							></textarea>
						</div>
					</div>

					<div class="mt-6">
						<button
							type="submit"
							disabled={sendingContact}
							class="group btn-micro inline-flex w-full items-center justify-center gap-2 rounded-xl bg-slate-900 px-6 py-3 text-sm font-semibold text-white shadow-sm hover:bg-[#15a3c7] disabled:opacity-60 sm:w-auto dark:bg-[#15a3c7] dark:hover:bg-[#118dad]"
						>
							<span>{sendingContact ? 'Sending...' : 'Send Message'}</span>
							<ArrowRight class="h-4 w-4 transition-transform duration-200 group-hover:translate-x-0.5" />
						</button>
					</div>
				</form>
			</div>
		</div>
	</div>
</section>
