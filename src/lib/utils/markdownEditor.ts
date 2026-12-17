import type { OutputData } from '@editorjs/editorjs';

function htmlInlineToMarkdown(html: string): string {
	if (!html) return '';
	return html
		.replace(/<br\s*\/?>/gi, '\n')
		.replace(/<(strong|b)>(.*?)<\/\1>/gi, '**$2**')
		.replace(/<(em|i)>(.*?)<\/\1>/gi, '*$2*')
		.replace(/<code[^>]*>(.*?)<\/code>/gi, '`$1`')
		.replace(/<a\s+[^>]*href="([^"]+)"[^>]*>(.*?)<\/a>/gi, '[$2]($1)')
		.replace(/&nbsp;/g, ' ')
		.replace(/&amp;/g, '&')
		.replace(/&lt;/g, '<')
		.replace(/&gt;/g, '>')
		.replace(/&quot;/g, '"')
		.replace(/<[^>]+>/g, '')
		.trim();
}

function markdownInlineToHtml(md: string): string {
	let out = md
		.replace(/&/g, '&amp;')
		.replace(/</g, '&lt;')
		.replace(/>/g, '&gt;');

	out = out.replace(/`([^`]+)`/g, '<code class="inline-code">$1</code>');
	out = out.replace(/\*\*([^*]+)\*\*/g, '<b>$1</b>');
	out = out.replace(/\*([^*]+)\*/g, '<i>$1</i>');
	out = out.replace(/\[([^\]]+)\]\((https?:\/\/[^)]+)\)/g, '<a href="$2">$1</a>');
	return out;
}

type ListItemLike = string | { content?: string; text?: string; items?: ListItemLike[] };

function flattenListItems(items: ListItemLike[], style: string, indent = 0): string[] {
	const lines: string[] = [];
	items.forEach((item, idx) => {
		const prefix = '  '.repeat(indent) + (style === 'ordered' ? `${idx + 1}. ` : '- ');
		if (typeof item === 'string') {
			lines.push(`${prefix}${htmlInlineToMarkdown(item)}`);
		} else if (item && typeof item === 'object') {
			const text = htmlInlineToMarkdown(item.content ?? item.text ?? '');
			if (text) lines.push(`${prefix}${text}`);
			if (Array.isArray(item.items) && item.items.length > 0) {
				lines.push(...flattenListItems(item.items, style, indent + 1));
			}
		}
	});
	return lines;
}

export function editorBlocksToMarkdown(data: OutputData): string {
	if (!data?.blocks || data.blocks.length === 0) return '';

	const sections: string[] = [];

	for (const block of data.blocks) {
		const d = block.data as Record<string, unknown>;
		switch (block.type) {
			case 'header': {
				const level = Math.min(6, Math.max(1, Number(d.level ?? 2)));
				const text = htmlInlineToMarkdown(String(d.text ?? ''));
				if (text) sections.push(`${'#'.repeat(level)} ${text}`);
				break;
			}
			case 'paragraph': {
				const text = htmlInlineToMarkdown(String(d.text ?? ''));
				if (text) sections.push(text);
				break;
			}
			case 'list': {
				const style = String(d.style ?? 'unordered');
				const items = Array.isArray(d.items) ? (d.items as ListItemLike[]) : [];
				const lines = flattenListItems(items, style);
				if (lines.length > 0) sections.push(lines.join('\n'));
				break;
			}
			case 'quote': {
				const text = htmlInlineToMarkdown(String(d.text ?? ''));
				const caption = htmlInlineToMarkdown(String(d.caption ?? ''));
				if (text) {
					const quoted = text
						.split('\n')
						.map((l) => `> ${l}`)
						.join('\n');
					sections.push(caption ? `${quoted}\n> — *${caption}*` : quoted);
				}
				break;
			}
			case 'code': {
				const code = String(d.code ?? '').trimEnd();
				if (code) sections.push(`\`\`\`\n${code}\n\`\`\``);
				break;
			}
			case 'delimiter': {
				sections.push('---');
				break;
			}
			case 'table': {
				const content = Array.isArray(d.content) ? (d.content as string[][]) : [];
				if (content.length > 0) {
					const rows = content.map((row) =>
						`| ${row.map((cell) => htmlInlineToMarkdown(String(cell ?? ''))).join(' | ')} |`
					);
					if (rows.length >= 1) {
						const colCount = content[0]?.length ?? 1;
						const sep = `| ${Array(colCount).fill('---').join(' | ')} |`;
						sections.push([rows[0], sep, ...rows.slice(1)].join('\n'));
					}
				}
				break;
			}
			default: {
				const fallbackText = htmlInlineToMarkdown(String(d.text ?? ''));
				if (fallbackText) sections.push(fallbackText);
				break;
			}
		}
	}

	return sections.join('\n\n').trim();
}

export function markdownToEditorBlocks(markdown: string): OutputData {
	const trimmed = markdown?.trim();
	if (!trimmed) {
		return {
			blocks: [
				{
					type: 'paragraph',
					data: { text: '' }
				}
			]
		};
	}

	const lines = trimmed.replace(/\r\n/g, '\n').split('\n');
	const blocks: OutputData['blocks'] = [];
	let i = 0;

	while (i < lines.length) {
		const line = lines[i];

		if (!line.trim()) {
			i++;
			continue;
		}

		// Fenced code block
		if (line.trim().startsWith('```')) {
			const codeLines: string[] = [];
			i++;
			while (i < lines.length && !lines[i].trim().startsWith('```')) {
				codeLines.push(lines[i]);
				i++;
			}
			i++; // skip closing fence
			blocks.push({
				type: 'code',
				data: { code: codeLines.join('\n') }
			});
			continue;
		}

		// Horizontal rule / delimiter
		if (/^(-{3,}|\*{3,}|_{3,})$/.test(line.trim())) {
			blocks.push({ type: 'delimiter', data: {} });
			i++;
			continue;
		}

		// Heading
		const headingMatch = /^(#{1,6})\s+(.+)$/.exec(line.trim());
		if (headingMatch) {
			blocks.push({
				type: 'header',
				data: {
					text: markdownInlineToHtml(headingMatch[2]),
					level: headingMatch[1].length
				}
			});
			i++;
			continue;
		}

		// Blockquote
		if (line.trim().startsWith('>')) {
			const quoteLines: string[] = [];
			while (i < lines.length && lines[i].trim().startsWith('>')) {
				quoteLines.push(lines[i].trim().replace(/^>\s?/, ''));
				i++;
			}
			blocks.push({
				type: 'quote',
				data: {
					text: markdownInlineToHtml(quoteLines.join(' ')),
					caption: '',
					alignment: 'left'
				}
			});
			continue;
		}

		// Markdown table
		if (line.trim().startsWith('|') && i + 1 < lines.length && /^\|[\s:-]+\|/.test(lines[i + 1].trim())) {
			const tableRows: string[][] = [];
			const parseRow = (rowLine: string) =>
				rowLine
					.trim()
					.replace(/^\|/, '')
					.replace(/\|$/, '')
					.split('|')
					.map((c) => markdownInlineToHtml(c.trim()));

			tableRows.push(parseRow(lines[i]));
			i += 2; // skip header & separator
			while (i < lines.length && lines[i].trim().startsWith('|')) {
				tableRows.push(parseRow(lines[i]));
				i++;
			}
			blocks.push({
				type: 'table',
				data: { withHeadings: true, content: tableRows }
			});
			continue;
		}

		// Unordered or ordered list
		if (/^[-*+]\s+/.test(line.trim()) || /^\d+\.\s+/.test(line.trim())) {
			const isOrdered = /^\d+\.\s+/.test(line.trim());
			const items: string[] = [];
			while (
				i < lines.length &&
				(isOrdered ? /^\d+\.\s+/.test(lines[i].trim()) : /^[-*+]\s+/.test(lines[i].trim()))
			) {
				const cleanItem = lines[i].trim().replace(isOrdered ? /^\d+\.\s+/ : /^[-*+]\s+/, '');
				items.push(markdownInlineToHtml(cleanItem));
				i++;
			}
			blocks.push({
				type: 'list',
				data: {
					style: isOrdered ? 'ordered' : 'unordered',
					items
				}
			});
			continue;
		}

		// Paragraph (collect consecutive non-special lines)
		const paraLines: string[] = [];
		while (
			i < lines.length &&
			lines[i].trim() !== '' &&
			!lines[i].trim().startsWith('#') &&
			!lines[i].trim().startsWith('```') &&
			!lines[i].trim().startsWith('>') &&
			!/^[-*+]\s+/.test(lines[i].trim()) &&
			!/^\d+\.\s+/.test(lines[i].trim()) &&
			!/^(-{3,}|\*{3,}|_{3,})$/.test(lines[i].trim())
		) {
			paraLines.push(lines[i].trim());
			i++;
		}
		if (paraLines.length > 0) {
			blocks.push({
				type: 'paragraph',
				data: { text: markdownInlineToHtml(paraLines.join(' ')) }
			});
		}
	}

	return { blocks };
}

/** Simple safe Markdown -> HTML preview for the editor's Preview toggle */
export function markdownToPreviewHtml(md: string): string {
	if (!md.trim()) return '<p class="text-slate-400 italic">Nothing written yet.</p>';

	const data = markdownToEditorBlocks(md);
	return data.blocks
		.map((b) => {
			const d = b.data as Record<string, unknown>;
			switch (b.type) {
				case 'header': {
					const lvl = Math.min(6, Math.max(1, Number(d.level ?? 2)));
					return `<h${lvl}>${String(d.text ?? '')}</h${lvl}>`;
				}
				case 'paragraph': {
					const text = String(d.text ?? '');
					// Render markdown image syntax if present inside paragraph
					const withImg = text.replace(
						/!\[([^\]]*)\]\((https:\/\/[^)]+)\)/g,
						'<img src="$2" alt="$1" class="my-4 rounded-xl border border-slate-200 max-h-96 object-cover" />'
					);
					return `<p>${withImg}</p>`;
				}
				case 'list': {
					const tag = d.style === 'ordered' ? 'ol' : 'ul';
					const items = Array.isArray(d.items) ? d.items : [];
					const lis = items
						.map((it) =>
							typeof it === 'string'
								? `<li>${it}</li>`
								: `<li>${String((it as { content?: string }).content ?? '')}</li>`
						)
						.join('');
					return `<${tag}>${lis}</${tag}>`;
				}
				case 'quote':
					return `<blockquote>${String(d.text ?? '')}</blockquote>`;
				case 'code':
					return `<pre class="overflow-x-auto rounded-xl bg-slate-900 p-4 text-sm text-slate-100"><code>${String(d.code ?? '').replace(/</g, '&lt;').replace(/>/g, '&gt;')}</code></pre>`;
				case 'delimiter':
					return `<hr class="my-6 border-slate-200" />`;
				case 'table': {
					const rows = Array.isArray(d.content) ? (d.content as string[][]) : [];
					if (rows.length === 0) return '';
					const head = `<thead><tr>${rows[0].map((c) => `<th>${c}</th>`).join('')}</tr></thead>`;
					const body = rows
						.slice(1)
						.map((r) => `<tr>${r.map((c) => `<td>${c}</td>`).join('')}</tr>`)
						.join('');
					return `<table>${head}<tbody>${body}</tbody></table>`;
				}
				default:
					return `<p>${String(d.text ?? '')}</p>`;
			}
		})
		.join('\n');
}
