<script lang="ts">
	import colabNowLogo from '#lib/assets/colabNow.svg';
	import { ArrowUpRight, Mail, MapPin, Phone } from '@lucide/svelte';
</script>

<footer class="mt-auto w-full pt-10">
	<!-- Full-Width Rounded-Top Footer Surface matching screen width -->
	<div
		class="card-shadow w-full overflow-hidden rounded-t-[2rem] border-t border-slate-200/90 bg-white transition-colors duration-200 dark:border-slate-800 dark:bg-[#111520]"
	>
		<!-- Top 4-Column Metadata Row (aligned to page container) -->
		<div
			class="mx-auto grid max-w-6xl grid-cols-1 gap-8 px-6 py-10 sm:grid-cols-2 sm:px-8 sm:py-12 lg:grid-cols-12 lg:gap-8 lg:px-8"
		>
			<!-- Tagline -->
			<div class="sm:col-span-2 lg:col-span-4">
				<div class="mb-3 inline-flex items-center gap-2">
					<img src={colabNowLogo} alt="ColabNow IT" class="h-6 w-6 object-contain" />
					<span class="text-xs font-semibold tracking-wider text-slate-400 uppercase">
						Engineering Blog
					</span>
				</div>
				<p
					class="max-w-xs text-sm leading-relaxed font-medium text-slate-600 dark:text-slate-400"
				>
					Practical thinking on ITSM, ITOM, SecOps and asset management — written by the engineers
					who run these platforms.
				</p>
			</div>

			<!-- Explore -->
			<div class="lg:col-span-2">
				<h3 class="text-xs font-semibold text-slate-400">Explore</h3>
				<ul class="mt-3.5 space-y-2 text-sm font-medium text-slate-700 dark:text-slate-300">
					<li>
						<a href="/" class="transition-colors hover:text-[#15a3c7]">Home</a>
					</li>
					<li>
						<a href="/insights" class="transition-colors hover:text-[#15a3c7]">Insights</a>
					</li>
					<li>
						<a href="/news" class="transition-colors hover:text-[#15a3c7]">News</a>
					</li>
					<li>
						<a href="/#contact" class="transition-colors hover:text-[#15a3c7]">Contact</a>
					</li>
				</ul>
			</div>

			<!-- Get in touch (Pill chips) -->
			<div class="lg:col-span-3">
				<h3 class="text-xs font-semibold text-slate-400">Get in touch</h3>
				<div class="mt-3.5 flex flex-wrap gap-2">
					<a
						href="mailto:info@ColabNowIT.com"
						class="btn-micro inline-flex items-center gap-1.5 rounded-full border border-slate-200/80 bg-slate-50 px-3 py-1.5 text-xs font-medium text-slate-700 shadow-2xs hover:border-cyan-300 hover:text-[#15a3c7] dark:border-slate-700 dark:bg-slate-800/80 dark:text-slate-200 dark:hover:border-cyan-500"
					>
						<Mail class="h-3.5 w-3.5 text-[#15a3c7]" />
						<span>info@ColabNowIT.com</span>
					</a>

					<a
						href="tel:+918985387979"
						class="btn-micro inline-flex items-center gap-1.5 rounded-full border border-slate-200/80 bg-slate-50 px-3 py-1.5 text-xs font-medium text-slate-700 shadow-2xs hover:border-cyan-300 hover:text-[#15a3c7] dark:border-slate-700 dark:bg-slate-800/80 dark:text-slate-200 dark:hover:border-cyan-500"
					>
						<Phone class="h-3.5 w-3.5 text-[#15a3c7]" />
						<span>+91-898-538-7979</span>
					</a>

					<span
						class="inline-flex items-center gap-1.5 rounded-full border border-slate-200/80 bg-slate-50 px-3 py-1.5 text-xs font-medium text-slate-600 shadow-2xs dark:border-slate-700 dark:bg-slate-800/80 dark:text-slate-300"
					>
						<MapPin class="h-3.5 w-3.5 shrink-0 text-[#15a3c7]" />
						<span>Visakhapatnam, India</span>
					</span>
				</div>
			</div>

			<!-- Right CTA Rows with Circular Arrow Badges -->
			<div class="space-y-5 sm:col-span-2 lg:col-span-3">
				<a href="/#contact" class="group block">
					<div class="flex items-center gap-2.5">
						<span
							class="text-lg font-bold tracking-tight text-[#15a3c7] transition-colors group-hover:text-[#118dad]"
						>
							Talk to our team
						</span>
						<span
							class="flex h-6 w-6 items-center justify-center rounded-full bg-[#15a3c7] text-white shadow-xs transition-transform duration-200 group-hover:scale-110 group-hover:rotate-12"
						>
							<ArrowUpRight class="h-3.5 w-3.5" />
						</span>
					</div>
					<p class="mt-0.5 text-xs text-slate-400">Let's work together</p>
				</a>

				<a href="/insights" class="group block">
					<div class="flex items-center gap-2.5">
						<span
							class="text-lg font-bold tracking-tight text-slate-900 transition-colors group-hover:text-[#15a3c7] dark:text-white"
						>
							Insights & Guides
						</span>
						<span
							class="flex h-6 w-6 items-center justify-center rounded-full bg-slate-950 text-white shadow-xs transition-transform duration-200 group-hover:scale-110 group-hover:rotate-12 dark:bg-white dark:text-slate-950"
						>
							<ArrowUpRight class="h-3.5 w-3.5" />
						</span>
					</div>
					<p class="mt-0.5 text-xs text-slate-400">Engineering field notes</p>
				</a>
			</div>
		</div>

		<!-- Giant Full-Width Wordmark: "ColabNow" in black (light) / white (dark), "IT" in blue (#15a3c7) -->
		<div class="w-full px-4 pt-2 sm:px-8">
			<div
				aria-hidden="true"
				class="font-display w-full translate-y-[12%] text-center text-[clamp(3.15rem,14.8vw,14rem)] leading-[0.82] font-black tracking-[-0.045em] whitespace-nowrap select-none"
			>
				<span class="text-slate-950 dark:text-white">ColabNow</span><span class="text-[#15a3c7]"
					> IT</span
				>
			</div>
		</div>

		<!-- Bottom Utility Bar -->
		<div
			class="border-t border-slate-200/70 bg-slate-50/75 px-4 py-4 sm:px-6 lg:px-8 dark:border-slate-800/80 dark:bg-[#0c0f17]/80"
		>
			<div
				class="mx-auto flex max-w-6xl flex-col items-center justify-between gap-2 text-xs text-slate-500 sm:flex-row dark:text-slate-400"
			>
				<div class="flex items-center gap-4">
					<span>© 2026 ColabNow IT Solutions</span>
					<span class="text-slate-300 dark:text-slate-700">·</span>
					<a href="/insights" class="hover:text-[#15a3c7]">All rights reserved</a>
				</div>
				<div class="flex items-center gap-3 text-slate-500 dark:text-slate-400">
					<span>MIG-678, Madhurawada, Visakhapatnam</span>
				</div>
			</div>
		</div>
	</div>
</footer>
