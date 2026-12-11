import { createFileRoute } from "@tanstack/react-router";
import { ThekperApp } from "@/components/thekper/ThekperApp";

export const Route = createFileRoute("/")({
  head: () => ({
    meta: [
      { title: "THEKPER — Learning, Kept Personal" },
      {
        name: "description",
        content: "Create your learner profile, choose your supports, and follow your learning journey with THEKPER.",
      },
      { property: "og:title", content: "THEKPER — Learning, Kept Personal" },
      {
        property: "og:description",
        content: "The keeper of learning where learners can show their knowledge in their own way.",
      },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary_large_image" },
    ],
  }),
  component: Index,
});

function Index() {
  return <ThekperApp />;
}
