import type { CSSProperties } from "react";
import Link from "next/link";
import Image from "next/image";
import { Chips } from "../UI";
import { questions } from "@/labs/questions";
import { demoFor } from "@/labs/catalog";
export function ProjectCard({
  id,
  small = false,
  eager = false,
}: {
  id: string;
  small?: boolean;
  eager?: boolean;
}) {
  const item = demoFor(id),
    Title = small ? "h3" : "h2";
  return (
    <Link
      prefetch={false}
      className={small ? "project small" : "project"}
      style={{ "--a": item.color } as CSSProperties}
      href={"/projects/" + id}
    >
      <div className="cover">
        <Image
          src={item.art || "/figures/" + (item.template || id) + ".svg"}
          fill
          sizes="(max-width: 760px) 90vw, (max-width: 1190px) 45vw, 30vw"
          style={{ objectFit: "contain" }}
          loading={eager ? "eager" : "lazy"}
          unoptimized
          alt=""
          className="drawing"
        />
      </div>
      <div className="info">
        <div className="meta">
          {item.area}
          {!small && <span>{item.date}</span>}
        </div>
        <Title>{item.title}</Title>
        {!small && (
          <>
            <p>{questions[item.model]}</p>
            <Chips list={item.skills} />
          </>
        )}
        <div className="launch">
          <i aria-hidden="true" />
          {small ? "Try demo" : "Open interactive demo"}
        </div>
      </div>
    </Link>
  );
}
