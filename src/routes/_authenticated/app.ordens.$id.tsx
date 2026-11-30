import { createFileRoute } from "@tanstack/react-router";
import { OrdemChat } from "@/components/OrdemChat";
import { prefetchOrdemChat } from "@/lib/ordemQueries";

export const Route = createFileRoute("/_authenticated/app/ordens/$id")({
  loader: ({ params, context }) => prefetchOrdemChat(context.queryClient, params.id),
  head: () => ({
    meta: [
      { title: "Conversa da Ordem — Youmart Administrativo" },
      {
        name: "description",
        content: "Conversa da ordem de campo com etapas pendentes, respostas e histórico da equipe.",
      },
      { property: "og:title", content: "Conversa da Ordem — Youmart Administrativo" },
      {
        property: "og:description",
        content: "Histórico completo da ordem: mensagens, etapas criadas e respostas dos técnicos.",
      },
    ],
  }),
  component: () => {
    const { id } = Route.useParams();
    return <OrdemChat id={id} backTo="/app/ordens" />;
  },
});
