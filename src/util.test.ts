import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { throttle } from './util';

const LIMIT_MS = 100;

describe('throttle', () => {
    beforeEach(() => {
        vi.useFakeTimers();
    });

    afterEach(() => {
        vi.useRealTimers();
    });

    it('runs the first call at once, with its arguments', () => {
        const func = vi.fn();
        const throttled = throttle(func, LIMIT_MS);

        throttled('a', 1);

        expect(func).toHaveBeenCalledTimes(1);
        expect(func).toHaveBeenCalledWith('a', 1);
    });

    it('drops a call made before the limit has passed', () => {
        const func = vi.fn();
        const throttled = throttle(func, LIMIT_MS);

        throttled('first');
        vi.advanceTimersByTime(LIMIT_MS - 1);
        throttled('dropped');
        vi.advanceTimersByTime(LIMIT_MS);

        expect(func).toHaveBeenCalledTimes(1);
        expect(func).toHaveBeenCalledWith('first');
    });

    it('runs a call made once the limit has passed', () => {
        const func = vi.fn();
        const throttled = throttle(func, LIMIT_MS);

        throttled('first');
        vi.advanceTimersByTime(LIMIT_MS);
        throttled('second');

        expect(func).toHaveBeenCalledTimes(2);
        expect(func).toHaveBeenLastCalledWith('second');
    });

    it('with debounceLast, runs the last early call when the limit ends', () => {
        const func = vi.fn();
        const throttled = throttle(func, LIMIT_MS, { debounceLast: true });
        const elapsedMs = 40;

        throttled('first');
        vi.advanceTimersByTime(elapsedMs);
        throttled('skipped');
        throttled('last');

        vi.advanceTimersByTime(LIMIT_MS - elapsedMs - 1);
        expect(func).toHaveBeenCalledTimes(1);

        vi.advanceTimersByTime(1);
        expect(func).toHaveBeenCalledTimes(2);
        expect(func).toHaveBeenLastCalledWith('last');
    });
});
