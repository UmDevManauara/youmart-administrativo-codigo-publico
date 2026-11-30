CREATE TABLE public.tipos_servico (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  setor public.setor_app NOT NULL,
  nome text NOT NULL,
  criado_em timestamp with time zone NOT NULL DEFAULT now(),
  UNIQUE (setor, nome)
);

ALTER TABLE public.tipos_servico ENABLE ROW LEVEL SECURITY;
GRANT SELECT, INSERT, UPDATE, DELETE ON public.tipos_servico TO authenticated;
GRANT ALL ON public.tipos_servico TO service_role;

CREATE POLICY "tipos_servico_select_authenticated" ON public.tipos_servico
  FOR SELECT TO authenticated USING (true);
CREATE POLICY "tipos_servico_admin_insert" ON public.tipos_servico
  FOR INSERT TO authenticated WITH CHECK (has_role(auth.uid(), 'administrador'::app_role));
CREATE POLICY "tipos_servico_admin_update" ON public.tipos_servico
  FOR UPDATE TO authenticated USING (has_role(auth.uid(), 'administrador'::app_role));
CREATE POLICY "tipos_servico_admin_delete" ON public.tipos_servico
  FOR DELETE TO authenticated USING (has_role(auth.uid(), 'administrador'::app_role));

INSERT INTO public.tipos_servico (setor, nome) VALUES
  ('instalacao', 'Facial'), ('instalacao', 'Câmeras'), ('instalacao', 'Internet'), ('instalacao', 'Catraca'),
  ('eletrica', 'Quadro'), ('eletrica', 'Iluminação'), ('eletrica', 'Aterramento'), ('eletrica', 'Tomadas');