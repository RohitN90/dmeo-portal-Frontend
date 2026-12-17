<script lang="ts">
	import { goto } from '$app/navigation';
	import colabNowLogo from '#lib/assets/colabNow.svg';
	import { api, ApiError } from '#lib/api.ts';
	import { authStore } from '#lib/stores/auth.svelte.ts';
	import { themeStore } from '#lib/stores/theme.svelte.ts';
	import { toastStore } from '#lib/stores/toast.svelte.ts';
	import { Eye, EyeOff } from '@lucide/svelte';

	let email = $state('');
	let password = $state('');
	let showPassword = $state(false);
	let submitting = $state(false);
	let errorMessage = $state('');

	$effect(() => {
		if (authStore.initialized && authStore.isAuthenticated) {
			void goto(authStore.isAdmin ? '/admin' : '/profile');
		}
	});

	async function handleSubmit(e: SubmitEvent) {
		e.preventDefault();
		errorMessage = '';

		if (!email.trim() || !password) {
			errorMessage = 'Please enter both email and password.';
			return;
		}

		submitting = true;
		try {
			const res = await api.login(email.trim(), password);
			toastStore.success(`Welcome back, ${res.user.display_name}!`);
			if (res.user.role === 'admin') {
				await goto('/admin');
			} else if (res.user.role === 'employee') {
				await goto('/profile');
			} else {
				await goto('/insights');
			}
		} catch (err) {
			errorMessage = err instanceof ApiError ? err.message : 'Unable to sign in.';
		} finally {
			submitting = false;
		}
	}
</script>

<svelte:head>
	<title>Team Sign In — ColabNow IT</title>
</svelte:head>

<section
	class="flex min-h-[calc(100vh-10rem)] items-center justify-center px-4 pt-24 pb-14 sm:px-6 sm:pt-28 lg:px-8"
>
	<div
		class="animate-fade-slide-up card-shadow grid w-full max-w-5xl grid-cols-1 overflow-hidden rounded-3xl border border-slate-200/90 bg-white p-2.5 text-slate-900 transition-colors duration-300 lg:grid-cols-12 lg:p-3 dark:border-zinc-800 dark:bg-[#09090d] dark:text-white"
	>
		<!-- Left Panel: Clean Atmospheric Gradient Panel (no steps) -->
		<div
			class="relative flex flex-col justify-end overflow-hidden rounded-2xl px-6 py-12 text-white sm:px-10 sm:py-14 lg:col-span-6 lg:min-h-[540px] {themeStore.isDark
				? 'bg-[radial-gradient(ellipse_at_top,_#d8b4fe_0%,_#7e22ce_34%,_#2e1065_68%,_#090612_100%)]'
				: 'bg-[radial-gradient(ellipse_at_top,_#a5f3fc_0%,_#15a3c7_36%,_#312e81_74%,_#0f172a_100%)]'}"
		>
			<div
				aria-hidden="true"
				class="pointer-events-none absolute -top-24 left-1/2 h-64 w-80 -translate-x-1/2 rounded-full bg-white/30 blur-3xl"
			></div>

			<div class="relative z-10 mx-auto w-full max-w-sm text-center">
				<div class="inline-flex items-center justify-center gap-2">
					<img
						src={colabNowLogo}
						alt="ColabNow IT"
						class="h-8 w-8 rounded-lg bg-white/95 object-contain p-0.5 shadow-sm"
					/>
					<span class="text-base font-bold tracking-tight text-white">
						ColabNow <span class="text-[#7ce0fa]">IT</span>
					</span>
				</div>

				<h2 class="mt-5 text-2xl font-bold tracking-tight text-white sm:text-3xl">
					Welcome Back
				</h2>
				<p class="mt-2.5 text-xs leading-relaxed text-white/85 sm:text-sm">
					Sign in to draft field notes, collaborate in Editor.js, and publish enterprise IT
					insights.
				</p>
			</div>
		</div>

		<!-- Right Panel: Email & Password Form only -->
		<div class="flex flex-col justify-center px-5 py-8 sm:px-10 sm:py-12 lg:col-span-6">
			<div class="mx-auto w-full max-w-sm">
				<div class="text-center">
					<h1 class="text-2xl font-bold tracking-tight text-slate-900 dark:text-white">
						Sign In Account
					</h1>
					<p class="mt-2 text-xs leading-relaxed text-slate-500 sm:text-sm dark:text-zinc-400">
						Enter your issued email and password to access your workspace.
					</p>
				</div>

				{#if errorMessage}
					<div
						class="mt-5 rounded-xl border border-rose-200 bg-rose-50 px-3.5 py-2.5 text-xs font-medium text-rose-700 sm:text-sm dark:border-rose-500/40 dark:bg-rose-950/50 dark:text-rose-200"
					>
						{errorMessage}
					</div>
				{/if}

				<form onsubmit={handleSubmit} class="mt-7 space-y-4">
					<div>
						<label
							for="login-email"
							class="block text-xs font-semibold text-slate-800 sm:text-sm dark:text-zinc-200"
						>
							Email
						</label>
						<input
							id="login-email"
							type="email"
							required
							autocomplete="email"
							placeholder="eg. alex@colabnow.com"
							bind:value={email}
							class="mt-1.5 w-full rounded-xl border border-slate-200 bg-slate-50/70 px-3.5 py-2.5 text-sm text-slate-900 placeholder-slate-400 transition-colors focus:border-[#15a3c7] focus:bg-white focus:ring-2 focus:ring-[#15a3c7]/20 focus:outline-none dark:border-zinc-800 dark:bg-[#16171f] dark:text-white dark:placeholder-zinc-500 dark:focus:border-violet-400 dark:focus:bg-[#16171f] dark:focus:ring-violet-500/20"
						/>
					</div>

					<div>
						<label
							for="login-password"
							class="block text-xs font-semibold text-slate-800 sm:text-sm dark:text-zinc-200"
						>
							Password
						</label>
						<div class="relative mt-1.5">
							<input
								id="login-password"
								type={showPassword ? 'text' : 'password'}
								required
								autocomplete="current-password"
								placeholder="Enter your password"
								bind:value={password}
								class="w-full rounded-xl border border-slate-200 bg-slate-50/70 py-2.5 pr-10 pl-3.5 text-sm text-slate-900 placeholder-slate-400 transition-colors focus:border-[#15a3c7] focus:bg-white focus:ring-2 focus:ring-[#15a3c7]/20 focus:outline-none dark:border-zinc-800 dark:bg-[#16171f] dark:text-white dark:placeholder-zinc-500 dark:focus:border-violet-400 dark:focus:bg-[#16171f] dark:focus:ring-violet-500/20"
							/>
							<button
								type="button"
								onclick={() => (showPassword = !showPassword)}
								aria-label={showPassword ? 'Hide password' : 'Show password'}
								class="absolute top-1/2 right-3 -translate-y-1/2 rounded p-1 text-slate-400 transition-colors hover:text-slate-700 dark:text-zinc-400 dark:hover:text-zinc-200"
							>
								{#if showPassword}
									<EyeOff class="h-4 w-4" />
								{:else}
									<Eye class="h-4 w-4" />
								{/if}
							</button>
						</div>
						<p class="mt-1.5 text-[11px] text-slate-400 dark:text-zinc-500">
							Use the credentials issued by your administrator.
						</p>
					</div>

					<button
						type="submit"
						disabled={submitting}
						class="btn-micro mt-2 w-full rounded-xl bg-[#15a3c7] px-4 py-3 text-sm font-semibold text-white shadow-sm transition-all hover:bg-[#118dad] disabled:opacity-60 dark:bg-white dark:text-slate-950 dark:hover:bg-zinc-100"
					>
						{submitting ? 'Signing In...' : 'Sign In'}
					</button>
				</form>

				<p class="mt-6 text-center text-xs text-slate-500 dark:text-zinc-400">
					Need access?
					<a
						href="/#contact"
						class="font-semibold text-slate-900 transition-colors hover:text-[#15a3c7] dark:text-white dark:hover:text-violet-300"
					>
						Contact administrator
					</a>
				</p>
			</div>
		</div>
	</div>
</section>
