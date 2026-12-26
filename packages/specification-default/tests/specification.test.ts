import { describe, expect, it, vi } from "vitest";
import type { ISpecification } from "@danhalvorsen/specification-abstract";
import { Specification } from "../src/index.js";

const isString = Specification.refine<unknown, string>(
    "IsString", (value): value is string => typeof value === "string",
);
const isNumber = Specification.refine<unknown, number>(
    "IsNumber", (value): value is number => typeof value === "number",
);
const nonEmpty = Specification.define<string>("NonEmpty", value => value.length > 0);

describe("Specification", () => {
    it.each([
        ["hello", true],
        ["", false],
    ])("evaluates predicate for %j", (value, satisfied) => {
        const actual = nonEmpty.evaluate(value);
        expect(actual).toEqual(satisfied
            ? { satisfied: true, value }
            : { satisfied: false, failed: ["NonEmpty"] });
    });

    it.each([
        [null], [undefined], [12], [false], [{}],
    ])("rejects a non-string %j during refinement", value => {
        expect(isString.evaluate(value)).toEqual({
            satisfied: false, failed: ["IsString"],
        });
    });

    it("returns the original value on a successful predicate", () => {
        const value = { active: true };
        const rule = Specification.define<typeof value>("Active", x => x.active);
        expect(rule.require(value)).toBe(value);
    });

    it("AND short-circuits on the first failure", () => {
        const later = vi.fn((value: string) => value.length > 0);
        const policy = isString.and(Specification.define("Later", later));
        expect(policy.evaluate(42)).toEqual({
            satisfied: false, failed: ["IsString"],
        });
        expect(later).not.toHaveBeenCalled();
    });

    it("AND evaluates the next specification with the refined value", () => {
        const later = vi.fn((value: string) => value.length > 0);
        const policy = isString.and(Specification.define("Later", later));
        expect(policy.require("ok")).toBe("ok");
        expect(later).toHaveBeenCalledExactlyOnceWith("ok");
        expect(policy.evaluate("")).toEqual({ satisfied: false, failed: ["Later"] });
    });

    it("OR evaluates the second specification on the original value", () => {
        expect(isString.or(isNumber).require(42)).toBe(42);
    });

    it("OR short-circuits on the first success", () => {
        const later = vi.fn((_: unknown) => true);
        const policy = isString.or(Specification.define("Later", later));
        expect(policy.require("ok")).toBe("ok");
        expect(later).not.toHaveBeenCalled();
    });

    it("OR reports both failures in evaluation order", () => {
        expect(isString.or(isNumber).evaluate(false)).toEqual({
            satisfied: false, failed: ["IsString", "IsNumber"],
        });
    });

    it("NOT returns the original input and names its own failure", () => {
        const policy = isString.not("IsNotString");
        expect(policy.require(42)).toBe(42);
        expect(policy.evaluate("ok")).toEqual({
            satisfied: false, failed: ["IsNotString"],
        });
    });

    it("composes without changing the original specification", () => {
        const policy = isString.and(nonEmpty);
        expect(policy.evaluate("").satisfied).toBe(false);
        expect(isString.evaluate("").satisfied).toBe(true);
    });

    it("adapts a third-party implementation without inheritance", () => {
        const independent: ISpecification<number> = {
            evaluate: value => value > 0
                ? { satisfied: true, value }
                : { satisfied: false, failed: ["Positive"] },
        };
        expect(Specification.from(independent).require(1)).toBe(1);
    });

    it("uses an error factory only on failure", () => {
        const createError = vi.fn((failed: readonly string[]) => new TypeError(failed.join(", ")));
        expect(isString.require("ok", createError)).toBe("ok");
        expect(createError).not.toHaveBeenCalled();
        expect(() => isString.require(0, createError)).toThrow(TypeError);
        expect(createError).toHaveBeenCalledExactlyOnceWith(["IsString"]);
    });

    it("provides a default diagnostic error", () => {
        expect(() => isString.require(0)).toThrow("Specification failed: IsString");
    });

    it("propagates unexpected predicate exceptions", () => {
        const failure = new Error("unexpected");
        const rule = Specification.define<number>("Throws", () => { throw failure; });
        expect(() => rule.evaluate(1)).toThrow(failure);
    });

    it("reports nested failures without claiming unused predicates failed", () => {
        const policy = isString.and(nonEmpty).or(isNumber).not("Neither");
        expect(policy.require(false)).toBe(false);
        expect(policy.evaluate("ok")).toEqual({ satisfied: false, failed: ["Neither"] });
    });
});
