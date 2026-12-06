import type { ShipId } from "@outlier/game-engine";
import Spacecraft from "./Spacecraft";

export default function Departure({ ship }: { ship: ShipId }) {
  return (
    <div className="departure-art" aria-hidden="true">
      <svg
        viewBox="0 0 720 592"
        preserveAspectRatio="xMidYMid slice"
        focusable="false"
      >
        <defs>
          <radialGradient id="departure-nebula">
            <stop stopColor="#674f9b" stopOpacity=".65" />
            <stop offset=".54" stopColor="#203659" stopOpacity=".42" />
            <stop offset="1" stopColor="#111524" stopOpacity="0" />
          </radialGradient>
          <radialGradient id="departure-world" cx=".36" cy="0" r=".83">
            <stop stopColor="#283f5c" />
            <stop offset=".3" stopColor="#17263e" />
            <stop offset=".76" stopColor="#0c101e" />
            <stop offset="1" stopColor="#090d16" />
          </radialGradient>
          <linearGradient id="departure-rim">
            <stop stopColor="#263c72" stopOpacity="0" />
            <stop offset=".36" stopColor="#8f9fe7" stopOpacity=".7" />
            <stop offset=".68" stopColor="#dbbae7" stopOpacity=".75" />
            <stop offset="1" stopColor="#44366d" stopOpacity="0" />
          </linearGradient>
          <clipPath id="departure-limb">
            <path d="M-120 593C18 462 199 412 380 405c169-7 303 24 460 119V640H-120Z" />
          </clipPath>
        </defs>
        <ellipse
          cx="455"
          cy="302"
          rx="346"
          ry="263"
          fill="url(#departure-nebula)"
        />
        <g fill="none" stroke="#778bb0" opacity=".23">
          <ellipse
            cx="445"
            cy="313"
            rx="376"
            ry="163"
            transform="rotate(-24 445 313)"
            strokeDasharray="1 8"
          />
          <ellipse
            cx="445"
            cy="313"
            rx="357"
            ry="146"
            transform="rotate(-24 445 313)"
          />
          <ellipse
            cx="445"
            cy="313"
            rx="308"
            ry="121"
            transform="rotate(-24 445 313)"
            strokeDasharray="42 8 2 8"
          />
          <path d="M105 416 636 161M500 115v19m-10-9h20M620 302v14m-7-7h14" />
        </g>
        <g fill="#ceddff">
          <circle cx="105" cy="128" r="1.7" opacity=".7" />
          <circle cx="262" cy="86" r="1.1" />
          <circle cx="559" cy="92" r="1.2" />
          <circle cx="577" cy="215" r="2" opacity=".8" />
          <circle cx="328" cy="216" r="1.2" />
          <circle cx="205" cy="325" r="1.4" />
          <circle cx="97" cy="323" r="1.1" />
          <circle cx="649" cy="171" r="1.4" />
          <circle cx="518" cy="354" r="1.7" />
          <circle cx="419" cy="119" r="1.1" />
          <circle cx="657" cy="378" r="1" />
          <circle cx="322" cy="315" r="1" />
        </g>
        <circle
          cx="602"
          cy="161"
          r="31"
          fill="#363d56"
          stroke="#7f85ac"
          strokeOpacity=".48"
        />
        <path
          d="M573 164c16 5 48-6 57-20M577 175c17 5 41-3 51-14"
          fill="none"
          stroke="#aaa1cc"
          strokeOpacity=".34"
        />
        <path
          d="M-120 593C18 462 199 412 380 405c169-7 303 24 460 119V640H-120Z"
          fill="url(#departure-world)"
        />
        <g clipPath="url(#departure-limb)" stroke="#9badde" fill="none">
          <path
            d="M-100 608C140 431 363 406 855 523M-100 624C157 482 366 417 864 551M-100 655C189 511 399 469 861 580"
            opacity=".14"
          />
          <path
            d="M441 421c-94 55-300 69-233 122 22 19 119-5 156-20 71-29 152-31 220-26m-4-65c-55 35-139 26-150 59"
            opacity=".18"
          />
          <path
            d="M244 442c138 36 152-34 269-18 55 7 68 20 130 23"
            opacity=".13"
          />
        </g>
        <path
          d="M-120 593C18 462 199 412 380 405c169-7 303 24 460 119"
          stroke="url(#departure-rim)"
          strokeWidth="2.7"
          fill="none"
        />
        <path
          d="M-100 568C49 438 245 407 399 397c167-9 301 28 446 118"
          stroke="url(#departure-rim)"
          opacity=".29"
          strokeWidth="1"
          fill="none"
        />
      </svg>
      <div className="departure-ship" data-ship={ship}>
        <Spacecraft id={ship} />
      </div>
    </div>
  );
}
