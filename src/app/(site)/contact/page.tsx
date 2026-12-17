import type { Metadata } from "next";
import { PageMotion } from "@/components/motion/PageMotion";
import { ContactPage } from "@/components/sections/ContactPage";
import { pageMetadata } from "@/lib/seo";

export const metadata: Metadata = pageMetadata({
  path: "/contact",
  title: "Write me — Alisa (Xiao), UI/UX Designer",
  description:
    "Write to Alisa (Xiao), a UI/UX designer from Bratislava looking for a full-time role in a product team. She replies within 1 working day.",
});

export default function Contact() {
  return (
    <main>
      <PageMotion>
        <ContactPage />
      </PageMotion>
    </main>
  );
}
