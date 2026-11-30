import { createServerFn } from "@tanstack/react-start";
import { requireSupabaseAuth } from "@/integrations/supabase/auth-middleware";

export const garantirPerfilAdminOAuth = createServerFn({ method: "POST" })
  .middleware([requireSupabaseAuth])
  .handler(async ({ context }) => {
    const { garantirAdminOAuthNoBanco } = await import("./usuarios.server");
    return garantirAdminOAuthNoBanco(context.userId);
  });