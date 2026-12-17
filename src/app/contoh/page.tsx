"use client";

import { Report } from "@/components/report/Report";
import { evaluate } from "@/lib/engine";
import { SAMPLE } from "@/lib/sample";

export default function Contoh() {
  return <Report s={SAMPLE} r={evaluate(SAMPLE.answers, "advanced")} sample />;
}
