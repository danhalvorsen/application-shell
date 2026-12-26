import { describe, expect, it, vi } from 'vitest';
import type { IModule, IMountedModule } from '@danhalvorsen/shell-abstract';
import { createDefaultShell } from '@danhalvorsen/shell-default';

type Module = IModule<string, { text: string }>;
type Mount = ReturnType<Module['create']>;
const definition = (id: string, name = id): Module => ({
    id, name, create: context => ({ text: context + id }),
});

function fixture() {
    const activate = vi.fn((module: Module) => module.create('ctx:'));
    const publish = vi.fn((_entries: readonly IMountedModule<Mount>[]) => {});
    const shell = createDefaultShell({ activate, publish });
    return { modules: shell.modules, activate, publish };
}

describe('default shell', () => {
    it('preserves order, definitions and independently mounted instances', () => {
        const { modules, publish } = fixture();
        const a = definition('a'), b = definition('b');
        modules.register(a);
        modules.register(b);
        expect(modules.count).toBe(2);
        expect(modules.find('a')).toBe(a);
        expect([...modules]).toEqual([a, b]);
        const first = publish.mock.calls[0]?.[0];
        const second = publish.mock.calls[1]?.[0];
        expect(first?.[0]?.instance).toBe(second?.[0]?.instance);
        expect(second?.map(entry => entry.instance.text)).toEqual(['ctx:a', 'ctx:b']);
        expect(Object.isFrozen(second)).toBe(true);
        expect(Object.isFrozen(second?.[0])).toBe(true);
        modules.unregister('a');
        expect([...modules]).toEqual([b]);
        expect(modules.find('a')).toBeUndefined();
        expect(first).toHaveLength(1);
        expect(second).toHaveLength(2);
    });

    it.each([['', 'name'], [' x', 'name'], ['x ', 'name'], ['x', ' ']])('rejects invalid identity %j / %j', (id, name) => {
        const { modules, activate, publish } = fixture();
        expect(() => modules.register(definition(id, name))).toThrow(TypeError);
        expect(activate).not.toHaveBeenCalled();
        expect(publish).not.toHaveBeenCalled();
    });

    it('rejects duplicate IDs before activation and ignores unknown removal', () => {
        const { modules, activate, publish } = fixture();
        modules.register(definition('a'));
        expect(() => modules.register(definition('a'))).toThrow(/Duplicate/);
        modules.unregister('missing');
        expect(activate).toHaveBeenCalledTimes(1);
        expect(publish).toHaveBeenCalledTimes(1);
    });

    it('rolls back activation and publication failures and remains usable', () => {
        const { modules, activate, publish } = fixture();
        const a = definition('a'), b = definition('b');
        modules.register(a);
        activate.mockImplementationOnce(() => { throw new Error('activation'); });
        expect(() => modules.register(b)).toThrow('activation');
        publish.mockImplementationOnce(() => { throw new Error('publication'); });
        expect(() => modules.register(b)).toThrow('publication');
        expect([...modules]).toEqual([a]);
        publish.mockImplementationOnce(() => { throw new Error('removal'); });
        expect(() => modules.unregister('a')).toThrow('removal');
        expect([...modules]).toEqual([a]);
        modules.register(b);
        expect([...modules]).toEqual([a, b]);
    });

    it('rejects reentrant publication without corrupting the collection', () => {
        const { modules, publish } = fixture();
        publish.mockImplementationOnce(() => modules.register(definition('nested')));
        expect(() => modules.register(definition('a'))).toThrow(/Reentrant/);
        expect(modules.count).toBe(0);
        modules.register(definition('b'));
        expect(modules.count).toBe(1);
    });

    it('rejects a shared mount', () => {
        const { modules, activate } = fixture();
        const shared = { text: 'shared' };
        activate.mockReturnValue(shared);
        modules.register(definition('a'));
        expect(() => modules.register(definition('b'))).toThrow(/already owned/);
        expect(modules.count).toBe(1);
    });

    it('iterates a registration snapshot even if the collection changes', () => {
        const { modules } = fixture();
        const a = definition('a'), b = definition('b');
        modules.register(a);
        const iterator = modules[Symbol.iterator]();
        modules.register(b);
        expect(iterator.next()).toEqual({ value: a, done: false });
        expect(iterator.next().done).toBe(true);
    });
});
