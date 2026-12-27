import type { CSSProperties } from "react";
export function Costs(){
  return <section id="cost" className="band"><div className="wrap two"><div><h2>Production costs</h2><p className="lead">Original prices and calculations were not verified for reproduction.</p><p className="note">This preview does not offer purchases.</p></div><div id="prices" className="prices">{["Tools","Media","Total"].map((label,i)=><div className="price" style={{"--i":i} as CSSProperties} key={label}><span>{label}</span><b>—</b><small>Not verified</small></div>)}</div></div></section>
}
export function Access(){
  return <section id="unlock" className="band"><div className="wrap lime access-banner"><h2>Access is not configured</h2><p>Original purchase validation, licensed content and credentials are not part of this reconstruction.</p></div><div className="gatebox"><ol className="gate"><li><span className="n">1</span><div><h3>Authorization</h3><p>Verified backend integration required.</p></div><button className="btn" disabled>Unavailable</button></li><li><span className="n">2</span><div><h3>Original materials</h3><p>Not included in the preview.</p></div><button className="btn" disabled>Unavailable</button></li><li><span className="n">3</span><div><h3>Access link</h3><p>No credentials are collected.</p></div><button className="btn" disabled>Unavailable</button></li></ol></div></section>
}
const questions=[["Is this the original website?","No. This is a reconstruction of its public layout."],["Are original media files included?","No. Media requires a verified permission manifest."],["Are the animations identical?","Original CSS motion is preserved; JavaScript choreography is still inferred."],["Is the playbook included?","No protected material or prompt library is included."],["Can I purchase access?","No. This preview does not process payments."]];
export function Faq(){
  return <section id="faq" className="band"><div className="wrap two"><h2>FAQ</h2><div id="faqs">{questions.map(([q,a])=><details key={q}><summary>{q}</summary><p>{a}</p></details>)}</div></div></section>
}
