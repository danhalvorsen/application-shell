import type { ReactiveController, ReactiveControllerHost, TemplateResult } from 'lit';
import type { IModule, IShell } from '@danhalvorsen/shell-abstract';

export interface ILitModuleContext<TContext> {
    readonly application: TContext;
    readonly host: ReactiveControllerHost;
    /** Claim a fresh detached native element for this module's presentation. */
    claimElement(element: HTMLElement): HTMLElement;
}

/** A fresh controller per host; Lit owns its connection and update lifecycle. */
export interface ILitModuleView extends ReactiveController {
    render(): TemplateResult;
}

export interface ILitModule<TContext>
    extends IModule<ILitModuleContext<TContext>, ILitModuleView> {}

export interface IElementShell<TContext, TView> extends IShell<TContext, TView> {
    readonly element: HTMLElement;
}

export interface ILitShell<TContext>
    extends IElementShell<ILitModuleContext<TContext>, ILitModuleView> {}
