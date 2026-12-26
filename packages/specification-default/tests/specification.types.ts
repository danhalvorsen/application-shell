import type { ISpecification, ISpecificationChain } from "@danhalvorsen/specification-abstract";
import { Specification } from "../src/index.js";

declare const unknownValue: unknown;

const isString = Specification.refine<unknown, string>(
    "String", (value): value is string => typeof value === "string",
);
const isNumber = Specification.refine<unknown, number>(
    "Number", (value): value is number => typeof value === "number",
);
const nonEmpty = Specification.define<string>("NonEmpty", value => value.length > 0);
const positive = Specification.define<number>("Positive", value => value > 0);
const policy: ISpecificationChain<unknown, string> = isString.and(nonEmpty);
const refined: string = policy.require(unknownValue);
const alternative: string | number = isString.or(isNumber).require(unknownValue);
const negated: unknown = isString.not("NotString").require(unknownValue);
const adapted: ISpecificationChain<unknown, string> = Specification.from(isString);
const nested: ISpecificationChain<unknown, string> = isString.and(
    Specification.refine<string, `prefix-${string}`>(
        "Prefix", (value): value is `prefix-${string}` => value.startsWith("prefix-"),
    ),
);
const independent: ISpecification<string> = nonEmpty;
const composed: ISpecificationChain<unknown, string> = isString.and(independent);

// @ts-expect-error A number specification cannot follow a string refinement.
isString.and(positive);
// @ts-expect-error A string-only specification cannot evaluate arbitrary unknown input.
isNumber.or(nonEmpty);
// @ts-expect-error An unrefined value cannot be treated as a string.
const unsafe: string = isString.not("NotString").require(unknownValue);
// @ts-expect-error A refinement must produce a subtype of its input.
type Invalid = ISpecification<string, number>;
// @ts-expect-error A string-only predicate must never accept arbitrary unknown input.
const widened: ISpecification<unknown> = nonEmpty;

void [refined, alternative, negated, adapted, nested, composed];
