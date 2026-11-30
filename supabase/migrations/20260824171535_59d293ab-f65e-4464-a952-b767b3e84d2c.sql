-- Tipos de mensagem do chat interno
CREATE TYPE public.tipo_mensagem AS ENUM ('texto', 'imagem', 'video', 'arquivo');

-- Mensagens do chat de cada Ordem de Pedido.
-- ordem_pedido_id é texto por enquanto porque as Ordens ainda são mock;
-- quando a tabela de ordens existir, vira uma referência real.
CREATE TABLE public.mensagens (
  id uuid NOT NULL DEFAULT gen_random_uuid() PRIMARY KEY,
  ordem_pedido_id text NOT NULL,
  usuario_id uuid NOT NULL REFERENCES auth.users(id) ON DELETE CASCADE,
  tipo public.tipo_mensagem NOT NULL DEFAULT 'texto',
  conteudo text,
  url_midia text,
  mencoes uuid[] NOT NULL DEFAULT '{}',
  criado_em timestamp with time zone NOT NULL DEFAULT now()
);

CREATE INDEX mensagens_ordem_criado_idx ON public.mensagens (ordem_pedido_id, criado_em);

GRANT SELECT, INSERT, UPDATE, DELETE ON public.mensagens TO authenticated;
GRANT ALL ON public.mensagens TO service_role;

ALTER TABLE public.mensagens ENABLE ROW LEVEL SECURITY;

CREATE POLICY "mensagens_select_authenticated" ON public.mensagens
  FOR SELECT TO authenticated USING (true);

CREATE POLICY "mensagens_insert_own" ON public.mensagens
  FOR INSERT TO authenticated WITH CHECK (usuario_id = auth.uid());

CREATE POLICY "mensagens_update_own" ON public.mensagens
  FOR UPDATE TO authenticated USING (usuario_id = auth.uid());

CREATE POLICY "mensagens_delete_own" ON public.mensagens
  FOR DELETE TO authenticated USING (usuario_id = auth.uid());

-- Realtime
ALTER TABLE public.mensagens REPLICA IDENTITY FULL;
ALTER PUBLICATION supabase_realtime ADD TABLE public.mensagens;

-- Controle de leitura por usuário/ordem (contador de não lidas)
CREATE TABLE public.leituras_ordem (
  usuario_id uuid NOT NULL REFERENCES auth.users(id) ON DELETE CASCADE,
  ordem_pedido_id text NOT NULL,
  lido_em timestamp with time zone NOT NULL DEFAULT now(),
  PRIMARY KEY (usuario_id, ordem_pedido_id)
);

GRANT SELECT, INSERT, UPDATE, DELETE ON public.leituras_ordem TO authenticated;
GRANT ALL ON public.leituras_ordem TO service_role;

ALTER TABLE public.leituras_ordem ENABLE ROW LEVEL SECURITY;

CREATE POLICY "leituras_own_select" ON public.leituras_ordem
  FOR SELECT TO authenticated USING (usuario_id = auth.uid());

CREATE POLICY "leituras_own_insert" ON public.leituras_ordem
  FOR INSERT TO authenticated WITH CHECK (usuario_id = auth.uid());

CREATE POLICY "leituras_own_update" ON public.leituras_ordem
  FOR UPDATE TO authenticated USING (usuario_id = auth.uid());