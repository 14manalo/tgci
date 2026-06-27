/**
 * @jest-environment jsdom
 */

describe("navbar.js - navbar component", () => {
  beforeEach(() => {
    document.head.innerHTML = "";
    document.body.innerHTML = '<div id="navbar"></div>';
    jest.resetModules();

    // Mock window.location for active-link detection
    delete window.location;
    window.location = { pathname: "/index.html" };
  });

  function loadNavbar() {
    require("../components/navbar.js");
    // Fire DOMContentLoaded
    const event = new Event("DOMContentLoaded");
    document.dispatchEvent(event);
  }

  test("injects navbar HTML into #navbar placeholder", () => {
    loadNavbar();
    const placeholder = document.getElementById("navbar");
    expect(placeholder.querySelector("nav.navbar")).not.toBeNull();
    expect(placeholder.querySelector(".navbar-brand")).not.toBeNull();
  });

  test("renders all expected nav links", () => {
    loadNavbar();
    const links = document.querySelectorAll("#navbar .nav-link");
    const hrefs = Array.from(links).map((l) => l.getAttribute("href"));
    expect(hrefs).toContain("index.html");
    expect(hrefs).toContain("aboutus.html");
    expect(hrefs).toContain("branches.html");
    expect(hrefs).toContain("events.html");
    expect(hrefs).toContain("prayer.html");
    expect(hrefs).toContain("contact.html");
  });

  test("highlights the current page link as active", () => {
    window.location = { pathname: "/aboutus.html" };
    loadNavbar();
    const activeLink = document.querySelector("#navbar .nav-link.active");
    expect(activeLink).not.toBeNull();
    expect(activeLink.getAttribute("href")).toBe("aboutus.html");
  });

  test("defaults to index.html when pathname is '/'", () => {
    window.location = { pathname: "/" };
    loadNavbar();
    const activeLink = document.querySelector("#navbar .nav-link.active");
    expect(activeLink).not.toBeNull();
    expect(activeLink.getAttribute("href")).toBe("index.html");
  });

  test("injects Bootstrap CSS if not already present", () => {
    loadNavbar();
    const bootstrapCss = document.getElementById("bootstrap-css");
    expect(bootstrapCss).not.toBeNull();
    expect(bootstrapCss.href).toContain("bootstrap");
  });

  test("does not duplicate Bootstrap CSS on re-injection", () => {
    // Pre-add bootstrap-css
    const existing = document.createElement("link");
    existing.id = "bootstrap-css";
    document.head.appendChild(existing);
    loadNavbar();
    const all = document.querySelectorAll("#bootstrap-css");
    expect(all.length).toBe(1);
  });

  test("injects navbar CSS if not already present", () => {
    loadNavbar();
    const navbarCss = document.getElementById("navbar-css");
    expect(navbarCss).not.toBeNull();
    expect(navbarCss.href).toContain("navbar.css");
  });

  test("does not duplicate navbar CSS on re-injection", () => {
    const existing = document.createElement("link");
    existing.id = "navbar-css";
    document.head.appendChild(existing);
    loadNavbar();
    const all = document.querySelectorAll("#navbar-css");
    expect(all.length).toBe(1);
  });

  test("injects Bootstrap JS if not already present", () => {
    loadNavbar();
    const bootstrapJs = document.getElementById("bootstrap-js");
    expect(bootstrapJs).not.toBeNull();
    expect(bootstrapJs.src).toContain("bootstrap");
  });

  test("does not duplicate Bootstrap JS on re-injection", () => {
    const existing = document.createElement("script");
    existing.id = "bootstrap-js";
    document.body.appendChild(existing);
    loadNavbar();
    const all = document.querySelectorAll("#bootstrap-js");
    expect(all.length).toBe(1);
  });

  test("toggler button toggles nav-icon1 open class on click", () => {
    loadNavbar();
    const togglerButton = document.querySelector(".navbar-toggler");
    const icon = document.getElementById("nav-icon1");
    expect(icon.classList.contains("open")).toBe(false);

    togglerButton.click();
    expect(icon.classList.contains("open")).toBe(true);

    togglerButton.click();
    expect(icon.classList.contains("open")).toBe(false);
  });

  test("does nothing when #navbar placeholder is missing", () => {
    document.body.innerHTML = "";
    expect(() => loadNavbar()).not.toThrow();
  });

  test("only current page link has active and current classes", () => {
    window.location = { pathname: "/events.html" };
    loadNavbar();
    const links = document.querySelectorAll("#navbar .nav-link");
    links.forEach((link) => {
      if (link.getAttribute("href") === "events.html") {
        expect(link.classList.contains("active")).toBe(true);
        expect(link.classList.contains("current")).toBe(true);
      } else {
        expect(link.classList.contains("active")).toBe(false);
        expect(link.classList.contains("current")).toBe(false);
      }
    });
  });
});
