import { useId } from "react";
import type { ShipId } from "@outlier/game-engine";

const designs: Record<
  ShipId,
  {
    hull: string;
    frame: string;
    panels: string;
    canopy: string;
    lights: string;
    engine: string;
  }
> = {
  pathfinder: {
    hull: "M184 20 210 54 216 77 256 99 267 137 230 131 219 165 197 166 184 191 171 166 149 165 138 131 101 137 112 99 152 77 158 54Z",
    frame:
      "M184 24V167M153 81l-23 44 18 12m67-56 23 44-18 12M184 63l-20 27 7 52 13 19 13-19 7-52Z",
    panels:
      "M108 129l30-9 18-28-39 14zM260 129l-30-9-18-28 39 14zM154 148l12 5 9 15-22-8zM214 148l-12 5-9 15 22-8z",
    canopy: "M184 43c14 14 18 29 15 42l-15 16-15-16c-3-13 1-28 15-42Z",
    lights: "M111 121l9-18m137 18-9-18M158 144l-5 11m57-11 5 11M184 53v19",
    engine: "M174 167h20l4 11h-28z",
  },
  voyager: {
    hull: "M184 15c16 12 25 33 32 57l9 24 77 37 15 28-70-14-24-16-10 21-5 28-24 17-24-17-5-28-10-21-24 16-70 14 15-28 77-37 9-24c7-24 16-45 32-57Z",
    frame:
      "M184 24v149m-34-62 22-48 12-20 12 20 22 48-21 39h-26zM81 136l64-26m142 26-64-26M101 146l31-13m135 13-31-13",
    panels:
      "M64 150l31-21 49-18-21 27zm240 0-31-21-49-18 21 27zM159 157l16 13-12 11zm50 0-16 13 12 11z",
    canopy: "M184 37c10 17 13 35 10 47l-10 15-10-15c-3-12 0-30 10-47Z",
    lights: "M69 145l27-17m203 17-27-17M174 137h20M168 151l13 22m19-22-13 22",
    engine: "M180 178h8l12 12-16 9-16-9z",
  },
  pulsar: {
    hull: "M184 22 211 58 218 86 256 65 289 51 276 101 263 148 240 177 207 182 184 161 161 182 128 177 105 148 92 101 79 51 112 65 150 86 157 58Z",
    frame:
      "M93 62l28 60 33 22 30-27 30 27 33-22 28-60M108 139l23 23 31 10m98-33-23 23-31 10M184 35v46M184 153v12",
    panels:
      "M104 85l52 17-11 20-23-12zm160 0-52 17 11 20 23-12zM127 150l20 12-10 6zm114 0-20 12 10 6z",
    canopy: "M184 53c18 15 22 39 8 57h-16c-14-18-10-42 8-57Z",
    lights: "M97 76l22 47m152-47-22 47M150 147l-19 9m87-9 19 9M177 74h14",
    engine: "M174 154h20l9 16-19 11-19-11z",
  },
  singularity: {
    hull: "M184 14 209 48 251 74 307 99 335 138 296 146 262 145 229 163 184 195 139 163 106 145 72 146 33 138 61 99 117 74 159 48Z",
    frame:
      "M184 14v50m0 75v49M150 59l-30 51 20 42m78-93 30 51-20 42M47 131l73-21m201 21-73-21M94 139l30-9m150 9-30-9",
    panels:
      "M49 130l41-35 46-22-20 35zm270 0-41-35-46-22 20 35zM124 134l30 32 16 10-13-33zm120 0-30 32-16 10 13-33z",
    canopy:
      "M184 59c28 0 47 23 47 46s-19 40-47 40-47-17-47-40 19-46 47-46Zm0 13c-20 0-31 15-31 33s11 26 31 26 31-8 31-26-11-33-31-33Z",
    lights: "M51 122l45-24m221 24-45-24M160 146l15 30m33-30-15 30M174 51h20",
    engine: "M166 174h36l-18 19z",
  },
};

export default function Spacecraft({
  id,
  className = "",
}: {
  id: ShipId;
  className?: string;
}) {
  const paint = useId();
  const design = designs[id];
  return (
    <svg
      className={`spacecraft ${className}`}
      viewBox="0 0 368 216"
      aria-hidden="true"
      focusable="false"
    >
      <defs>
        <linearGradient id={paint} x1="0" x2="0.84" y1="0.1" y2="1">
          <stop stopColor="#e4ecf5" />
          <stop offset=".4" stopColor="#9eafbf" />
          <stop offset=".75" stopColor="#4d667f" />
          <stop offset="1" stopColor="#20425a" />
        </linearGradient>
      </defs>
      <path
        d={design.hull}
        fill={`url(#${paint})`}
        stroke="#c5e0ed"
        strokeWidth="1.8"
        strokeLinejoin="round"
      />
      <path
        d={design.panels}
        fill="#23364d"
        stroke="#708496"
        strokeWidth="1.1"
      />
      <path
        d={design.frame}
        fill="none"
        stroke="#283a4c"
        strokeWidth="1.2"
        strokeLinejoin="round"
      />
      <path
        d={design.canopy}
        fill="#151c3a"
        stroke="#c5b5ff"
        strokeWidth="1.5"
        fillRule="evenodd"
      />
      <path
        d={design.engine}
        fill="#b6a1ff"
        stroke="#eee5ff"
        strokeWidth="1.2"
      />
      <path
        d={design.lights}
        fill="none"
        stroke="#a2fff0"
        strokeWidth="2.5"
        strokeLinecap="round"
      />
    </svg>
  );
}
