import { Fragment } from "react";
import { cn } from "@/lib/cn";
import { parseRich, type RichSegment } from "@/lib/richtext";

function Segment({ s }: { s: RichSegment }) {
  let node: React.ReactNode = s.text;
  if (s.underline) node = <u className="underline-offset-2">{node}</u>;
  if (s.italic) node = <em>{node}</em>;
  if (s.bold) node = <strong className="font-bold">{node}</strong>;
  return node;
}

/**
 * Zobrazí text pořadatele s formátováním (**tučně**, *kurzíva*, __podtržení__, „# “ nadpis).
 * Barvu a velikost písma určí `className` (stejně jako dřív u <p>).
 */
export function RichText({ text, className }: { text: string; className?: string }) {
  const paragraphs = parseRich(text);
  return (
    <div className={cn("flex flex-col gap-3", className)}>
      {paragraphs.map((p, i) => (
        <p key={i}>
          {p.map((line, j) => (
            <Fragment key={j}>
              {j > 0 && !line.heading && !p[j - 1].heading ? <br /> : null}
              {line.heading ? (
                <span className="block font-display text-[1.35em] leading-tight font-extrabold tracking-wide uppercase">
                  {line.segments.map((s, k) => (
                    <Segment key={k} s={s} />
                  ))}
                </span>
              ) : (
                line.segments.map((s, k) => <Segment key={k} s={s} />)
              )}
            </Fragment>
          ))}
        </p>
      ))}
    </div>
  );
}
