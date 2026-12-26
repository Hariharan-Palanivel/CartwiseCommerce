import React, {useId} from 'react'

const backgrounds = ['#f6e6cd','#dde6e2','#f4ded3','#dce5ef','#e6e2f0','#edead5','#f7dfd5','#dce9da','#f7e5c5']
const drawings = uid => [
  <g transform="translate(6 0)">
    <path d="M128 177L193 104L130 54" stroke="#333832" strokeWidth="10" fill="none"/>
    <circle cx="193" cy="104" r="10" fill="#cf7927"/><circle cx="193" cy="104" r="4" fill="white"/>
    <path d="M88 184Q90 164 131 164T176 184Z" fill="#d57921"/>
    <g transform="rotate(32 117 70)"><rect x="104" y="23" width="26" height="40" rx="8" fill="#b55e19"/>
    <circle cx="117" cy="99" r="18" fill="#fffce3"/><path d="M64 97Q69 42 117 42T170 97Z" fill="#f19b28"/></g>
  </g>,
  <g transform="rotate(-15 150 106)">
    <path d="M82 130V98a68 68 0 0 1 136 0v32" stroke="#333d3c" strokeWidth="17" fill="none"/>
    {[0,1].map(i=><g key={i} transform={i?'translate(300) scale(-1 1)':''}>
      <rect x="74" y="89" width="15" height="39" fill="#acb8ad"/>
      <g transform="rotate(-12 98 144)"><rect x="91" y="102" width="34" height="83" rx="16" fill="#293130"/>
      <rect x="65" y="109" width="40" height="70" rx="19" fill="#55615e"/><rect x="72" y="119" width="8" height="47" rx="4" fill="#697871"/></g></g>)}
  </g>,
  <g transform="rotate(9 150 110)">
    <path d="M117 90V57a33 33 0 0 1 66 0v33" stroke="#af7047" strokeWidth="11" fill="none"/>
    <path d="M70 73H230L216 187H84Z" fill="#ca7046"/><path d="M83 73H217L207 187H93Z" fill="#ec8959"/>
    <path d="M119 78v15m62-15v15" stroke="#fbd1a3" strokeWidth="10"/>
    <path d="M150 111v46m-23-23h46m-39-16 32 32m0-32-32 32" stroke="#fff0cf" strokeWidth="8"/>
  </g>,
  <g><rect x="77" y="48" width="146" height="137" rx="47" fill="#3b597b"/><rect x="77" y="56" width="146" height="123" rx="43" fill={`url(#${uid})`}/><rect x="132" y="105" width="36" height="24" rx="6" fill="#ec9150"/><path d="M141 117h18" stroke="white" strokeWidth="3"/></g>,
  <g transform="rotate(-17 150 110)"><rect x="90" y="30" width="120" height="158" rx="10" fill="#544478"/><rect x="94" y="32" width="116" height="152" rx="8" fill="#fff6df"/><rect x="90" y="25" width="120" height="151" rx="8" fill="#8673b3"/><path d="M187 25v153" stroke="#433467" strokeWidth="7"/><circle cx="140" cy="88" r="23" fill="#f3d79d"/></g>,
  <g transform="rotate(14 150 110)"><rect x="129" y="20" width="42" height="35" rx="6" fill="#333d36"/><path d="M130 47H170Q170 57 187 71V173Q187 188 172 188H128Q113 188 113 173V71Q130 57 130 47" fill="#638462"/><path d="M113 79h74M113 165h74" stroke="#476848" strokeWidth="4"/></g>,
  <g><circle cx="150" cy="107" r="81" fill="#bc5948"/><circle cx="150" cy="107" r="70" fill="#fff6de"/>{Array.from({length:12},(_,i)=><path key={i} transform={`rotate(${30*i} 150 107)`} d="M150 45v9" stroke="#473730" strokeWidth="4"/>)}<path d="M124 92l26 15 32-37" stroke="#34362d" strokeWidth="7" fill="none"/></g>,
  <g><rect x="130" y="21" width="40" height="40" rx="15" stroke="#343e35" strokeWidth="8" fill="none"/><rect x="81" y="36" width="138" height="151" rx="39" fill="#416451"/><rect x="94" y="108" width="112" height="69" rx="20" fill="#62866e"/><path d="M98 126h104" stroke="#253c2f" strokeWidth="4"/><rect x="138" y="62" width="24" height="25" rx="3" fill="#e4af6b"/></g>,
  <g><path d="M95 86V38H205V86" stroke="#503931" strokeWidth="9" fill="none"/><rect x="53" y="67" width="194" height="111" rx="16" fill="#ca7539"/><circle cx="119" cy="123" r="44" fill={`url(#${uid})`}/><circle cx="203" cy="106" r="21" fill="#fff0cc"/><rect x="182" y="143" width="42" height="7" fill="#493932"/></g>
]
export default function Art({id}) {
  const uid = useId()
  return <div className="art" style={{background:backgrounds[id-1]}} aria-hidden="true">
    <svg viewBox="0 0 300 220">
      {[4,9].includes(id) && <defs><pattern id={uid} width="5" height="5" patternUnits="userSpaceOnUse"><rect width="5" height="5" fill="#344655"/><circle cx="2" cy="2" r="1.3" fill="#8294a6"/></pattern></defs>}
      <ellipse cx="151" cy="189" rx="78" ry="7" opacity=".09"/>
      {drawings(uid)[id-1]}
    </svg>
  </div>
}

