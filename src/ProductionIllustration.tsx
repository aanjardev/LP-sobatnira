export default function ProductionIllustration() {
  return <svg className="production-illustration" viewBox="0 0 640 480" role="img" aria-labelledby="production-art-title production-art-description" focusable="false">
    <title id="production-art-title">Pengolahan tebu dan pencatatan produksi</title>
    <desc id="production-art-description">Tebu masuk ke penggilingan, nira mengalir menuju wajan pemasakan, dan hasilnya dicatat.</desc>
    <g className="production-scene" fill="none" stroke="#52616d" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
      <path d="M56 420H590" stroke="#dce2e6" />

      <g className="art-part" stroke="#81998a">
        <path d="M106 292 128 127l9 1-19 167Z" fill="#dce6dd" />
        <path d="m121 172 11 2m-16 29 12 2m-16 29 12 2m-15 29 11 2" />
        <path d="M129 161c-28-33-55-36-73-30 29 2 48 16 70 40M132 151c9-30 27-48 49-55-20 20-30 39-44 62M119 220c-23-28-48-29-66-22 25 1 44 13 64 30" fill="#bfd0c1" />
        <path d="m155 296 7-103 8 1-3 104Z" fill="#e3ebe4" />
        <path d="m161 225 8 1m-10 30 8 1" />
        <path d="M164 220c-13-30-30-44-48-46 20 17 31 35 47 53M169 209c17-25 34-31 51-29-20 8-35 20-52 37" fill="#d3dfd4" />
      </g>

      <g className="art-part art-record">
        <path d="M474 285H594M488 286v128m91-128v128M479 414h18m73 0h18" stroke="#b1bbc2" />
        <path d="m485 125 107 8-10 144-107-8Z" fill="#f0f3f5" />
        <path d="m477 119 107 8-10 144-107-8Z" fill="#fff" />
        <path d="m513 115 39 3-1 15-39-3Z" fill="#e7ecef" />
        <path d="m495 153 68 5m-70 15 51 4m-53 16 64 5m-65 15 32 2" stroke="#b5bec6" />
        <path className="production-record-check" pathLength="1" strokeDasharray="1" d="m490 237 8 8 15-16" stroke="var(--brand)" strokeWidth="2.5" />
        <path d="m524 241 28 2" stroke="#b5bec6" />
      </g>

      <g className="art-part">
        <path d="m218 314 12 100h17l-3-100m95 12 12 88h17l-3-93" fill="#f3f5f6" />
        <path d="M230 387h119" stroke="#aab5bd" />
        <path d="m209 194 134-22 43 28-138 23Z" fill="#f1f4f6" />
        <path d="m209 194 39 29v110l-39-26Z" fill="#e8edf0" />
        <path d="m248 223 138-23v110l-138 23Z" fill="#fff" />
        <path d="m229 194 110-18 25 17-111 19Z" fill="#dce3e8" />
        <path d="m241 195 100-16m-86 24 100-16" stroke="#8a9aa6" strokeWidth="5" />
        <path d="m207 224 39 12v43l-39-12Z" fill="#d8e0e4" />
      </g>

      <g className="production-cane-feed" stroke="#81998a">
        {[0, 1, 2].map(index => <g key={index} transform={`translate(67 ${265 + index * 13}) rotate(-13)`}>
          <path d="M0 0h145l17 12H0Z" fill={index === 1 ? '#b8cbb8' : '#d5e0d1'} />
          <path d="M34 1v10m36-10v10m36-10v10m30-10v10" />
          <ellipse cx="0" cy="6" rx="4" ry="6" fill="#f3eee1" />
        </g>)}
      </g>

      <g className="art-part">
        <path d="m248 231 138-23v102l-138 23Z" fill="#fff" />
        <path d="M260 319h50" stroke="#c7d0d7" />
        <g transform="translate(307 271)">
          <g className="production-gear">
            <path d="M-7-36H7l2 8 7 3 7-4 10 10-4 7 3 7 8 2V7l-8 2-3 7 4 7-10 10-7-4-7 3-2 8H-7l-2-8-7-3-7 4-10-10 4-7-3-7-8-2V-7l8-2 3-7-4-7 10-10 7 4 7-3Z" fill="#edf1f4" />
            <circle r="19" fill="#fff" />
            <path d="M0-19v12m19 7H7M0 19V7m-19-7h12" stroke="#a3afb8" />
            <circle r="7" fill="#d7e0e6" />
          </g>
        </g>
        <circle cx="366" cy="229" r="4" fill="#cbd4dc" stroke="none" />
        <circle cx="365" cy="295" r="4" fill="#cbd4dc" stroke="none" />
        <path d="M386 275h17q12 0 12 12v40" stroke="#fff" strokeWidth="12" />
        <path d="M386 275h17q12 0 12 12v40" stroke="#94a3af" strokeWidth="7" />
        <path className="production-flow" d="M415 332v23" stroke="#849f8d" strokeWidth="4" strokeDasharray="3 7" />
      </g>

      <g className="art-part">
        <path d="m378 357 15 39q41 19 82 0l15-39Z" fill="#f3f5f6" />
        <ellipse cx="434" cy="356" rx="56" ry="17" fill="#fff" />
        <ellipse cx="434" cy="356" rx="45" ry="10" fill="#e8dfce" stroke="#b9ad94" strokeWidth="1.5" />
        <path d="m380 365-12-1q-9-10 0-17l13 1m107 18 12-2q9-10 0-17l-13 1" />
        <path d="m399 407-6 13m75-13 7 13m-73-8h64" stroke="#9daab4" />
        <path d="M446 320c-8-12 9-17 1-30m20 34c-8-12 9-17 1-30" stroke="#c1cad0" />
      </g>
    </g>
  </svg>;
}
