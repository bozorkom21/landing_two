export function AccessPlaceholder() {
  // TODO: inferred from build — #unlock and an input were found. Authentication,
  // purchase validation and original server contracts are unverified.
  // Fail closed: do not collect credentials or simulate successful access.
  return (
    <div className="card gatebox">
      <p>Access integration is not configured. Protected material is not included in this development preview.</p>
      <label htmlFor="access-link">Access link</label>
      <input id="access-link" disabled placeholder="Unavailable until verified" />
      <button className="btn primary" disabled>Access unavailable</button>
    </div>
  );
}
