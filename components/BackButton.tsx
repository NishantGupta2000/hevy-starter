"use client";

import { useRouter } from "next/navigation";
import { BackIcon } from "./icons";
import { roundButton } from "./Screen";

/** Returns to the previous screen, or Home when this one was opened directly. */
export function BackButton() {
  const router = useRouter();
  const goBack = () => (window.history.length > 1 ? router.back() : router.push("/"));
  return (
    <button type="button" aria-label="Back" onClick={goBack} className={roundButton}><BackIcon /></button>
  );
}
