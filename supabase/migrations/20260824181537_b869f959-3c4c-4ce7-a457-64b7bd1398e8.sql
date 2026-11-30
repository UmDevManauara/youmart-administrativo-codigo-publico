CREATE TYPE public.prioridade_ordem AS ENUM ('baixa', 'media', 'alta', 'urgente');
CREATE TYPE public.status_ordem AS ENUM ('aberta', 'concluida');

CREATE TABLE public.ordens (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  titulo text NOT NULL,
  setor public.setor_app NOT NULL,
  tipo text NOT NULL,
  prioridade public.prioridade_ordem NOT NULL DEFAULT 'media',
  status public.status_ordem NOT NULL DEFAULT 'aberta',
  criado_por uuid REFERENCES public.usuarios(id) ON DELETE SET NULL,
  criado_em timestamp with time zone NOT NULL DEFAULT now(),
  atualizado_em timestamp with time zone NOT NULL DEFAULT now()
);

GRANT SELECT, INSERT, UPDATE, DELETE ON public.ordens TO authenticated;
GRANT ALL ON public.ordens TO service_role;

ALTER TABLE public.ordens ENABLE ROW LEVEL SECURITY;

CREATE POLICY "ordens_select_authenticated" ON public.ordens FOR SELECT TO authenticated USING (true);
CREATE POLICY "ordens_insert_authenticated" ON public.ordens FOR INSERT TO authenticated WITH CHECK (true);
CREATE POLICY "ordens_update_admin_ou_criador" ON public.ordens FOR UPDATE TO authenticated USING (has_role(auth.uid(), 'administrador'::app_role) OR criado_por = auth.uid()) WITH CHECK (true);
CREATE POLICY "ordens_delete_admin_ou_criador" ON public.ordens FOR DELETE TO authenticated USING (has_role(auth.uid(), 'administrador'::app_role) OR criado_por = auth.uid());

-- Trigger de atualizado_em
CREATE OR REPLACE FUNCTION public.ordens_touch_atualizado_em()
RETURNS TRIGGER AS $$
BEGIN
  NEW.atualizado_em = now();
  RETURN NEW;
END;
$$ LANGUAGE plpgsql SET search_path = public;

CREATE TRIGGER ordens_set_atualizado_em
BEFORE UPDATE ON public.ordens
FOR EACH ROW EXECUTE FUNCTION public.ordens_touch_atualizado_em();

-- Insere as ordens de exemplo como registros reais
INSERT INTO public.ordens (id, titulo, setor, tipo, prioridade, status, criado_por, criado_em, atualizado_em)
VALUES
  (gen_random_uuid(), 'Ópera de Paris — Colocar facial', 'instalacao', 'Facial', 'urgente', 'aberta', NULL, now(), now()),
  (gen_random_uuid(), 'Shopping Ponta Negra — Câmeras do estoque', 'instalacao', 'Câmeras', 'alta', 'aberta', NULL, now(), now()),
  (gen_random_uuid(), 'Loja Centro — Troca do quadro de distribuição', 'eletrica', 'Quadro', 'urgente', 'aberta', NULL, now(), now()),
  (gen_random_uuid(), 'Depósito Adrianópolis — Internet do escritório', 'instalacao', 'Internet', 'media', 'aberta', NULL, now(), now()),
  (gen_random_uuid(), 'Filial Cidade Nova — Iluminação da doca', 'eletrica', 'Iluminação', 'alta', 'aberta', NULL, now(), now()),
  (gen_random_uuid(), 'Matriz — Aterramento da sala técnica', 'eletrica', 'Aterramento', 'media', 'aberta', NULL, now(), now()),
  (gen_random_uuid(), 'Quiosque Manauara — Instalar catraca', 'instalacao', 'Catraca', 'baixa', 'aberta', NULL, now(), now()),
  (gen_random_uuid(), 'CD Distrito — Revisão de tomadas 220v', 'eletrica', 'Tomadas', 'baixa', 'aberta', NULL, now(), now());

-- Limpa linha de teste com id antigo em texto
DELETE FROM public.leituras_ordem;

-- Converte mensagens.ordem_pedido_id de text para uuid
ALTER TABLE public.mensagens DROP CONSTRAINT IF EXISTS mensagens_ordem_pedido_id_fkey;
ALTER TABLE public.mensagens ALTER COLUMN ordem_pedido_id DROP NOT NULL;
ALTER TABLE public.mensagens ALTER COLUMN ordem_pedido_id TYPE uuid USING ordem_pedido_id::uuid;
ALTER TABLE public.mensagens ALTER COLUMN ordem_pedido_id SET NOT NULL;
ALTER TABLE public.mensagens ADD CONSTRAINT mensagens_ordem_pedido_id_fkey FOREIGN KEY (ordem_pedido_id) REFERENCES public.ordens(id) ON DELETE CASCADE;

-- Converte etapas.ordem_pedido_id de text para uuid
ALTER TABLE public.etapas DROP CONSTRAINT IF EXISTS etapas_ordem_pedido_id_fkey;
ALTER TABLE public.etapas ALTER COLUMN ordem_pedido_id DROP NOT NULL;
ALTER TABLE public.etapas ALTER COLUMN ordem_pedido_id TYPE uuid USING ordem_pedido_id::uuid;
ALTER TABLE public.etapas ALTER COLUMN ordem_pedido_id SET NOT NULL;
ALTER TABLE public.etapas ADD CONSTRAINT etapas_ordem_pedido_id_fkey FOREIGN KEY (ordem_pedido_id) REFERENCES public.ordens(id) ON DELETE CASCADE;

-- Converte leituras_ordem.ordem_pedido_id de text para uuid
ALTER TABLE public.leituras_ordem DROP CONSTRAINT IF EXISTS leituras_ordem_pkey;
ALTER TABLE public.leituras_ordem DROP CONSTRAINT IF EXISTS leituras_ordem_ordem_pedido_id_fkey;
ALTER TABLE public.leituras_ordem ALTER COLUMN ordem_pedido_id DROP NOT NULL;
ALTER TABLE public.leituras_ordem ALTER COLUMN ordem_pedido_id TYPE uuid USING ordem_pedido_id::uuid;
ALTER TABLE public.leituras_ordem ALTER COLUMN ordem_pedido_id SET NOT NULL;
ALTER TABLE public.leituras_ordem ADD CONSTRAINT leituras_ordem_ordem_pedido_id_fkey FOREIGN KEY (ordem_pedido_id) REFERENCES public.ordens(id) ON DELETE CASCADE;
ALTER TABLE public.leituras_ordem ADD PRIMARY KEY (usuario_id, ordem_pedido_id);

-- Adiciona ordens à publicação realtime
ALTER PUBLICATION supabase_realtime ADD TABLE public.ordens;