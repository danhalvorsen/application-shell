import type { SpecificationResult } from "./specification-result.js";

export interface ISpecification<TIn, TOut extends TIn = TIn> {
    readonly evaluate: (candidate: TIn) => SpecificationResult<TOut>;
}
