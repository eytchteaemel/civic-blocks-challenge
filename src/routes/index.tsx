import { createFileRoute } from "@tanstack/react-router";
import { BlockQuiz } from "@/components/BlockQuiz";

export const Route = createFileRoute("/")({
  head: () => ({
    meta: [
      { title: "CESC Block Blast Quiz" },
      { name: "description", content: "A 10-question block-building quiz on community engagement, solidarity and citizenship." },
      { property: "og:title", content: "CESC Block Blast Quiz" },
      { property: "og:description", content: "Drag or speak your answer to complete each missing block." },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary_large_image" },
    ],
  }),
  component: Index,
});

function Index() {
  return <BlockQuiz />;
}
