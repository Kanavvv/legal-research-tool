// The hero picture: a real example answer, printed like a receipt, with numbered
// sources. It is marked SAMPLE so nobody mistakes it for their own answer.

function Ref({ n }) {
  return (
    <a className="rcpt-ref" href={`#rcpt-src-${n}`} aria-label={`Source ${n}`}>
      {n}
    </a>
  );
}

export default function SampleReceipt() {
  return (
    <div className="rcpt-wrap enter" style={{ "--d": 4 }}>
    <figure className="rcpt" aria-label="Sample answer">
      <div className="rcpt-head">
        <span className="rcpt-tag">Sample</span>
        <span className="rcpt-count">2 sources</span>
      </div>
      <p className="rcpt-q">“Can my landlord throw me out without notice?”</p>
      <div className="rcpt-a">
        <p>
          Generally, no. A landlord has to go through the legal process, not use <span className="nw">force.<Ref n={1} /></span>
        </p>
        <p>
          For a monthly tenancy the default is 15 days' written <span className="nw">notice,<Ref n={2} /></span> and
          only a court or rent authority can order <span className="nw">you out.<Ref n={1} /></span>
        </p>
        <p className="rcpt-note">State rent laws can change this.</p>
      </div>
      <p className="rcpt-label">Sources</p>
      <ol className="rcpt-srcs">
        <li id="rcpt-src-1">
          <span className="rcpt-n" aria-hidden="true">1</span>
          <span className="rcpt-kind">Supreme Court</span>
          <strong>Rame Gowda v. M. Varadappa Naidu</strong>
          <span className="rcpt-sub">(2004) 1 SCC 769 · a settled occupant can't be removed by force</span>
        </li>
        <li id="rcpt-src-2">
          <span className="rcpt-n" aria-hidden="true">2</span>
          <span className="rcpt-kind">Central Act</span>
          <strong>Transfer of Property Act, 1882 · s. 106</strong>
          <span className="rcpt-sub">Notice to end a lease</span>
        </li>
      </ol>
      <p className="rcpt-foot">Not legal advice · free lawyer: <a href="tel:15100">15100</a></p>
    </figure>
    </div>
  );
}
