REVOKE SELECT ON public.usuarios FROM authenticated;
GRANT SELECT (id, nome, login, setor, criado_em, telefone, cargo) ON public.usuarios TO authenticated;
GRANT INSERT, UPDATE, DELETE ON public.usuarios TO authenticated;
GRANT ALL ON public.usuarios TO service_role;