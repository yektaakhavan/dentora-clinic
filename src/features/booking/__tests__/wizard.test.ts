import { describe, expect, it } from "vitest";

import { filterDoctors, getDoctors, getDoctorsForService } from "@/lib/catalog";
import { swapLocaleInPath } from "@/lib/i18n/config";

import { buildIcs } from "../calendar-export";
import { ANY_DOCTOR, createInitialState, maxReachableStep, requestedDoctorId, wizardReducer } from "../wizard";

const slot = { startAt: "2026-11-02T05:30:00.000Z", endAt: "2026-11-02T06:00:00.000Z", time: "09:00", doctorIds: ["leila-karimi"] };

describe("booking wizard reducer", () => {
  it("advances through the steps", () => {
    let s = createInitialState();
    s = wizardReducer(s, { type: "selectService", serviceId: "general" });
    s = wizardReducer(s, { type: "selectDoctor", doctor: "leila-karimi" });
    s = wizardReducer(s, { type: "selectDate", date: "2026-11-02" });
    s = wizardReducer(s, { type: "selectSlot", slot });
    expect(s.step).toBe(4);
    s = wizardReducer(s, { type: "confirmPatient", patient: { name: "A B", phone: "09120000000", email: "", notes: "" } });
    expect(s.step).toBe(5);
    expect(maxReachableStep(s)).toBe(5);
  });

  it("refuses a doctor who does not offer the service", () => {
    const s = wizardReducer(createInitialState({ service: "orthodontics" }), { type: "selectDoctor", doctor: "daniel-okafor" });
    expect(s.doctor).toBeNull();
  });

  it("clears dependent choices when the service changes", () => {
    let s = createInitialState({ service: "general", doctor: "leila-karimi", date: "2026-11-02" });
    s = wizardReducer(s, { type: "selectSlot", slot });
    s = wizardReducer(s, { type: "selectService", serviceId: "orthodontics" });
    expect(s.doctor).toBeNull(); // Leila doesn't do orthodontics
    expect(s.date).toBeNull();
    expect(s.slot).toBeNull();
  });

  it("keeps patient details when going back", () => {
    let s = createInitialState({ service: "general", doctor: ANY_DOCTOR, date: "2026-11-02" });
    s = wizardReducer(s, { type: "selectSlot", slot });
    s = wizardReducer(s, { type: "updatePatient", patient: { name: "Kept", phone: "", email: "", notes: "" } });
    s = wizardReducer(s, { type: "back" });
    expect(s.patient.name).toBe("Kept");
    expect(requestedDoctorId(s)).toBeNull();
  });

  it("does not jump to unreachable steps and returns to time after a lost slot", () => {
    let s = createInitialState({ service: "general" });
    expect(wizardReducer(s, { type: "goTo", step: 5 }).step).toBe(s.step);
    s = createInitialState({ service: "general", doctor: "leila-karimi", date: "2026-11-02" });
    s = wizardReducer(wizardReducer(s, { type: "selectSlot", slot }), { type: "slotLost" });
    expect(s.step).toBe(3);
    expect(s.slot).toBeNull();
  });
});

describe("doctor filtering", () => {
  const all = getDoctors();
  it("searches names in both languages and ignores the title", () => {
    expect(filterDoctors(all, { q: "karimi" }, "en").map((d) => d.id)).toEqual(["leila-karimi"]);
    expect(filterDoctors(all, { q: "دکتر کریمی" }, "fa").map((d) => d.id)).toEqual(["leila-karimi"]);
  });
  it("filters by specialty and service", () => {
    expect(filterDoctors(all, { specialty: "pediatric" }, "en").map((d) => d.id)).toEqual(["hannah-weiss"]);
    expect(filterDoctors(all, { service: "implants" }, "en").map((d) => d.id).sort()).toEqual(["daniel-okafor", "marco-bianchi"]);
  });
  it("sorts by experience", () => {
    expect(filterDoctors(all, { sort: "experience" }, "en")[0]?.id).toBe("daniel-okafor");
  });
  it("only lists doctors who offer a service", () => {
    expect(getDoctorsForService("root-canal").map((d) => d.id)).toEqual(["arash-tehrani"]);
  });
});

describe("misc", () => {
  it("swaps the locale while keeping the page and query", () => {
    expect(swapLocaleInPath("/en/doctors/leila-karimi?x=1", "fa")).toBe("/fa/doctors/leila-karimi?x=1");
    expect(swapLocaleInPath("/fa", "en")).toBe("/en");
  });
  it("builds an ICS file without personal data", () => {
    const ics = buildIcs({ reference: "DNT-7KQ2-M9XP", title: "Check-up", description: "d", location: "l", startAt: slot.startAt, endAt: slot.endAt });
    expect(ics).toContain("DTSTART:20261102T053000Z");
    expect(ics).toContain("UID:DNT-7KQ2-M9XP@dentora.example");
  });
});
