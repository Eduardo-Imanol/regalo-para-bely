import type { SVGProps } from "react";

type IconProps = SVGProps<SVGSVGElement> & { size?: number };

const base = (size = 24) => ({
  width: size,
  height: size,
  viewBox: "0 0 24 24",
  fill: "none",
  stroke: "currentColor",
  strokeWidth: 1.6,
  strokeLinecap: "round" as const,
  strokeLinejoin: "round" as const,
  "aria-hidden": true,
});

export function PlayIcon({ size, ...props }: IconProps) {
  return (
    <svg {...base(size)} fill="currentColor" stroke="none" {...props}>
      <path d="M8.4 5.6c0-.9 1-1.4 1.7-.9l8.1 6.4c.6.5.6 1.3 0 1.8l-8.1 6.4c-.7.5-1.7 0-1.7-.9V5.6Z" />
    </svg>
  );
}

export function PauseIcon({ size, ...props }: IconProps) {
  return (
    <svg {...base(size)} fill="currentColor" stroke="none" {...props}>
      <rect x="7" y="5.4" width="3.6" height="13.2" rx="1.2" />
      <rect x="13.4" y="5.4" width="3.6" height="13.2" rx="1.2" />
    </svg>
  );
}

export function SpeakerIcon({ size, ...props }: IconProps) {
  return (
    <svg {...base(size)} {...props}>
      <path d="M4.5 9.6h3.1L12 6.2v11.6l-4.4-3.4H4.5z" />
      <path d="M15.4 9.4a3.6 3.6 0 0 1 0 5.2M17.8 7a7 7 0 0 1 0 10" />
    </svg>
  );
}

export function SpeakerMutedIcon({ size, ...props }: IconProps) {
  return (
    <svg {...base(size)} {...props}>
      <path d="M4.5 9.6h3.1L12 6.2v11.6l-4.4-3.4H4.5z" />
      <path d="m15.8 9.8 4.4 4.4M20.2 9.8l-4.4 4.4" />
    </svg>
  );
}

export function HeartIcon({ size, ...props }: IconProps) {
  return (
    <svg {...base(size)} {...props}>
      <path d="M12 20.1s-7.4-4.3-7.4-9.3a4.2 4.2 0 0 1 7.4-2.7 4.2 4.2 0 0 1 7.4 2.7c0 5-7.4 9.3-7.4 9.3Z" />
    </svg>
  );
}

export function SkipIcon({ size, ...props }: IconProps) {
  return (
    <svg {...base(size)} fill="currentColor" stroke="none" {...props}>
      <path d="M5 6.2c0-.8.9-1.3 1.6-.8l6.4 5.8c.5.4.5 1.2 0 1.6l-6.4 5.8c-.7.5-1.6 0-1.6-.8V6.2Z" />
      <rect x="15.8" y="5.6" width="2.8" height="12.8" rx="1.1" />
    </svg>
  );
}
