import { vi } from 'vitest';

vi.stubGlobal('CSS', { escape: (value: string) => value });
vi.stubGlobal('matchMedia', () => ({ matches: true }));
