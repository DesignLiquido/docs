export function ok(value: unknown, message?: string | Error): asserts value {
  if (!value) {
    throw message instanceof Error ? message : new Error(message || 'Assertion failed');
  }
}

export function strictEqual(actual: unknown, expected: unknown, message?: string | Error) {
  if (actual !== expected) {
    throw message instanceof Error
      ? message
      : new Error(message || `Expected ${String(actual)} === ${String(expected)}`);
  }
}

export function equal(actual: unknown, expected: unknown, message?: string | Error) {
  if (actual != expected) {
    throw message instanceof Error
      ? message
      : new Error(message || `Expected ${String(actual)} == ${String(expected)}`);
  }
}

export function fail(message?: string | Error): never {
  throw message instanceof Error ? message : new Error(message || 'Assertion failed');
}

export default function assert(value: unknown, message?: string | Error): asserts value {
  ok(value, message);
}

(assert as any).ok = ok;
(assert as any).strictEqual = strictEqual;
(assert as any).equal = equal;
(assert as any).fail = fail;
