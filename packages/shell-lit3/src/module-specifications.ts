import { Specification } from '@danhalvorsen/specification-default';
import type { ILitModuleView } from './contracts.js';

export const isNotOwned = <T extends object>(owned: WeakSet<T>) =>
    Specification.define<T>('IsNotOwned', candidate => !owned.has(candidate));

export const hasRenderableView = Specification.define<ILitModuleView>(
    'HasRenderableView',
    view => !!view && typeof view.render === 'function',
);
