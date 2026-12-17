<script lang="ts">
	import './layout.css';
	import 'lenis/dist/lenis.css';
	import { onDestroy, onMount } from 'svelte';
	import { afterNavigate } from '$app/navigation';
	import Lenis from 'lenis';
	import colabNowLogo from '#lib/assets/colabNow.svg';
	import Navbar from '#lib/components/Navbar.svelte';
	import Footer from '#lib/components/Footer.svelte';
	import ToastContainer from '#lib/components/ToastContainer.svelte';
	import { silentRefreshSession } from '#lib/api.ts';
	import { authStore } from '#lib/stores/auth.svelte.ts';
	import { themeStore } from '#lib/stores/theme.svelte.ts';
	import type { LayoutProps } from './$types';

	let { children }: LayoutProps = $props();
	let lenis: Lenis | null = null;
	let rafId = 0;

	onMount(() => {
		themeStore.init();
		if (!authStore.initialized) {
			void silentRefreshSession();
		}

		const prefersReducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
		if (!prefersReducedMotion) {
			lenis = new Lenis({
				duration: 1.1,
				easing: (t) => Math.min(1, 1.001 - Math.pow(2, -10 * t)),
				smoothWheel: true,
				anchors: true
			});

			const raf = (time: number) => {
				lenis?.raf(time);
				rafId = requestAnimationFrame(raf);
			};
			rafId = requestAnimationFrame(raf);
		}
	});

	afterNavigate(({ to }) => {
		if (lenis && !to?.url.hash) {
			lenis.scrollTo(0, { immediate: true });
		}
	});

	onDestroy(() => {
		if (rafId) cancelAnimationFrame(rafId);
		lenis?.destroy();
		lenis = null;
	});
</script>

<svelte:head>
	<link rel="icon" type="image/svg+xml" href={colabNowLogo} />
</svelte:head>

<div class="bg-page-surface flex min-h-screen flex-col text-slate-900 transition-colors duration-200 dark:text-slate-100">
	<Navbar />
	<main class="flex-1">
		{@render children()}
	</main>
	<Footer />
	<ToastContainer />
</div>
