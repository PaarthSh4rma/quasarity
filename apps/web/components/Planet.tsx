export function Mark() {
  return (
    <svg viewBox="0 0 36 36" fill="none" aria-hidden="true">
      <ellipse
        cx="18"
        cy="18"
        rx="14"
        ry="5"
        transform="rotate(-24 18 18)"
        stroke="currentColor"
        strokeWidth="2.4"
      />
      <path
        d="m18 3 3.1 10.6L18 17l-3.1-3.4L18 3Zm0 30-3.1-10.6L18 19l3.1 3.4L18 33Z"
        fill="currentColor"
      />
      <circle cx="18" cy="18" r="3.1" fill="currentColor" />
    </svg>
  );
}
export default function Planet({ small = false }: { small?: boolean }) {
  return (
    <div className={`planet-scene ${small ? "small" : ""}`} aria-hidden="true">
      <svg className="planet-svg" viewBox="0 0 700 700">
        <defs>
          <radialGradient id="surface" cx="28%" cy="25%" r="78%">
            <stop stopColor="#f8d6a2" />
            <stop offset=".25" stopColor="#b77f57" />
            <stop offset=".62" stopColor="#795044" />
            <stop offset=".85" stopColor="#271e20" />
            <stop offset="1" stopColor="#090c13" />
          </radialGradient>
          <radialGradient id="shade" cx="23%" cy="20%" r="83%">
            <stop offset=".3" stopColor="#080b10" stopOpacity="0" />
            <stop offset="1" stopColor="#080b10" stopOpacity=".96" />
          </radialGradient>
          <filter id="terrain">
            <feTurbulence
              type="fractalNoise"
              baseFrequency=".025 .025"
              numOctaves="4"
              seed="23"
            />
            <feColorMatrix type="saturate" values="0" />
            <feComposite in2="SourceGraphic" operator="in" />
            <feBlend in="SourceGraphic" mode="soft-light" />
          </filter>
          <clipPath id="disc">
            <circle cx="350" cy="350" r="239" />
          </clipPath>
        </defs>
        <ellipse
          cx="350"
          cy="350"
          rx="332"
          ry="122"
          transform="rotate(-32 350 350)"
          fill="none"
          stroke="#a8a2bd"
          strokeOpacity=".16"
          strokeDasharray="3 8"
        />
        <circle
          cx="350"
          cy="350"
          r="239"
          fill="url(#surface)"
          filter="url(#terrain)"
        />
        <g clipPath="url(#disc)" fill="none" stroke="#eac49b" opacity=".035">
          <path
            d="M70 280q270-130 540-60M100 300q270-130 550-60M80 370q270-140 540-50M110 430q270-130 530-60M130 470q270-130 530-60M140 490q270-120 530-50"
            strokeWidth="2"
          />
        </g>
        <circle cx="350" cy="350" r="239" fill="url(#shade)" />
        <path
          d="M125 270a239 239 0 0 1 270-153"
          fill="none"
          stroke="#ffd3a1"
          strokeOpacity=".5"
        />
        <circle cx="625" cy="181" r="4" fill="#87e4db" />
        <path d="M625 181h-30m30 0v30" stroke="#87e4db" opacity=".7" />
      </svg>
      <div className="planet-coordinate">
        <span>DESTINATION / 02</span>
        <strong>MARS</strong>
      </div>
    </div>
  );
}
