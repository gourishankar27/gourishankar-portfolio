export default function Chassis() {
  return (
    <>
      <defs>
        <pattern
          id="mx-dots"
          width="20"
          height="20"
          patternUnits="userSpaceOnUse"
        >
          <circle cx="10" cy="10" r=".95" fill="#8aacd2" opacity=".26" />
        </pattern>
        <linearGradient id="mx-rim" x2="1" y2="0">
          <stop stopColor="#0c1d2d" />
          <stop stopColor="#50687f" offset=".48" />
          <stop stopColor="#152a42" offset="1" />
        </linearGradient>
        <linearGradient id="mx-frame" x2=".8" y2="1">
          <stop stopColor="#5f8aa8" />
          <stop offset=".5" stopColor="#243f58" />
          <stop offset="1" stopColor="#486e89" />
        </linearGradient>
        <linearGradient id="mx-metal" x2="0" y2="1">
          <stop stopColor="#b9d5e7" />
          <stop stopColor="#6288a5" offset=".38" />
          <stop stopColor="#32506c" offset="1" />
        </linearGradient>
        <radialGradient id="mx-lidar">
          <stop stopColor="#08203d" />
          <stop stopColor="#152e50" offset=".45" />
          <stop stopColor="#0a182c" offset=".5" />
          <stop stopColor="#446379" offset="1" />
        </radialGradient>
        <g id="mx-roller">
          <rect
            x="-20"
            y="-5"
            width="40"
            height="10"
            rx="4.8"
            fill="url(#mx-metal)"
            stroke="#0d1b2c"
            strokeWidth="1.3"
            transform="rotate(31)"
          />
        </g>
        <g id="mx-wheel">
          <rect
            x="-22"
            y="-43"
            width="44"
            height="86"
            rx="14"
            fill="#09101a"
            stroke="#7798b4"
            strokeWidth="1.5"
          />
          <rect
            x="-16"
            y="-39"
            width="32"
            height="78"
            rx="8"
            fill="url(#mx-rim)"
          />
          <use href="#mx-roller" y="-27" />
          <use href="#mx-roller" y="-13.5" />
          <use href="#mx-roller" />
          <use href="#mx-roller" y="13.5" />
          <use href="#mx-roller" y="27" />
          <rect
            x="-14"
            y="-31"
            width="28"
            height="62"
            rx="10"
            opacity=".82"
            fill="#0a1526"
          />
        </g>
        <g id="mx-bolt">
          <circle r="4.1" fill="#0a1625" stroke="#7e9aab" />
          <path d="M-1.8 0h3.6M0-1.8v3.6" stroke="#81a3b9" strokeWidth="1.1" />
        </g>
        <g id="mx-strut">
          <rect
            x="226"
            y="-12"
            width="148"
            height="24"
            rx="7"
            fill="url(#mx-metal)"
            stroke="#0d1b2c"
            strokeWidth="2"
          />
          <rect x="242" y="-8" width="116" height="16" rx="2" fill="#385b79" />
        </g>
        <g id="mx-star">
          <path d="M0-5L1-1 5 0 1 1 0 5-1 1-5 0-1-1z" fill="#99bcd5" />
        </g>
      </defs>
      <rect width="600" height="400" fill="url(#mx-dots)" />
      <g opacity=".7">
        <use href="#mx-star" x="118" y="32" />
        <use href="#mx-star" x="551" y="219" />
        <use href="#mx-star" x="181" y="364" />
        <use href="#mx-star" x="416" y="64" />
        <use href="#mx-star" x="64" y="245" />
      </g>
      <g fill="none" stroke="#5280a5">
        <circle cx="300" cy="200" r="172" opacity=".29" />
        <circle cx="300" cy="200" r="145" strokeDasharray="4 7" opacity=".5" />
        <path d="M23 200H577M300 10V390" opacity=".5" strokeDasharray="5 5" />
        <path d="M292 39l8-8 8 8" strokeWidth="2" />
      </g>
      <g
        fontFamily="ui-monospace,Consolas,monospace"
        fontSize="15"
        fill="#c3d8eb"
        textAnchor="middle"
        letterSpacing=".5"
      >
        <text x="300" y="20">
          +x FORWARD
        </text>
        <text x="71" y="185">
          +y LEFT
        </text>
      </g>
      <g>
        <use href="#mx-strut" y="94" />
        <use href="#mx-strut" y="306" />
        <path
          d="M259 68L273 54H327L341 68V119L351 135V265L341 281V332L327 346H273L259 332V281L249 265V135L259 119Z"
          fill="url(#mx-frame)"
          stroke="#a4c4da"
          strokeWidth="2"
        />
        <rect
          x="266"
          y="66"
          width="68"
          height="268"
          rx="12"
          fill="#142a42"
          stroke="#648eac"
          strokeWidth="2"
        />
        <path
          d="M273 84h54v32l-12 9h-30l-12-9z"
          fill="#294961"
          stroke="#7397ae"
        />
        <rect
          x="276"
          y="63"
          width="48"
          height="17"
          rx="5"
          fill="#0b1b2a"
          stroke="#789eb0"
        />
        <circle cx="287" cy="71.5" r="5" fill="#8ae6ec" />
        <circle cx="313" cy="71.5" r="5" fill="#8ae6ec" />
        <path
          d="M289 104l11-10 11 10M289 113l11-10 11 10"
          stroke="#9ce9df"
          fill="none"
          strokeWidth="3"
        />
        <path
          d="M258 137h84v126h-84z"
          fill="#173752"
          stroke="#6a889d"
          strokeWidth="1.4"
        />
        <path
          d="M271 138v124M329 138v124"
          stroke="#94b7cf"
          strokeWidth="2"
          strokeDasharray="4 5"
        />
        <rect
          x="271"
          y="145"
          height="110"
          width="58"
          rx="7"
          fill="#0c2136"
          stroke="#50829f"
        />
        <circle
          cx="300"
          cy="200"
          r="39"
          fill="#0c1e35"
          stroke="#98b2c8"
          strokeWidth="2"
        />
        <circle
          cx="300"
          cy="200"
          r="31"
          fill="url(#mx-lidar)"
          stroke="#749cb8"
          strokeWidth="2"
        />
        <circle
          cx="300"
          cy="200"
          r="24"
          fill="none"
          stroke="#4ba59c"
          strokeWidth="2"
          strokeDasharray="5 8"
        />
        <use href="#mx-bolt" x="261" y="150" />
        <use href="#mx-bolt" x="339" y="150" />
        <use href="#mx-bolt" x="261" y="250" />
        <use href="#mx-bolt" x="339" y="250" />
        <rect
          x="275"
          y="271"
          width="50"
          height="49"
          rx="5"
          fill="#2c495e"
          stroke="#7994a5"
        />
        <path
          d="M281 279h38m-38 6h38m-38 6h38m-38 6h38"
          stroke="#0e1b2c"
          strokeWidth="3"
        />
        <text
          x="300"
          y="314"
          textAnchor="middle"
          className="chassis-label"
          fill="#c7def2"
        >
          M-X
        </text>
        <path
          d="M273 331h13m28 0h13"
          stroke="#ffbd84"
          strokeWidth="4"
          strokeLinecap="round"
        />
      </g>
    </>
  );
}
