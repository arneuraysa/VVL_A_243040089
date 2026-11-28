function fingerprintOf({ studentId, classId, term }) {
  // Array memberi representasi deterministik; urutan properti objek tidak berpengaruh.
  return JSON.stringify([studentId, classId, term]);
}

export async function submitEnrollment(
  { studentId, classId, term, idempotencyKey },
  ports
) {
  if (
    typeof idempotencyKey !== "string" ||
    idempotencyKey.length < 16 ||
    idempotencyKey.length > 64
  ) {
    return { code: "INVALID_KEY" };
  }

  const scope = `${studentId}::${term}`;
  const fingerprint = fingerprintOf({ studentId, classId, term });

  const previous = await ports.idempotency.find(scope, idempotencyKey);

  if (previous) {
    if (previous.fingerprint !== fingerprint) {
      return { code: "IDEMPOTENCY_CONFLICT" };
    }
    return previous.result;
  }

  const claim = await ports.idempotency.reserve(
    scope,
    idempotencyKey,
    fingerprint
  );

  if (!claim || claim.conflict || !claim.token) {
    return { code: "IDEMPOTENCY_CONFLICT" };
  }

  const reservation = await ports.seat.tryReserve(classId);

  if (!reservation || reservation.full) {
    await ports.idempotency.abort(claim.token);
    return { code: "CLASS_FULL" };
  }

  try {
    const enrollment = await ports.enrollment.save({
      studentId,
      classId,
      term
    });

    const result = {
      code: "OK",
      enrollmentId: enrollment.id
    };

    await ports.idempotency.complete(claim.token, result);
    return result;
  } catch {
    await ports.seat.release(reservation);
    await ports.idempotency.abort(claim.token);
    return { code: "SAVE_FAILED" };
  }
}
