import type { ISpecification } from "./specification.js";

export interface ISpecificationChain<TIn, TOut extends TIn = TIn>
    extends ISpecification<TIn, TOut> {
    and<TNext extends TOut>(
        next: ISpecification<TOut, TNext>,
    ): ISpecificationChain<TIn, TNext>;

    or<TAlternative extends TIn>(
        other: ISpecification<TIn, TAlternative>,
    ): ISpecificationChain<TIn, TOut | TAlternative>;

    not(name: string): ISpecificationChain<TIn>;

    require(candidate: TIn, error?: (failed: readonly string[]) => Error): TOut;
}
