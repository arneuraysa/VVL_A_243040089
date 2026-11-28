export function createMemoryPorts({ seats = 1, saveFails = false } = {}) {
  let availableSeats = seats;
  let nextEnrollmentId = 1;
  let nextTokenId = 1;

  const records = new Map();
  const claims = new Map();
  const enrollments = [];

  const calls = {
    find: 0,
    reserve: 0,
    complete: 0,
    abort: 0,
    tryReserve: 0,
    save: 0,
    release: 0
  };

  const recordKey = (scope, key) => `${scope}|||${key}`;

  const idempotency = {
    async find(scope, key) {
      calls.find++;
      return records.get(recordKey(scope, key)) ?? null;
    },

    async reserve(scope, key, fingerprint) {
      calls.reserve++;
      const storageKey = recordKey(scope, key);

      if (records.has(storageKey) || claims.has(storageKey)) {
        return { conflict: true };
      }

      const token = `token-${nextTokenId++}`;
      claims.set(storageKey, { token, fingerprint });
      return { token };
    },

    async complete(token, result) {
      calls.complete++;
      for (const [storageKey, claim] of claims.entries()) {
        if (claim.token === token) {
          records.set(storageKey, {
            fingerprint: claim.fingerprint,
            result: structuredClone(result)
          });
          claims.delete(storageKey);
          return;
        }
      }
      throw new Error("Token klaim tidak ditemukan");
    },

    async abort(token) {
      calls.abort++;
      for (const [storageKey, claim] of claims.entries()) {
        if (claim.token === token) {
          claims.delete(storageKey);
          return;
        }
      }
    }
  };

  const seat = {
    async tryReserve(classId) {
      calls.tryReserve++;
      if (availableSeats < 1) return { full: true, classId };
      availableSeats--;
      return { reservationId: `reservation-${calls.tryReserve}`, classId };
    },

    async release(reservation) {
      calls.release++;
      if (reservation) availableSeats++;
    }
  };

  const enrollment = {
    async save(record) {
      calls.save++;
      if (saveFails) throw new Error("Simulasi kegagalan penyimpanan");
      const saved = { ...record, id: `ENR${String(nextEnrollmentId++).padStart(3, "0")}` };
      enrollments.push(saved);
      return saved;
    }
  };

  return {
    ports: { idempotency, seat, enrollment },
    state: {
      get availableSeats() { return availableSeats; },
      get enrollments() { return structuredClone(enrollments); },
      get savedResults() { return structuredClone([...records.entries()]); },
      get pendingClaims() { return claims.size; },
      get calls() { return { ...calls }; },
      setSaveFails(value) { saveFails = value; },
      setAvailableSeats(value) { availableSeats = value; }
    }
  };
}
