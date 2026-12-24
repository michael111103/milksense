/** Ikon garis admin MilkSense: sudut membulat, ketebalan sama, satu gaya. */
type P = { className?: string };
const base = (className = "h-5 w-5") => ({
  className,
  viewBox: "0 0 24 24",
  fill: "none",
  stroke: "currentColor",
  strokeWidth: 1.7,
  strokeLinecap: "round" as const,
  strokeLinejoin: "round" as const,
  "aria-hidden": true,
});

export const IHome = ({ className }: P) => (
  <svg {...base(className)}><path d="M4 11 12 4.5 20 11v8a1.5 1.5 0 0 1-1.5 1.5h-13A1.5 1.5 0 0 1 4 19z" /><path d="M9.5 20.5v-5h5v5" /></svg>
);
export const IQuestion = ({ className }: P) => (
  <svg {...base(className)}><path d="M4.5 6.5a2 2 0 0 1 2-2h11a2 2 0 0 1 2 2v8a2 2 0 0 1-2 2H11l-4.5 3.5v-3.5h0a2 2 0 0 1-2-2z" /><path d="M10.2 8.6a1.9 1.9 0 1 1 2.6 1.8c-.5.2-.8.6-.8 1.1v.3" /><circle cx="12" cy="13.6" r=".5" fill="currentColor" /></svg>
);
export const IShield = ({ className }: P) => (
  <svg {...base(className)}><path d="M12 3.5 5 6v5.5c0 4.3 3 7.6 7 9 4-1.4 7-4.7 7-9V6z" /><path d="m9 12 2.2 2.2L15.5 10" /></svg>
);
export const ILeaf = ({ className }: P) => (
  <svg {...base(className)}><path d="M5 19c0-8 5-13.5 14-14 .3 9-5 14-12 14z" /><path d="M5 19c3-4 6-6.5 9.5-8.5" /></svg>
);
export const IBox = ({ className }: P) => (
  <svg {...base(className)}><path d="M4 8 12 4l8 4v8l-8 4-8-4z" /><path d="m4 8 8 4 8-4M12 12v8" /></svg>
);
export const IStamp = ({ className }: P) => (
  <svg {...base(className)}><path d="M9.5 4.5h5l-.8 6h-3.4z" /><path d="M5 14.5a2 2 0 0 1 2-2h10a2 2 0 0 1 2 2v2H5z" /><path d="M6 20h12" /></svg>
);
export const IClipboard = ({ className }: P) => (
  <svg {...base(className)}><rect x="5" y="4.5" width="14" height="16" rx="2" /><path d="M9 4.5V3.8a.8.8 0 0 1 .8-.8h4.4a.8.8 0 0 1 .8.8v.7" /><path d="M8.5 10h7M8.5 13.5h7M8.5 17h4" /></svg>
);
export const IHeartMsg = ({ className }: P) => (
  <svg {...base(className)}><path d="M4.5 6.5a2 2 0 0 1 2-2h11a2 2 0 0 1 2 2v8a2 2 0 0 1-2 2H11l-4.5 3.5v-3.5a2 2 0 0 1-2-2z" /><path d="M12 13s-2.6-1.5-2.6-3.3a1.4 1.4 0 0 1 2.6-.7 1.4 1.4 0 0 1 2.6.7C14.6 11.5 12 13 12 13z" /></svg>
);
export const IUsers = ({ className }: P) => (
  <svg {...base(className)}><circle cx="9" cy="8" r="3" /><path d="M3.5 19.5c.6-3.3 2.8-5 5.5-5s4.9 1.7 5.5 5" /><circle cx="17" cy="9.5" r="2.2" /><path d="M15.8 14.6c2.3-.4 4.2.9 4.7 4.4" /></svg>
);
export const IHistory = ({ className }: P) => (
  <svg {...base(className)}><path d="M4.5 12a7.5 7.5 0 1 0 2.2-5.3L4.5 9" /><path d="M4.5 4.5V9H9" /><path d="M12 8v4.2l2.8 1.8" /></svg>
);
export const ISearch = ({ className }: P) => (
  <svg {...base(className)}><circle cx="11" cy="11" r="6.5" /><path d="m16 16 4 4" /></svg>
);
export const IBell = ({ className }: P) => (
  <svg {...base(className)}><path d="M6 16.5V11a6 6 0 0 1 12 0v5.5l1.5 1.5h-15z" /><path d="M10 20.5a2 2 0 0 0 4 0" /></svg>
);
export const IMenu = ({ className }: P) => (
  <svg {...base(className)}><path d="M4 7h16M4 12h16M4 17h10" /></svg>
);
export const IClose = ({ className }: P) => (
  <svg {...base(className)}><path d="m6 6 12 12M18 6 6 18" /></svg>
);
export const IEye = ({ className }: P) => (
  <svg {...base(className)}><path d="M2.5 12s3.5-6.5 9.5-6.5 9.5 6.5 9.5 6.5-3.5 6.5-9.5 6.5S2.5 12 2.5 12z" /><circle cx="12" cy="12" r="2.8" /></svg>
);
export const IOut = ({ className }: P) => (
  <svg {...base(className)}><path d="M14 4.5h3.5a2 2 0 0 1 2 2v11a2 2 0 0 1-2 2H14" /><path d="M10 8 6 12l4 4M6 12h9" /></svg>
);
export const IPlus = ({ className }: P) => (
  <svg {...base(className)}><path d="M12 5v14M5 12h14" /></svg>
);
export const IAlert = ({ className }: P) => (
  <svg {...base(className)}><path d="M12 4 3 19.5h18z" /><path d="M12 10v4" /><circle cx="12" cy="16.8" r=".5" fill="currentColor" /></svg>
);
export const IStar = ({ className }: P) => (
  <svg {...base(className)}><path d="m12 4 2.4 4.9 5.4.8-3.9 3.8.9 5.4L12 16.4 7.2 18.9l.9-5.4-3.9-3.8 5.4-.8z" /></svg>
);
export const ICheck = ({ className }: P) => (
  <svg {...base(className)}><path d="m5 12.5 4.5 4.5L19 7.5" /></svg>
);
export const IChevron = ({ className }: P) => (
  <svg {...base(className)}><path d="m9 6 6 6-6 6" /></svg>
);
export const IUndo = ({ className }: P) => (
  <svg {...base(className)}><path d="M9 7 4.5 11.5 9 16" /><path d="M4.5 11.5H15a4.5 4.5 0 0 1 0 9h-2" /></svg>
);
export const IArrowUp = ({ className }: P) => (
  <svg {...base(className)}><path d="M12 19V5" /><path d="m6 11 6-6 6 6" /></svg>
);
export const IArrowDown = ({ className }: P) => (
  <svg {...base(className)}><path d="M12 5v14" /><path d="m6 13 6 6 6-6" /></svg>
);
export const IUpload = ({ className }: P) => (
  <svg {...base(className)}><path d="M12 15V4" /><path d="m7.5 8.5 4.5-4.5 4.5 4.5" /><path d="M4.5 15v3a2 2 0 0 0 2 2h11a2 2 0 0 0 2-2v-3" /></svg>
);
export const IPhone = ({ className }: P) => (
  <svg {...base(className)}><path d="M5.5 4h3l1.5 4-2 1.3a10 10 0 0 0 6.7 6.7L16 14l4 1.5v3A1.5 1.5 0 0 1 18.5 20 15 15 0 0 1 4 5.5 1.5 1.5 0 0 1 5.5 4Z" /></svg>
);
