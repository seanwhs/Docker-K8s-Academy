import "fake-indexeddb/auto";

declare const beforeEach: (fn: () => void) => void;

// Deterministic localStorage between tests
beforeEach(() => {
  localStorage.clear();
});

// jsdom lacks URL.createObjectURL; the library page and downloads need it
if (typeof URL.createObjectURL === "undefined") {
  let counter = 0;
  const factory = (): string => `blob:mock-${++counter}`;
  URL.createObjectURL = factory as unknown as typeof URL.createObjectURL;
}
if (typeof URL.revokeObjectURL === "undefined") {
  URL.revokeObjectURL = () => undefined;
}
