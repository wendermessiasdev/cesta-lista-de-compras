# Cesta

Aplicativo web de lista de compras com login Google e armazenamento no Cloud Firestore. Permite adicionar, editar e marcar produtos, calcular subtotais e consultar o resumo da compra.

## Comando de voz

Na lista, toque em **Voz** e depois em **Falar**. O navegador solicitará acesso ao microfone e poderá usar seu serviço de reconhecimento de fala. Também é possível digitar comandos quando o reconhecimento estiver indisponível.

Exemplos incluem “Adicione dois quilos de maçã a cinco reais o quilo”, “Marque o pão como comprado”, “Remova a carne”, “Altere a quantidade de maçã para dois quilos” e “Quanto está o total?”. Confira as ações e informe o preço quando necessário antes de confirmar. Nomes duplicados precisam ser editados diretamente na lista.

## Firebase

O arquivo `firebase-config.js` contém a configuração pública do projeto `cesta-45903`. O SDK modular é carregado do CDN oficial. O Firestore é carregado após o login.

1. No [Firebase Console](https://console.firebase.google.com/project/cesta-45903/overview), abra Authentication → Sign-in method e habilite Google. Configure o e-mail de suporte.
2. Crie o banco em Firestore Database, usando modo de produção.
3. Publique as regras de `firestore.rules` em Firestore Database → Rules. As regras permitem apenas acesso do proprietário autenticado com Google e validam os campos.
4. Em Authentication → Settings → Authorized domains, adicione o domínio onde o site será publicado. Para testes locais, use um domínio local autorizado no projeto.
5. Abra o site e clique em **Continuar com Google**.

Também é possível publicar as regras com Firebase CLI, após autenticar a conta que administra o projeto.

```powershell
firebase deploy --only firestore:rules --project cesta-45903
```

## Executar localmente

Requer Node.js 18 ou superior.

```powershell
node serve.mjs
```

Abra http://127.0.0.1:3000. Se o domínio local não estiver autorizado, confira as configurações de Authentication. Para publicar, hospede os arquivos HTML, CSS, JavaScript e o favicon em HTTPS.

As listas são salvas em `users/{uid}/items/{itemId}`. Se houver itens locais da versão anterior neste navegador, a opção de importação aparece em Minha conta. Repetir a importação pode gerar duplicatas.

A configuração pública do Firebase pode estar no frontend. Nunca inclua chaves de contas de serviço no projeto web.

## Publicar no GitHub Pages

1. Crie um repositório no GitHub e envie os arquivos desta pasta para a raiz da branch `main`.
2. No repositório, abra Settings → Pages → Build and deployment. Em Source, selecione **Deploy from a branch** e escolha **main** e **/(root)**.
3. Depois da publicação, adicione o domínio `SEU-USUARIO.github.io` em Firebase Console → Authentication → Settings → Authorized domains. Use apenas o domínio, sem o caminho do repositório.
4. Abra a URL exibida em Pages e teste o login e uma lista.

O GitHub Pages publica os arquivos do site. As regras do Firestore devem ser publicadas separadamente no Firebase Console ou pela CLI.

## Publicar na Vercel

Importe o repositório na Vercel como site estático, com a raiz do projeto nesta pasta. Adicione o domínio de produção da Vercel aos domínios autorizados do Firebase Authentication.

Tornar o repositório privado não torna o site público da Vercel privado. A disponibilidade do Pages em repositórios privados depende do plano do GitHub.
