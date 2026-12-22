import type { Metadata } from "next";
import ReadingPlan from "@/components/ReadingPlan";

export const metadata: Metadata = {
  title: "Reading Plan — Genesis to Revelation | EveryVerse.online",
  description:
    "Read one chapter a day from Genesis to Revelation and check off your progress through the whole Bible.",
  openGraph: {
    title: "Reading Plan — Genesis to Revelation",
    description:
      "One chapter a day through the whole Bible, with progress saved on your device.",
    type: "website",
  },
};

export default function ReadingPlanPage() {
  return <ReadingPlan />;
}
