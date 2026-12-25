import type { Metadata } from "next";
import { Suspense } from "react";
import ProjectsArchiveClient from "@/components/ProjectsArchiveClient";

export const metadata: Metadata = {
  title: "Projects | Tisee",
  description:
    "A curated archive of software, AI, virtual-world simulations, and fullstack projects built by Tisee.",
  alternates: {
    canonical: "/projects",
  },
};

export default function ProjectsPage() {
  return (
    <Suspense
      fallback={
        <div className="min-h-screen bg-white px-6 pb-24 pt-28 md:px-12">
          <div className="mx-auto max-w-6xl">
            <div className="h-10 w-48 animate-pulse rounded-lg bg-zinc-100" />
          </div>
        </div>
      }
    >
      <ProjectsArchiveClient />
    </Suspense>
  );
}
