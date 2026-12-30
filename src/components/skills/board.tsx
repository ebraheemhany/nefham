import Image from "next/image";
import type { CSSProperties } from "react";
import type { Moment, World } from "@/lib/skills/robot";

/** How far one step moves on the picture, as a part of a piece's own width: the pieces were rendered this way. */
const ACROSS = 0.40406;
const DOWN = 0.23328;

type Props = { world: World; at: Pick<Moment, "robot" | "taken">; mood: "still" | "stuck" | "won"; label: string };

/** The world in 3D: pieces rendered at one scale from one corner, stacked from back to front. */
export function Board({ world, at, mood, label }: Props) {
  const rows = world.cells.length;
  const left = (column: number, row: number) => (column - row + rows - 1) * ACROSS;
  const top = (column: number, row: number) => (column + row) * DOWN;
  const width = (world.width + rows - 2) * ACROSS + 1;
  const height = (world.width + rows - 2) * DOWN + 1;
  const spot = (column: number, row: number, layer: number) =>
    ({ "--x": left(column, row) / width, "--y": top(column, row) / height, zIndex: (column + row) * 10 + layer }) as CSSProperties;
  const piece = (name: string, column: number, row: number, layer: number, extra = {}) => (
    <Image
      key={`${name}-${column}-${row}`}
      src={`/skills/${name}.webp`}
      alt=""
      width={420}
      height={420}
      sizes="180px"
      loading="eager"
      draggable={false}
      className="piece"
      style={spot(column, row, layer)}
      {...extra}
    />
  );

  return (
    <div role="img" aria-label={label} className="board3d" data-mood={mood} style={{ "--w": 1 / width, "--ratio": width / height, "--size": width } as CSSProperties}>
      {world.cells.map((cells, row) =>
        cells.map((cell, column) =>
          cell.ground ? (
            <span key={`${column}-${row}`} className="cell">
              {piece((column + row) % 2 ? "tile" : "tile2", column, row, 0)}
              {cell.goal && piece("goal", column, row, 1)}
              {cell.block && piece(cell.block, column, row, 2)}
              {cell.star && piece("star", column, row, 3, { "data-taken": at.taken.includes(`${column},${row}`), className: "piece piece-star" })}
            </span>
          ) : null,
        ),
      )}
      <span className="piece robot" style={spot(at.robot.column, at.robot.row, 5)}>
        {[0, 1, 2, 3].map((heading) => (
          <Image
            key={heading}
            src={`/skills/robot-${heading}.webp`}
            alt=""
            width={420}
            height={420}
            sizes="180px"
            loading="eager"
            draggable={false}
            data-on={heading === at.robot.heading}
          />
        ))}
      </span>
    </div>
  );
}
