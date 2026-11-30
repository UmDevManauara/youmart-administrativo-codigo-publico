import { useEffect, useState } from "react";
import { FileDown } from "lucide-react";
import { urlAssinada, type Mensagem } from "@/lib/mensagens";

export function Midia({ mensagem }: { mensagem: Mensagem }) {
  const [url, setUrl] = useState<string | null>(null);

  useEffect(() => {
    let ativo = true;
    if (!mensagem.url_midia) return;
    void urlAssinada(mensagem.url_midia).then((u) => {
      if (ativo) setUrl(u);
    });
    return () => {
      ativo = false;
    };
  }, [mensagem.url_midia]);

  if (!mensagem.url_midia) return null;
  const nome = mensagem.url_midia.split("/").pop() ?? "arquivo";

  if (!url) {
    return <div className="mb-1 h-40 w-52 animate-pulse rounded-xl bg-elevated" />;
  }

  if (mensagem.tipo === "imagem") {
    return (
      <a href={url} target="_blank" rel="noreferrer">
        <img
          src={url}
          alt={mensagem.conteudo ?? "Imagem enviada na conversa da ordem"}
          loading="lazy"
          className="mb-1 max-h-72 w-full rounded-xl object-cover"
        />
      </a>
    );
  }

  if (mensagem.tipo === "video") {
    return (
      <video src={url} controls playsInline className="mb-1 max-h-72 w-full rounded-xl" />
    );
  }

  return (
    <a
      href={url}
      target="_blank"
      rel="noreferrer"
      className="mb-1 flex items-center gap-2 rounded-xl bg-elevated px-3 py-2 text-[12.5px] font-medium"
    >
      <FileDown className="size-4 shrink-0 text-sector" />
      <span className="truncate">{nome}</span>
    </a>
  );
}
