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

Pronto. Faça as Partes 4 e 5 para o login funcionar para qualquer pessoa.

---

## Parte 4. Login com Google (grátis, para qualquer pessoa entrar)

Com o Google, qualquer pessoa com conta Google entra, sem custo e sem
precisar de serviço de e-mail. Leva uns 15 minutos.

**A. Supabase: copiar o endereço de retorno**
1. No Supabase, vá em **Authentication** → **Sign In / Providers** →
   **Google**.
2. Copie o **Callback URL** que aparece ali (termina em
   `/auth/v1/callback`). Deixe essa aba aberta.

**B. Google Cloud: criar a credencial**
1. Entre em **console.cloud.google.com** com a sua conta Google e crie um
   projeto chamado **Fidele** (menu de projetos no topo → **New project**).
2. Na busca do topo, digite **Google Auth Platform** e abra.
   Clique em **Get started** e preencha:
   - **App name:** Fidèle
   - **User support email:** o seu e-mail
   - **Audience:** **External**
   - **Contact information:** o seu e-mail
   - Aceite os termos e clique em **Create**.
3. No menu da esquerda, clique em **Clients** → **Create client**:
   - **Application type:** **Web application**
   - **Name:** Fidele site
   - **Authorized JavaScript origins** → **Add URI**: o endereço do site
     na Vercel, sem barra no fim (ex.: `https://fidele-xxxx.vercel.app`).
   - **Authorized redirect URIs** → **Add URI**: cole o Callback URL que
     você copiou do Supabase.
   - Clique em **Create**.
4. Aparecem o **Client ID** e o **Client secret**. Deixe essa janela aberta.
5. No menu da esquerda, clique em **Audience** e em **Publish app** →
   **Confirm**. Sem isso, só você consegue entrar. Como o site só pede
   nome e e-mail, o Google não exige verificação.

**C. Supabase: colar a credencial**
1. Volte à aba do Supabase (**Google**), ligue **Enable Sign in with
   Google**, cole o **Client ID** e o **Client secret** e clique em
   **Save**.

**D. Vercel: mostrar o botão**
1. Na Vercel, abra o projeto → **Settings** → **Environment Variables**.
2. Adicione `NEXT_PUBLIC_LOGIN_GOOGLE` com o valor `ligado`.
3. Faça o **Redeploy** (veja no fim desta página).

Pronto: a página **Entrar** mostra **Entrar com Google** em cima.

## Parte 5. Conta com e-mail e senha (grátis)

A pessoa também pode criar conta no próprio site, com e-mail e senha. Para
isso funcionar sem serviço de e-mail, o Supabase não pode exigir
confirmação por e-mail:

1. No Supabase, vá em **Authentication** → **Sign In / Providers** →
   **Email**.
2. Deixe **Enable Email provider** ligado.
3. Desligue **Confirm email** e clique em **Save**.

Assim a conta é criada na hora, sem e-mail nenhum. O preço disso: o site
não confere se o e-mail existe, e "esqueci a senha" ainda não funciona
(precisa de e-mail próprio). Se alguém esquecer, você apaga a conta em
**Authentication** → **Users** e a pessoa cria de novo, ou ela entra com o
Google.

---

## Depois (não precisa agora)

- **IA de verdade:** quando tiver crédito na Anthropic, cadastre
  `ANTHROPIC_API_KEY` na Vercel. A IA só é usada nas marcas cujo checklist
  já foi testado (Etapas 1 e 2); as outras continuam simuladas.
- **Desligar os créditos grátis:** cadastre `FIDELE_CREDITOS_TESTE` =
  `desligado` quando o pagamento entrar.

Depois de mudar uma variável na Vercel, vá em **Deployments**, clique nos
três pontinhos do último e em **Redeploy** para valer.
