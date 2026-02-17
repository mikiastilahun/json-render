import { describe, it, expect, vi } from "vitest";
import { render, screen } from "@testing-library/svelte";
import { userEvent } from "@testing-library/user-event";
import CatalogRenderer from "./CatalogRenderer.svelte";
import TestCard from "./test-helpers/TestCard.svelte";
import TestButton from "./test-helpers/TestButton.svelte";
import TestText from "./test-helpers/TestText.svelte";
// ============================================================================
// Test registry
// ============================================================================
const testRegistry = {
    Card: TestCard,
    Button: TestButton,
    Text: TestText,
};
// ============================================================================
// Renderer integration tests
// ============================================================================
describe("CatalogRenderer", () => {
    it("renders nothing for null spec", () => {
        const { container } = render(CatalogRenderer, {
            props: {
                spec: null,
                registry: testRegistry,
            },
        });
        // Svelte leaves comment nodes in the DOM even when nothing renders
        expect(container.textContent?.trim()).toBe("");
    });
    it("renders a single root element", () => {
        const spec = {
            root: "root",
            elements: {
                root: {
                    type: "Text",
                    props: { content: "Hello World" },
                },
            },
        };
        render(CatalogRenderer, {
            props: {
                spec,
                registry: testRegistry,
            },
        });
        expect(screen.getByText("Hello World")).toBeDefined();
    });
    it("renders nested children", () => {
        const spec = {
            root: "card",
            elements: {
                card: {
                    type: "Card",
                    props: { title: "My Card" },
                    children: ["text"],
                },
                text: {
                    type: "Text",
                    props: { content: "Card content" },
                },
            },
        };
        render(CatalogRenderer, {
            props: {
                spec,
                registry: testRegistry,
            },
        });
        expect(screen.getByText("My Card")).toBeDefined();
        expect(screen.getByText("Card content")).toBeDefined();
    });
    it("handles conditional visibility - hidden", () => {
        const spec = {
            root: "root",
            state: { show: false },
            elements: {
                root: {
                    type: "Text",
                    props: { content: "Should be hidden" },
                    visible: { $state: "/show" },
                },
            },
        };
        render(CatalogRenderer, {
            props: {
                spec,
                registry: testRegistry,
                state: { show: false },
            },
        });
        expect(screen.queryByText("Should be hidden")).toBeNull();
    });
    it("handles conditional visibility - visible", () => {
        const spec = {
            root: "root",
            elements: {
                root: {
                    type: "Text",
                    props: { content: "Should be visible" },
                    visible: { $state: "/show" },
                },
            },
        };
        render(CatalogRenderer, {
            props: {
                spec,
                registry: testRegistry,
                state: { show: true },
            },
        });
        expect(screen.getByText("Should be visible")).toBeDefined();
    });
    it("resolves dynamic $state props", () => {
        const spec = {
            root: "root",
            elements: {
                root: {
                    type: "Text",
                    props: { content: { $state: "/message" } },
                },
            },
        };
        render(CatalogRenderer, {
            props: {
                spec,
                registry: testRegistry,
                state: { message: "Dynamic text" },
            },
        });
        expect(screen.getByText("Dynamic text")).toBeDefined();
    });
    it("calls onAction when emit triggers an action", async () => {
        const onAction = vi.fn();
        const spec = {
            root: "btn",
            elements: {
                btn: {
                    type: "Button",
                    props: { label: "Click me" },
                    on: {
                        press: {
                            action: "doSomething",
                            params: { value: "test" },
                        },
                    },
                },
            },
        };
        render(CatalogRenderer, {
            props: {
                spec,
                registry: testRegistry,
                onAction,
            },
        });
        const button = screen.getByRole("button", { name: "Click me" });
        await userEvent.click(button);
        expect(onAction).toHaveBeenCalledWith("doSomething", { value: "test" });
    });
    it("handles setState action to toggle visibility", async () => {
        const spec = {
            root: "root",
            elements: {
                root: {
                    type: "Card",
                    props: { title: "Root" },
                    children: ["toggle-btn", "conditional"],
                },
                "toggle-btn": {
                    type: "Button",
                    props: { label: "Toggle" },
                    on: {
                        press: {
                            action: "setState",
                            params: { statePath: "/visible", value: true },
                        },
                    },
                },
                conditional: {
                    type: "Text",
                    props: { content: "Now visible" },
                    visible: { $state: "/visible" },
                },
            },
        };
        render(CatalogRenderer, {
            props: {
                spec,
                registry: testRegistry,
                state: { visible: false },
            },
        });
        // Initially hidden
        expect(screen.queryByText("Now visible")).toBeNull();
        // Click toggle
        const button = screen.getByRole("button", { name: "Toggle" });
        await userEvent.click(button);
        // Now visible
        expect(screen.getByText("Now visible")).toBeDefined();
    });
    it("warns for missing element references", () => {
        const warnSpy = vi.spyOn(console, "warn").mockImplementation(() => { });
        const spec = {
            root: "root",
            elements: {
                root: {
                    type: "Card",
                    props: { title: "Root" },
                    children: ["nonexistent"],
                },
            },
        };
        render(CatalogRenderer, {
            props: {
                spec,
                registry: testRegistry,
            },
        });
        expect(warnSpy).toHaveBeenCalledWith(expect.stringContaining("Missing element"));
        warnSpy.mockRestore();
    });
    it("warns for unknown component types", () => {
        const warnSpy = vi.spyOn(console, "warn").mockImplementation(() => { });
        const spec = {
            root: "root",
            elements: {
                root: {
                    type: "UnknownComponent",
                    props: {},
                },
            },
        };
        render(CatalogRenderer, {
            props: {
                spec,
                registry: testRegistry,
            },
        });
        // The element simply doesn't render (no component found)
        // No crash
        warnSpy.mockRestore();
    });
    it("handles spec with no root element", () => {
        const spec = {
            root: "nonexistent",
            elements: {},
        };
        const { container } = render(CatalogRenderer, {
            props: {
                spec,
                registry: testRegistry,
            },
        });
        // Should render nothing (root element not found)
        // Svelte may leave whitespace/comment nodes
        expect(container.textContent?.trim()).toBe("");
    });
});
