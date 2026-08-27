import { canvasEmbedSrc } from "../lib/canvas";

export function BoardCanvas({
  boardId,
  title,
}: {
  boardId: string;
  title: string;
}) {
  return (
    <iframe
      title={title}
      src={canvasEmbedSrc(boardId)}
      className="mt-4 h-[min(80vh,880px)] w-full rounded-2xl border border-white/10 bg-black"
    />
  );
}
