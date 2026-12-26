import { describe, expectTypeOf, it } from 'vitest';
import type { IResource } from '@danhalvorsen/shell-lifecycle-abstract';
import type { IStatePathReader, IStateReader, IStateStore } from '@danhalvorsen/shell-state-abstract';

interface State { readonly count: number }

describe('state contracts', () => {
    it('preserves typed subscription, read, update and path access contracts', () => {
        expectTypeOf<IStateReader<State>['read']>().toEqualTypeOf<() => State>();
        expectTypeOf<IStateReader<State>['subscribe']>().toEqualTypeOf<(listener: (state: State) => void) => IResource>();
        expectTypeOf<IStateStore<State>>().toExtend<IStateReader<State>>();
        expectTypeOf<IStateStore<State>['update']>().toEqualTypeOf<(reducer: (state: State) => State) => void>();
        expectTypeOf<IStatePathReader<State>['read']>().toEqualTypeOf<(state: State, path: readonly string[]) => unknown>();
    });
});
