import type { Metadata } from "next";
import { AboutPage } from "@/components/sections/AboutPage";

export const metadata: Metadata = {
  title: "About me — Alisa (Xiao), UI/UX Designer",
  description:
    "Get to know Alisa (Xiao), a UI/UX designer from Bratislava: her story, her path into design, how she works and the tools she uses.",
};

export default function About() {
  return (
    <main>
      <AboutPage />
    </main>
  );
}
