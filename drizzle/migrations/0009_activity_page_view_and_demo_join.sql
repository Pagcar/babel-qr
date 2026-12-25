-- Adiciona rastreamento anônimo de visitas humanas (page_view) e entradas efetivas na demo (demo_join).
-- Privacidade preservada: apenas rota curta, país ISO e tipo; nunca IP, texto ou identidade.
ALTER TABLE public.activity_events DROP CONSTRAINT IF EXISTS activity_events_kind_check;
ALTER TABLE public.activity_events ADD CONSTRAINT activity_events_kind_check
  CHECK (kind = ANY (ARRAY['demo_start','demo_join','qr_session','pocket_turn','listing_click','ai_bot','page_view']));
