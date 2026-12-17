export type ToastKind = 'success' | 'error' | 'info';

export interface ToastItem {
	id: string;
	message: string;
	kind: ToastKind;
}

class ToastStore {
	items = $state<ToastItem[]>([]);

	push(message: string, kind: ToastKind = 'info', durationMs = 3800) {
		const id = `${Date.now()}-${Math.random().toString(36).slice(2, 7)}`;
		this.items = [...this.items, { id, message, kind }];
		if (durationMs > 0) {
			setTimeout(() => {
				this.dismiss(id);
			}, durationMs);
		}
	}

	success(message: string) {
		this.push(message, 'success');
	}

	error(message: string) {
		this.push(message, 'error', 5000);
	}

	info(message: string) {
		this.push(message, 'info');
	}

	dismiss(id: string) {
		this.items = this.items.filter((t) => t.id !== id);
	}
}

export const toastStore = new ToastStore();
