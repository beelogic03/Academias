import assert from "node:assert/strict";
import test from "node:test";
import { findSlots, initialDemo, money, seatsLeft, validateEnrollment, type EnrollmentDraft } from "../src/lib/demo.ts";

const date = new Date(2027, 0, 1);
const base: EnrollmentDraft = {
  studentId: "mateo",
  siteId: "guapiles",
  courseId: "infantil",
  planId: "dos",
  slotIds: ["guapiles-infantil-1", "guapiles-infantil-2"],
};

test("two different sessions the same day fit in a two-class package", () => {
  assert.equal(validateEnrollment(base, initialDemo, date), null);
});

test("a profile outside the course age range cannot continue", () => {
  assert.match(validateEnrollment({ ...base, studentId: "valeria" }, initialDemo, date)!, /edad/);
});

test("the unpriced plan and incomplete slot selections cannot be submitted", () => {
  assert.match(validateEnrollment({ ...base, planId: "tres" }, initialDemo, date)!, /por confirmar/);
  assert.match(validateEnrollment({ ...base, slotIds: base.slotIds.slice(0, 1) }, initialDemo, date)!, /dos horarios/);
});

test("the same slot cannot be reserved twice by one student", () => {
  assert.match(validateEnrollment({ ...base, studentId: "andrea" }, initialDemo, date)!, /ya está matriculado/);
  assert.match(validateEnrollment({ ...base, slotIds: [base.slotIds[1], base.slotIds[1]] }, initialDemo, date)!, /superponen/);
});

test("sessions from other sites or without seats are rejected", () => {
  assert.match(validateEnrollment({ ...base, slotIds: [base.slotIds[0], "siquirres-infantil-2"] }, initialDemo, date)!, /no corresponde/);
  assert.match(validateEnrollment({ ...base, slotIds: [base.slotIds[0], "guapiles-infantil-4"] }, initialDemo, date)!, /sin cupo/);
});

test("demo seats reflect enrolled students and the amount is localized", () => {
  const [first] = findSlots("guapiles", "infantil");
  assert.equal(seatsLeft(first, initialDemo.enrollments), 4);
  assert.equal(money(21000), "₡21.000");
});
