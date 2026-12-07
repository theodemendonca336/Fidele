# Fidèle

Site que autentica peças de grife por fotos. Etapa 3 do plano: site mínimo,
com login, envio guiado por marca, tela de resultado e créditos de teste.

- **Stack:** Next.js 16 (na Vercel) + Supabase (login, banco e fotos).
- **IA:** a chamada à API da Anthropic está pronta em `src/lib/ia/`, mas só
  liga quando existir `ANTHROPIC_API_KEY` **e** o checklist da marca estiver
  marcado como pronto em `src/lib/marcas.ts`. Até lá, o site usa uma resposta
  simulada no mesmo formato JSON do prompt.
- **Pagamento:** ainda não. Conta nova ganha 3 créditos de teste e, quando o
  saldo zera, dá para pegar mais 3 no painel.

Para colocar no ar, siga [docs/como-ligar.md](docs/como-ligar.md).

## Onde fica cada coisa

| O quê | Onde |
|---|---|
| Marcas, fotos pedidas e checklist | `src/lib/marcas.ts` |
| Prompt da IA (cópia de `prompt-autenticador.md`) | `src/lib/ia/prompt-principal.ts` |
| Travas do site (Original só com tudo conferido) | `src/lib/ia/travas.ts` |
| Resposta simulada | `src/lib/ia/simulada.ts` |
| Chamada à Anthropic | `src/lib/ia/anthropic.ts` |
| Banco de dados e regras de acesso | `supabase/migrations/0001_inicial.sql` |
| Envio de fotos e análise | `src/app/analisar/[marca]/`, `src/app/api/analises/` |

## Para quem for mexer no código

```bash
npm install
cp .env.example .env.local   # e preencha
npm run dev                  # http://localhost:3000
npm test                     # testes das travas e do formato da IA
npm run lint && npm run typecheck
```

Supabase local (opcional, precisa de Docker): `npx supabase start` aplica a
migração sozinho e mostra as chaves locais.
