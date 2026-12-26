// Public data only. Keep nulls until the owner verifies each connection detail.
// The page never pings a host and cannot claim live status.
globalThis.lowTideServerStatus = Object.freeze({
  availability: 'unknown',
  checkedAt: null,
  address: null,
  edition: null,
  version: null,
});
