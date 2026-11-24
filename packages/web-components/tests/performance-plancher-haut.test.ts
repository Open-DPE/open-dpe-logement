import { afterEach, describe, expect, it } from "vitest";
import "../src/performance-plancher-haut/index.js";
import { mount, shadow } from "./helpers.js";

const TAG = "open-dpe-logement-performance-plancher-haut";

const A = "#2CAF85";
const B = "#A5CC74";
const C = "#F49838";
const D = "#E52322";

function html(configuration: string, u: number): string {
  const el = document.createElement(TAG);
  el.setAttribute("configuration", configuration);
  el.setAttribute("u", String(u));
  const { unmount } = mount(el);
  const h = shadow(el);
  unmount();
  return h;
}

describe(TAG, () => {
  afterEach(() => {
    document.body.innerHTML = "";
  });

  it("enregistré dans customElements", () => {
    expect(customElements.get(TAG)).toBeDefined();
  });

  describe("cycle de vie DOM", () => {
    it("connectedCallback rend le composant", () => {
      const el = document.createElement(TAG);
      el.setAttribute("configuration", "plancher");
      el.setAttribute("u", "0.1");
      const { unmount } = mount(el);
      expect(shadow(el)).not.toBe("");
      unmount();
    });

    it("attributeChangedCallback re-rend lors d'un changement de u", () => {
      const el = document.createElement(TAG);
      el.setAttribute("configuration", "plancher");
      el.setAttribute("u", "0.1");
      const { unmount } = mount(el);
      const before = shadow(el);
      el.setAttribute("u", "0.5");
      expect(shadow(el)).not.toBe(before);
      unmount();
    });

    it("configuration invalide → shadowRoot vide", () => {
      const el = document.createElement(TAG);
      el.setAttribute("configuration", "inconnu");
      el.setAttribute("u", "0.1");
      const { unmount } = mount(el);
      expect(shadow(el)).toBe("");
      unmount();
    });

    it("u invalide → shadowRoot vide", () => {
      const el = document.createElement(TAG);
      el.setAttribute("configuration", "plancher");
      el.setAttribute("u", "invalide");
      const { unmount } = mount(el);
      expect(shadow(el)).toBe("");
      unmount();
    });
  });

  // Arrêté du 31 mars 2021, annexe 8, § 2.3
  describe.each([
    ["plancher", 0.15, 0.2, 0.3],
    ["rampants", 0.18, 0.25, 0.3],
    ["terrasse", 0.25, 0.3, 0.35],
  ])("configuration: %s (seuils %f / %f / %f)", (configuration, t1, t2, t3) => {
    it.each([
      [t1 - 0.01, A],
      [t1, B],
      [t2 - 0.01, B],
      [t2, C],
      [t3 - 0.01, C],
      [t3, D],
      [t3 + 0.2, D],
    ])("u=%f → %s", (u, color) => {
      expect(html(configuration, u)).toContain(`background-color: ${color}`);
    });
  });

  describe("u non exploitable → shadowRoot vide", () => {
    it("attribut absent", () => {
      const el = document.createElement(TAG);
      el.setAttribute("configuration", "plancher");
      mount(el);
      expect(shadow(el)).toBe("");
    });

    it.each(["", " ", "0", "-1", "Infinity"])("u='%s'", (value) => {
      const el = document.createElement(TAG);
      el.setAttribute("configuration", "plancher");
      el.setAttribute("u", value);
      mount(el);
      expect(shadow(el)).toBe("");
    });
  });
});
