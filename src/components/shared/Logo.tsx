import { Link } from "@tanstack/react-router";
import logoFull from "@/assets/logo-full.png";
import logoMark from "@/assets/logo-mark.png";
import { cn } from "@/lib/utils";

export function Logo({
  variant = "full",
  className,
  linkTo = "/",
}: {
  variant?: "full" | "mark";
  className?: string;
  linkTo?: string | null;
}) {
  const img =
    variant === "full" ? (
      <img
        src={logoFull}
        alt="मध्य प्रदेश दर्पण — Madhya Pradesh Darpan"
        className={cn("h-11 w-auto md:h-14", className)}
        width={280}
        height={90}
      />
    ) : (
      <img
        src={logoMark}
        alt="MP Darpan"
        className={cn("h-10 w-10", className)}
        width={40}
        height={40}
      />
    );

  if (linkTo === null) return img;
  return (
    <Link to={linkTo} className="inline-flex items-center" aria-label="Madhya Pradesh Darpan — Home">
      {img}
    </Link>
  );
}
