import { createFileRoute } from "@tanstack/react-router";
import { BlockQuiz } from "@/components/BlockQuiz";

export const Route = createFileRoute("/")({
  head: () => ({
    meta: [
      { title: "THEKPER | Show What You Know, Your Way" },
      { name: "description", content: "Create a learner profile, choose your accessibility preferences, and complete the 10-question CESC Block Blast quiz." },
      { property: "og:title", content: "THEKPER | CESC Block Blast" },
      { property: "og:description", content: "The keeper of learning where learners can show their knowledge in their own way." },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary_large_image" },
    ],
  }),
  component: Index,
});

function Index() {
  return <BlockQuiz />;
}
