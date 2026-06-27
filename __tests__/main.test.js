/**
 * @jest-environment jsdom
 */

describe("main.js - mobile menu toggle", () => {
  beforeEach(() => {
    document.body.innerHTML = `
      <div id="mobile-menu"></div>
      <div class="navbar">
        <nav></nav>
      </div>
    `;
    // Re-run main.js in a fresh DOM context
    jest.resetModules();
  });

  test("clicking the mobile-menu button toggles 'active' class on nav", () => {
    require("../assets/js/main.js");

    const menuToggle = document.getElementById("mobile-menu");
    const nav = document.querySelector(".navbar nav");

    expect(nav.classList.contains("active")).toBe(false);

    menuToggle.click();
    expect(nav.classList.contains("active")).toBe(true);

    menuToggle.click();
    expect(nav.classList.contains("active")).toBe(false);
  });

  test("nav starts without 'active' class", () => {
    require("../assets/js/main.js");

    const nav = document.querySelector(".navbar nav");
    expect(nav.classList.contains("active")).toBe(false);
  });

  test("multiple rapid toggles work correctly", () => {
    require("../assets/js/main.js");

    const menuToggle = document.getElementById("mobile-menu");
    const nav = document.querySelector(".navbar nav");

    menuToggle.click();
    menuToggle.click();
    menuToggle.click();
    expect(nav.classList.contains("active")).toBe(true);
  });
});
