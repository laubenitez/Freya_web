"use client";

import { useEffect } from "react";
import { usePathname } from "next/navigation";

export default function RouteBodyClass() {
  const pathname = usePathname();

  useEffect(() => {
    document.body.dataset.home = pathname === "/" ? "true" : "false";
  }, [pathname]);

  return null;
}