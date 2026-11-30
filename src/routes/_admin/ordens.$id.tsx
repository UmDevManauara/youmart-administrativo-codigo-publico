import { createFileRoute } from "@tanstack/react-router";
import { OrdemChat } from "@/components/OrdemChat";
import { prefetchOrdemChat } from "@/lib/ordemQueries";

export const Route = createFileRoute("/_admin/ordens/$id")({
  loader: ({ params, context }) => prefetchOrdemChat(context.queryClient, params.id),
  head: () => ({
    meta: [
      { title: "Conversa da Ordem — Youmart Administrativo" },
      {
        name: "description",
        content: "Conversa da ordem de serviço no painel administrativo.",
      },
      { property: "og:title", content: "Conversa da Ordem — Youmart Administrativo" },
      { property: "og:description", content: "Conversa da ordem no painel administrativo." },
    ],
  }),
  component: () => {
    const { id } = Route.useParams();
    return <OrdemChat id={id} backTo="/ordens" />;
  },
});
