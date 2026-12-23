export interface SpecificationSuccess<T> {
    readonly satisfied: true;
    readonly value: T;
}

export interface SpecificationFailure {
    readonly satisfied: false;
    readonly failed: readonly string[];
}

export type SpecificationResult<T> =
    | SpecificationSuccess<T>
    | SpecificationFailure;
