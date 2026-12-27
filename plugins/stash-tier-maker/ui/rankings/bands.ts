// The overall letters are fixed, whatever a board's own tiers are called.
const colors: Record<string, string> = {
  'S+': '#ff8282',
  S: '#ff8282',
  A: '#ffb77a',
  B: '#ffe083',
  C: '#bdea8a',
  D: '#75d9a1',
};
export const bandColor = (band: string) => colors[band];
