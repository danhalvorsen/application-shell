import type { IResource } from '@danhalvorsen/shell-lifecycle-abstract';
export interface IStateReader<T> {
    read(): T;
    subscribe(listener: (state: T) => void): IResource;
}
export interface IStateStore<T> extends IStateReader<T> {
    update(reducer: (state: T) => T): void;
}

export interface IStatePathReader<TState> { read(state: TState, path: readonly string[]): unknown; }
