import { sections } from "../data/catalog";
export function PublicHeader() {
  return <header className="bar">
    <a className="brand" href="#top"><span className="recovery-brand-icon" aria-hidden="true">✳</span><span>UGC Studio</span></a>
    <nav aria-label="Main navigation">{sections.filter(([id])=>id!=="unlock").map(([id,label])=><a href={"#"+id} key={id}>{label}</a>)}</nav>
    <a className="btn small" href="#unlock">Access</a>
  </header>;
}
export function PublicFooter() {
  return <footer><div><h2>UGC Studio</h2><p>Development reconstruction. Media and course materials are not included.</p></div><a href="#top" className="btn lite">Back to top ↑</a></footer>;
}
