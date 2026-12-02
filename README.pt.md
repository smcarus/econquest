# EconQuest

**Uma plataforma de IA de código aberto para pesquisa e análise econômica e de políticas públicas.**

[English](./README.md) · [Español](./README.es.md) · [Français](./README.fr.md) · **Português**

O EconQuest é uma plataforma gratuita e de código aberto para pesquisar e analisar economias e
política econômica. Ela foi feita para estudantes, acadêmicos, professores, formuladores de políticas
públicas, economistas e todo mundo no meio do caminho: qualquer pessoa que queira entender o que está
acontecendo com uma economia, por que está acontecendo e quais são as opções.

Ela reúne números de fontes públicas gratuitas (o FMI, o Banco Mundial, o Banco de Compensações
Internacionais, bancos centrais, institutos de estatística e outros) e mostra cada um com sua origem e
data. Você pode fazer perguntas a um conselho de agentes de IA especializados que respondem apenas com
esses números, estudar um país ou comparar vários, levar uma questão de política até várias opções com
seus custos e um resumo, testar previsões em público e dar uma aula com dados reais. A IA roda no seu
próprio computador com o Ollama, ou com a sua própria chave do Google Gemini; todos os números, gráficos
e testes também funcionam sem nenhuma IA.

O app roda no seu próprio computador. Não existe um site do EconQuest para se cadastrar nem uma conta com a
gente: suas chaves, sua pesquisa salva e as perguntas que você faz ficam com você. O app inteiro está em
**inglês, espanhol, francês e português do Brasil**.

![Página de Pesquisa do Brasil: um resumo claro da economia, com a fonte de cada número, e "Ausente" onde nenhuma fonte respondeu](docs/images/04-research-summary.png)

*Pesquisa > Um país, aba Resumo (captura em inglês). Cada número mostra sua fonte e data; um número que
nenhuma fonte forneceu aparece como "Ausente", com o motivo.*

Este é um software de pesquisa e ensino, não uma recomendação de investimento.

Esta é uma tradução do [README em inglês](./README.md), que é a versão de referência. Os detalhes de
cada recurso estão em [Recursos e detalhes](./docs/FEATURES.pt.md); as notas para desenvolvedores
existem só em inglês.

## Conteúdo

- [Por que existe](#por-que-existe)
- [Para quem é](#para-quem-é)
- [Por que usar o EconQuest](#por-que-usar-o-econquest)
- [Gratuito, aberto e independente](#gratuito-aberto-e-independente)
- [A regra: só números reais](#a-regra-só-números-reais)
- [O que você pode fazer com ele](#o-que-você-pode-fazer-com-ele)
- [Guia com capturas de tela](#guia-com-capturas-de-tela)
- [Início rápido](#início-rápido)
- [Documentação](#documentação)
- [Licença](#licença)

---

## Por que existe

Nas palavras do responsável pelo projeto:

> "In 2026 we feel and see the economic effects of poor economic policies. I wanted to see if I could
> make a tool that could assist people in learning and understanding economics, finding multiple and
> optimal financial and policy options, and attempting to bring the best tools to the most
> underserved countries."
>
> (Em 2026 sentimos e vemos os efeitos econômicos de políticas econômicas ruins. Eu queria ver se
> conseguia criar uma ferramenta que ajudasse as pessoas a aprender e entender economia, a encontrar
> opções financeiras e de política múltiplas e ótimas, e a tentar levar as melhores ferramentas aos
> países menos atendidos.)

Terminais econômicos profissionais custam dezenas de milhares de dólares por ano, o que os deixa fora do
alcance da maioria dos estudantes, jornalistas, ministérios da fazenda e bancos centrais menores, e dos
analistas dos países que mais precisam de uma política econômica cuidadosa. O EconQuest quer colocar ferramentas de nível
profissional nas mãos de todas as pessoas que estudam, ensinam, decidem ou questionam a política
econômica, com dados oficiais gratuitos e com cada método por escrito para que qualquer pessoa possa
conferir.

---

## Para quem é

- **Estudantes**: aprendem economia com números reais. Cada gráfico diz o que mede e como ler, quatro
  níveis de ajuda e um glossário em linguagem simples explicam os termos, cinco exemplos guiados
  percorrem casos reais, e as Quests deixam você fazer uma previsão e ver a nota quando os dados chegam.
- **Professores**: dão aula com dados ao vivo: turmas, tarefas, comentários, avaliação entre colegas e
  boletim de notas (ligue em Menu > Configurações > Ligar e desligar), com um guia para professores em
  inglês, espanhol e francês ([docs/TEACHING.md](docs/TEACHING.md)).
- **Acadêmicos e pesquisadores**: séries com fonte e data que você pode citar ("Citar" em cada gráfico,
  tabela e resposta), cadernos de pesquisa que são baixados com seus dados e scripts de R, Python e
  Stata, uma nota de métodos para cada modelo e testes pré-registrados com cada veredito guardado,
  aprovado ou não.
- **Formuladores de políticas públicas** em ministérios da fazenda, bancos centrais e outros órgãos
  públicos: levam uma questão de política do problema até várias opções com seus custos e trade-offs,
  veem como outros países se saíram depois de fazer uma mudança parecida e terminam com um memorando e um
  resumo de uma página para quem não é economista. Um escritório que precisa manter a neutralidade
  pode desligar as telas de mercados e trading, limitar a IA ao próprio computador ou desligá-la, e
  entregar uma nota de opções sem recomendação, com citações completas e um arquivo de replicação que
  qualquer pessoa pode conferir.
- **Economistas e analistas** de bancos centrais, ministérios, instituições internacionais e mercados:
  ferramentas de sustentabilidade da dívida, inflação, câmbio, financiamento e mercados, previsões com
  faixas e um conselho de agentes que raciocina a partir dos números e cita suas fontes.
- **Todo mundo no meio do caminho**: jornalistas que conferem uma afirmação com os dados, pessoas que
  querem saber o que uma alta de juros faz com o seu empréstimo ou qual é a sua própria inflação, e
  qualquer pessoa curiosa sobre por que uma economia se comporta como se comporta. Tudo é explicado em
  palavras simples.

A plataforma cobre igualmente o G20 e as economias de renda mais baixa, incluindo os 59 países da lista
de baixa renda do FMI e do Banco Mundial, porque os países menos atendidos pelas ferramentas pagas
costumam ser aqueles onde as escolhas de política mais importam.

---

## Por que usar o EconQuest

- **Cada número pode ser rastreado.** Cada valor mostra sua fonte e data; uma lacuna aparece como
  "Ausente", nunca como uma estimativa.
- **Testado em público, falhas incluídas.** Cada regra de sinal e de previsão é escrita antes de ser
  testada, e cada resultado fica registrado ([histórico](docs/TRACK_RECORD.md), em inglês). As
  previsões de câmbio do próprio conselho e os preços da Polymarket também são avaliados, e quando uma
  previsão é reprovada no teste o app mostra a regra simples que foi pelo menos tão boa.
- **A IA explica, nunca fornece números.** As respostas são conferidas com os números do próprio app
  e identificadas. Todos os números, gráficos e testes funcionam sem nenhuma IA.
- **Pronto para escritórios de políticas.** Uma chave esconde as telas de trading, uma trava de IA
  mantém as perguntas no computador do escritório ou desliga a IA, e cada nota cita cada número por
  completo. Menu > Sobre o projeto diz quem faz e quem paga o app, com uma declaração de neutralidade
  e um registro público de correções.
- **Feito também para países de renda mais baixa.** Remessas, ajuda externa, preços de alimentos,
  desastres e os 59 países da lista de baixa renda do FMI e do Banco Mundial, ao lado do G20.
- **Da pergunta ao resumo de política.** Uma revisão de políticas vai do problema às opções, aos
  precedentes, a um memorando e a um resumo de uma página para quem não é economista.
- **Seu, no seu computador.** Sem conta, sem pagamento, sem rastreamento. Suas chaves e sua pesquisa
  ficam com você.
- **Quatro idiomas, quatro níveis de ajuda.** Inglês, espanhol, francês e português do Brasil, com
  ajuda em linguagem simples.

**O que ele não faz.** Não tem dados de mercado pagos, a menos que você use sua própria conta;
ratings de crédito e o consenso de analistas aparecem como "Ausente". É um software de pesquisa e
ensino, não uma recomendação de investimento.

---

## Gratuito, aberto e independente

- **O app é gratuito**, em todos os computadores, e vai continuar assim. Não há planos pagos nem
  anúncios.
- **Sem rastreamento.** O app não envia nada sobre você ao projeto: nem contagem de uso, nem
  relatórios de falha, nem análise de uso. O que sai do seu computador, e quando, está em
  [docs/PRIVACY.md](./docs/PRIVACY.md) (em inglês).
- **Código aberto.** O código está sob a licença Apache 2.0, e a documentação, as notas de método e o
  conteúdo didático sob CC BY 4.0: qualquer pessoa pode usar, alterar e compartilhar.
- **Doações, só pelo site do projeto**, via GitHub Sponsors e Open Source Collective, quando o projeto
  tiver um anfitrião fiscal. Até lá, não aceita doações ([GOVERNANCE.md](./GOVERNANCE.md)). Doadores não
  opinam sobre métodos, resultados ou países cobertos.
- **Casa pública:** [github.com/e-conquest/econquest](https://github.com/e-conquest/econquest), com o
  app pronto para usar em `ghcr.io/e-conquest/econquest`.

---

## A regra: só números reais

Um número só aparece quando veio de uma fonte ao vivo, de uma série oficial ou de um arquivo seu. Todo o
resto aparece como **Ausente**, com o motivo ("Precisa de configuração", "A fonte não respondeu", "Ainda
sem fonte"). Não há números embutidos, de exemplo ou estimados por IA em nenhuma parte do app. Se o app
não conhece um número, ele diz isso em vez de chutar.

Dados pagos (por exemplo preços de CDS, LSEG, EPFR, ratings de crédito ou consenso de analistas) só são
usados a partir da sua própria conta ou arquivo, atrás de uma chave nas Configurações, e nunca são
repassados em downloads ou cópias compartilhadas. Se você já paga Macrobond, Trading Economics ou
EODHD, pode conectá-lo com sua própria chave e escolher as séries que quiser; esses números ficam no
seu computador.

---

## O que você pode fazer com ele

- **Fazer uma pergunta com palavras simples** na Área de trabalho, no Chat do conselho. Agentes
  especializados respondem com os números do app, cada um com sua fonte, e perguntas do tipo "e se"
  recebem uma resposta em dez partes, entre elas quem ganha e quem perde e como seria executado.
- **Estudar um país** em Pesquisa > Um país: um resumo claro, mercados e sinais, gráficos de muitos
  anos, previsões com margens e ferramentas de dívida, inflação, moeda, clima e desastres.
- **Comparar países** lado a lado, começando pelo G20 ou pelos 15 maiores países de baixa renda.
- **Testar uma decisão de política** em Revisão de políticas, do problema a um memorando e a um resumo
  de uma página para quem não é economista, e veja como os países se saíram depois de fazer o mesmo
  tipo de mudança. Uma nota de opções coloca as opções lado a lado, sem ordenar, e *Dá para executar?*
  mostra quanto o governo arrecada, se gasta o orçamento como foi aprovado e que parte do emprego é
  informal.
- **Conferir qualquer resposta**: um arquivo de replicação sob cada resposta e cada revisão de
  políticas guarda todos os números usados, e `npm run replay` recalcula cada número obtido sem IA.
  Para compartilhar com quem não pode instalar nada, salve uma revisão de políticas como uma única
  página offline.
- **Escrever um relatório** em Markdown ou PDF, com cada fonte e data.
- **Ver o que isso significa para você**: sua própria taxa de inflação a partir do que você gasta, e o
  que uma mudança de juros faz com a parcela do seu empréstimo, guardado apenas no seu navegador.
- **Aprender no caminho** com quatro níveis de ajuda, um glossário em linguagem simples, cinco
  exemplos guiados e três estudos de caso de decisões passadas (Indonésia, Quênia e Gana), com cada
  número citado da fonte.
- **Praticar previsões com as Quests**: perguntas abertas resolvidas com números reais, um pacote
  inicial de 25 problemas e turmas para professores (ligue em Menu > Configurações > Ligar e desligar).
- **Adicionar conjuntos de dados que você mesmo baixa** (regras fiscais, desastres, preços dos
  alimentos, previsões passadas do FMI e outros) em Menu > Configurações > Arquivos de dados, sem
  terminal; o app confere cada arquivo na hora.
- **Usar os números em R, Python, Stata ou Excel**, ou conectar outro programa ao app.

Cada número, gráfico e teste funciona sem nenhum modelo de IA. A lista completa de tarefas e
ferramentas está em **[Recursos e detalhes](docs/FEATURES.pt.md#o-que-você-pode-fazer-com-ele)**.

---

## Guia com capturas de tela

O guia completo, com passos numerados para cada tarefa, está em **[docs/GUIDE.pt.md](./docs/GUIDE.pt.md)**.
Ele cobre: o primeiro início, perguntar ao conselho (inclusive o que uma mudança faria), estudar um
país e suas ferramentas, comparar países, fazer uma revisão
de política e um relatório, escolher um modelo de IA, as ferramentas e a checagem dos dados, idioma e
níveis de ajuda, as ferramentas de clima e seguros, uso no celular e como experimentar as Quests.

| | |
| --- | --- |
| ![Resposta do Chat do conselho com uma resposta curta pelas regras declaradas do aplicativo e o que os agentes encontraram](docs/images/02-council-answer.png) **Pergunte ao conselho.** A resposta vem primeiro, cada linha com seus números; o painel de agentes mostra quem respondeu e por quê. | ![Gráficos e ferramentas: taxa básica de juros do Brasil com sua fonte e botões de download](docs/images/06-history.png) **Leia o histórico.** Cada gráfico diz o que mede, de quem é o número e como ler. |
| ![Comparar países: pautas para a lista do G20](docs/images/10-compare.png) **Compare países.** Pautas e onde mercados e dados discordam. | ![Página Revisão de políticas com o formulário de nova revisão](docs/images/12-policy-review.png) **Revise uma política.** Do problema ao memorando. |
| ![Configurações > Modelo de IA com Ollama](docs/images/13-settings-ai.png) **Escolha um modelo de IA.** Modelo rápido para as mesas, modelo grande para o árbitro. | ![Página de Pesquisa em português](docs/images/17-research-pt.png) **Troque o idioma.** Botão EN / ES / FR / PT no cabeçalho. |

As capturas foram feitas em 24 de novembro de 2026 (o menu, as Quests e Configurações > Ligar e
desligar em 28 de novembro; Pares em 13 de novembro) a partir de uma compilação local do branch principal,
reproduzindo respostas gravadas em 5 de novembro de 2026, apenas das fontes cujos termos permitem repassar
os dados. Por isso muitos números aparecem como "Ausente"; num computador que alcança as fontes, mais
números são preenchidos. A maioria está em inglês; a última mostra o app em português.

---

## Início rápido

> **Ainda não é público.** A cópia pública em github.com/e-conquest/econquest e o app pronto em
> `ghcr.io/e-conquest/econquest` ainda não foram publicados, então os links de download e o endereço
> do `git clone` abaixo só funcionam depois disso. Esta nota sai no dia em que forem publicados.
> Até lá, quem testa o app instala a partir do código em github.com/smcarus/econquest: os passos
> estão em [docs/TESTING.md](docs/TESTING.md) (em inglês).

**É novo nisso?** [docs/INSTALL.md](docs/INSTALL.md) (em inglês) é um guia passo a passo: instale o
Docker Desktop, baixe um arquivo e rode o app pronto. Não é preciso compilar nem programar.

**App pronto para usar.** Instale o [Docker Desktop](https://www.docker.com/products/docker-desktop/) e abra-o.
Depois abra um terminal e digite estas linhas.

Num Mac ou no Linux, no app **Terminal**:

```sh
mkdir econquest
cd econquest
curl -fsSLO https://raw.githubusercontent.com/e-conquest/econquest/main/deploy/quick-start/compose.yml
docker compose up -d
```

No Windows, no **PowerShell** (procure-o no menu Iniciar):

```powershell
mkdir econquest
cd econquest
Invoke-WebRequest -Uri https://raw.githubusercontent.com/e-conquest/econquest/main/deploy/quick-start/compose.yml -OutFile compose.yml
docker compose up -d
```

Depois abra **http://localhost:3737** no navegador. Você precisa de macOS, Windows 10 ou 11, ou Linux de
64 bits, 8 GB de memória (4 GB no modo leve) e 5 GB de disco livre; todos os tamanhos estão em
[Recursos e detalhes](docs/FEATURES.pt.md#requisitos-e-tamanhos).

**Notebook modesto** (4 GB de memória ou pouco disco): coloque `LIGHT_MODE=on` num arquivo `.env` ao lado
do `compose.yml` antes de iniciar: no terminal, `echo LIGHT_MODE=on > .env` num Mac ou no Linux, ou
`Set-Content .env LIGHT_MODE=on` no PowerShell do Windows. O modo leve não roda nenhum modelo de IA no seu computador (o conselho
usa sua própria chave do Gemini, ou fica desligado), deixa de fora os 3,4 GB de arquivos de notícias do
GDELT e baixa apenas os países da sua lista. A partir do código: `scripts/start-mac.sh --light`, ou
`scripts\start-windows-light.bat` no Windows.

**A partir do código** (Node.js 20.19 ou mais recente, ou 22.12 ou mais recente):

```sh
git clone https://github.com/e-conquest/econquest.git
cd econquest
npm install
npm run go           # atualiza, instala, inicia o app e começa o download diário de dados
```

`npm run go` busca o código mais recente, instala os pacotes, baixa os modelos de IA se você usa o Ollama,
reconstrói e inicia o app Docker em http://localhost:3737 e o de desenvolvimento em http://localhost:3000,
e começa o download diário de dados em segundo plano. No Mac você pode dar dois cliques em
`econquest-mac.command` (Windows: `scripts/start-windows.bat`).

### Primeiro início

Abaixo da mensagem de boas-vindas do chat, um cartão curto, **É novo aqui? Três passos**, mostra por
onde começar (fazer uma pergunta, abrir Pesquisa e, se quiser, adicionar um modelo de IA) até você
clicar em **Entendi**. Depois:

1. **Veja quais fontes respondem:** Menu > Ferramentas > Conexões de dados (ou `npm run check:data`).
2. **Adicione uma chave gratuita do FRED** em Menu > Configurações > Chaves de dados gratuitos. Ela
   preenche os rendimentos oficiais de 10 anos de vários países.
3. **Escolha um modelo de IA** em Menu > Configurações > Modelo de IA ([Modelos de IA](docs/FEATURES.pt.md#modelos-de-ia-qual-usar-tamanhos-e-ajustes)).
4. **Escolha seus países** com Editar no cartão da lista de acompanhamento.
5. **Escolha idioma e nível de ajuda** com os botões do cabeçalho.

As chaves ficam em `data/local/settings.json` (nunca no git, nos backups ou no log de auditoria).

---

## Documentação

- [docs/FEATURES.pt.md](./docs/FEATURES.pt.md): tudo o que o app faz, em detalhe, em português
- [docs/GUIDE.pt.md](./docs/GUIDE.pt.md): guia passo a passo com capturas, em português
- Ensinar com Quests em uma turma (em inglês, espanhol e francês): [TEACHING.md](./docs/TEACHING.md), [TEACHING.es.md](./docs/TEACHING.es.md), [TEACHING.fr.md](./docs/TEACHING.fr.md)
- Em inglês: [INSTALL.md](./docs/INSTALL.md) (instalação), [USER_MANUAL.md](./docs/USER_MANUAL.md)
  (manual), [GLOSSARY.md](./docs/GLOSSARY.md) (glossário; também dentro do app em português),
  [METHODOLOGY.md](./docs/METHODOLOGY.md), [HOW_IT_WORKS.md](./docs/HOW_IT_WORKS.md), [METHODS.md](./docs/METHODS.md),
  [TRACK_RECORD.md](./docs/TRACK_RECORD.md), [DATA_SOURCES.md](./docs/DATA_SOURCES.md),
  [DATA_LICENCES.md](./docs/DATA_LICENCES.md), [DATA_API.md](./docs/DATA_API.md), [DEPLOYMENT.md](./docs/DEPLOYMENT.md),
  [POLICY_REVIEW.md](./docs/POLICY_REVIEW.md), [QUESTS.md](./docs/QUESTS.md),
  [ROADMAP.md](./docs/ROADMAP.md), [HOME_SERVER.md](./docs/HOME_SERVER.md),
  [PRIVACY.md](./docs/PRIVACY.md), [NEUTRALITY.md](./docs/NEUTRALITY.md), [CORRECTIONS.md](./docs/CORRECTIONS.md), [TESTING.md](./docs/TESTING.md), [ACCESSIBILITY.md](./docs/ACCESSIBILITY.md), [SECURITY.md](./docs/SECURITY.md), [ARCHITECTURE.md](./docs/ARCHITECTURE.md), [CONTRIBUTING.md](./CONTRIBUTING.md)
- Desenvolvedores: [For developers, em Recursos e detalhes em inglês](./docs/FEATURES.md#for-developers)

---

## Licença

Código: [Apache License 2.0](./LICENSE). Documentação, notas de método, registros de validação, capturas de
tela e conteúdo das Quests: [CC BY 4.0](./LICENSE-docs.md). Os números de fontes externas mantêm seus
próprios termos ([docs/DATA_LICENCES.md](./docs/DATA_LICENCES.md)). As contribuições são assinadas sob o
Developer Certificate of Origin (DCO). Para citar o software, use [CITATION.cff](./CITATION.cff).
