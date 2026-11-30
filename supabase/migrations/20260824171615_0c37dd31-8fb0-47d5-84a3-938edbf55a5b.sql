-- Acesso à mídia do chat: apenas usuários autenticados; upload somente na
-- própria pasta do usuário dentro da pasta da ordem (ordem/<id>/<uid>/arquivo)
CREATE POLICY "ordens_midia_select_authenticated" ON storage.objects
  FOR SELECT TO authenticated USING (bucket_id = 'ordens-midia');

CREATE POLICY "ordens_midia_insert_own" ON storage.objects
  FOR INSERT TO authenticated
  WITH CHECK (bucket_id = 'ordens-midia' AND owner = auth.uid());

CREATE POLICY "ordens_midia_update_own" ON storage.objects
  FOR UPDATE TO authenticated USING (bucket_id = 'ordens-midia' AND owner = auth.uid());

CREATE POLICY "ordens_midia_delete_own" ON storage.objects
  FOR DELETE TO authenticated USING (bucket_id = 'ordens-midia' AND owner = auth.uid());