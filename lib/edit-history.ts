export type EditStack<T> = {
  past: T[];
  present: T;
  future: T[];
  coalesceKey: string | null;
  coalesceAt: number;
};

export function recordEdit<T>(stack: EditStack<T>, next: T, coalesceKey: string | null, now: number, windowMs = 700): EditStack<T> {
  const sameBurst = Boolean(coalesceKey && stack.coalesceKey === coalesceKey && now - stack.coalesceAt < windowMs);
  if (sameBurst) {
    return { ...stack, present: next, coalesceAt: now };
  }
  return {
    past: [...stack.past, stack.present].slice(-80),
    present: next,
    future: [],
    coalesceKey,
    coalesceAt: now,
  };
}

export function undoEdit<T>(stack: EditStack<T>): EditStack<T> {
  const previous = stack.past[stack.past.length - 1];
  if (!previous) return stack;
  return {
    past: stack.past.slice(0, -1),
    present: previous,
    future: [stack.present, ...stack.future],
    coalesceKey: null,
    coalesceAt: 0,
  };
}

export function redoEdit<T>(stack: EditStack<T>): EditStack<T> {
  const next = stack.future[0];
  if (!next) return stack;
  return {
    past: [...stack.past, stack.present],
    present: next,
    future: stack.future.slice(1),
    coalesceKey: null,
    coalesceAt: 0,
  };
}
