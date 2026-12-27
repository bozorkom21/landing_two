export function RecoveryNotice() {
  return (
    <main className="recovery-shell">
      <section className="recovery-panel" aria-labelledby="recovery-title">
        <small>RECOVERY WORKSPACE</small>
        <h1 id="recovery-title">Production source required</h1>
        <p>The original build has not been retrieved. This is a temporary development page, not a reconstruction of the original website.</p>
        <p>Import the authorized production files and inspect the source-map inventory before replacing this component.</p>
      </section>
    </main>
  );
}
