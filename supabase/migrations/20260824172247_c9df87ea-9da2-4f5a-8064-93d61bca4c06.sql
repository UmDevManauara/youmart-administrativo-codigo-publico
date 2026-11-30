CREATE TYPE public.etapa_status AS ENUM ('pendente', 'respondida', 'atrasada', 'finalizada');

CREATE TABLE public.etapas (
  id uuid NOT NULL DEFAULT gen_random_uuid() PRIMARY KEY,
  ordem_pedido_id text NOT NULL,
  criado_por uuid NOT NULL REFERENCES public.usuarios(id) ON DELETE CASCADE,
  responsavel_id uuid NOT NULL REFERENCES public.usuarios(id) ON DELETE CASCADE,
  descricao text NOT NULL,
  prazo timestamp with time zone NOT NULL,
  status public.etapa_status NOT NULL DEFAULT 'pendente',
  respondida_em timestamp with time zone,
  mensagem_resposta_id uuid REFERENCES public.mensagens(id) ON DELETE SET NULL,
  criado_em timestamp with time zone NOT NULL DEFAULT now(),
  atualizado_em timestamp with time zone NOT NULL DEFAULT now()
);

CREATE INDEX etapas_ordem_idx ON public.etapas (ordem_pedido_id, criado_em);
CREATE INDEX etapas_responsavel_idx ON public.etapas (responsavel_id, status);

GRANT SELECT, INSERT, UPDATE, DELETE ON public.etapas TO authenticated;
GRANT ALL ON public.etapas TO service_role;

ALTER TABLE public.etapas ENABLE ROW LEVEL SECURITY;

CREATE POLICY "etapas_select_authenticated" ON public.etapas
  FOR SELECT TO authenticated USING (true);

CREATE POLICY "etapas_insert_authenticated" ON public.etapas
  FOR INSERT TO authenticated WITH CHECK (criado_por = auth.uid());

CREATE POLICY "etapas_update_admin_ou_responsavel" ON public.etapas
  FOR UPDATE TO authenticated
  USING (public.has_role(auth.uid(), 'administrador') OR responsavel_id = auth.uid())
  WITH CHECK (public.has_role(auth.uid(), 'administrador') OR responsavel_id = auth.uid());

CREATE POLICY "etapas_delete_admin" ON public.etapas
  FOR DELETE TO authenticated USING (public.has_role(auth.uid(), 'administrador'));

CREATE OR REPLACE FUNCTION public.etapas_touch_atualizado_em()
RETURNS trigger
LANGUAGE plpgsql
SET search_path = public
AS $$
BEGIN
  NEW.atualizado_em = now();
  RETURN NEW;
END;
$$;

CREATE TRIGGER etapas_set_atualizado_em
  BEFORE UPDATE ON public.etapas
  FOR EACH ROW EXECUTE FUNCTION public.etapas_touch_atualizado_em();

ALTER PUBLICATION supabase_realtime ADD TABLE public.etapas;