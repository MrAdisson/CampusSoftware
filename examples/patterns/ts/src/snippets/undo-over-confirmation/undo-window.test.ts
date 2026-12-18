import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { withUndoWindow } from './undo-window';

describe('Undo over Confirmation: the action waits for the undo window', () => {
	beforeEach(() => vi.useFakeTimers());
	afterEach(() => vi.useRealTimers());

	it('commits once the delay is over', () => {
		const commit = vi.fn();
		withUndoWindow(commit, 5000);
		vi.advanceTimersByTime(4999);
		expect(commit).not.toHaveBeenCalled();
		vi.advanceTimersByTime(1);
		expect(commit).toHaveBeenCalledTimes(1);
	});

	it('undo within the window cancels the action for good', () => {
		const commit = vi.fn();
		const pending = withUndoWindow(commit, 5000);
		expect(pending.undo()).toBe(true);
		vi.advanceTimersByTime(10_000);
		expect(commit).not.toHaveBeenCalled();
	});

	it('undo after the window says it is too late', () => {
		const commit = vi.fn();
		const pending = withUndoWindow(commit, 5000);
		vi.advanceTimersByTime(5000);
		expect(pending.undo()).toBe(false);
		expect(commit).toHaveBeenCalledTimes(1);
	});

	it('flush commits immediately, and only once', () => {
		const commit = vi.fn();
		const pending = withUndoWindow(commit, 5000);
		pending.flush();
		pending.flush();
		vi.advanceTimersByTime(10_000);
		expect(commit).toHaveBeenCalledTimes(1);
		expect(pending.undo()).toBe(false);
	});

	it('flush after undo does nothing', () => {
		const commit = vi.fn();
		const pending = withUndoWindow(commit, 5000);
		pending.undo();
		pending.flush();
		expect(commit).not.toHaveBeenCalled();
	});
});
