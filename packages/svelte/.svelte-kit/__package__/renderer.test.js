import { describe, it, expect, vi } from "vitest";
import { defineCatalog } from "@json-render/core";
import { schema } from "./schema.js";
import { defineRegistry } from "./renderer.js";
import { z } from "zod";
// ============================================================================
// Test catalog
// ============================================================================
const catalog = defineCatalog(schema, {
    components: {
        Card: {
            props: z.object({ title: z.string() }),
            description: "A card",
        },
        Button: {
            props: z.object({ label: z.string() }),
            description: "A button",
        },
    },
    actions: {
        doSomething: {
            params: z.object({ value: z.string() }),
            description: "Do something",
        },
    },
});
// ============================================================================
// defineRegistry
// ============================================================================
describe("defineRegistry", () => {
    it("returns a registry, handlers, and executeAction", () => {
        const result = defineRegistry(catalog, {});
        expect(result).toHaveProperty("registry");
        expect(result).toHaveProperty("handlers");
        expect(result).toHaveProperty("executeAction");
        expect(typeof result.handlers).toBe("function");
        expect(typeof result.executeAction).toBe("function");
    });
    it("builds component registry from provided components", () => {
        const MockCard = {};
        const MockButton = {};
        const { registry } = defineRegistry(catalog, {
            components: {
                Card: MockCard,
                Button: MockButton,
            },
        });
        expect(registry["Card"]).toBe(MockCard);
        expect(registry["Button"]).toBe(MockButton);
    });
    it("returns empty registry when no components provided", () => {
        const { registry } = defineRegistry(catalog, {});
        expect(Object.keys(registry)).toHaveLength(0);
    });
    describe("handlers", () => {
        it("creates handler map from action functions", () => {
            const actionFn = vi.fn().mockResolvedValue(undefined);
            const { handlers } = defineRegistry(catalog, {
                actions: {
                    doSomething: actionFn,
                },
            });
            const setState = vi.fn();
            const getSetState = () => setState;
            const getState = () => ({ key: "value" });
            const handlerMap = handlers(getSetState, getState);
            expect(handlerMap).toHaveProperty("doSomething");
            expect(typeof handlerMap.doSomething).toBe("function");
        });
        it("calls action function with correct args", async () => {
            const actionFn = vi.fn().mockResolvedValue(undefined);
            const { handlers } = defineRegistry(catalog, {
                actions: {
                    doSomething: actionFn,
                },
            });
            const setState = vi.fn();
            const state = { key: "value" };
            const handlerMap = handlers(() => setState, () => state);
            await handlerMap.doSomething({ value: "test" });
            expect(actionFn).toHaveBeenCalledWith({ value: "test" }, setState, state);
        });
        it("does not call action if setState is undefined", async () => {
            const actionFn = vi.fn().mockResolvedValue(undefined);
            const { handlers } = defineRegistry(catalog, {
                actions: {
                    doSomething: actionFn,
                },
            });
            const handlerMap = handlers(() => undefined, () => ({}));
            await handlerMap.doSomething({ value: "test" });
            expect(actionFn).not.toHaveBeenCalled();
        });
    });
    describe("executeAction", () => {
        it("executes a known action", async () => {
            const actionFn = vi.fn().mockResolvedValue(undefined);
            const { executeAction } = defineRegistry(catalog, {
                actions: {
                    doSomething: actionFn,
                },
            });
            const setState = vi.fn();
            await executeAction("doSomething", { value: "hello" }, setState, {
                key: "data",
            });
            expect(actionFn).toHaveBeenCalledWith({ value: "hello" }, setState, {
                key: "data",
            });
        });
        it("warns on unknown action", async () => {
            const warnSpy = vi.spyOn(console, "warn").mockImplementation(() => { });
            const { executeAction } = defineRegistry(catalog, {});
            const setState = vi.fn();
            await executeAction("nonExistent", undefined, setState);
            expect(warnSpy).toHaveBeenCalledWith("Unknown action: nonExistent");
            warnSpy.mockRestore();
        });
        it("uses empty state when none provided", async () => {
            const actionFn = vi.fn().mockResolvedValue(undefined);
            const { executeAction } = defineRegistry(catalog, {
                actions: {
                    doSomething: actionFn,
                },
            });
            const setState = vi.fn();
            await executeAction("doSomething", { value: "test" }, setState);
            expect(actionFn).toHaveBeenCalledWith({ value: "test" }, setState, {});
        });
    });
});
// ============================================================================
// schema
// ============================================================================
describe("schema", () => {
    it("is defined", () => {
        expect(schema).toBeDefined();
    });
    it("can create a catalog", () => {
        expect(catalog).toBeDefined();
    });
    it("catalog has prompt function", () => {
        expect(typeof catalog.prompt).toBe("function");
    });
    it("catalog prompt includes component names", () => {
        const prompt = catalog.prompt();
        expect(prompt).toContain("Card");
        expect(prompt).toContain("Button");
    });
    it("catalog prompt includes action names", () => {
        const prompt = catalog.prompt();
        expect(prompt).toContain("doSomething");
    });
});
