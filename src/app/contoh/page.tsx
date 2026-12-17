"use client";

import { Report } from "@/components/report/Report";
import { evaluate } from "@/lib/engine";
import type { Session } from "@/lib/store";

/** Contoh hasil (data fiktif) untuk tombol "Lihat contoh hasil" di landing. */
const SAMPLE: Session = {
  consent: true,
  tier: "advanced",
  paid: ["advanced"],
  planChosen: true,
  email: "mama@contoh.com",
  step: -1,
  startedAt: "2026-12-17T07:00:00.000Z",
  updatedAt: "2026-12-17T07:12:00.000Z",
  answers: {
    baby_age: "6wto3m",
    goal: "booster",
    rf_baby: ["none"],
    rf_mother: ["none"],
    method: "pump",
    formula: "some",
    pump_freq: "lt6",
    flange: "no",
    pump_pain: "pain",
    pump_type: "double",
    pump_output: "30to60",
    meds: ["estrogen_kb"],
    allergy: "yes",
    supplement: "yes_nohelp",
    hormonal: ["none"],
    pregnancy: ["none"],
    prior_lactation: "first",
    birth: ["none"],
    breast: ["none"],
  },
};

export default function Contoh() {
  return <Report s={SAMPLE} r={evaluate(SAMPLE.answers, "advanced")} sample />;
}
