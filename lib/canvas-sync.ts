const BOARD_ID_RE =
  /^[0-9a-f]{8}-[0-9a-f]{4}-[1-8][0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/i;

export const CANVAS_STORAGE_PREFIX = "pm-grid-board";
export const CANVAS_MAX_BYTES = 1_500_000;

export type CanvasAccessPlan =
  | { ok: false; error: "unauthenticated" | "forbidden"; useServiceRole: false }
  | { ok: true; useServiceRole: boolean };

export function isBoardId(value: string) {
  return BOARD_ID_RE.test(value);
}

export function canvasApiPath(boardId: string) {
  return `/api/boards/${boardId}/canvas`;
}

export function planCanvasAccess(args: {
  userId: string | null | undefined;
  isMember: boolean;
  userClientOk: boolean;
}): CanvasAccessPlan {
  if (!args.userId) {
    return { ok: false, error: "unauthenticated", useServiceRole: false };
  }
  if (!args.isMember) {
    return { ok: false, error: "forbidden", useServiceRole: false };
  }
  return { ok: true, useServiceRole: !args.userClientOk };
}

export function parseCanvasBody(input: unknown):
  | { ok: true; canvas: Record<string, unknown> }
  | { ok: false } {
  if (!input || typeof input !== "object" || Array.isArray(input)) {
    return { ok: false };
  }
  const canvas = (input as { canvas?: unknown }).canvas;
  if (!canvas || typeof canvas !== "object" || Array.isArray(canvas)) {
    return { ok: false };
  }
  const encoded = JSON.stringify(canvas);
  if (encoded.length > CANVAS_MAX_BYTES) {
    return { ok: false };
  }
  return { ok: true, canvas: canvas as Record<string, unknown> };
}

export function canvasBridgeScript() {
  return `(function(){
  var params=new URLSearchParams(location.search);
  var boardId=params.get("board");
  if(!boardId) return;
  var keyPrefix="${CANVAS_STORAGE_PREFIX}";
  var api="/api/boards/"+encodeURIComponent(boardId)+"/canvas";
  function isBoardKey(key){ return String(key||"").indexOf(keyPrefix)===0; }
  try {
    var xhr=new XMLHttpRequest();
    xhr.open("GET", api, false);
    xhr.send(null);
    if(xhr.status===200){
      var data=JSON.parse(xhr.responseText);
      if(data && data.canvas && typeof data.canvas==="object" && !Array.isArray(data.canvas) && Object.keys(data.canvas).length){
        localStorage.setItem(keyPrefix+"-v3", JSON.stringify(data.canvas));
      }
    }
  } catch (e) {}
  var origSet=Storage.prototype.setItem;
  var timer;
  Storage.prototype.setItem=function(key,value){
    var result=origSet.apply(this,arguments);
    if(this===localStorage && isBoardKey(key)){
      clearTimeout(timer);
      timer=setTimeout(function(){
        var canvas;
        try { canvas=JSON.parse(String(value)); } catch (err) { return; }
        if(!canvas || typeof canvas!=="object" || Array.isArray(canvas)) return;
        fetch(api,{
          method:"PUT",
          credentials:"same-origin",
          headers:{"content-type":"application/json"},
          body:JSON.stringify({canvas:canvas})
        });
      },800);
    }
    return result;
  };
})();`;
}

export function injectCanvasBridge(html: string) {
  const tag = `<script>${canvasBridgeScript()}</script>`;
  if (html.includes("<head>")) return html.replace("<head>", `<head>${tag}`);
  if (html.includes("<HEAD>")) return html.replace("<HEAD>", `<HEAD>${tag}`);
  return `${tag}${html}`;
}
