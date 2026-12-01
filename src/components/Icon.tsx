const ICON_PATHS: Record<string, string[]> = {
  home: ['M3 10.6 12 3.2l9 7.4', 'M5.4 9.4v11.4h13.2V9.4'],
  history: ['M12.2 7.5v5l3 1.8', 'M3.6 11.6a8.6 8.6 0 1 1 2.4 6.6', 'M3 5v5h5'],
  settings: ['M4 7h16', 'M4 12h16', 'M4 17h16', 'M9 4.8v4.4', 'M15 9.8v4.4', 'M7 14.8v4.4'],
  plus: ['M12 5v14', 'M5 12h14'],
  lock: ['M7 10.5V8a5 5 0 0 1 10 0v2.5', 'M5.6 10.5h12.8v9.9H5.6z'],
  close: ['M6 6l12 12', 'M18 6 6 18'],
  backspace: ['M21 6H9.4L2.8 12l6.6 6H21z', 'M17 9.5l-5 5', 'M12 9.5l5 5'],
  trash: ['M4 7h16', 'M9 7V4.8h6V7', 'M6.5 7l.9 13h9.2l.9-13'],
  edit: ['M4 20h4l10-10-4-4L4 16z', 'M14.5 5.5 18 9'],
  receipt: ['M7 3.5h10v17l-2.4-1.7L12 20.5l-2.6-1.7L7 20.5z', 'M9.5 8h5', 'M9.5 11.5h5'],
  camera: ['M4 8.5h3l1.5-2.2h7L17 8.5h3v10.7H4z', 'M12 16.6a3 3 0 1 0 0-6 3 3 0 0 0 0 6z'],
  download: ['M12 4v11', 'M8 11.5l4 4 4-4', 'M4.5 19.5h15'],
  upload: ['M12 15.5V4.5', 'M8 8.5l4-4 4 4', 'M4.5 19.5h15'],
  shield: ['M12 3.5 5 6.4v5.5c0 4.2 3 7 7 8.6 4-1.6 7-4.4 7-8.6V6.4z', 'M9 12.2l2.2 2.2 4-4.2'],
  sparkle: ['M12 3.5l1.9 5.1 5.1 1.9-5.1 1.9L12 17.5l-1.9-5.1L5 10.5l5.1-1.9z'],
  check: ['M5 12.5l4.5 4.5L19 7.5'],
  chevronUp: ['M6 14.5 12 8.5l6 6'],
  chevronDown: ['M6 9.5 12 15.5l6-6'],
  chevronRight: ['M9.5 6 15.5 12l-6 6'],
  arrowLeft: ['M19 12H5', 'M11 6l-6 6 6 6'],
  wallet: ['M3.5 8.2h17v11.6h-17z', 'M3.5 8.2 6.5 4.4h11l3 3.8', 'M16.2 14h2'],
  food: ['M6 3.2v7.2a2.2 2.2 0 0 0 4.4 0V3.2', 'M8.2 10.4v10.4', 'M17 3.2c-1.9 0-3.2 2.2-3.2 5.4 0 1.8 1 3 2.4 3.1V21'],
  transport: [
    'M4 16.5V9.4l2-3.4h12l2 3.4v7.1',
    'M4 12.5h16',
    'M7 16.5v2',
    'M17 16.5v2',
    'M7.6 14.4h.1',
    'M16.3 14.4h.1',
  ],
  bills: ['M4 10.8 12 4l8 6.8', 'M6 9.7v10.5h12V9.7', 'M10 20.2v-5h4v5'],
  leisure: ['M4 7h16v10.5a1.5 1.5 0 0 1-1.5 1.5h-13A1.5 1.5 0 0 1 4 17.5z', 'M9 7V5.2h6V7', 'M15.5 14.4a2 2 0 1 1-4 0 2 2 0 0 1 4 0z'],
  savings: ['M4 15.5c0-4 3.6-7 8-7s8 3 8 7-3.6 5-8 5-8-1-8-5z', 'M9 12.2V9.4h6v2.8', 'M8.4 20.5V22', 'M15.6 20.5V22'],
  tag: ['M4 4h7l9 9-7 7-9-9z', 'M8.2 8.2h.1'],
  sun: [
    'M12 7.8a4.2 4.2 0 1 0 0 8.4 4.2 4.2 0 0 0 0-8.4z',
    'M12 2.5v2',
    'M12 19.5v2',
    'M2.5 12h2',
    'M19.5 12h2',
    'M5.2 5.2l1.4 1.4',
    'M17.4 17.4l1.4 1.4',
    'M18.8 5.2l-1.4 1.4',
    'M6.6 17.4l-1.4 1.4',
  ],
  moon: ['M20 14.2A8.5 8.5 0 0 1 9.8 4a8.5 8.5 0 1 0 10.2 10.2z'],
  chart: ['M4 20V9.5', 'M10 20V4.5', 'M16 20v-7', 'M20.5 20H3.5'],
};

export type IconName = keyof typeof ICON_PATHS | string;

interface IconProps {
  name: IconName;
  size?: number;
  className?: string;
  strokeWidth?: number;
}

export function Icon({ name, size = 20, className, strokeWidth = 1.8 }: IconProps) {
  const paths = ICON_PATHS[name] ?? ICON_PATHS.tag;
  return (
    <svg
      viewBox="0 0 24 24"
      width={size}
      height={size}
      fill="none"
      stroke="currentColor"
      strokeWidth={strokeWidth}
      strokeLinecap="round"
      strokeLinejoin="round"
      className={className}
      aria-hidden="true"
      focusable="false"
    >
      {paths.map((d, index) => (
        <path key={index} d={d} />
      ))}
    </svg>
  );
}
