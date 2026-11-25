import { beforeEach } from 'vitest';

/** localStorage stub برای محیط node (zustand persist و سرویس‌های Mock به آن نیاز دارند). */
class LocalStorageStub {
  private store = new Map<string, string>();
  getItem(key: string): string | null {
    return this.store.get(key) ?? null;
  }
  setItem(key: string, value: string): void {
    this.store.set(key, String(value));
  }
  removeItem(key: string): void {
    this.store.delete(key);
  }
  clear(): void {
    this.store.clear();
  }
  get length(): number {
    return this.store.size;
  }
  key(index: number): string | null {
    return [...this.store.keys()][index] ?? null;
  }
}

const stub = new LocalStorageStub();
Object.defineProperty(globalThis, 'localStorage', { value: stub, writable: true, configurable: true });
// zustand persist از window.localStorage استفاده می‌کند
Object.defineProperty(globalThis, 'window', {
  value: { localStorage: stub },
  writable: true,
  configurable: true,
});

beforeEach(() => {
  stub.clear();
});
