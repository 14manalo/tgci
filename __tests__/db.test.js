/**
 * @jest-environment jsdom
 */

const {
  db,
  DEFAULT_EVENTS,
  DEFAULT_PRAYERS,
  DEFAULT_INQUIRIES,
  DEFAULT_BRANCHES,
} = require("../assets/js/db.js");

beforeEach(() => {
  localStorage.clear();
  sessionStorage.clear();
});

const getDb = () => db;
const getDefaultEvents = () => DEFAULT_EVENTS;
const getDefaultPrayers = () => DEFAULT_PRAYERS;
const getDefaultInquiries = () => DEFAULT_INQUIRIES;
const getDefaultBranches = () => DEFAULT_BRANCHES;

// ===========================================================================
// db._parse / db._stringify helpers
// ===========================================================================
describe("db._parse", () => {
  test("returns parsed JSON for valid input", () => {
    expect(getDb()._parse('{"a":1}', {})).toEqual({ a: 1 });
  });

  test("returns fallback for null/undefined input", () => {
    expect(getDb()._parse(null, "fallback")).toBe("fallback");
    expect(getDb()._parse(undefined, 42)).toBe(42);
  });

  test("returns fallback for invalid JSON", () => {
    expect(getDb()._parse("{bad json", [])).toEqual([]);
  });
});

describe("db._stringify", () => {
  test("stringifies values correctly", () => {
    expect(getDb()._stringify({ x: 1 })).toBe('{"x":1}');
    expect(getDb()._stringify([1, 2])).toBe("[1,2]");
  });
});

// ===========================================================================
// db.init
// ===========================================================================
describe("db.init", () => {
  test("seeds default data on first call", () => {
    getDb().init();
    expect(localStorage.getItem("tgci_initialized")).toBe("true");
    expect(JSON.parse(localStorage.getItem("tgci_events"))).toHaveLength(
      getDefaultEvents().length
    );
    expect(JSON.parse(localStorage.getItem("tgci_prayers"))).toHaveLength(
      getDefaultPrayers().length
    );
    expect(JSON.parse(localStorage.getItem("tgci_inquiries"))).toHaveLength(
      getDefaultInquiries().length
    );
    expect(JSON.parse(localStorage.getItem("tgci_branches"))).toHaveLength(
      getDefaultBranches().length
    );
    expect(localStorage.getItem("tgci_password")).toBe("admin123");
  });

  test("does not overwrite data on subsequent calls", () => {
    getDb().init();
    // Mutate events
    localStorage.setItem("tgci_events", JSON.stringify([{ id: "custom" }]));
    getDb().init();
    expect(JSON.parse(localStorage.getItem("tgci_events"))).toEqual([
      { id: "custom" },
    ]);
  });

  test("seeds branches when upgrading to Phase 2", () => {
    localStorage.setItem("tgci_initialized", "true");
    // No branches key yet
    getDb().init();
    expect(JSON.parse(localStorage.getItem("tgci_branches"))).toHaveLength(
      getDefaultBranches().length
    );
  });
});

// ===========================================================================
// db.reset
// ===========================================================================
describe("db.reset", () => {
  test("clears and re-seeds the database", () => {
    getDb().init();
    localStorage.setItem("tgci_events", JSON.stringify([]));
    getDb().reset();
    expect(JSON.parse(localStorage.getItem("tgci_events"))).toHaveLength(
      getDefaultEvents().length
    );
  });
});

// ===========================================================================
// db.events CRUD
// ===========================================================================
describe("db.events", () => {
  test("getAll returns default events on fresh DB", () => {
    const events = getDb().events.getAll();
    expect(events.length).toBe(getDefaultEvents().length);
  });

  test("getById returns correct event", () => {
    const events = getDb().events.getAll();
    const target = events[0];
    expect(getDb().events.getById(target.id)).toEqual(target);
  });

  test("getById returns undefined for non-existent id", () => {
    getDb().events.getAll(); // ensure init
    expect(getDb().events.getById("does-not-exist")).toBeUndefined();
  });

  test("add inserts a new event at the beginning", () => {
    getDb().events.getAll(); // init
    const newEvt = getDb().events.add({
      title: "Test Event",
      category: "upcoming-events",
      details: "Line1\nLine2\n",
    });
    expect(newEvt.id).toMatch(/^evt-/);
    expect(newEvt.title).toBe("Test Event");
    expect(newEvt.details).toEqual(["Line1", "Line2"]);
    const all = getDb().events.getAll();
    expect(all[0].id).toBe(newEvt.id);
  });

  test("add handles array details", () => {
    getDb().events.getAll();
    const newEvt = getDb().events.add({
      title: "Array Details",
      details: ["A", "B"],
    });
    expect(newEvt.details).toEqual(["A", "B"]);
  });

  test("update modifies an existing event", () => {
    const events = getDb().events.getAll();
    const id = events[0].id;
    const updated = getDb().events.update(id, {
      title: "Updated Title",
      details: ["Step1"],
    });
    expect(updated.title).toBe("Updated Title");
    expect(updated.details).toEqual(["Step1"]);
    expect(getDb().events.getById(id).title).toBe("Updated Title");
  });

  test("update with string details splits by newline", () => {
    const events = getDb().events.getAll();
    const id = events[0].id;
    const updated = getDb().events.update(id, {
      details: "A\nB\n\nC",
    });
    expect(updated.details).toEqual(["A", "B", "C"]);
  });

  test("update returns null for non-existent id", () => {
    getDb().events.getAll();
    expect(getDb().events.update("no-id", { title: "x" })).toBeNull();
  });

  test("delete removes an event and returns true", () => {
    const events = getDb().events.getAll();
    const id = events[0].id;
    expect(getDb().events.delete(id)).toBe(true);
    expect(getDb().events.getAll().find((e) => e.id === id)).toBeUndefined();
  });

  test("delete returns false for non-existent id", () => {
    getDb().events.getAll();
    expect(getDb().events.delete("no-id")).toBe(false);
  });

  test("saveAll persists the list", () => {
    expect(getDb().events.saveAll([{ id: "x" }])).toBe(true);
    expect(JSON.parse(localStorage.getItem("tgci_events"))).toEqual([
      { id: "x" },
    ]);
  });
});

// ===========================================================================
// db.prayers CRUD
// ===========================================================================
describe("db.prayers", () => {
  test("getAll returns default prayers on fresh DB", () => {
    const prayers = getDb().prayers.getAll();
    expect(prayers.length).toBe(getDefaultPrayers().length);
  });

  test("add creates a non-anonymous prayer", () => {
    getDb().prayers.getAll();
    const p = getDb().prayers.add({
      name: "John",
      email: "john@test.com",
      phone: "123",
      category: "Healing",
      description: "Please pray",
      isAnonymous: false,
    });
    expect(p.id).toMatch(/^pry-/);
    expect(p.name).toBe("John");
    expect(p.email).toBe("john@test.com");
    expect(p.status).toBe("Pending");
    expect(p.isAnonymous).toBe(false);
  });

  test("add creates an anonymous prayer with blanked fields", () => {
    getDb().prayers.getAll();
    const p = getDb().prayers.add({
      name: "Hidden Name",
      email: "hidden@test.com",
      phone: "999",
      isAnonymous: true,
    });
    expect(p.name).toBe("Anonymous");
    expect(p.email).toBe("");
    expect(p.phone).toBe("");
    expect(p.isAnonymous).toBe(true);
  });

  test("add uses defaults for missing fields", () => {
    getDb().prayers.getAll();
    const p = getDb().prayers.add({});
    expect(p.name).toBe("Anonymous");
    expect(p.category).toBe("General");
    expect(p.description).toBe("");
  });

  test("updateStatus changes prayer status", () => {
    const prayers = getDb().prayers.getAll();
    const id = prayers[0].id;
    const updated = getDb().prayers.updateStatus(id, "Prayed For");
    expect(updated.status).toBe("Prayed For");
  });

  test("updateStatus returns null for non-existent id", () => {
    getDb().prayers.getAll();
    expect(getDb().prayers.updateStatus("no-id", "Done")).toBeNull();
  });

  test("delete removes a prayer", () => {
    const prayers = getDb().prayers.getAll();
    const id = prayers[0].id;
    expect(getDb().prayers.delete(id)).toBe(true);
    expect(getDb().prayers.getAll().length).toBe(prayers.length - 1);
  });

  test("delete returns false for non-existent id", () => {
    getDb().prayers.getAll();
    expect(getDb().prayers.delete("no-id")).toBe(false);
  });

  test("saveAll persists the list", () => {
    expect(getDb().prayers.saveAll([{ id: "p1" }])).toBe(true);
    expect(JSON.parse(localStorage.getItem("tgci_prayers"))).toEqual([
      { id: "p1" },
    ]);
  });
});

// ===========================================================================
// db.inquiries CRUD
// ===========================================================================
describe("db.inquiries", () => {
  test("getAll returns default inquiries on fresh DB", () => {
    const inq = getDb().inquiries.getAll();
    expect(inq.length).toBe(getDefaultInquiries().length);
  });

  test("add creates a new inquiry with defaults", () => {
    getDb().inquiries.getAll();
    const i = getDb().inquiries.add({
      name: "Jane",
      email: "jane@test.com",
      message: "Hello",
    });
    expect(i.id).toMatch(/^inq-/);
    expect(i.name).toBe("Jane");
    expect(i.reason).toBe("General Inquiry");
    expect(i.subject).toBe("No Subject");
    expect(i.read).toBe(false);
  });

  test("add uses provided reason and subject", () => {
    getDb().inquiries.getAll();
    const i = getDb().inquiries.add({
      reason: "Volunteer",
      subject: "I want to help",
    });
    expect(i.reason).toBe("Volunteer");
    expect(i.subject).toBe("I want to help");
  });

  test("add uses defaults for completely empty input", () => {
    getDb().inquiries.getAll();
    const i = getDb().inquiries.add({});
    expect(i.name).toBe("");
    expect(i.email).toBe("");
    expect(i.message).toBe("");
  });

  test("markAsRead toggles read status", () => {
    const inqs = getDb().inquiries.getAll();
    const id = inqs[0].id;
    const updated = getDb().inquiries.markAsRead(id, true);
    expect(updated.read).toBe(true);
    const toggled = getDb().inquiries.markAsRead(id, false);
    expect(toggled.read).toBe(false);
  });

  test("markAsRead defaults to true", () => {
    const inqs = getDb().inquiries.getAll();
    const id = inqs[0].id;
    const updated = getDb().inquiries.markAsRead(id);
    expect(updated.read).toBe(true);
  });

  test("markAsRead returns null for non-existent id", () => {
    getDb().inquiries.getAll();
    expect(getDb().inquiries.markAsRead("no-id")).toBeNull();
  });

  test("delete removes an inquiry", () => {
    const inqs = getDb().inquiries.getAll();
    const id = inqs[0].id;
    expect(getDb().inquiries.delete(id)).toBe(true);
    expect(getDb().inquiries.getAll().length).toBe(inqs.length - 1);
  });

  test("delete returns false for non-existent id", () => {
    getDb().inquiries.getAll();
    expect(getDb().inquiries.delete("no-id")).toBe(false);
  });

  test("saveAll persists the list", () => {
    expect(getDb().inquiries.saveAll([{ id: "i1" }])).toBe(true);
    expect(JSON.parse(localStorage.getItem("tgci_inquiries"))).toEqual([
      { id: "i1" },
    ]);
  });
});

// ===========================================================================
// db.branches CRUD
// ===========================================================================
describe("db.branches", () => {
  test("getAll returns default branches on fresh DB", () => {
    const branches = getDb().branches.getAll();
    expect(branches.length).toBe(getDefaultBranches().length);
  });

  test("getById returns correct branch", () => {
    const branches = getDb().branches.getAll();
    const target = branches[0];
    expect(getDb().branches.getById(target.id)).toEqual(target);
  });

  test("getById returns undefined for non-existent id", () => {
    getDb().branches.getAll();
    expect(getDb().branches.getById("no-id")).toBeUndefined();
  });

  test("update modifies branch fields and recalculates membersCount", () => {
    const branches = getDb().branches.getAll();
    const id = branches[0].id;
    const newMembers = [
      { name: "A", position: "Pastor", category: "senior" },
      { name: "B", position: "Youth", category: "youth" },
    ];
    const updated = getDb().branches.update(id, {
      description: "Updated desc",
      members: newMembers,
    });
    expect(updated.description).toBe("Updated desc");
    expect(updated.membersCount).toBe("2 Members");
  });

  test("update without members recalculates membersCount from existing members", () => {
    const branches = getDb().branches.getAll();
    const id = branches[0].id;
    const original = getDb().branches.getById(id);
    const updated = getDb().branches.update(id, { description: "New" });
    expect(updated.membersCount).toBe(original.members.length + " Members");
  });

  test("update returns null for non-existent id", () => {
    getDb().branches.getAll();
    expect(getDb().branches.update("no-id", {})).toBeNull();
  });

  test("addMember appends a member and updates count", () => {
    const branches = getDb().branches.getAll();
    const id = branches[0].id;
    const originalLen = branches[0].members.length;
    const updated = getDb().branches.addMember(id, {
      name: "New Person",
      position: "Usher",
      category: "youth",
    });
    expect(updated.members.length).toBe(originalLen + 1);
    expect(updated.members[updated.members.length - 1].name).toBe(
      "New Person"
    );
    expect(updated.membersCount).toBe(updated.members.length + " Members");
  });

  test("addMember uses defaults for missing fields", () => {
    const branches = getDb().branches.getAll();
    const id = branches[0].id;
    const updated = getDb().branches.addMember(id, {});
    const lastMember = updated.members[updated.members.length - 1];
    expect(lastMember.name).toBe("New Member");
    expect(lastMember.position).toBe("Member");
    expect(lastMember.category).toBe("youth");
  });

  test("addMember initializes members array if missing", () => {
    getDb().branches.getAll();
    // Manually set a branch without members
    const list = JSON.parse(localStorage.getItem("tgci_branches"));
    delete list[0].members;
    localStorage.setItem("tgci_branches", JSON.stringify(list));
    const updated = getDb().branches.addMember(list[0].id, {
      name: "First",
    });
    expect(updated.members).toHaveLength(1);
  });

  test("addMember returns null for non-existent branch", () => {
    getDb().branches.getAll();
    expect(getDb().branches.addMember("no-id", { name: "X" })).toBeNull();
  });

  test("deleteMember removes a member by name", () => {
    const branches = getDb().branches.getAll();
    const id = branches[0].id;
    const memberName = branches[0].members[0].name;
    const originalLen = branches[0].members.length;
    const updated = getDb().branches.deleteMember(id, memberName);
    expect(updated.members.length).toBe(originalLen - 1);
    expect(updated.members.find((m) => m.name === memberName)).toBeUndefined();
    expect(updated.membersCount).toBe(updated.members.length + " Members");
  });

  test("deleteMember returns null for non-existent member name", () => {
    const branches = getDb().branches.getAll();
    const id = branches[0].id;
    expect(getDb().branches.deleteMember(id, "Nobody")).toBeNull();
  });

  test("deleteMember returns null for non-existent branch", () => {
    getDb().branches.getAll();
    expect(getDb().branches.deleteMember("no-id", "X")).toBeNull();
  });

  test("saveAll persists the list", () => {
    expect(getDb().branches.saveAll([{ id: "b1" }])).toBe(true);
    expect(JSON.parse(localStorage.getItem("tgci_branches"))).toEqual([
      { id: "b1" },
    ]);
  });
});

// ===========================================================================
// db.auth
// ===========================================================================
describe("db.auth", () => {
  test("verifyPassword succeeds with default password", () => {
    expect(getDb().auth.verifyPassword("admin123")).toBe(true);
    expect(sessionStorage.getItem("tgci_admin_logged")).toBe("true");
  });

  test("verifyPassword fails with wrong password", () => {
    expect(getDb().auth.verifyPassword("wrong")).toBe(false);
  });

  test("isLoggedIn returns false when not logged in", () => {
    expect(getDb().auth.isLoggedIn()).toBe(false);
  });

  test("isLoggedIn returns true after successful login", () => {
    getDb().auth.verifyPassword("admin123");
    expect(getDb().auth.isLoggedIn()).toBe(true);
  });

  test("logout clears session", () => {
    getDb().auth.verifyPassword("admin123");
    expect(getDb().auth.logout()).toBe(true);
    expect(getDb().auth.isLoggedIn()).toBe(false);
  });

  test("changePassword updates stored password", () => {
    getDb().init();
    expect(getDb().auth.changePassword("newpass")).toBe(true);
    expect(getDb().auth.verifyPassword("newpass")).toBe(true);
    expect(getDb().auth.verifyPassword("admin123")).toBe(false);
  });

  test("changePassword rejects short passwords", () => {
    getDb().init();
    expect(getDb().auth.changePassword("ab")).toBe(false);
  });

  test("changePassword rejects empty/null", () => {
    getDb().init();
    expect(getDb().auth.changePassword("")).toBe(false);
    expect(getDb().auth.changePassword(null)).toBe(false);
  });

  test("changePassword trims whitespace", () => {
    getDb().init();
    expect(getDb().auth.changePassword("  newpass  ")).toBe(true);
    expect(getDb().auth.verifyPassword("newpass")).toBe(true);
  });
});

// ===========================================================================
// db.backup
// ===========================================================================
describe("db.backup", () => {
  test("exportJSON returns valid JSON with all collections", () => {
    getDb().init();
    const json = getDb().backup.exportJSON();
    const data = JSON.parse(json);
    expect(data).toHaveProperty("tgci_events");
    expect(data).toHaveProperty("tgci_prayers");
    expect(data).toHaveProperty("tgci_inquiries");
    expect(data).toHaveProperty("tgci_branches");
    expect(data).toHaveProperty("tgci_password");
    expect(data.tgci_events.length).toBe(getDefaultEvents().length);
  });

  test("importJSON restores data from valid backup", () => {
    getDb().init();
    const backup = getDb().backup.exportJSON();
    localStorage.clear();
    expect(getDb().backup.importJSON(backup)).toBe(true);
    expect(localStorage.getItem("tgci_initialized")).toBe("true");
    expect(JSON.parse(localStorage.getItem("tgci_events")).length).toBe(
      getDefaultEvents().length
    );
  });

  test("importJSON restores password", () => {
    getDb().init();
    getDb().auth.changePassword("secret");
    const backup = getDb().backup.exportJSON();
    localStorage.clear();
    getDb().backup.importJSON(backup);
    expect(localStorage.getItem("tgci_password")).toBe("secret");
  });

  test("importJSON returns false for incomplete data", () => {
    expect(getDb().backup.importJSON(JSON.stringify({ tgci_events: [] }))).toBe(
      false
    );
  });

  test("importJSON returns false for invalid JSON", () => {
    expect(getDb().backup.importJSON("not json")).toBe(false);
  });

  test("importJSON handles backup without branches gracefully", () => {
    const minimalBackup = JSON.stringify({
      tgci_events: [{ id: "e1" }],
      tgci_prayers: [{ id: "p1" }],
      tgci_inquiries: [{ id: "i1" }],
    });
    expect(getDb().backup.importJSON(minimalBackup)).toBe(true);
    // branches key should not be set since it wasn't in the backup
    expect(JSON.parse(localStorage.getItem("tgci_events"))).toEqual([
      { id: "e1" },
    ]);
  });
});
