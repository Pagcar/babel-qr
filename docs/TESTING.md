# Testes e validações

## Como reproduzir
- 2026-11-14 CTAs: 319 testes Bun passaram; build automático OK 12:09:42 UTC. Chromium verificou HTTP 200 e oito links/estado atual em cada segmento; cliques Airbnb→quiosques→transporte e catálogo→Airbnb; inglês e celular 390×844 sem overflow ou pageerror. Capturas desktop/celular inspecionadas. Nenhuma página duplicada, alteração operacional ou publicação.
- Tipos: `bunx tsgo --noEmit`
- Unitários: `bun test` (suítes em `tests/core/*` e `tests/security/secrets.test.ts`)

## Último resultado real
| Data | Tipos | Testes |
|---|---|---|
| 2026-10-13 | limpo | 251 pass / 0 fail, 840 expects, 29 arquivos |
| 2026-10-25 (SEO) | build automático OK às 19:13:07 UTC | 9 pass / 0 fail (`seo-foundation` + `directory`) |

Verificação HTTP de SEO (2026-10-25): 89 URLs do sitemap no preview retornam 200, título/descrição únicos, og:title, og:description, og:type, twitter:card e html lang presentes. Home publicada já entrega lang pt-BR e OG completo; nenhuma publicação efetuada nesta tarefa.

## Cobertura existente (por arquivo de teste)
autorização, RBAC, capacidades, entitlements, flags/admin, máquina de conversa e de utterances, canal/ponto, dispatch, ledger de créditos, pacotes, pricing, motor econômico, payment-mode, flags de pagamento, gateway Efí, offline e licença, indicações e recompensas, risco Jev, abuso, QR, SEO, segurança e varredura de segredos.

## Validações manuais registradas
- Checkout Stripe em modo teste (pacote 100 min) concluído com crédito via webhook [declarado em sessão anterior; reexecução: NV].

## Não verificado / pendente
- 2026-10-27 — anúncios: páginas públicas home, /hoteis e /auth inspecionadas com Chromium; formulário de cadastro PT-BR abriu, e-mail/senha obrigatórios, sem erros de página observados na última verificação. Nenhuma submissão, confirmação de e-mail ou conversão validada. Google Ads/Meta status retornaram connected=false. Só documentos alterados; testes de aplicação não executados nesta pesquisa.
- 2026-10-24 — auth emails: seis templates renderizados com React Email; preview signup inspecionado no Chromium; preview sem credencial e webhook sem assinatura retornam 401; 3 testes de segredos passaram. Entrega real e confirmação pelo link não verificadas (DNS/publicação pendentes).
- 2026-10-24 — base Lovable Emails: 3 testes de segurança passaram (`bunx vitest run tests/security/secrets.test.ts`); POST de preview sem credencial retorna 401 Unauthorized; build automático OK. Envio real não realizado: domínio em verificação DNS e nenhum template/gatilho solicitado.
- Jornada bilateral completa em dois navegadores/celulares reais.
- Pagamento live de baixo valor.
- Responsividade da tela de atendimento em Android/iPhone.

## 2026-11-14 — Atendimento remoto e descoberta
- `bun test`: 312 pass, 0 fail; `bunx vitest run tests/core/seo-foundation.test.ts`: 5 pass. A tentativa de executar todas as suítes com Vitest não carregou os 14 arquivos legados que importam bun:test; executados com sucesso pelo Bun, sem alteração dos testes.
- Build automático OK (11:57:38 UTC); nenhuma checagem manual de tipos/build.
- Chromium: navegação Home → /airbnb, alternância PT/EN, hotéis/restaurantes/funcionamento com um H1, sem pageerror; celular 390×844 sem overflow horizontal.
- sitemap XML 200, 91 URLs incluindo /airbnb; llms-full.txt 200 com contexto de temporada. Nada publicado; nova indexação e conversação bilateral não testadas nesta tarefa editorial.

## 2026-11-14 — Quatro alertas de segurança selecionados
- `bun test`: 319 pass / 0 fail, 41 arquivos. Teste com mocks Vitest isolado como `.vitest.ts`, incluído na configuração Vitest para não quebrar Bun.
- `bunx vitest run tests/core/invite-security.test.ts tests/core/efi-webhook-auth.vitest.ts tests/core/azure-token-access.test.ts tests/core/authorization.test.ts tests/core/efi-gateway.test.ts tests/core/billing.test.ts tests/security/secrets.test.ts`: 62 pass / 0 fail, 7 arquivos.
- Cobertura: injeção PostgREST em prévia/aceite, formatos válidos e limites; webhook Efí sem segredo/prova; atendente atual versus removido ou membro de outro estabelecimento; cobrança e segredos.
- Verificação básica de segurança concluída sem alertas; não executa análise profunda de código. Somente quatro registros selecionados marcados corrigidos, demais preservados.
- Metadados de todas as páginas inspecionados: nenhum head ausente em página de conteúdo; layout autenticado e verificação Google não são páginas de conteúdo. Sem alterações SEO.
- Sem build/typecheck manual (harness automático), publicação ou chamadas a provedores reais. Tokens Azure previamente emitidos expiram em até 540 segundos; revogação antecipada e testes em aparelhos reais [NV].

## 2026-12-15 — Turnos alternados compartilhados
- Testes novos em tests/core/conversation-turns.test.ts: alternância, envio simultâneo em persistência in-memory, idempotência, espera por reprodução, falhas, timeout SENT e catálogo pago de 27 idiomas; nenhum acesso ao banco real/provedor de voz.
- Vitest completo: 209 testes passaram; 14 suítes legadas não carregam bun:test no Vitest. Mesmas suítes passaram no Bun (331 testes antes do último teste de desempate); execução final registrada abaixo. Não alterados testes legados fora do escopo.
- Segurança básica: nenhum achado; teste de segredos passou; rg ID_GUARDIAN_API_KEY|VIO_API_KEY em arquivos de navegador vazio. Não executada análise profunda, nem alterados findings.
- Auditoria PagCar exigida nas instruções: scripts/auditoria/rodar-tudo.sh não existe neste TouristTalk; impossível executar APIs/fluxos ID Guardian que não estão neste projeto. Não criada implementação substituta.
- Chromium 1280×1800: abriu /demo/LOCALTEST?t=local-fixture (sem criar dados), mas permaneceu em Entrando na sala porque client-entry.js retorna 404. Dev-server: erro de import protection em sessions.functions→sessions.server/identity.server; um reinício sem resolução. Tentativas de refatorar somente sintaxe revertidas. Interface ativa e voz bilateral NÃO TESTADAS.
- Build automático dos arquivos alterados: OK; log de tipos não inclui a falha de bundle client do dev-server. Não publicar sem teste de conversa real.

- Resultado final (2026-12-15 10:15 UTC): Bun **333 pass / 0 fail**, 43 arquivos; Vitest focado **16 pass / 0 fail** (13 regras de turnos + 3 de segredos). Todas as 25 suítes compatíveis com Vitest tinham passado (210 testes antes do teste final de confirmação). Build automático final 10:15:36 UTC **OK**; client-entry continua **404**. Sem teste de voz real, sem cobrança, sem publicação.
