export const CANVAS_SOURCE_PATH = "THRILLUV/PM_Grid/index.html";

export const CANVAS_SOURCE_URL =
  "https://raw.githubusercontent.com/THRILLUV/PM_Grid/main/index.html";

export const CANVAS_TABS = {
  F: "flow",
  S: "storyboard",
  I: "ia",
  V: "screens",
} as const;

export const DEFAULT_CANVAS_TAB = CANVAS_TABS.I;

export function canvasWorkspacePath(
  boardId: string,
  tab: string = DEFAULT_CANVAS_TAB,
) {
  const params = new URLSearchParams({
    board: boardId,
    tab,
  });
  return `/canvas?${params.toString()}`;
}
