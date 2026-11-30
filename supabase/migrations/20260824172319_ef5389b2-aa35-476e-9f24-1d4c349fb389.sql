CREATE EXTENSION IF NOT EXISTS pg_cron;

SELECT cron.schedule(
  'marcar-etapas-atrasadas',
  '*/5 * * * *',
  $$
  UPDATE public.etapas
     SET status = 'atrasada'
   WHERE status = 'pendente'
     AND prazo < now();
  $$
);