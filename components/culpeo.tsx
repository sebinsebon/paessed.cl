export function Brand() {
  return <span className="original-brand">
    <img src="/paessed-logo.svg" alt="Paessed"/>
    <img src="/paessed-logo-dark.svg" alt="Paessed"/>
  </span>;
}

export function StudyScene() {
  return <svg aria-hidden="true" className="study-scene" viewBox="0 0 480 240" fill="none">
    <defs>
      <pattern id="graph-grid" width="24" height="24" patternUnits="userSpaceOnUse">
        <path d="M0 24V0H24" stroke="currentColor" opacity=".16"/>
        <circle r="2" fill="currentColor" opacity=".3"/>
      </pattern>
    </defs>
    <path className="study-scene-grid" fill="url(#graph-grid)" d="M0 0H480V240H0z"/>
    <g className="study-scene-axes" stroke="currentColor" opacity=".48">
      <path d="M0 168H480M192 0V240"/>
      <path d="M120 168V96H192M192 48H336V168" strokeDasharray="4 5"/>
      <path d="M24 216 408 24" strokeDasharray="5 6"/>
    </g>
    <path d="M0 228C84 228 74 96 120 96S154 168 192 168C260 168 264 48 336 48S404 144 480 144" stroke="var(--primary)" strokeWidth="4"/>
    {[[120,96],[192,168],[336,48]].map(([x,y])=><circle key={x} cx={x} cy={y} r="6" fill="var(--surface-raised)" stroke="var(--primary)" strokeWidth="3"/>)}
    <g className="study-scene-labels" fill="currentColor" fontFamily="Georgia" fontSize="21" fontStyle="italic">
      <text x="305" y="31">f(x)</text><text x="451" y="190">x</text><text x="206" y="29">y</text>
    </g>
  </svg>;
}
