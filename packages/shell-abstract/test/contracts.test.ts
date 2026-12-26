import { describe, expectTypeOf, it } from 'vitest';
import type { IModule, IModuleCollection, IMountedModule, IShell, IShellPresentation } from '@danhalvorsen/shell-abstract';

interface Context { readonly locale: string }
interface View { render(): string }
interface Mount { readonly view: View }

describe('shell abstraction', () => {
    it('preserves context, view and mount types across the contract', () => {
        expectTypeOf<IModule<Context, View>['create']>().toEqualTypeOf<(context: Context) => View>();
        expectTypeOf<IShell<Context, View>['modules']>().toEqualTypeOf<IModuleCollection<Context, View>>();
        expectTypeOf<IShellPresentation<Context, View, Mount>['activate']>().toEqualTypeOf<(module: IModule<Context, View>) => Mount>();
        expectTypeOf<IShellPresentation<Context, View, Mount>['publish']>().toEqualTypeOf<(entries: readonly IMountedModule<Mount>[]) => void>();
        expectTypeOf<IModuleCollection<Context, View>['find']>().returns.toEqualTypeOf<IModule<Context, View> | undefined>();
    });
});
