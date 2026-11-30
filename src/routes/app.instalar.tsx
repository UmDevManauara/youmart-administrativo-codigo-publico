import { createFileRoute } from "@tanstack/react-router";
import { Share2, MoreHorizontal, Download, Apple, Smartphone, Check } from "lucide-react";
import { useEffect, useState } from "react";

type PromptEvent = Event & { prompt: () => Promise<void>; userChoice: Promise<{ outcome: string }> };


export const Route = createFileRoute("/app/instalar")({
  head: () => ({
    meta: [
      { title: "Instalar Youmart PWA" },
      {
        name: "description",
        content: "Tutorial de instalação do app Youmart Administrativo para iOS e Android.",
      },
      { property: "og:title", content: "Instalar Youmart PWA" },
      {
        property: "og:description",
        content: "Saiba como instalar o app Youmart no seu celular Android ou iPhone.",
      },
    ],
  }),
  component: InstalarPage,
});

function InstalarPage() {
  const [promptEvent, setPromptEvent] = useState<PromptEvent | null>(null);
  const [instalado, setInstalado] = useState(false);

  useEffect(() => {
    const onPrompt = (event: Event) => {
      event.preventDefault();
      setPromptEvent(event as PromptEvent);
    };
    const onInstalled = () => {
      setInstalado(true);
      setPromptEvent(null);
    };
    window.addEventListener("beforeinstallprompt", onPrompt);
    window.addEventListener("appinstalled", onInstalled);
    if (window.matchMedia("(display-mode: standalone)").matches) setInstalado(true);
    return () => {
      window.removeEventListener("beforeinstallprompt", onPrompt);
      window.removeEventListener("appinstalled", onInstalled);
    };
  }, []);

  const instalar = async () => {
    if (!promptEvent) return;
    await promptEvent.prompt();
    const escolha = await promptEvent.userChoice.catch(() => null);
    if (escolha?.outcome === "accepted") setInstalado(true);
    setPromptEvent(null);
  };

  return (

    <div className="min-h-screen bg-background text-foreground">
      <header className="sticky top-0 z-10 border-b border-border bg-background/95 backdrop-blur">
        <div className="mx-auto max-w-3xl px-4 py-3">
          <h1 className="text-lg font-bold">Instalar Youmart</h1>
          <p className="text-xs text-muted-foreground">App para colaboradores de campo</p>
        </div>
      </header>

      <main className="mx-auto max-w-3xl px-4 py-6">
        <p className="mb-6 text-sm text-muted-foreground">
          Siga as instruções abaixo para adicionar o app à tela inicial do seu celular. Assim, você abre o Youmart
          com apenas um toque, como qualquer outro aplicativo.
        </p>

        <section className="mb-6 rounded-2xl border border-border bg-card p-5">
          <div className="mb-4 flex items-center gap-2">
            <Apple className="size-5 text-[#A2AAAD]" />
            <h2 className="text-lg font-semibold">iPhone (Safari)</h2>
          </div>
          <ol className="space-y-3 text-sm text-muted-foreground">
            <li className="flex items-start gap-3">
              <span className="flex size-5 shrink-0 items-center justify-center rounded-full bg-secondary text-xs font-semibold text-foreground">1</span>
              <span>Abra esta página no <strong>Safari</strong> e toque no ícone <Share2 className="mx-1 inline size-4" /> de <strong>Compartilhar</strong> (barra inferior ou superior).</span>
            </li>
            <li className="flex items-start gap-3">
              <span className="flex size-5 shrink-0 items-center justify-center rounded-full bg-secondary text-xs font-semibold text-foreground">2</span>
              <span>Role o menu para baixo e toque em <strong>Adicionar à Tela de Início</strong>.</span>
            </li>
            <li className="flex items-start gap-3">
              <span className="flex size-5 shrink-0 items-center justify-center rounded-full bg-secondary text-xs font-semibold text-foreground">3</span>
              <span>Confirme o nome e toque em <strong>Adicionar</strong>. Pronto — o ícone do Youmart aparece na tela inicial.</span>
            </li>
          </ol>
        </section>

        <section className="rounded-2xl border border-border bg-card p-5">
          <div className="mb-4 flex items-center gap-2">
            <Smartphone className="size-5 text-[#3DDC84]" />
            <h2 className="text-lg font-semibold">Android (Chrome)</h2>
          </div>

          {instalado ? (
            <div className="mb-4 flex items-center gap-2 rounded-xl border border-border bg-secondary/50 px-4 py-3 text-sm">
              <Check className="size-4 text-sector" />
              App já instalado neste dispositivo.
            </div>
          ) : promptEvent ? (
            <button
              onClick={instalar}
              className="mb-4 inline-flex w-full items-center justify-center gap-2 rounded-xl bg-sector px-4 py-3 text-sm font-semibold text-sector-foreground transition-opacity hover:opacity-90"
            >
              <Download className="size-4" />
              Instalar app
            </button>
          ) : null}

          <p className="mb-3 text-xs text-muted-foreground">Ou instale manualmente:</p>

          <ol className="space-y-3 text-sm text-muted-foreground">
            <li className="flex items-start gap-3">
              <span className="flex size-5 shrink-0 items-center justify-center rounded-full bg-secondary text-xs font-semibold text-foreground">1</span>
              <span>Abra esta página no <strong>Chrome</strong> e toque no menu <MoreHorizontal className="mx-1 inline size-4" /> no canto superior direito.</span>
            </li>
            <li className="flex items-start gap-3">
              <span className="flex size-5 shrink-0 items-center justify-center rounded-full bg-secondary text-xs font-semibold text-foreground">2</span>
              <span>Selecione <strong>Adicionar à tela inicial</strong> ou <strong>Instalar app</strong>.</span>
            </li>
            <li className="flex items-start gap-3">
              <span className="flex size-5 shrink-0 items-center justify-center rounded-full bg-secondary text-xs font-semibold text-foreground">3</span>
              <span>Confirme a instalação. O app aparece no menu de aplicativos e pode ser aberto direto pelo ícone.</span>
            </li>
          </ol>
        </section>

        <div className="mt-6 flex flex-col items-center justify-center gap-2 rounded-2xl border border-border bg-card p-5">
          <Download className="size-6 text-sector" />
          <p className="text-sm font-medium">Prefere usar pelo navegador?</p>
          <p className="text-xs text-muted-foreground">Você também pode acessar o app normalmente pelo Chrome/Safari sem instalar.</p>
        </div>
      </main>
    </div>
  );
}
