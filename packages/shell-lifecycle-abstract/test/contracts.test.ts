import { describe, expectTypeOf, it } from 'vitest';
import type { IObjectHandle, IResource } from '@danhalvorsen/shell-lifecycle-abstract';

describe('lifecycle contracts', () => {
    it('preserves the resource and typed instance contracts', () => {
        expectTypeOf<IResource['dispose']>().toEqualTypeOf<() => Promise<void>>();
        expectTypeOf<IObjectHandle<{ readonly id: number }>>().toExtend<IResource>();
        expectTypeOf<IObjectHandle<{ readonly id: number }>['instance']>().toEqualTypeOf<{ readonly id: number }>();
    });
});
