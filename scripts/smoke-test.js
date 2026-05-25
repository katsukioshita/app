const baseUrl = process.env.BASE_URL || "http://127.0.0.1:4173";

async function request(path, options = {}) {
  const response = await fetch(`${baseUrl}${path}`, {
    headers: {
      "content-type": "application/json",
      ...(options.headers || {})
    },
    ...options,
    body: options.body ? JSON.stringify(options.body) : undefined
  });
  const data = await response.json().catch(() => ({}));
  if (!response.ok) {
    throw new Error(`${response.status} ${data.error || response.statusText}`);
  }
  return data;
}

function assert(condition, message) {
  if (!condition) throw new Error(message);
}

const created = await request("/api/boards", {
  method: "POST",
  body: {
    boardType: "restaurant",
    title: "Dinner smoke test",
    destination: "Shibuya",
    travelDate: "Friday 19:00",
    ownerNickname: "Organizer",
    participantNote: "4 people, station area"
  }
});

assert(created.adminToken, "Admin token was not returned");
assert(created.shareToken, "Share token was not returned");
assert(created.boardType === "restaurant", "Board type was not persisted");

const withCandidate = await request(`/api/boards/${created.adminToken}/candidates`, {
  method: "POST",
  body: {
    name: "Smoke Test Restaurant A",
    url: "https://example.com/restaurant-a",
    priceMemo: "JPY 5,000 per person",
    locationMemo: "5 min walk from station",
    mealBathMemo: "Bistro, relaxed mood"
  }
});

const candidateId = withCandidate.candidates[0]?.id;
assert(candidateId, "Candidate was not created");

const withUnsafeCandidate = await request(`/api/boards/${created.adminToken}/candidates`, {
  method: "POST",
  body: {
    name: "Unsafe Link Candidate",
    url: "javascript:alert(1)",
    imageUrl: "javascript:alert(1)"
  }
});

const unsafeCandidate = withUnsafeCandidate.candidates.find(
  (candidate) => candidate.name === "Unsafe Link Candidate"
);
assert(unsafeCandidate, "Unsafe URL candidate was not created for validation");
assert(unsafeCandidate.url === "", "Unsafe candidate URL was not stripped");
assert(unsafeCandidate.imageUrl === "", "Unsafe image URL was not stripped");

const participant = await request(`/api/boards/${created.shareToken}/participants`, {
  method: "POST",
  body: { nickname: "Friend A" }
});

assert(participant.participantToken, "Participant token was not returned");

await Promise.all([
  request(`/api/boards/${created.shareToken}/votes`, {
    method: "POST",
    body: {
      participantToken: participant.participantToken,
      candidateId
    }
  }),
  request(`/api/boards/${created.shareToken}/comments`, {
    method: "POST",
    body: {
      participantToken: participant.participantToken,
      candidateId,
      body: "Looks good for the hot spring."
    }
  })
]);

const afterParallel = await request(`/api/boards/${created.adminToken}`);

assert(afterParallel.candidates.length === 2, "Unexpected candidate count");
assert(afterParallel.participants.length === 1, "Unexpected participant count");
assert(afterParallel.votes.length === 1, "Parallel vote was not persisted");
assert(afterParallel.comments.length === 1, "Parallel comment was not persisted");

const decided = await request(`/api/boards/${created.adminToken}/decide`, {
  method: "POST",
  body: { candidateId }
});

assert(decided.status === "decided", "Board was not marked as decided");
assert(decided.decidedCandidateId === candidateId, "Decided candidate was not persisted");

console.log(
  JSON.stringify(
    {
      ok: true,
      boardId: created.id,
      adminUrl: `${baseUrl}/admin/${created.adminToken}`,
      shareUrl: `${baseUrl}/b/${created.shareToken}`,
      candidates: afterParallel.candidates.length,
      participants: afterParallel.participants.length,
      votes: afterParallel.votes.length,
      comments: afterParallel.comments.length,
      status: decided.status
    },
    null,
    2
  )
);
