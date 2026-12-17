<script lang="ts">
	import { onMount } from 'svelte';
	import { page } from '$app/state';
	import { goto } from '$app/navigation';
	import colabNowLogo from '#lib/assets/colabNow.svg';
	import { api } from '#lib/api.ts';
	import { authStore } from '#lib/stores/auth.svelte.ts';
	import { themeStore } from '#lib/stores/theme.svelte.ts';
	import { toastStore } from '#lib/stores/toast.svelte.ts';
	import { LayoutGrid, LogOut, Menu, Moon, PenLine, Sun, User, X } from '@lucide/svelte';

	let mobileOpen = $state(false);
	let loggingOut = $state(false);
	let scrolled = $state(false);

	// Pages with a dark twilight hero/banner at the very top where transparent white-text nav looks best before scrolling
	let hasDarkTop = $derived(
		page.url.pathname === '/' ||
			page.url.pathname === '/insights' ||
			page.url.pathname === '/news'
	);

	let useOverlayStyle = $derived(hasDarkTop && !scrolled && !mobileOpen);

	function isActive(href: string): boolean {
		const path = page.url.pathname;
		if (href === '/') return path === '/';
		return path === href || path.startsWith(`${href}/`);
	}

	async function handleLogout() {
		if (loggingOut) return;
		loggingOut = true;
		try {
			await api.logout();
			toastStore.info('Signed out successfully.');
			mobileOpen = false;
			await goto('/');
		} catch {
			authStore.clearSession();
		} finally {
			loggingOut = false;
		}
	}

	onMount(() => {
		const onScroll = () => {
			scrolled = window.scrollY > 12;
		};
		onScroll();
		window.addEventListener('scroll', onScroll, { passive: true });
		return () => window.removeEventListener('scroll', onScroll);
	});
</script>

<header
	class="fixed inset-x-0 top-0 z-40 transition-all duration-300 {useOverlayStyle
		? 'bg-transparent py-3 sm:py-4'
		: 'border-b border-slate-200/80 bg-white/88 py-2.5 shadow-2xs backdrop-blur-xl dark:border-slate-800/80 dark:bg-[#0c0f17]/88'}"
>
	<div class="mx-auto flex max-w-6xl items-center justify-between gap-3 px-4 sm:px-6 lg:px-8">
		<!-- Left: Brand Logo & Title -->
		<a
			href="/"
			onclick={() => (mobileOpen = false)}
			class="group flex shrink-0 items-center gap-2.5 rounded-xl py-1 focus:outline-none focus-visible:ring-2 focus-visible:ring-[#15a3c7]/50"
		>
			<img
				src={colabNowLogo}
				alt="ColabNow IT"
				class="h-8 w-8 object-contain transition-transform duration-200 group-hover:scale-105 group-active:scale-95 sm:h-9 sm:w-9"
			/>
			<span
				class="font-display text-base font-bold tracking-tight transition-colors sm:text-[17px] {useOverlayStyle
					? 'text-white drop-shadow-xs'
					: 'text-slate-900 dark:text-white'}"
			>
				ColabNow <span class={useOverlayStyle ? 'text-[#7ce0fa]' : 'text-[#15a3c7]'}>IT</span>
			</span>
		</a>

		<!-- Right: Unified Frosted Glass Pill Navbar (Desktop & Tablet md+) -->
		<nav
			aria-label="Main navigation"
			class="hidden items-center gap-0.5 rounded-full border p-1 transition-all duration-300 md:flex lg:gap-1 {useOverlayStyle
				? 'border-white/25 bg-slate-900/35 text-white/95 shadow-lg backdrop-blur-xl'
				: 'border-slate-200/90 bg-white/90 text-slate-700 shadow-sm backdrop-blur-xl dark:border-slate-700/80 dark:bg-slate-900/85 dark:text-slate-200'}"
		>
			<a
				href="/"
				class="btn-micro rounded-full px-2.5 py-1.5 text-xs font-medium transition-colors lg:px-3.5 lg:text-sm {isActive(
					'/'
				)
					? useOverlayStyle
						? 'bg-white/20 text-white'
						: 'bg-[#e0f5fa] text-[#15a3c7] dark:bg-cyan-950/70 dark:text-[#7ce0fa]'
					: useOverlayStyle
						? 'text-white/85 hover:bg-white/10 hover:text-white'
						: 'text-slate-600 hover:bg-slate-100 hover:text-slate-900 dark:text-slate-300 dark:hover:bg-slate-800 dark:hover:text-white'}"
			>
				Home
			</a>

			<a
				href="/insights"
				class="btn-micro rounded-full px-2.5 py-1.5 text-xs font-medium transition-colors lg:px-3.5 lg:text-sm {isActive(
					'/insights'
				)
					? useOverlayStyle
						? 'bg-white/20 text-white'
						: 'bg-[#e0f5fa] text-[#15a3c7] dark:bg-cyan-950/70 dark:text-[#7ce0fa]'
					: useOverlayStyle
						? 'text-white/85 hover:bg-white/10 hover:text-white'
						: 'text-slate-600 hover:bg-slate-100 hover:text-slate-900 dark:text-slate-300 dark:hover:bg-slate-800 dark:hover:text-white'}"
			>
				Insights
			</a>

			<a
				href="/news"
				class="btn-micro rounded-full px-2.5 py-1.5 text-xs font-medium transition-colors lg:px-3.5 lg:text-sm {isActive(
					'/news'
				)
					? useOverlayStyle
						? 'bg-white/20 text-white'
						: 'bg-[#e0f5fa] text-[#15a3c7] dark:bg-cyan-950/70 dark:text-[#7ce0fa]'
					: useOverlayStyle
						? 'text-white/85 hover:bg-white/10 hover:text-white'
						: 'text-slate-600 hover:bg-slate-100 hover:text-slate-900 dark:text-slate-300 dark:hover:bg-slate-800 dark:hover:text-white'}"
			>
				News
			</a>

			{#if authStore.isAuthenticated && authStore.user}
				{#if authStore.canWrite}
					<a
						href="/write"
						class="btn-micro inline-flex items-center gap-1 rounded-full px-2.5 py-1.5 text-xs font-medium transition-colors lg:px-3 lg:text-sm {isActive(
							'/write'
						)
							? useOverlayStyle
								? 'bg-white/20 text-white'
								: 'bg-[#e0f5fa] text-[#15a3c7] dark:bg-cyan-950/70 dark:text-[#7ce0fa]'
							: useOverlayStyle
								? 'text-white/85 hover:bg-white/10 hover:text-white'
								: 'text-slate-600 hover:bg-slate-100 hover:text-slate-900 dark:text-slate-300 dark:hover:bg-slate-800 dark:hover:text-white'}"
					>
						<PenLine class="h-3.5 w-3.5" />
						<span>Write</span>
					</a>
				{/if}

				{#if authStore.isAdmin}
					<a
						href="/admin"
						class="btn-micro inline-flex items-center gap-1 rounded-full px-2.5 py-1.5 text-xs font-medium transition-colors lg:px-3 lg:text-sm {isActive(
							'/admin'
						)
							? useOverlayStyle
								? 'bg-white/20 text-white'
								: 'bg-[#e0f5fa] text-[#15a3c7] dark:bg-cyan-950/70 dark:text-[#7ce0fa]'
							: useOverlayStyle
								? 'text-white/85 hover:bg-white/10 hover:text-white'
								: 'text-slate-600 hover:bg-slate-100 hover:text-slate-900 dark:text-slate-300 dark:hover:bg-slate-800 dark:hover:text-white'}"
					>
						<LayoutGrid class="h-3.5 w-3.5" />
						<span>Admin</span>
					</a>
				{/if}

				<!-- Site-wide Theme Toggle Button -->
				<button
					type="button"
					onclick={() => themeStore.toggle()}
					aria-label={themeStore.isDark ? 'Switch to light theme' : 'Switch to dark theme'}
					title={themeStore.isDark ? 'Switch to light theme' : 'Switch to dark theme'}
					class="btn-micro rounded-full p-1.5 transition-colors {useOverlayStyle
						? 'text-white/85 hover:bg-white/15 hover:text-white'
						: 'text-slate-500 hover:bg-slate-100 hover:text-slate-900 dark:text-slate-300 dark:hover:bg-slate-800 dark:hover:text-amber-300'}"
				>
					{#if themeStore.isDark}
						<Sun class="h-4 w-4 text-amber-400" />
					{:else}
						<Moon class="h-4 w-4" />
					{/if}
				</button>

				<a
					href="/profile"
					class="btn-micro ml-0.5 inline-flex items-center gap-1.5 rounded-full px-3 py-1.5 text-xs font-semibold shadow-2xs transition-all lg:px-3.5 lg:text-sm {useOverlayStyle
						? 'bg-white text-slate-900 hover:bg-cyan-50'
						: 'bg-[#15a3c7] text-white hover:bg-[#118dad]'}"
				>
					<User class="h-3.5 w-3.5" />
					<span class="max-w-[90px] truncate lg:max-w-[130px]">{authStore.user.display_name}</span>
				</a>

				<button
					type="button"
					onclick={handleLogout}
					disabled={loggingOut}
					title="Sign out"
					aria-label="Sign out"
					class="btn-micro rounded-full p-1.5 transition-colors disabled:opacity-50 {useOverlayStyle
						? 'text-white/80 hover:bg-white/15 hover:text-white'
						: 'text-slate-500 hover:bg-rose-50 hover:text-rose-600 dark:text-slate-400 dark:hover:bg-rose-950/60 dark:hover:text-rose-400'}"
				>
					<LogOut class="h-3.5 w-3.5 lg:h-4 lg:w-4" />
				</button>
			{:else}
				<a
					href="/login"
					class="btn-micro rounded-full px-2.5 py-1.5 text-xs font-medium transition-colors lg:px-3.5 lg:text-sm {isActive(
						'/login'
					)
						? useOverlayStyle
							? 'bg-white/20 text-white'
							: 'bg-[#e0f5fa] text-[#15a3c7] dark:bg-cyan-950/70 dark:text-[#7ce0fa]'
						: useOverlayStyle
							? 'text-white/85 hover:bg-white/10 hover:text-white'
							: 'text-slate-600 hover:bg-slate-100 hover:text-slate-900 dark:text-slate-300 dark:hover:bg-slate-800 dark:hover:text-white'}"
				>
					Sign in
				</a>

				<!-- Site-wide Theme Toggle Button -->
				<button
					type="button"
					onclick={() => themeStore.toggle()}
					aria-label={themeStore.isDark ? 'Switch to light theme' : 'Switch to dark theme'}
					title={themeStore.isDark ? 'Switch to light theme' : 'Switch to dark theme'}
					class="btn-micro rounded-full p-1.5 transition-colors {useOverlayStyle
						? 'text-white/85 hover:bg-white/15 hover:text-white'
						: 'text-slate-500 hover:bg-slate-100 hover:text-slate-900 dark:text-slate-300 dark:hover:bg-slate-800 dark:hover:text-amber-300'}"
				>
					{#if themeStore.isDark}
						<Sun class="h-4 w-4 text-amber-400" />
					{:else}
						<Moon class="h-4 w-4" />
					{/if}
				</button>

				<a
					href="/#contact"
					class="btn-micro ml-0.5 rounded-full px-3.5 py-1.5 text-xs font-semibold shadow-xs transition-all lg:px-4 lg:text-sm {useOverlayStyle
						? 'bg-white text-slate-900 hover:bg-cyan-50'
						: 'bg-[#15a3c7] text-white hover:bg-[#118dad]'}"
				>
					Talk to our team
				</a>
			{/if}
		</nav>

		<!-- Mobile Right Controls (< md) -->
		<div class="flex items-center gap-1.5 md:hidden">
			<button
				type="button"
				onclick={() => themeStore.toggle()}
				aria-label={themeStore.isDark ? 'Switch to light theme' : 'Switch to dark theme'}
				class="btn-micro rounded-full border p-2 transition-colors {useOverlayStyle
					? 'border-white/25 bg-slate-900/35 text-white backdrop-blur-xl'
					: 'border-slate-200 bg-white/90 text-slate-700 dark:border-slate-700 dark:bg-slate-900 dark:text-slate-200'}"
			>
				{#if themeStore.isDark}
					<Sun class="h-4 w-4 text-amber-400" />
				{:else}
					<Moon class="h-4 w-4" />
				{/if}
			</button>

			{#if !authStore.isAuthenticated}
				<a
					href="/#contact"
					class="btn-micro rounded-full px-3 py-1.5 text-xs font-semibold shadow-xs {useOverlayStyle
						? 'bg-white text-slate-900'
						: 'bg-[#15a3c7] text-white'}"
				>
					Talk to team
				</a>
			{:else if authStore.user}
				<a
					href="/profile"
					class="btn-micro inline-flex items-center gap-1 rounded-full px-2.5 py-1.5 text-xs font-semibold {useOverlayStyle
						? 'bg-white text-slate-900'
						: 'bg-[#15a3c7] text-white'}"
				>
					<User class="h-3.5 w-3.5" />
					<span class="max-w-[72px] truncate">{authStore.user.display_name}</span>
				</a>
			{/if}

			<button
				type="button"
				onclick={() => (mobileOpen = !mobileOpen)}
				aria-label="Toggle menu"
				class="btn-micro rounded-full border p-2 transition-colors {useOverlayStyle
					? 'border-white/25 bg-slate-900/35 text-white backdrop-blur-xl'
					: 'border-slate-200 bg-white/90 text-slate-700 dark:border-slate-700 dark:bg-slate-900 dark:text-slate-200'}"
			>
				{#if mobileOpen}
					<X class="h-5 w-5" />
				{:else}
					<Menu class="h-5 w-5" />
				{/if}
			</button>
		</div>
	</div>

	<!-- Mobile Glass Drawer -->
	{#if mobileOpen}
		<div
			class="animate-fade-slide-up mx-4 mt-2.5 rounded-2xl border border-slate-200/80 bg-white/95 p-4 shadow-xl backdrop-blur-xl md:hidden dark:border-slate-800 dark:bg-[#111520]/95"
		>
			<div class="flex flex-col gap-1">
				<a
					href="/"
					onclick={() => (mobileOpen = false)}
					class="rounded-xl px-3.5 py-2.5 text-sm font-medium {isActive('/')
						? 'bg-[#e0f5fa] text-[#15a3c7] dark:bg-cyan-950/60 dark:text-[#7ce0fa]'
						: 'text-slate-700 hover:bg-slate-50 dark:text-slate-200 dark:hover:bg-slate-800'}"
				>
					Home
				</a>
				<a
					href="/insights"
					onclick={() => (mobileOpen = false)}
					class="rounded-xl px-3.5 py-2.5 text-sm font-medium {isActive('/insights')
						? 'bg-[#e0f5fa] text-[#15a3c7] dark:bg-cyan-950/60 dark:text-[#7ce0fa]'
						: 'text-slate-700 hover:bg-slate-50 dark:text-slate-200 dark:hover:bg-slate-800'}"
				>
					Insights
				</a>
				<a
					href="/news"
					onclick={() => (mobileOpen = false)}
					class="rounded-xl px-3.5 py-2.5 text-sm font-medium {isActive('/news')
						? 'bg-[#e0f5fa] text-[#15a3c7] dark:bg-cyan-950/60 dark:text-[#7ce0fa]'
						: 'text-slate-700 hover:bg-slate-50 dark:text-slate-200 dark:hover:bg-slate-800'}"
				>
					News
				</a>

				<div class="my-2 border-t border-slate-100 dark:border-slate-800"></div>

				{#if authStore.isAuthenticated && authStore.user}
					{#if authStore.canWrite}
						<a
							href="/write"
							onclick={() => (mobileOpen = false)}
							class="flex items-center gap-2 rounded-xl px-3.5 py-2.5 text-sm font-medium text-slate-700 hover:bg-slate-50 dark:text-slate-200 dark:hover:bg-slate-800"
						>
							<PenLine class="h-4 w-4 text-[#15a3c7]" />
							<span>Write article</span>
						</a>
					{/if}
					{#if authStore.isAdmin}
						<a
							href="/admin"
							onclick={() => (mobileOpen = false)}
							class="flex items-center gap-2 rounded-xl px-3.5 py-2.5 text-sm font-medium text-slate-700 hover:bg-slate-50 dark:text-slate-200 dark:hover:bg-slate-800"
						>
							<LayoutGrid class="h-4 w-4 text-[#15a3c7]" />
							<span>Admin dashboard</span>
						</a>
					{/if}
					<a
						href="/profile"
						onclick={() => (mobileOpen = false)}
						class="flex items-center gap-2 rounded-xl px-3.5 py-2.5 text-sm font-medium text-slate-700 hover:bg-slate-50 dark:text-slate-200 dark:hover:bg-slate-800"
					>
						<User class="h-4 w-4 text-[#15a3c7]" />
						<span>My profile ({authStore.user.display_name})</span>
					</a>
					<button
						type="button"
						onclick={handleLogout}
						class="flex items-center gap-2 rounded-xl px-3.5 py-2.5 text-left text-sm font-medium text-rose-600 hover:bg-rose-50 dark:text-rose-400 dark:hover:bg-rose-950/50"
					>
						<LogOut class="h-4 w-4" />
						<span>Sign out</span>
					</button>
				{:else}
					<a
						href="/login"
						onclick={() => (mobileOpen = false)}
						class="rounded-xl px-3.5 py-2.5 text-sm font-medium text-slate-700 hover:bg-slate-50 dark:text-slate-200 dark:hover:bg-slate-800"
					>
						Team sign in
					</a>
					<a
						href="/#contact"
						onclick={() => (mobileOpen = false)}
						class="mt-1 rounded-xl bg-[#15a3c7] px-4 py-2.5 text-center text-sm font-semibold text-white"
					>
						Talk to our team
					</a>
				{/if}
			</div>
		</div>
	{/if}
</header>
