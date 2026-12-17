<script lang="ts">
	import { toastStore } from '#lib/stores/toast.svelte.ts';
	import { AlertCircle, CheckCircle2, Info, X } from '@lucide/svelte';
</script>

{#if toastStore.items.length > 0}
	<div
		class="pointer-events-none fixed right-4 bottom-4 z-50 flex max-w-sm flex-col gap-2 sm:right-6 sm:bottom-6"
		aria-live="polite"
	>
		{#each toastStore.items as item (item.id)}
			<div
				class="animate-fade-slide-up pointer-events-auto flex items-start gap-3 rounded-xl border bg-white px-4 py-3 shadow-lg dark:bg-slate-900 {item.kind ===
				'success'
					? 'border-emerald-200 dark:border-emerald-800'
					: item.kind === 'error'
						? 'border-rose-200 dark:border-rose-800'
						: 'border-cyan-200 dark:border-cyan-800'}"
			>
				{#if item.kind === 'success'}
					<CheckCircle2 class="mt-0.5 h-4 w-4 shrink-0 text-emerald-600 dark:text-emerald-400" />
				{:else if item.kind === 'error'}
					<AlertCircle class="mt-0.5 h-4 w-4 shrink-0 text-rose-600 dark:text-rose-400" />
				{:else}
					<Info class="mt-0.5 h-4 w-4 shrink-0 text-[#15a3c7]" />
				{/if}

				<p class="flex-1 text-sm font-medium text-slate-800 dark:text-slate-100">{item.message}</p>

				<button
					type="button"
					onclick={() => toastStore.dismiss(item.id)}
					class="rounded p-0.5 text-slate-400 transition-colors hover:bg-slate-100 hover:text-slate-600 dark:hover:bg-slate-800 dark:hover:text-slate-200"
					aria-label="Dismiss notification"
				>
					<X class="h-3.5 w-3.5" />
				</button>
			</div>
		{/each}
	</div>
{/if}
