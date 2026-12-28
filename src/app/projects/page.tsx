import type { Metadata } from "next";
import { Suspense } from "react";
import ProjectsArchiveClient, { ProjectsArchive } from "@/components/ProjectsArchiveClient";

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
    <Suspense fallback={<ProjectsArchive />}>
      <ProjectsArchiveClient />
    </Suspense>
  );
}
