import test from "node:test";
import assert from "node:assert/strict";
import { submitEnrollment } from "../src/submitEnrollment.js";
import { createMemoryPorts } from "../src/memoryDoubles.js";

const baseRequest = () => ({
  studentId: "MHS001",
  classId: "KLS001",
  term: "2026-GANJIL",
  idempotencyKey: "abcdefghijklmnop"
});

test("UT01 - key baru dan kursi tersedia menghasilkan satu enrollment", async () => {
  const { ports, state } = createMemoryPorts({ seats: 2 });
  const result = await submitEnrollment(baseRequest(), ports);

  assert.equal(result.code, "OK");
  assert.equal(result.enrollmentId, "ENR001");
  assert.equal(state.enrollments.length, 1);
  assert.equal(state.availableSeats, 1);
  assert.equal(state.savedResults.length, 1);
});

test("UT02 - replay payload sama mengembalikan hasil pertama tanpa efek tambahan", async () => {
  const { ports, state } = createMemoryPorts({ seats: 2 });
  const first = await submitEnrollment(baseRequest(), ports);
  const second = await submitEnrollment(baseRequest(), ports);

  assert.deepEqual(second, first);
  assert.equal(state.enrollments.length, 1);
  assert.equal(state.availableSeats, 1);
  assert.equal(state.calls.save, 1);
  assert.equal(state.calls.tryReserve, 1);
  assert.equal(state.calls.complete, 1);
});

test("UT03 - key sama dengan classId berbeda menghasilkan conflict", async () => {
  const { ports, state } = createMemoryPorts({ seats: 3 });
  const first = await submitEnrollment(baseRequest(), ports);
  const changed = await submitEnrollment(
    { ...baseRequest(), classId: "KLS999" },
    ports
  );

  assert.equal(first.code, "OK");
  assert.deepEqual(changed, { code: "IDEMPOTENCY_CONFLICT" });
  assert.equal(state.enrollments.length, 1);
  assert.equal(state.availableSeats, 2);
  assert.equal(state.calls.save, 1);
});

test("UT04 - kelas penuh tidak membuat enrollment dan tidak mengurangi kursi", async () => {
  const { ports, state } = createMemoryPorts({ seats: 0 });
  const result = await submitEnrollment(baseRequest(), ports);

  assert.deepEqual(result, { code: "CLASS_FULL" });
  assert.equal(state.enrollments.length, 0);
  assert.equal(state.availableSeats, 0);
  assert.equal(state.calls.save, 0);
  assert.equal(state.pendingClaims, 0);
});

test("UT05 - save gagal melepas kursi sekali dan membersihkan klaim", async () => {
  const { ports, state } = createMemoryPorts({ seats: 1, saveFails: true });
  const result = await submitEnrollment(baseRequest(), ports);

  assert.deepEqual(result, { code: "SAVE_FAILED" });
  assert.equal(state.availableSeats, 1);
  assert.equal(state.calls.release, 1);
  assert.equal(state.pendingClaims, 0);
  assert.equal(state.enrollments.length, 0);
});

test("UT06 - retry setelah save gagal dapat berhasil", async () => {
  const { ports, state } = createMemoryPorts({ seats: 1, saveFails: true });
  const failed = await submitEnrollment(baseRequest(), ports);
  state.setSaveFails(false);
  const retried = await submitEnrollment(baseRequest(), ports);

  assert.equal(failed.code, "SAVE_FAILED");
  assert.equal(retried.code, "OK");
  assert.equal(state.enrollments.length, 1);
  assert.equal(state.availableSeats, 0);
  assert.equal(state.calls.release, 1);
});

test("UT07 - key 15 karakter ditolak sebelum port dipanggil", async () => {
  const { ports, state } = createMemoryPorts({ seats: 1 });
  const result = await submitEnrollment(
    { ...baseRequest(), idempotencyKey: "123456789012345" },
    ports
  );

  assert.deepEqual(result, { code: "INVALID_KEY" });
  assert.equal(state.calls.find, 0);
  assert.equal(state.calls.reserve, 0);
  assert.equal(state.calls.tryReserve, 0);
});

test("UT08 - key 16 karakter diterima", async () => {
  const { ports, state } = createMemoryPorts({ seats: 1 });
  const result = await submitEnrollment(
    { ...baseRequest(), idempotencyKey: "1234567890123456" },
    ports
  );

  assert.equal(result.code, "OK");
  assert.equal(state.enrollments.length, 1);
});

test("UT09 - key 64 karakter diterima", async () => {
  const { ports, state } = createMemoryPorts({ seats: 1 });
  const result = await submitEnrollment(
    { ...baseRequest(), idempotencyKey: "a".repeat(64) },
    ports
  );

  assert.equal(result.code, "OK");
  assert.equal(state.enrollments.length, 1);
});

test("UT10 - key 65 karakter ditolak tanpa mutasi", async () => {
  const { ports, state } = createMemoryPorts({ seats: 1 });
  const result = await submitEnrollment(
    { ...baseRequest(), idempotencyKey: "a".repeat(65) },
    ports
  );

  assert.deepEqual(result, { code: "INVALID_KEY" });
  assert.equal(state.calls.find, 0);
  assert.equal(state.calls.tryReserve, 0);
  assert.equal(state.enrollments.length, 0);
  assert.equal(state.availableSeats, 1);
});

test("UT11 - key sama pada mahasiswa atau term berbeda memiliki scope terpisah", async () => {
  const { ports, state } = createMemoryPorts({ seats: 3 });
  const first = await submitEnrollment(baseRequest(), ports);
  const otherStudent = await submitEnrollment(
    { ...baseRequest(), studentId: "MHS002" },
    ports
  );
  const otherTerm = await submitEnrollment(
    { ...baseRequest(), term: "2027-GENAP" },
    ports
  );

  assert.equal(first.code, "OK");
  assert.equal(otherStudent.code, "OK");
  assert.equal(otherTerm.code, "OK");
  assert.equal(state.enrollments.length, 3);
  assert.equal(state.availableSeats, 0);
});

test("UT12 - replay tetap sukses walau kursi sekarang penuh", async () => {
  const { ports, state } = createMemoryPorts({ seats: 1 });
  const first = await submitEnrollment(baseRequest(), ports);
  state.setAvailableSeats(0);
  const replay = await submitEnrollment(baseRequest(), ports);

  assert.deepEqual(replay, first);
  assert.equal(state.calls.tryReserve, 1);
  assert.equal(state.enrollments.length, 1);
  assert.equal(state.availableSeats, 0);
});

test("Tambahan - perubahan urutan properti objek tidak mengubah fingerprint", async () => {
  const { ports, state } = createMemoryPorts({ seats: 2 });
  const request = baseRequest();
  const first = await submitEnrollment(request, ports);
  const reordered = {
    term: request.term,
    idempotencyKey: request.idempotencyKey,
    classId: request.classId,
    studentId: request.studentId
  };
  const replay = await submitEnrollment(reordered, ports);

  assert.deepEqual(replay, first);
  assert.equal(state.enrollments.length, 1);
});
