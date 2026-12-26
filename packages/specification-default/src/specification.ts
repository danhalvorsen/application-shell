import type {
    ISpecification,
    ISpecificationChain,
    SpecificationResult,
} from "@danhalvorsen/specification-abstract";

type Evaluator<TIn, TOut extends TIn> =
    (candidate: TIn) => SpecificationResult<TOut>;

export class Specification<TIn, TOut extends TIn = TIn>
    implements ISpecificationChain<TIn, TOut> {
    readonly #evaluator: Evaluator<TIn, TOut>;

    private constructor(evaluator: Evaluator<TIn, TOut>) {
        this.#evaluator = evaluator;
    }

    static define<T>(
        name: string,
        predicate: (candidate: T) => boolean,
    ): ISpecificationChain<T> {
        return new Specification<T>(candidate =>
            predicate(candidate)
                ? { satisfied: true, value: candidate }
                : { satisfied: false, failed: [name] },
        );
    }

    static refine<TIn, TOut extends TIn>(
        name: string,
        predicate: (candidate: TIn) => candidate is TOut,
    ): ISpecificationChain<TIn, TOut> {
        return new Specification<TIn, TOut>(candidate =>
            predicate(candidate)
                ? { satisfied: true, value: candidate }
                : { satisfied: false, failed: [name] },
        );
    }

    static from<TIn, TOut extends TIn>(
        source: ISpecification<TIn, TOut>,
    ): ISpecificationChain<TIn, TOut> {
        return new Specification<TIn, TOut>(candidate => source.evaluate(candidate));
    }

    evaluate(candidate: TIn): SpecificationResult<TOut> {
        return this.#evaluator(candidate);
    }

    and<TNext extends TOut>(
        next: ISpecification<TOut, TNext>,
    ): ISpecificationChain<TIn, TNext> {
        return new Specification<TIn, TNext>(candidate => {
            const result = this.evaluate(candidate);
            return result.satisfied ? next.evaluate(result.value) : result;
        });
    }

    or<TAlternative extends TIn>(
        other: ISpecification<TIn, TAlternative>,
    ): ISpecificationChain<TIn, TOut | TAlternative> {
        return new Specification<TIn, TOut | TAlternative>(candidate => {
            const first = this.evaluate(candidate);
            if (first.satisfied) return first;

            const second = other.evaluate(candidate);
            return second.satisfied
                ? second
                : { satisfied: false, failed: [...first.failed, ...second.failed] };
        });
    }

    not(name: string): ISpecificationChain<TIn> {
        return Specification.define<TIn>(
            name,
            candidate => !this.evaluate(candidate).satisfied,
        );
    }

    require(
        candidate: TIn,
        error: (failed: readonly string[]) => Error =
            failed => new Error(`Specification failed: ${failed.join(", ")}`),
    ): TOut {
        const result = this.evaluate(candidate);
        if (!result.satisfied) throw error(result.failed);
        return result.value;
    }
}
