<script lang="ts">
	import { onDestroy, onMount } from 'svelte';
	import type EditorJS from '@editorjs/editorjs';
	import type { OutputData } from '@editorjs/editorjs';
	import { api, ApiError } from '#lib/api.ts';
	import { authStore } from '#lib/stores/auth.svelte.ts';
	import { toastStore } from '#lib/stores/toast.svelte.ts';
	import type { CategoryDto, RevisionDetailDto } from '#lib/types.ts';
	import { slugify, statusBadgeMeta } from '#lib/utils/format.ts';
	import {
		editorBlocksToMarkdown,
		markdownToEditorBlocks,
		markdownToPreviewHtml
	} from '#lib/utils/markdownEditor.ts';
	import {
		AlertTriangle,
		CheckCircle2,
		Eye,
		EyeOff,
		ImagePlus,
		PenLine,
		Save,
		Send,
		Trash2,
		XCircle
	} from '@lucide/svelte';

	interface Props {
		categories: CategoryDto[];
		revision?: RevisionDetailDto | null;
		defaultCategorySlug?: string;
		mode?: 'employee' | 'admin';
		onSaved?: (rev: RevisionDetailDto) => void;
		onDeleted?: (id: string) => void;
		onStatusChanged?: (rev: RevisionDetailDto) => void;
	}

	let {
		categories,
		revision = null,
		defaultCategorySlug = '',
		mode = 'employee',
		onSaved,
		onDeleted,
		onStatusChanged
	}: Props = $props();

	let currentRevision = $state<RevisionDetailDto | null>(null);
	let title = $state('');
	let slug = $state('');
	let slugManuallyEdited = $state(false);
	let summary = $state('');
	let categoryId = $state('');
	let tags = $state('');
	let coverImageUrl = $state('');
	let showCoverInput = $state(false);
	let showImageInsert = $state(false);
	let insertImageUrl = $state('');
	let insertImageAlt = $state('');

	let previewMode = $state(false);
	let previewMarkdown = $state('');
	let busy = $state(false);
	let errorMessage = $state('');

	// Admin reject modal state
	let showRejectBox = $state(false);
	let rejectFeedback = $state('');
	let showDeleteConfirm = $state(false);

	let editorHolder: HTMLDivElement | undefined = $state();
	let editorInstance: EditorJS | null = null;
	let editorReady = $state(false);
	let lastInitializedId = $state<string | null>(null);

	let isAdminReviewingOther = $derived(
		mode === 'admin' &&
			authStore.isAdmin &&
			currentRevision !== null &&
			currentRevision.author.id !== authStore.user?.id
	);

	let isReadOnly = $derived.by(() => {
		if (!currentRevision) return false;
		if (isAdminReviewingOther) {
			return currentRevision.status === 'approved';
		}
		return currentRevision.status === 'pending_review' || currentRevision.status === 'approved';
	});

	let canSaveDraft = $derived.by(() => {
		if (isAdminReviewingOther) {
			return currentRevision !== null && currentRevision.status !== 'approved';
		}
		return (
			!currentRevision ||
			currentRevision.status === 'draft' ||
			currentRevision.status === 'rejected'
		);
	});

	let canSubmitForReview = $derived.by(() => {
		if (isAdminReviewingOther) return false;
		return (
			!currentRevision ||
			currentRevision.status === 'draft' ||
			currentRevision.status === 'rejected'
		);
	});

	let canDelete = $derived.by(() => {
		if (!currentRevision) return false;
		if (isAdminReviewingOther) {
			return currentRevision.status !== 'approved';
		}
		return currentRevision.status === 'draft';
	});

	let canApproveOrReject = $derived(
		isAdminReviewingOther && currentRevision?.status === 'pending_review'
	);

	// Sync initial props once or when revision changes
	$effect(() => {
		const incoming = revision ?? null;
		const incomingId = incoming?.id ?? '__new__';
		if (incomingId !== lastInitializedId) {
			lastInitializedId = incomingId;
			currentRevision = incoming;
			title = incoming?.title ?? '';
			slug = incoming ? slugify(incoming.title) : '';
			slugManuallyEdited = Boolean(incoming);
			summary = incoming?.summary ?? '';
			categoryId =
				incoming?.category.id ??
				categories.find((c) => c.slug === defaultCategorySlug)?.id ??
				'';
			coverImageUrl = incoming?.cover_image_url ?? '';
			showCoverInput = Boolean(incoming?.cover_image_url);
			errorMessage = '';
			showRejectBox = false;
			showDeleteConfirm = false;

			if (editorInstance && editorReady) {
				void reloadEditorContent(incoming?.content_markdown ?? '');
			}
		}
	});

	$effect(() => {
		if (!slugManuallyEdited) {
			slug = slugify(title);
		}
	});

	async function reloadEditorContent(markdown: string) {
		if (!editorInstance) return;
		const data = markdownToEditorBlocks(markdown);
		try {
			await editorInstance.isReady;
			await editorInstance.render(data);
		} catch {
			// Ignore render errors if unmounted
		}
	}

	async function initEditor() {
		if (!editorHolder || !editorHolder.isConnected || typeof window === 'undefined' || editorInstance) {
			return;
		}

		const [
			{ default: EditorJSClass },
			{ default: Header },
			{ default: List },
			{ default: CodeTool },
			{ default: Quote },
			{ default: Delimiter },
			{ default: Table },
			{ default: InlineCode }
		] = await Promise.all([
			import('@editorjs/editorjs'),
			import('@editorjs/header'),
			import('@editorjs/list'),
			import('@editorjs/code'),
			import('@editorjs/quote'),
			import('@editorjs/delimiter'),
			import('@editorjs/table'),
			import('@editorjs/inline-code')
		]);

		if (!editorHolder || !editorHolder.isConnected || editorInstance) {
			return;
		}

		const initialData = markdownToEditorBlocks(currentRevision?.content_markdown ?? '');

		const instance = new EditorJSClass({
			holder: editorHolder,
			readOnly: isReadOnly,
			autofocus: !isReadOnly,
			placeholder: 'Write like you talk. Use headings, code blocks, tables and lists freely.',
			data: initialData,
			tools: {
				header: {
					class: Header as unknown as EditorJS.ToolConstructable,
					inlineToolbar: true,
					config: {
						placeholder: 'Enter a heading',
						levels: [1, 2, 3, 4],
						defaultLevel: 2
					}
				},
				list: {
					class: List as unknown as EditorJS.ToolConstructable,
					inlineToolbar: true
				},
				code: {
					class: CodeTool as unknown as EditorJS.ToolConstructable
				},
				quote: {
					class: Quote as unknown as EditorJS.ToolConstructable,
					inlineToolbar: true
				},
				delimiter: Delimiter as unknown as EditorJS.ToolConstructable,
				table: {
					class: Table as unknown as EditorJS.ToolConstructable,
					inlineToolbar: true
				},
				inlineCode: {
					class: InlineCode as unknown as EditorJS.ToolConstructable
				}
			}
		});

		editorInstance = instance;
		try {
			await instance.isReady;
			if (editorInstance === instance) {
				editorReady = true;
			}
		} catch {
			// Ignore if component unmounted during initialization
		}
	}

	onMount(() => {
		void initEditor();
	});

	onDestroy(() => {
		const inst = editorInstance;
		editorInstance = null;
		editorReady = false;
		if (inst && typeof inst.destroy === 'function') {
			try {
				inst.destroy();
			} catch {
				// Ignore cleanup errors if DOM already detached
			}
		}
	});

	async function getMarkdownContent(): Promise<string> {
		if (!editorInstance || !editorReady) {
			return currentRevision?.content_markdown ?? '';
		}
		const saved: OutputData = await editorInstance.save();
		return editorBlocksToMarkdown(saved);
	}

	async function togglePreview() {
		if (!previewMode) {
			previewMarkdown = await getMarkdownContent();
		}
		previewMode = !previewMode;
	}

	function handleInsertImageBlock() {
		if (!insertImageUrl.trim().startsWith('https://')) {
			toastStore.error('Image URL must start with https:// for security.');
			return;
		}
		const mdLine = `![${insertImageAlt.trim() || 'Article image'}](${insertImageUrl.trim()})`;
		if (editorInstance && editorReady) {
			editorInstance.blocks.insert('paragraph', { text: mdLine });
		}
		insertImageUrl = '';
		insertImageAlt = '';
		showImageInsert = false;
		toastStore.success('Image markdown block inserted.');
	}

	function validateFields(contentMarkdown: string): string | null {
		if (title.trim().length < 3) return 'Title must be at least 3 characters.';
		if (summary.trim().length < 10) return 'Summary must be at least 10 characters.';
		if (!categoryId) return 'Please select a category.';
		if (contentMarkdown.trim().length < 10) {
			return 'Article content must be at least 10 characters.';
		}
		if (coverImageUrl.trim() && !/^https?:\/\/.+/.test(coverImageUrl.trim())) {
			return 'Cover image must be a valid http(s) URL.';
		}
		return null;
	}

	async function handleSave(): Promise<RevisionDetailDto | null> {
		errorMessage = '';
		const contentMarkdown = await getMarkdownContent();
		const validationErr = validateFields(contentMarkdown);
		if (validationErr) {
			errorMessage = validationErr;
			toastStore.error(validationErr);
			return null;
		}

		busy = true;
		try {
			const payload = {
				title: title.trim(),
				summary: summary.trim(),
				content_markdown: contentMarkdown,
				category_id: categoryId,
				cover_image_url: coverImageUrl.trim() ? coverImageUrl.trim() : null
			};

			let saved: RevisionDetailDto;
			if (isAdminReviewingOther && currentRevision) {
				saved = await api.adminUpdateRevision(currentRevision.id, payload);
				toastStore.success('Employee submission updated.');
			} else if (currentRevision) {
				saved = await api.updateMyPost(currentRevision.id, payload);
				toastStore.success('Draft updated.');
			} else {
				saved = await api.createMyPost(payload);
				toastStore.success('Draft created.');
			}

			currentRevision = saved;
			lastInitializedId = saved.id;
			onSaved?.(saved);
			return saved;
		} catch (err) {
			const msg = err instanceof ApiError ? err.message : 'Failed to save article.';
			errorMessage = msg;
			toastStore.error(msg);
			return null;
		} finally {
			busy = false;
		}
	}

	async function handleSubmitForReview() {
		const saved = await handleSave();
		if (!saved) return;

		busy = true;
		try {
			const submitted = await api.submitMyPost(saved.id);
			currentRevision = submitted;
			toastStore.success('Submitted for admin review!');
			onStatusChanged?.(submitted);
		} catch (err) {
			const msg = err instanceof ApiError ? err.message : 'Failed to submit for review.';
			errorMessage = msg;
			toastStore.error(msg);
		} finally {
			busy = false;
		}
	}

	async function handleDelete() {
		if (!currentRevision) return;
		busy = true;
		errorMessage = '';
		try {
			const deletedId = currentRevision.id;
			if (isAdminReviewingOther) {
				await api.adminDeleteRevision(deletedId);
				toastStore.success('Unpublished submission deleted.');
			} else {
				await api.deleteMyPost(deletedId);
				toastStore.success('Draft deleted.');
			}
			onDeleted?.(deletedId);
		} catch (err) {
			const msg = err instanceof ApiError ? err.message : 'Failed to delete post.';
			errorMessage = msg;
			toastStore.error(msg);
		} finally {
			busy = false;
			showDeleteConfirm = false;
		}
	}

	async function handleApprove() {
		if (!currentRevision) return;
		// Save any admin edits before publishing
		const saved = await handleSave();
		if (!saved) return;

		busy = true;
		errorMessage = '';
		try {
			const approved = await api.approveRevision(saved.id);
			currentRevision = approved;
			toastStore.success('Article approved and published live!');
			onStatusChanged?.(approved);
		} catch (err) {
			const msg = err instanceof ApiError ? err.message : 'Failed to approve post.';
			errorMessage = msg;
			toastStore.error(msg);
		} finally {
			busy = false;
		}
	}

	async function handleReject() {
		if (!currentRevision) return;
		const trimmed = rejectFeedback.trim();
		if (trimmed.length < 10) {
			toastStore.error('Rejection feedback must be at least 10 characters.');
			return;
		}

		busy = true;
		errorMessage = '';
		try {
			const rejected = await api.rejectRevision(currentRevision.id, trimmed);
			currentRevision = rejected;
			showRejectBox = false;
			rejectFeedback = '';
			toastStore.info('Post rejected with feedback and returned to author.');
			onStatusChanged?.(rejected);
		} catch (err) {
			const msg = err instanceof ApiError ? err.message : 'Failed to reject post.';
			errorMessage = msg;
			toastStore.error(msg);
		} finally {
			busy = false;
		}
	}

	let badge = $derived(currentRevision ? statusBadgeMeta(currentRevision.status) : null);
</script>

<div class="animate-fade-slide-up mx-auto max-w-4xl">
	<!-- Header -->
	<div class="flex flex-wrap items-start justify-between gap-4">
		<div>
			<div class="flex items-center gap-2.5">
				<PenLine class="h-6 w-6 text-[#15a3c7]" />
				<h1 class="text-2xl font-bold tracking-tight text-slate-900 sm:text-3xl dark:text-white">
					{#if isAdminReviewingOther}
						Review & edit submission
					{:else if currentRevision}
						Edit article
					{:else}
						Write a new article
					{/if}
				</h1>
				{#if badge}
					<span
						class="ml-1 rounded-full border px-2.5 py-0.5 text-xs font-semibold {badge.classes}"
					>
						{badge.label}
					</span>
				{/if}
			</div>
			<p class="mt-1.5 text-sm text-slate-500 dark:text-slate-400">
				{#if isAdminReviewingOther && currentRevision}
					Submitted by <span class="font-medium text-slate-700 dark:text-slate-200"
						>{currentRevision.author.display_name}</span
					>. Edit directly, approve to publish, reject with feedback, or delete.
				{:else}
					Editor.js block editor enabled. Submit for review when it's ready to publish.
				{/if}
			</p>
		</div>

		<button
			type="button"
			onclick={togglePreview}
			class="btn-micro inline-flex items-center gap-2 rounded-xl border border-slate-200 bg-white px-4 py-2 text-sm font-medium text-slate-700 shadow-2xs hover:border-cyan-300 hover:bg-slate-50 dark:border-slate-700 dark:bg-slate-900 dark:text-slate-200 dark:hover:bg-slate-800"
		>
			{#if previewMode}
				<EyeOff class="h-4 w-4 text-[#15a3c7]" />
				<span>Back to editor</span>
			{:else}
				<Eye class="h-4 w-4 text-slate-500" />
				<span>Preview</span>
			{/if}
		</button>
	</div>

	<!-- Rejection feedback banner (for Employee or Admin history) -->
	{#if currentRevision?.latest_feedback}
		<div
			class="mt-5 flex items-start gap-3 rounded-xl border border-rose-200 bg-rose-50/70 p-4 text-sm text-rose-900"
		>
			<AlertTriangle class="mt-0.5 h-5 w-5 shrink-0 text-rose-600" />
			<div>
				<p class="font-semibold">Reviewer feedback</p>
				<p class="mt-1 leading-relaxed text-rose-800">{currentRevision.latest_feedback}</p>
			</div>
		</div>
	{/if}

	<!-- Read-only notice for pending/approved own posts -->
	{#if isReadOnly && !isAdminReviewingOther && currentRevision}
		<div
			class="mt-5 flex items-start gap-3 rounded-xl border border-amber-200 bg-amber-50/80 p-4 text-sm text-amber-900"
		>
			<AlertTriangle class="mt-0.5 h-5 w-5 shrink-0 text-amber-600" />
			<p>
				{#if currentRevision.status === 'pending_review'}
					This article is currently in the admin review queue and is read-only until reviewed.
				{:else}
					This article has been published. Approved revisions are locked from editing.
				{/if}
			</p>
		</div>
	{/if}

	{#if errorMessage}
		<div
			class="mt-5 rounded-xl border border-rose-200 bg-rose-50 px-4 py-3 text-sm font-medium text-rose-700"
		>
			{errorMessage}
		</div>
	{/if}

	<!-- Form fields inside clean journal card -->
	<div
		class="card-shadow mt-6 space-y-5 rounded-2xl border border-slate-200/90 bg-white p-5 sm:p-7 dark:border-slate-800 dark:bg-[#111520]"
	>
		<div class="grid grid-cols-1 gap-4 sm:grid-cols-2">
			<div>
				<label for="editor-title" class="block text-sm font-semibold text-slate-800 dark:text-slate-200">
					Title
				</label>
				<input
					id="editor-title"
					type="text"
					bind:value={title}
					disabled={isReadOnly}
					placeholder="e.g. Why your CMDB keeps lying to you"
					class="mt-1.5 w-full rounded-xl border border-slate-200 bg-white px-3.5 py-2.5 text-sm text-slate-900 placeholder-slate-400 transition-colors focus:border-[#15a3c7] focus:ring-2 focus:ring-[#15a3c7]/20 focus:outline-none disabled:bg-slate-50 dark:border-slate-700 dark:bg-slate-900 dark:text-white dark:placeholder-slate-500 dark:disabled:bg-slate-950"
				/>
			</div>

			<div>
				<label for="editor-slug" class="block text-sm font-semibold text-slate-800 dark:text-slate-200">
					URL slug
				</label>
				<input
					id="editor-slug"
					type="text"
					value={slug}
					oninput={(e) => {
						slugManuallyEdited = true;
						slug = e.currentTarget.value;
					}}
					disabled={isReadOnly}
					placeholder="auto-generated-from-title"
					class="mt-1.5 w-full rounded-xl border border-slate-200 bg-white px-3.5 py-2.5 text-sm text-slate-600 placeholder-slate-400 transition-colors focus:border-[#15a3c7] focus:ring-2 focus:ring-[#15a3c7]/20 focus:outline-none disabled:bg-slate-50 dark:border-slate-700 dark:bg-slate-900 dark:text-slate-300 dark:placeholder-slate-500 dark:disabled:bg-slate-950"
				/>
			</div>
		</div>

		<div class="grid grid-cols-1 gap-4 sm:grid-cols-2">
			<div>
				<label for="editor-category" class="block text-sm font-semibold text-slate-800 dark:text-slate-200">
					Category
				</label>
				<select
					id="editor-category"
					bind:value={categoryId}
					disabled={isReadOnly}
					class="mt-1.5 w-full rounded-xl border border-slate-200 bg-white px-3.5 py-2.5 text-sm text-slate-900 transition-colors focus:border-[#15a3c7] focus:ring-2 focus:ring-[#15a3c7]/20 focus:outline-none disabled:bg-slate-50 dark:border-slate-700 dark:bg-slate-900 dark:text-white"
				>
					<option value="" disabled>Pick a category</option>
					{#each categories as cat (cat.id)}
						<option value={cat.id}>{cat.name}</option>
					{/each}
				</select>
			</div>

			<div>
				<label for="editor-tags" class="block text-sm font-semibold text-slate-800 dark:text-slate-200">
					Tags (comma separated)
				</label>
				<input
					id="editor-tags"
					type="text"
					bind:value={tags}
					disabled={isReadOnly}
					placeholder="itsm, servicenow, automation"
					class="mt-1.5 w-full rounded-xl border border-slate-200 bg-white px-3.5 py-2.5 text-sm text-slate-900 placeholder-slate-400 transition-colors focus:border-[#15a3c7] focus:ring-2 focus:ring-[#15a3c7]/20 focus:outline-none disabled:bg-slate-50 dark:border-slate-700 dark:bg-slate-900 dark:text-white dark:placeholder-slate-500"
				/>
			</div>
		</div>

		<div>
			<label for="editor-summary" class="block text-sm font-semibold text-slate-800 dark:text-slate-200">
				Summary <span class="text-xs font-normal text-slate-400">(min 10 chars)</span>
			</label>
			<input
				id="editor-summary"
				type="text"
				bind:value={summary}
				disabled={isReadOnly}
				placeholder="A concise 1–2 sentence overview shown on cards and article headers..."
				class="mt-1.5 w-full rounded-xl border border-slate-200 bg-white px-3.5 py-2.5 text-sm text-slate-900 placeholder-slate-400 transition-colors focus:border-[#15a3c7] focus:ring-2 focus:ring-[#15a3c7]/20 focus:outline-none disabled:bg-slate-50 dark:border-slate-700 dark:bg-slate-900 dark:text-white dark:placeholder-slate-500"
			/>
		</div>

		<!-- Cover Image -->
		<div>
			<span class="block text-sm font-semibold text-slate-800 dark:text-slate-200">Cover image</span>
			<div class="mt-1.5 flex flex-wrap items-center gap-3">
				<button
					type="button"
					disabled={isReadOnly}
					onclick={() => (showCoverInput = !showCoverInput)}
					class="btn-micro inline-flex items-center gap-2 rounded-xl border border-slate-200 bg-white px-3.5 py-2 text-sm font-medium text-slate-700 shadow-2xs hover:border-cyan-300 hover:bg-slate-50 disabled:opacity-50 dark:border-slate-700 dark:bg-slate-900 dark:text-slate-200"
				>
					<ImagePlus class="h-4 w-4 text-slate-500" />
					<span>{coverImageUrl ? 'Change cover URL' : 'Upload cover'}</span>
				</button>

				{#if showCoverInput}
					<input
						type="url"
						bind:value={coverImageUrl}
						disabled={isReadOnly}
						placeholder="https://example.com/cover-image.jpg"
						class="min-w-[260px] flex-1 rounded-xl border border-slate-200 bg-white px-3.5 py-2 text-sm text-slate-900 placeholder-slate-400 focus:border-[#15a3c7] focus:ring-2 focus:ring-[#15a3c7]/20 focus:outline-none dark:border-slate-700 dark:bg-slate-900 dark:text-white"
					/>
				{/if}
			</div>

			{#if coverImageUrl}
				<div class="mt-3 overflow-hidden rounded-xl border border-slate-200 dark:border-slate-700">
					<img
						src={coverImageUrl}
						alt="Cover preview"
						class="h-40 w-full object-cover"
					/>
				</div>
			{/if}
		</div>

		<!-- Article Editor.js / Preview Area -->
		<div>
			<div class="mb-1.5 flex items-center justify-between">
				<span class="text-sm font-semibold text-slate-800 dark:text-slate-200">
					Article (Editor.js)
				</span>
				{#if !isReadOnly && !previewMode}
					<button
						type="button"
						onclick={() => (showImageInsert = !showImageInsert)}
						class="inline-flex items-center gap-1.5 text-xs font-medium text-[#15a3c7] transition-colors hover:text-[#118dad] dark:text-[#7ce0fa]"
					>
						<ImagePlus class="h-3.5 w-3.5" />
						<span>Insert image</span>
					</button>
				{/if}
			</div>

			{#if showImageInsert}
				<div
					class="animate-fade-slide-up mb-3 flex flex-wrap items-center gap-2 rounded-xl border border-cyan-200 bg-[#f0fafd] p-3 dark:border-cyan-800 dark:bg-cyan-950/40"
				>
					<input
						type="url"
						bind:value={insertImageUrl}
						placeholder="https://... (HTTPS image URL)"
						class="min-w-[200px] flex-1 rounded-lg border border-slate-200 bg-white px-3 py-1.5 text-sm focus:border-[#15a3c7] focus:outline-none dark:border-slate-700 dark:bg-slate-900 dark:text-white"
					/>
					<input
						type="text"
						bind:value={insertImageAlt}
						placeholder="Alt text (optional)"
						class="w-40 rounded-lg border border-slate-200 bg-white px-3 py-1.5 text-sm focus:border-[#15a3c7] focus:outline-none dark:border-slate-700 dark:bg-slate-900 dark:text-white"
					/>
					<button
						type="button"
						onclick={handleInsertImageBlock}
						class="btn-micro rounded-lg bg-[#15a3c7] px-3 py-1.5 text-xs font-semibold text-white hover:bg-[#118dad]"
					>
						Insert
					</button>
				</div>
			{/if}

			<!-- Live Preview Panel -->
			{#if previewMode}
				<div
					class="animate-fade-slide-up min-h-[380px] rounded-2xl border border-slate-200 bg-white p-6 sm:p-8 dark:border-slate-700 dark:bg-slate-900"
				>
					<div class="mb-4 border-b border-slate-100 pb-4 dark:border-slate-800">
						<h2 class="text-2xl font-bold text-slate-900 dark:text-white">
							{title || 'Untitled article'}
						</h2>
						{#if summary}
							<p class="mt-2 text-sm text-slate-600 dark:text-slate-400">{summary}</p>
						{/if}
					</div>
					<div class="colab-prose prose prose-slate max-w-none">
						{@html markdownToPreviewHtml(previewMarkdown)}
					</div>
				</div>
			{/if}

			<!-- Editor.js Mount Container -->
			<div
				class="colab-editorjs min-h-[340px] rounded-2xl border border-slate-200 bg-white px-4 py-4 shadow-sm transition-colors focus-within:border-[#15a3c7] focus-within:ring-2 focus-within:ring-[#15a3c7]/15 sm:min-h-[380px] sm:px-6 sm:py-5 dark:border-slate-700 dark:bg-slate-900 {previewMode
					? 'hidden'
					: ''}"
			>
				<div id="colab-editorjs-holder" bind:this={editorHolder} class="min-h-[340px]"></div>
			</div>
		</div>

		<!-- Admin Reject Feedback Panel -->
		{#if showRejectBox && canApproveOrReject}
			<div
				class="animate-fade-slide-up rounded-2xl border border-rose-200 bg-rose-50/70 p-5"
			>
				<h3 class="text-sm font-semibold text-rose-900">
					Reject submission & send feedback (will not be published)
				</h3>
				<p class="mt-1 text-xs text-rose-700">
					Provide constructive feedback (10–2000 characters) explaining what the author should update.
				</p>
				<textarea
					bind:value={rejectFeedback}
					rows="3"
					placeholder="Please clarify the CMDB reconciliation rules and add a practical example..."
					class="mt-3 w-full rounded-xl border border-rose-200 bg-white px-3.5 py-2.5 text-sm text-slate-900 focus:border-rose-400 focus:ring-2 focus:ring-rose-200 focus:outline-none"
				></textarea>
				<div class="mt-3 flex items-center justify-end gap-2.5">
					<button
						type="button"
						onclick={() => (showRejectBox = false)}
						class="btn-micro rounded-xl border border-slate-200 bg-white px-3.5 py-2 text-xs font-medium text-slate-700 hover:bg-slate-50"
					>
						Cancel
					</button>
					<button
						type="button"
						disabled={busy}
						onclick={handleReject}
						class="btn-micro inline-flex items-center gap-1.5 rounded-xl bg-rose-600 px-4 py-2 text-xs font-semibold text-white hover:bg-rose-700 disabled:opacity-60"
					>
						<XCircle class="h-4 w-4" />
						<span>Confirm rejection</span>
					</button>
				</div>
			</div>
		{/if}

		<!-- Delete Confirmation -->
		{#if showDeleteConfirm && canDelete}
			<div
				class="animate-fade-slide-up flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-rose-200 bg-rose-50 px-5 py-4"
			>
				<p class="text-sm font-medium text-rose-900">
					Permanently delete this unpublished article? This cannot be undone.
				</p>
				<div class="flex items-center gap-2">
					<button
						type="button"
						onclick={() => (showDeleteConfirm = false)}
						class="btn-micro rounded-xl border border-slate-200 bg-white px-3.5 py-1.5 text-xs font-medium text-slate-700"
					>
						Keep it
					</button>
					<button
						type="button"
						disabled={busy}
						onclick={handleDelete}
						class="btn-micro rounded-xl bg-rose-600 px-3.5 py-1.5 text-xs font-semibold text-white hover:bg-rose-700"
					>
						Yes, delete
					</button>
				</div>
			</div>
		{/if}

		<!-- Action Footer -->
		<div class="flex flex-wrap items-center justify-between gap-3 pt-2">
			<div class="flex flex-wrap items-center gap-3">
				{#if canSaveDraft}
					<button
						type="button"
						disabled={busy}
						onclick={handleSave}
						class="btn-micro inline-flex items-center gap-2 rounded-xl border border-slate-200 bg-white px-4 py-2.5 text-sm font-semibold text-slate-700 shadow-2xs hover:border-slate-300 hover:bg-slate-50 disabled:opacity-60"
					>
						<Save class="h-4 w-4 text-slate-500" />
						<span>{isAdminReviewingOther ? 'Save changes' : 'Save draft'}</span>
					</button>
				{/if}

				{#if canSubmitForReview}
					<button
						type="button"
						disabled={busy}
						onclick={handleSubmitForReview}
						class="btn-micro inline-flex items-center gap-2 rounded-xl bg-[#15a3c7] px-5 py-2.5 text-sm font-semibold text-white shadow-xs hover:bg-[#118dad] disabled:opacity-60"
					>
						<Send class="h-4 w-4" />
						<span>Submit for review</span>
					</button>
				{/if}

				{#if canApproveOrReject}
					<button
						type="button"
						disabled={busy}
						onclick={handleApprove}
						class="btn-micro inline-flex items-center gap-2 rounded-xl bg-[#15a3c7] px-5 py-2.5 text-sm font-semibold text-white shadow-xs hover:bg-[#118dad] disabled:opacity-60"
					>
						<CheckCircle2 class="h-4 w-4" />
						<span>Approve & publish</span>
					</button>

					<button
						type="button"
						disabled={busy}
						onclick={() => (showRejectBox = !showRejectBox)}
						class="btn-micro inline-flex items-center gap-2 rounded-xl border border-rose-200 bg-rose-50 px-4 py-2.5 text-sm font-semibold text-rose-700 hover:bg-rose-100 disabled:opacity-60"
					>
						<XCircle class="h-4 w-4" />
						<span>Reject</span>
					</button>
				{/if}
			</div>

			{#if canDelete}
				<button
					type="button"
					disabled={busy}
					onclick={() => (showDeleteConfirm = true)}
					class="btn-micro inline-flex items-center gap-1.5 rounded-xl border border-slate-200 bg-white px-3.5 py-2.5 text-sm font-medium text-rose-600 hover:border-rose-200 hover:bg-rose-50 disabled:opacity-60"
				>
					<Trash2 class="h-4 w-4" />
					<span>Delete</span>
				</button>
			{/if}
		</div>
	</div>
</div>
