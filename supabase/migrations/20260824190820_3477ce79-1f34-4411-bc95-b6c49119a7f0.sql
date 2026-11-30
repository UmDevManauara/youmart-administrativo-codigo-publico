ALTER TABLE public.usuarios ADD COLUMN IF NOT EXISTS pin text;

-- Restringe leitura: authenticated só pode ler colunas não sensíveis
REVOKE SELECT ON public.usuarios FROM authenticated;
GRANT SELECT (id, nome, login, setor, criado_em) ON public.usuarios TO authenticated;
GRANT INSERT, UPDATE, DELETE ON public.usuarios TO authenticated;
GRANT ALL ON public.usuarios TO service_role;

-- Somente administradores podem consultar os PINs
CREATE OR REPLACE FUNCTION public.admin_listar_pins()
RETURNS TABLE (usuario_id uuid, pin text)
LANGUAGE plpgsql
STABLE
SECURITY DEFINER
SET search_path = public
AS $$
BEGIN
  IF NOT public.has_role(auth.uid(), 'administrador'::app_role) THEN
    RAISE EXCEPTION 'Apenas administradores podem consultar PINs';
  END IF;
  RETURN QUERY SELECT u.id, u.pin FROM public.usuarios u WHERE u.pin IS NOT NULL;
END;
$$;

REVOKE ALL ON FUNCTION public.admin_listar_pins() FROM public, anon;
GRANT EXECUTE ON FUNCTION public.admin_listar_pins() TO authenticated;