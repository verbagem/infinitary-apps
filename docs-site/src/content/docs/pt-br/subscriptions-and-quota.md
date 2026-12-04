---
source: 03e251933a8f08aa
title: Assinaturas e franquia
description: Como adicionar suas assinaturas de IA, ver quanto ainda resta da franquia do seu plano e o que sua tripulação faz quando ela acaba.
---

Seu imediato e sua tripulação trabalham com as assinaturas de IA que você já tem.
Você as gerencia nos Ajustes, em **Inteligência**, na lista **Assinaturas de IA**.

## Adicionar uma assinatura {#add-a-subscription}

1. Abra os Ajustes e escolha **Inteligência**.
2. No pé de **Assinaturas de IA**, em **Adicionar conta**, escolha seu provedor: Codex, Grok, Claude, Kimi Code, Copilot, OpenCode Go, OpenRouter ou Amazon Bedrock.
3. Faça login do jeito que o provedor pedir.
   Alguns abrem seu navegador, alguns mostram um código para digitar no site deles, e alguns pedem uma chave que você cola.
4. Quando o login terminar, a nova conta aparece na lista.

Você pode adicionar mais de uma conta do mesmo provedor.
O botão passa então a dizer **Adicionar outra conta do Codex**, por exemplo.

## Dar nome às suas contas {#name-your-accounts}

Cada conta tem um rótulo, para você distinguir uma conta pessoal de uma de trabalho.
Quando o login não diz o nome da conta, abre-se uma caixa para você digitar um.
Para mudá-lo depois, abra o menu da conta e escolha **Renomear**.

Uma conta do Claude é diferente.
Cada uma entra pelo próprio login do Claude Code no seu navegador, em uma pasta do Claude Code só dela na sua pasta pessoal, ao lado da pasta do Claude Code, então você pode adicionar mais de uma.
A linha dela mostra quem está com login feito e o plano, e ela não tem **Renomear**.
A linha também diz qual login ela usa: um só para o Infinitary ou o login do Claude do seu terminal.
Os limites de uma assinatura pressupõem o uso comum por uma pessoa.
Cada uma precisa ser sua própria assinatura do Claude, e a mesma conta do Claude não pode ser adicionada duas vezes.
Uma conta do Claude adicionada antes disso continua usando o login do Claude do seu Terminal até entrar de novo; um cartão pede esse login, e o login do seu Terminal continua como está.
Sua própria configuração do Claude Code, como suas instruções, skills e plugins, continua vindo da sua pasta do Claude Code.

Quando uma conta do Claude esgota a franquia, as tarefas nela passam sozinhas, entre turnos, para a conta do Claude do mesmo tipo com mais franquia, e cada conversa continua lá.
Seu imediato passa do mesmo jeito, e Atividade avisa a cada vez; nada volta quando a primeira conta é redefinida.
Se só uma conta do Claude do outro tipo tiver franquia, o trabalho espera a redefinição, e seu imediato oferece em um cartão mover o trabalho para lá.
Uma vaga de trabalho, como um plano Claude Team ou Enterprise, e um plano pessoal ficam separados: sua tripulação nunca passa de um para o outro sozinha.

## Mais de uma assinatura do Claude {#more-than-one-claude-subscription}

Neste computador, adicione uma conta do Claude para cada assinatura do Claude que você tem: cada uma faz login em uma pasta própria, como explicado acima, e assim sua tripulação pode usá-las lado a lado.

Um computador que roda trabalho para você guarda as contas do Claude dele do mesmo jeito.
Abaixo desse computador em **Ajustes → Inteligência**, aperte **Claude** em **Adicionar conta**, abra o link, faça login no Claude no seu navegador e cole na caixa o código que o Claude mostra: ele vai para esse computador uma vez só.
Cada conta guarda o login dela em uma pasta própria ali, e assim o login do Claude que um terminal ali usa continua como está.
Para adicionar outra assinatura do Claude ali, aperte **Adicionar outra conta do Claude** e faça login do mesmo jeito.
O trabalho que roda nesse computador usa as contas do Claude dele: primeiro a conta marcada com **Preferir para o trabalho da tripulação**, depois a que tiver mais franquia para gastar.
Uma vaga de trabalho e um plano pessoal também ficam separados ali: o trabalho de um projeto começa em uma conta do mesmo lado que o resto do trabalho do projeto.
Quando uma conta dali esgota a franquia no meio de uma tarefa, as tarefas nela passam sozinhas, entre turnos, para outra conta do Claude dali do mesmo tipo que ainda tem franquia, e o trabalho continua nesse computador.
Quando só uma conta dali do outro tipo tem franquia, seu imediato oferece em um cartão mover o trabalho em espera para ela.
**Desconectar** faz logout da pasta dessa conta ali.

Uma conta do Claude conectada ali antes disso mantém o login do terminal, com **login do Claude em** e o nome desse computador abaixo do nome.
Seu imediato pede uma vez em um cartão que você faça login nela de novo: aperte **Entrar**, abra o link e cole o código, e a conta passa para uma pasta própria ali.
Veja [Um computador que roda trabalho](/pt-br/your-other-computers/#a-computer-that-runs-work).

Cada conta do Claude precisa ser uma assinatura sua.
Os termos da Anthropic não permitem compartilhar um login, e os limites dos planos dela pressupõem um uso comum e individual.

## Seu plano do Google AI pelo Antigravity {#your-google-ai-plan-through-antigravity}

Se o Antigravity do Google estiver instalado no seu computador, **Adicionar conta** também oferece **Antigravity**, para que seus tripulantes trabalhem com os modelos Gemini do seu plano do Google AI.

Um computador de trabalho emparelhado também pode usar sua própria instalação do Antigravity e seu próprio login do Google.
Atualize os dois computadores e escolha **Antigravity** nas opções para adicionar uma conta desse computador.
O Infinitary usa o login existente quando possível; caso contrário, abra o link do Google e cole o código nos ajustes.
Seu imediato também pode usá-lo: escolha um modelo Gemini em **Modelo do imediato**.
Enquanto roda no Antigravity, seu imediato não lê Gmail, Agenda nem outro conteúdo do Google por conta própria, porque o Antigravity guarda a própria cópia da conversa, que **Excluir conteúdo do Google** não alcança; seus tripulantes continuam lendo.
Antes de você entrar, o Infinitary mostra o que dizem os termos do Google: eles permitem que outro app execute o Antigravity sem alterações, e se o Google decidir que um uso viola os termos, pode suspender seu acesso ao Antigravity, e você pode recorrer.
O próprio login do Google do Antigravity faz sua entrada, então o Infinitary nunca vê sua senha nem seus tokens, e você pode conectar uma conta do Antigravity.
Se o Antigravity já estiver com login no seu computador, **Fazer login com o Google** usa esse login sem abrir a página do Google, e a conta mostra seu plano, como Antigravity Starter Quota.
O Infinitary pergunta ao Antigravity quais modelos Gemini seu plano oferece ao iniciar, a cada poucas horas e quando você abre **Inteligência** nos Ajustes, sem enviar nenhuma mensagem, então um modelo que o Google adiciona ao seu plano aparece sozinho.
Para usar outra conta do Google, escolha **Fazer login com outra conta do Google** no menu da conta; isso também troca a conta que o Antigravity usa no seu terminal.
A franquia dela é lida a cada cinco minutos enquanto sua tripulação ou seu imediato trabalham nela, e quando você abre **Inteligência**.

## Ver a franquia do seu plano {#read-your-plans-allowance}

<img class="picture-dark" src="/pictures/subscriptions-dark.webp" alt="Ajustes, seção Inteligência: duas contas em Assinaturas de IA, Codex e Claude, cada uma com um medidor da sessão e um medidor semanal, e uma redefinição salva na conta do Codex, depois os botões Adicionar conta, a linha Arquivo de conexões e Modelo do imediato." width="1048" height="524" />
<img class="picture-light" src="/pictures/subscriptions-light.webp" alt="Ajustes, seção Inteligência: duas contas em Assinaturas de IA, Codex e Claude, cada uma com um medidor da sessão e um medidor semanal, e uma redefinição salva na conta do Codex, depois os botões Adicionar conta, a linha Arquivo de conexões e Modelo do imediato." width="1048" height="524" />

Cada conta mostra um pequeno medidor para cada franquia que o provedor dela tem, como a de uma sessão e a de uma semana.
O número é quanto resta.
Deixe o ponteiro sobre um medidor para ver quando ele renova.

- A barra fica âmbar quando você está à frente do relógio: gastando mais rápido do que um ritmo constante duraria até a renovação.
- O número fica âmbar abaixo da metade e vermelho abaixo de um quinto.
- Ao lado dos medidores, uma palavra resume a conta: **no ritmo**, **esgota em** um certo tempo, ou **esgotada**.
- **há 3 h** quer dizer que a última leitura está desatualizada, então os números dela ficam esmaecidos.
  Uma leitura do Claude continua desatualizada enquanto o Claude recusa o login salvo ou pede ao Infinitary que espere, porque o Infinitary para de lê-la nesse período.
  Ela é lida de novo quando o login muda ou algum trabalho roda nessa conta, depois da espera do Claude, ou quando você toca em **Atualizar**.
  Enquanto o Claude recusa o login, o Infinitary também pede ao Claude Code que o renove a cada 30 minutos, e lê de novo assim que ele é renovado.
- Um traço quer dizer que aquela franquia não foi lida.
- Uma conta do Codex que tem [redefinições salvas](#saved-codex-resets) diz quantas, abaixo dos medidores dela.

**Atualizar**, no topo da lista, lê todas as franquias de novo.
O Infinitary não lê a franquia do OpenRouter nem de uma API personalizada, e a linha avisa isso.
O Amazon Bedrock é cobrado pelo uso na sua conta da AWS; a linha dele mostra a estimativa deste mês a partir do trabalho que o Infinitary registrou.

## Amazon Bedrock pela sua organização {#amazon-bedrock-through-your-organization}

Quando você adiciona o Amazon Bedrock, o Infinitary pergunta para onde as solicitações devem ir: **Direto para a AWS** ou **O endereço da minha organização**.
Digite o endereço da sua organização, e o Infinitary mostra o host e a rede em que ele está: este computador, a rede da sua organização ou a internet pública.
Pressione **Enviar solicitações para lá** para aprová-lo.
As solicitações então vão só para esse endereço, só enquanto o nome dele ainda apontar para essa rede, e só quando o seu computador confia no certificado dele.
As solicitações do Amazon Bedrock, incluindo as enviadas direto para a AWS, não passam mais por um proxy definido no ambiente do seu computador.
Se o endereço da sua organização assina as solicitações sozinho, escolha **Sem chave: o endereço da minha organização assina as solicitações** em vez de um perfil ou uma chave.
Quando o Claude Code no seu computador já usa o Amazon Bedrock, o login começa com o endereço, a região e o perfil dele preenchidos, e diz de onde vieram.
A linha da conta então diz por qual endereço as solicitações são **enviadas**.

## Escolher qual conta faz o quê {#choose-which-account-does-what}

Abra o menu de uma conta, os três pontos na linha dela, para estas opções.
As configurações vêm primeiro, cada uma com um interruptor que mostra se está ligada; escolher uma liga ou desliga e deixa o menu aberto.

- **Preferir para o trabalho da tripulação** faz sua tripulação usar esta conta primeiro.
  Um ✱ a marca.
- **Pausada** para todo o trabalho nesta conta enquanto o interruptor estiver ligado.
- **Desconectar** remove a conta do Infinitary.

Quando você tem duas ou mais contas do provedor que seu imediato usa, os Ajustes deixam você escolher em qual delas seu imediato responde.
Uma etiqueta **imediato** marca essa conta.

## Modelos novos {#new-models}

Quando um provedor começa a oferecer um modelo novo a uma das suas contas, ele aparece em **Sem uso** em **Modelos**, e uma linha no seu feed avisa.
O Infinitary verifica os modelos de cada conta ao iniciar, mais ou menos a cada quatro horas, logo depois que o seu plano muda e quando você abre **Inteligência**.
Uma verificação não envia nenhum prompt, então não gasta nada da sua franquia.
Conexões do Amazon Bedrock e de API personalizada não são verificadas assim.
Para verificar uma conta na hora, abra o menu **⋯** dela e escolha **Verificar novos modelos**.
Isso não usa a franquia, e a linha mostra **Verificado agora mesmo** ou por que a verificação não pôde ser feita.

## Quando uma franquia acaba {#when-an-allowance-runs-out}

Sua tripulação segue em frente sozinha.
O trabalho novo vai para um modelo que ainda tem franquia.
Se não sobrar nenhum nesse nível, o trabalho da tripulação passa para um modelo mais fraco ou espera até a franquia renovar.

Quando a conta do próprio imediato acaba, ele primeiro passa para outra conta do mesmo provedor que ainda tenha franquia.
Se não houver nenhuma, um cartão diz **Seu imediato esgotou a franquia**.
Suas palavras esperam, e nada se perde.
No cartão, você pode escolher **Verificar a franquia de novo**, passar seu imediato para outro provedor ou **Abrir Ajustes**.
Se a verificação não encontrar mudança, o cartão também oferece tentar seu provedor de novo, como **Try Claude again**, para quando seu imediato chega a ele por outro login; se a franquia ainda estiver esgotada, ele pausa de novo.

Alguns provedores podem continuar respondendo com créditos que você configura com eles.
Em uma conta do Claude ou do Codex, o menu tem **Continuar com créditos**.
Sua tripulação então só gasta créditos depois de usar todas as franquias incluídas.
O Infinitary nunca compra créditos nem define o limite deles; quem faz isso é o próprio site do provedor.

### Redefinições salvas do Codex {#saved-codex-resets}

O ChatGPT pode dar redefinições salvas a uma conta do Codex.
Cada uma renova uma franquia antes que ela renove sozinha.
A linha da conta diz quantas ela tem e onde usar uma, como “1 redefinição salva · use em chatgpt.com”.

Enquanto uma puder ser usada agora, o menu da conta tem **Usar uma redefinição salva**.
O cartão que diz que uma franquia se esgotou também avisa isso, com o mesmo botão e um link para a página de uso em chatgpt.com.
O Infinitary então faz o Codex do seu computador usar a redefinição que vence primeiro.
Isso precisa do Codex 0.143 ou mais recente, e na primeira vez o Codex pede que você faça login nessa conta do ChatGPT.
Uma redefinição usada não pode ser recuperada.
A Atividade diz o que aconteceu e quantas restam.

O Infinitary também pode usá-las sem um clique seu.
Ative **Usar redefinições salvas por conta própria** no menu da conta, ou nesse cartão; isso fica desativado até você ativar.
O Infinitary então só usa uma quando há trabalho esperando e nenhuma conta tem franquia, e só quando esperar a franquia renovar levaria muito tempo.
As contas que ainda têm franquia sempre vêm primeiro.
A Atividade avisa cada vez que ele usa uma.

## Fazer login de novo {#sign-in-again}

Um login pode expirar.
Quando isso acontece, a linha da conta diz **faça login de novo** e mostra um botão **Fazer login**.
Escolha-o e faça login do mesmo jeito que da primeira vez.
Isso renova a mesma conta, mantendo o rótulo e as escolhas dela.

## API personalizada {#custom-api}

Se a sua organização tem o próprio servidor de IA, escolha **API personalizada** em **Adicionar conta**.
Dê a ela um nome, o endereço do servidor, uma chave se ele precisar e os modelos a usar.
**Buscar no servidor** lista os modelos do servidor: digite em **Filtrar modelos** para estreitar a lista, pressione um modelo para adicioná-lo ou pressione de novo para retirá-lo, ou pressione **Adicionar N exibidos** para adicionar cada modelo de chat que a lista mostra.
**Salvar** verifica cada modelo antes que sua tripulação possa usá-lo.
Depois, você escolhe no quadro **Modelos** se sua tripulação usa esses modelos.

### Raciocínio no seu próprio servidor {#reasoning-on-your-own-server}

Se nenhum **Perfil de raciocínio** servir, deixe **Detectar ao verificar** selecionado para que Salvar procure uma configuração que o servidor respeite.
Salvar só mantém uma configuração após observar uma mudança no raciocínio e verificar os níveis disponíveis. Pode enviar até quatro solicitações curtas de detecção por modelo, que um servidor pago pode cobrar.
Quando encontra uma configuração, a linha mostra **Segue seu nível de raciocínio** ou **Raciocínio ativo em todos os níveis** se o servidor tiver apenas uma chave.
Escolha **Padrão do modelo · nada é enviado** para pular a detecção. Nesse caso, ou se nada for encontrado, o Infinitary não envia configuração de raciocínio.
O quadro **Modelos** mostra então o raciocínio dele como **Padrão do modelo**: o modelo raciocina, ou não, conforme o servidor decide.
Se **Salvar** vir o modelo raciocinar mesmo assim, a linha dele mostra **Raciocina por conta própria**.

### Conexões de um arquivo {#connections-from-a-file}

Se você já guarda suas conexões em um arquivo no formato `models.json` do Pi, o Infinitary pode lê-las dele.
Na linha **Arquivo de conexões**, em **Assinaturas de IA**, pressione **Escolher arquivo** e selecione o arquivo.
O Infinitary só lê o arquivo: nunca o altera e nunca usa uma chave escrita nele.

Cada conexão que o arquivo define aparece marcada com **Do seu arquivo** e **Ainda não aprovada**.
Pressione **Aprovar**, digite a chave própria deste computador e qualquer tamanho de modelo que o arquivo omita, e depois **Salvar**, que verifica cada modelo.

Depois disso, o Infinitary acompanha o arquivo.
Um nome ou preço novo vale na hora, e um limite alterado faz esse modelo ser verificado de novo.
Um endereço, protocolo ou cabeçalho alterado pausa a conexão até você pressionar **Aprovar de novo**.
Uma conexão que sai do arquivo é pausada, nunca excluída.
**Parar de ler** deixa de acompanhar o arquivo, e as conexões que você aprovou ficam.

### Nos seus outros computadores {#on-your-other-computers}

Quando outro computador roda trabalho para você, a linha de uma conexão personalizada oferece **Usar**, com o nome desse computador.
Você digita a chave própria desse computador, e ele guarda a chave ele mesmo; este computador não guarda nenhuma cópia.
Com essa chave ele verifica o primeiro modelo que este computador já verificou e depois reaproveita as verificações deste computador para os outros modelos que a própria lista de modelos dele nomeia; qualquer outro modelo ele verifica sozinho.
Mudanças feitas depois na conexão também chegam lá.
Veja [Seus outros computadores](/pt-br/your-other-computers/).

## Uso {#usage}

Ajustes → **Uso** mostra quanto seu imediato e sua tripulação já usaram, somando todos os projetos.
A seção abre em **$ estimados**; em **Mostrar o uso em**, você pode mudar para **Tokens**.
Escolha um **Período** e o tipo de **Trabalho** a contar.
Os dólares estimados são uma referência de valor, não uma fatura.

**Custo por tarefa** mostra em um gráfico quanto custa uma tarefa concluída, incluindo as revisões dela.
Cada ponto é a mediana das tarefas concluídas nos sete dias anteriores a ele, e a faixa mostra a metade central delas.
Uma linha que sobe indica que as tarefas estão exigindo mais trabalho do que antes.
**Projetos** e **Tipos** restringem o gráfico ao trabalho que você quer comparar.

**Tarefas recentes** lista o que cada tarefa usou.

Em **Inteligência**, **Perguntar antes que uma tarefa gaste mais de** define um valor.
Uma tarefa que passa dele para em um ponto seguro e pergunta a você em um cartão antes de gastar mais.

## Conversas longas {#long-conversations}

Quando uma conversa fica longa, seu imediato e sua tripulação a resumem e continuam a partir do resumo, para que cada mensagem custe menos e ainda caiba no modelo.
Em **Inteligência**, **Resumir conversas longas em** define onde isso acontece.

- **Automático** resume em 300.000 tokens, ou antes quando um modelo cobra mais a partir de um ponto mais baixo.
- **150.000 tokens**, **200.000 tokens**, **300.000 tokens** ou **500.000 tokens** resume nesse número, ou no limite do próprio modelo quando ele é menor.
- **O limite de cada modelo** só resume perto do limite de cada modelo, que pode chegar a um milhão de tokens.

Um número menor custa menos; um maior mantém mais da conversa inteira.
Quando o número que você escolhe deixa um modelo passar de um ponto em que as solicitações dele custam mais, a linha nomeia esse modelo e esse ponto.
Uma conversa já aberta segue uma mudança na próxima mensagem, também nos seus outros computadores; uma conversa com o Claude segue quando começa de novo.
