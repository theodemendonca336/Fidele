# Como colocar o site no ar

São três partes: preparar o Supabase, ligar a Vercel e voltar no Supabase
para dizer o endereço do site. Leva uns 20 minutos.

> **Senhas e chaves nunca vão no chat.** Você copia do Supabase e cola
> direto na Vercel. Ninguém precisa ver.

---

## Parte 1. Supabase: criar as tabelas

1. Entre em **supabase.com/dashboard** e abra o projeto da Fidèle.
2. No menu da esquerda, clique em **SQL Editor**.
3. Clique em **New query** (ou no **+**).
4. Abra o arquivo `supabase/migrations/0001_inicial.sql` no GitHub, clique
   no botão **Copy raw file** (ícone de duas folhas) e cole tudo no editor.
5. Clique em **Run**. Deve aparecer **Success. No rows returned**.

Isso cria as tabelas de créditos e análises, a pasta privada das fotos e as
regras para cada pessoa só ver o que é dela.

## Parte 2. Vercel: publicar o site

1. Entre em **vercel.com** e clique em **Add New…** → **Project**.
2. Em **Import Git Repository**, ache **fidele** e clique em **Import**.
   (Se não aparecer, clique em **Adjust GitHub App Permissions** e libere o
   repositório.)
3. Abra a seção **Environment Variables** e cadastre as variáveis abaixo,
   uma por vez: o nome na caixa **Key**, o valor na caixa **Value**, e
   clique em **Add**.

   | Key | Onde pegar o valor |
   |---|---|
   | `NEXT_PUBLIC_SUPABASE_URL` | Supabase → **Project Settings** → **Data API** → **Project URL** |
   | `NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY` | Supabase → **Project Settings** → **API Keys** → **Publishable key** (começa com `sb_publishable_`) |
   | `SUPABASE_SECRET_KEY` | Supabase → **Project Settings** → **API Keys** → **Secret keys** → clique no olho e copie (começa com `sb_secret_`) |

   A chave secreta dá acesso total ao banco: só pode ficar na Vercel.

4. Clique em **Deploy** e espere uns 2 minutos.
5. Quando aparecer **Congratulations**, copie o endereço do site (algo como
   `https://fidele-xxxx.vercel.app`). Vamos usar na Parte 3.

## Parte 3. Supabase: dizer onde o site está

1. No Supabase, vá em **Authentication** → **URL Configuration**.
2. Em **Site URL**, cole o endereço da Vercel e clique em **Save**.
3. Em **Redirect URLs**, clique em **Add URL**, cole o endereço da Vercel
   seguido de `/**` (exemplo: `https://fidele-xxxx.vercel.app/**`) e salve.

Pronto. Abra o site, clique em **Entrar**, coloque **o seu e-mail** e
clique no link que chegar.

> O e-mail grátis do Supabase só envia para os e-mails da sua equipe no
> Supabase e poucos por hora. Para testar, use o seu. Antes de abrir para
> outras pessoas, ligamos um serviço de e-mail próprio.

---

## Depois (não precisa agora)

- **Login com Google:** exige criar uma credencial no Google Cloud. Quando
  quiser, eu passo o passo a passo e depois é só cadastrar
  `NEXT_PUBLIC_LOGIN_GOOGLE` = `ligado` na Vercel.
- **IA de verdade:** quando tiver crédito na Anthropic, cadastre
  `ANTHROPIC_API_KEY` na Vercel. A IA só é usada nas marcas cujo checklist
  já foi testado (Etapas 1 e 2); as outras continuam simuladas.
- **Desligar os créditos grátis:** cadastre `FIDELE_CREDITOS_TESTE` =
  `desligado` quando o pagamento entrar.

Depois de mudar uma variável na Vercel, vá em **Deployments**, clique nos
três pontinhos do último e em **Redeploy** para valer.
