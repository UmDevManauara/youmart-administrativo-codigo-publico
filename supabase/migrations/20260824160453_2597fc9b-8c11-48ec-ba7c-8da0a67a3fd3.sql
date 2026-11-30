CREATE TYPE public.app_role AS ENUM ('administrador', 'colaborador');
CREATE TYPE public.setor_app AS ENUM ('instalacao', 'eletrica');

CREATE TABLE public.usuarios (
  id uuid PRIMARY KEY REFERENCES auth.users(id) ON DELETE CASCADE,
  nome text NOT NULL,
  login text NOT NULL UNIQUE,
  setor public.setor_app,
  criado_em timestamptz NOT NULL DEFAULT now()
);

GRANT SELECT, INSERT, UPDATE, DELETE ON public.usuarios TO authenticated;
GRANT ALL ON public.usuarios TO service_role;
ALTER TABLE public.usuarios ENABLE ROW LEVEL SECURITY;

CREATE TABLE public.user_roles (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id uuid NOT NULL REFERENCES auth.users(id) ON DELETE CASCADE,
  role public.app_role NOT NULL,
  UNIQUE (user_id, role)
);

GRANT SELECT ON public.user_roles TO authenticated;
GRANT ALL ON public.user_roles TO service_role;
ALTER TABLE public.user_roles ENABLE ROW LEVEL SECURITY;

CREATE OR REPLACE FUNCTION public.has_role(_user_id uuid, _role public.app_role)
RETURNS boolean
LANGUAGE sql
STABLE
SECURITY DEFINER
SET search_path = public
AS $$
  SELECT EXISTS (
    SELECT 1 FROM public.user_roles WHERE user_id = _user_id AND role = _role
  )
$$;

CREATE POLICY "usuarios_select_authenticated" ON public.usuarios
  FOR SELECT TO authenticated USING (true);

CREATE POLICY "usuarios_admin_insert" ON public.usuarios
  FOR INSERT TO authenticated WITH CHECK (public.has_role(auth.uid(), 'administrador'));

CREATE POLICY "usuarios_admin_update" ON public.usuarios
  FOR UPDATE TO authenticated USING (public.has_role(auth.uid(), 'administrador'));

CREATE POLICY "usuarios_admin_delete" ON public.usuarios
  FOR DELETE TO authenticated USING (public.has_role(auth.uid(), 'administrador'));

CREATE POLICY "user_roles_select_authenticated" ON public.user_roles
  FOR SELECT TO authenticated USING (true);
