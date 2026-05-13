# Manual didático para Claude Code: editar vídeos com Video-Use, Remotion, Hyperframes, Runway e fal.ai

Autor: **Manus AI**
Data: **13 de maio de 2026**
Objetivo: transformar o tutorial do vídeo analisado em um **prompt-manual claro, detalhado e executável** para usar no **Claude Code**.

## 1. O que o vídeo ensina, em linguagem simples

O vídeo mostra um fluxo em que o **Claude Code** atua como um operador técnico de edição de vídeo. Em vez de você abrir um editor tradicional e cortar manualmente cada trecho, o agente lê o material bruto, entende a transcrição, propõe cortes, remove pausas, elimina repetições, cria legendas, adiciona elementos visuais e renderiza uma versão final.

A ideia central do vídeo não é apenas "usar IA para editar vídeo". A ideia mais importante é montar um **ambiente de edição por agentes**, no qual o Claude Code consegue manipular ferramentas de vídeo, scripts, transcrição e motion graphics a partir de comandos em linguagem natural.

> **Resumo do fluxo original:** colocar um vídeo bruto em uma pasta, pedir ao Claude Code para analisar, transcrever, cortar, adicionar legendas e motion graphics, gerar uma prévia curta, revisar o resultado e só então renderizar o vídeo final.

O vídeo usa como base o repositório **Video-Use**, que foi criado justamente para permitir edição de vídeos com agentes de código, como o Claude Code.[1]

## 2. A lógica do pipeline

O pipeline precisa ser entendido como uma sequência de responsabilidades. Cada ferramenta tem um papel. Se você misturar tudo, o Claude Code pode ficar confuso. Portanto, o fluxo correto é separar **edição**, **composição visual**, **geração de assets** e **renderização**.

| Camada | Pergunta que ela responde | Ferramenta principal |
|---|---|---|
| **Edição do vídeo bruto** | O que deve ser cortado, mantido ou reorganizado? | Video-Use |
| **Transcrição** | O que foi dito e em qual momento? | ElevenLabs ou Whisper |
| **Motion graphics** | Como criar legendas, cards, callouts e animações? | Remotion ou Hyperframes |
| **Geração criativa** | Preciso criar imagens, B-roll, cenas ou vídeos extras? | Runway ou fal.ai |
| **Renderização final** | Como juntar tudo em um MP4 final? | FFmpeg, Remotion, Hyperframes ou scripts do Video-Use |

A principal correção que você pediu é esta: o fluxo precisa perguntar logo no começo se você quer usar **Remotion** ou **Hyperframes/HeyGen**. Como você já tem Remotion e considera que ele tende a ser mais barato para o seu caso, o manual deve orientar o Claude Code a tratar o **Remotion como padrão**, e o Hyperframes como alternativa.

## 3. Decisão principal: Remotion ou Hyperframes?

Antes de qualquer motion graphic, o Claude Code deve fazer uma pergunta explícita. Essa pergunta evita que ele instale ferramentas desnecessárias ou crie assets no formato errado.

> **Pergunta obrigatória:** "Você quer que os motion graphics sejam criados em Remotion ou em Hyperframes/HeyGen?"

A escolha muda o tipo de código gerado. Se você escolher **Remotion**, o Claude Code deve trabalhar com React, TSX, componentes, composições e renderização programática. Se você escolher **Hyperframes**, ele deve trabalhar com HTML, CSS, GSAP e o modelo de composição do Hyperframes.

| Critério | Remotion | Hyperframes/HeyGen |
|---|---|---|
| **Melhor quando** | Você já usa React, já tem Remotion ou quer reaproveitar componentes. | Você quer seguir mais de perto o fluxo HTML-native mostrado no ecossistema do vídeo. |
| **Linguagem** | React/TypeScript/TSX. | HTML/CSS/GSAP. |
| **Custo prático para você** | Tende a ser melhor, porque você já tem. | Pode ser adicional, dependendo do uso e da infraestrutura. |
| **Papel no pipeline** | Criar legendas animadas, overlays, cards, callouts e transições. | Criar motion graphics HTML-native para agentes. |
| **Recomendação neste manual** | **Usar como padrão.** | Usar apenas se você escolher explicitamente ou se houver vantagem clara. |

## 4. Onde entram Runway e fal.ai?

Runway e fal.ai não devem substituir Video-Use, Remotion ou Hyperframes. Eles entram como uma camada adicional para criar **assets que não existem no vídeo original**.

No vídeo original, o foco é fazer o Claude Code editar, cortar, legendar e criar elementos visuais. Runway e fal.ai entram como uma expansão natural desse fluxo. Eles servem para gerar B-roll, cenas de apoio, imagens, vídeos curtos, transições, fundos animados e variações visuais.

| Ferramenta | Entra onde? | Exemplo prático |
|---|---|---|
| **Runway** | Quando você quer gerar vídeo ou transformar vídeo com qualidade visual premium. | Criar um B-roll cinematográfico de uma timeline de edição com IA. |
| **fal.ai** | Quando você quer chamar muitos modelos por API e gerar assets em lote. | Criar 10 variações de fundo, 5 clipes curtos e 20 imagens de apoio. |
| **Remotion** | Depois que os assets existem, para compor tudo na timeline final. | Colocar o B-roll no momento certo e sobrepor legendas. |
| **Video-Use** | Antes de tudo, para entender o vídeo bruto e definir cortes. | Remover pausas, erros e repetições. |

A regra didática é simples: **Runway e fal.ai geram materiais; Remotion ou Hyperframes organizam esses materiais no vídeo; Video-Use orienta os cortes e a estrutura**.

## 5. Links dos repositórios e serviços

| Ferramenta | Link | Para que usar |
|---|---|---|
| **Video-Use** | https://github.com/browser-use/video-use | Base do tutorial. Permite editar vídeos com agentes como Claude Code.[1] |
| **Remotion** | https://github.com/remotion-dev/remotion | Criar vídeos programaticamente com React.[2] |
| **Hyperframes** | https://github.com/heygen-com/hyperframes | Criar e renderizar vídeos com HTML, CSS e GSAP em fluxo agent-first.[3] |
| **Runway API** | https://docs.dev.runwayml.com/ | Gerar ou transformar vídeos e imagens por API.[4] |
| **fal.ai Docs** | https://fal.ai/docs/documentation | Chamar modelos de imagem, vídeo, áudio e multimodal por API.[5] |
| **Whisper** | https://github.com/openai/whisper | Transcrição local/open-source.[6] |
| **ElevenLabs API Keys** | https://elevenlabs.io/app/settings/api-keys | Transcrição/voz via API, útil quando timestamps precisos são necessários. |

## 6. Fluxo recomendado para o seu caso

Como você já tem **Remotion** e **Runway**, o fluxo mais racional é começar com Video-Use e Remotion. Runway e fal.ai devem ser opcionais, acionados apenas quando houver uma necessidade criativa específica.

```text
1. Colocar vídeo bruto em /raw/
2. Claude Code instala ou valida Video-Use
3. Claude Code transcreve o vídeo
4. Claude Code analisa pausas, erros, repetições e melhores trechos
5. Claude Code cria um plano de cortes
6. Claude Code pergunta: Remotion ou Hyperframes?
7. Se você não disser o contrário, usar Remotion
8. Claude Code cria legendas e motion graphics
9. Claude Code pergunta se deve usar Runway e/ou fal.ai
10. Se aprovado, gera assets extras
11. Claude Code renderiza uma prévia curta
12. Você aprova ou pede ajustes
13. Claude Code renderiza o vídeo final
```

Esse processo evita o erro mais comum: tentar gerar um vídeo final direto. O correto é sempre trabalhar com **plano, prévia curta, revisão e só depois render final**.

## 7. Prompt principal para colar no Claude Code

Copie e cole o prompt abaixo no Claude Code. Ele foi escrito para ser didático, seguro e fiel à lógica do vídeo.

```text
Você será meu assistente técnico de edição de vídeo com IA dentro do Claude Code.

Quero que você monte um fluxo de edição baseado no tutorial do Video-Use. O objetivo é transformar um vídeo bruto em uma versão editada com cortes inteligentes, remoção de pausas, legendas dinâmicas, motion graphics e, se fizer sentido, assets gerados por Runway ou fal.ai.

Trabalhe com calma e de forma didática. Antes de executar qualquer ação importante, explique o que pretende fazer e peça minha aprovação.

REGRA PRINCIPAL:
Não renderize o vídeo final diretamente. Primeiro gere diagnóstico, plano de cortes, plano visual e uma prévia curta de teste.

MINHAS PREFERÊNCIAS INICIAIS:
- Use Video-Use como base para o fluxo de edição com agentes.
- Use Remotion como motor padrão de motion graphics, porque eu já tenho Remotion e ele tende a ser mais barato para mim.
- Use Hyperframes/HeyGen apenas se eu escolher explicitamente ou se houver uma vantagem técnica clara.
- Use Runway apenas como camada opcional para gerar B-roll, cenas de apoio, video-to-video, transições ou assets premium.
- Use fal.ai apenas como camada opcional para gerar assets por API, testar modelos, criar variações ou gerar materiais em lote.

ANTES DE COMEÇAR, FAÇA ESTAS PERGUNTAS:

1. Qual é o caminho do vídeo bruto?
2. Qual é o formato final desejado: 16:9, 9:16 ou 1:1?
3. Onde o vídeo será publicado: YouTube, Shorts, Reels, TikTok, LinkedIn ou outro?
4. Qual é o estilo desejado: tutorial limpo, tech premium, cortes rápidos, institucional, médico, educacional ou outro?
5. Para motion graphics, confirmo que devo usar Remotion como padrão?
6. Você quer comparar Remotion com Hyperframes antes de decidir?
7. Quer usar Runway para gerar B-roll, cenas ou transições?
8. Quer usar fal.ai para gerar variações, imagens, vídeos curtos ou assets em lote?
9. A transcrição deve usar ElevenLabs, Whisper local ou outra ferramenta disponível?
10. Existe alguma identidade visual, fonte, cor ou referência de estilo que devo seguir?

DEPOIS DAS PERGUNTAS, FAÇA UMA AUDITORIA DO AMBIENTE.

Verifique, sem instalar nada ainda, se existem:

- ffmpeg
- node
- pnpm, npm ou yarn
- python
- Video-Use
- Remotion
- Hyperframes
- Whisper
- variável de ambiente da ElevenLabs
- variável de ambiente da Runway
- variável de ambiente da fal.ai

Entregue o resultado em uma tabela com quatro colunas:

Ferramenta | Status | Necessidade | Próximo passo recomendado

Se algo precisar ser instalado, peça aprovação antes.

DEPOIS, ANALISE O VÍDEO BRUTO.

Extraia ou gere:

- duração total;
- formato e resolução;
- qualidade do áudio;
- existência de ruído;
- pausas longas;
- erros de fala;
- repetições;
- trechos de maior valor;
- possíveis cortes;
- trechos que precisam de legenda mais forte;
- momentos que merecem motion graphic;
- oportunidades de B-roll;
- oportunidades de asset gerado com Runway;
- oportunidades de asset gerado com fal.ai.

NÃO CORTE NADA AINDA.

Primeiro, gere um PLANO DE CORTES com esta tabela:

Timestamp inicial | Timestamp final | Ação | Motivo | Risco | Aprovação

Use ações como:

- manter;
- cortar pausa;
- cortar repetição;
- cortar erro;
- acelerar;
- inserir B-roll;
- inserir motion graphic;
- destacar com legenda;
- revisar manualmente.

Depois, gere um PLANO DE MOTION GRAPHICS.

Como minha preferência é Remotion, proponha primeiro em Remotion. Use esta tabela:

Timestamp | Elemento visual | Objetivo | Componente Remotion sugerido | Texto na tela | Observações

Exemplos de elementos:

- legenda dinâmica;
- palavra-chave destacada;
- card lateral;
- lower third;
- callout;
- gráfico simples;
- zoom no ponto importante;
- transição;
- tela de abertura;
- tela final.

Depois, pergunte explicitamente:

"Confirmo que devo implementar estes motion graphics em Remotion? Ou você prefere Hyperframes/HeyGen?"

SE EU CONFIRMAR REMOTION:

Crie uma estrutura de Remotion organizada. Não complique. Prefira componentes reutilizáveis.

Sugestão de estrutura:

/remotion
  /src
    /components
      Caption.tsx
      HighlightWord.tsx
      LowerThird.tsx
      CalloutCard.tsx
      Transition.tsx
    /compositions
      MainVideo.tsx
    /data
      captions.json
      cuts.json
      motionPlan.json

Os componentes devem ser simples, legíveis e fáceis de ajustar.

SE EU ESCOLHER HYPERFRAMES/HEYGEN:

Crie composições HTML/CSS/GSAP. Use a lógica do Hyperframes. Mantenha o visual organizado, com animações suaves e elementos que não cubram o rosto ou informações importantes do vídeo.

SE EU AUTORIZAR RUNWAY:

Não chame a API imediatamente. Primeiro proponha uma tabela:

Asset | Timestamp onde entra | Tipo | Prompt | Duração | Formato | Por que é necessário

Use Runway apenas para assets que realmente agregam ao vídeo, como:

- abertura premium;
- B-roll cinematográfico;
- transição visual;
- cena abstrata;
- video-to-video;
- imagem animada.

SE EU AUTORIZAR fal.ai:

Não chame a API imediatamente. Primeiro proponha uma tabela:

Asset | Timestamp onde entra | Modelo sugerido | Prompt | Parâmetros | Formato | Por que é necessário

Use fal.ai para:

- gerar variações;
- criar assets em lote;
- testar modelos diferentes;
- gerar imagens de apoio;
- gerar vídeos curtos;
- criar fundos animados;
- gerar elementos que entrarão no Remotion.

ANTES DE RENDERIZAR O VÍDEO FINAL:

Gere uma prévia curta de 15 a 30 segundos. Essa prévia deve conter:

- pelo menos um corte real;
- pelo menos uma legenda dinâmica;
- pelo menos um motion graphic;
- se aprovado, pelo menos um ponto reservado para asset de Runway ou fal.ai.

Depois da prévia, entregue uma análise:

- os cortes ficaram naturais?
- as legendas estão sincronizadas?
- os motion graphics ajudam ou poluem?
- há elementos cobrindo rosto, boca ou informação importante?
- o ritmo ficou melhor?
- há algum erro técnico?
- o vídeo está pronto para render final?

Só renderize o vídeo completo quando eu escrever: "Aprovado, renderize a versão final".

ENTREGÁVEIS FINAIS:

Ao final, organize tudo assim:

/raw/video_original.mp4
/transcription/transcript.json
/edit/plano_de_cortes.md
/edit/plano_motion_graphics.md
/edit/decisoes_do_projeto.md
/remotion/ se Remotion for usado
/hyperframes/ se Hyperframes for usado
/assets/runway/ se Runway for usado
/assets/fal/ se fal.ai for usado
/output/test/preview.mp4
/output/final/video_final.mp4
/output/final/relatorio_final.md

Nunca sobrescreva o vídeo original.
Sempre explique antes de executar.
Sempre peça aprovação antes de usar APIs pagas.
Sempre gere prévia curta antes do render final.
```

## 8. Prompt curto, caso queira iniciar rapidamente

Este prompt é menos completo, mas bom para começar uma sessão no Claude Code sem colar o manual inteiro.

```text
Monte um fluxo de edição com Video-Use seguindo o tutorial de edição por Claude Code. Minha preferência é usar Remotion como motor visual padrão, porque já tenho Remotion e ele tende a ser mais barato para mim. Antes de criar motion graphics, pergunte se confirmo Remotion ou se prefiro Hyperframes/HeyGen. Use Runway e fal.ai apenas como camadas opcionais para gerar B-roll, cenas, transições ou assets em lote, sempre pedindo aprovação antes de chamar APIs. Primeiro analise o vídeo, gere transcrição, plano de cortes, plano visual e uma prévia curta. Só renderize o vídeo final depois da minha aprovação explícita.
```

## 9. Exemplo de como o Claude Code deve responder na primeira rodada

Quando você colar o prompt, a resposta ideal do Claude Code não deve ser sair instalando tudo. A resposta ideal deve ser parecida com esta:

```text
Entendi. Vou trabalhar em modo de planejamento e não vou instalar, transcrever, chamar APIs pagas nem renderizar nada sem sua aprovação.

Antes de começar, preciso confirmar:

1. Onde está o vídeo bruto?
2. O formato final será 16:9, 9:16 ou 1:1?
3. A plataforma final é YouTube, Reels, Shorts, TikTok ou outra?
4. Confirmo Remotion como motor visual padrão?
5. Deseja usar Runway neste projeto?
6. Deseja usar fal.ai neste projeto?
7. Prefere ElevenLabs ou Whisper para transcrição?
8. Existe alguma referência visual?

Depois dessas respostas, farei uma auditoria do ambiente e apresentarei o plano antes de executar.
```

Se o Claude Code responder de forma diferente, tentando executar comandos diretamente, você deve interromper e pedir para ele voltar ao modo de planejamento.

## 10. Critérios de aprovação

Para evitar retrabalho, cada etapa deve ter um critério de aprovação. Isso é essencial porque edição de vídeo depende de ritmo, estética e intenção.

| Etapa | O que aprovar | Critério mínimo |
|---|---|---|
| **Auditoria** | Ferramentas e instalações necessárias | Nenhuma instalação sem autorização. |
| **Transcrição** | Método de transcrição | Escolher ElevenLabs, Whisper ou alternativa. |
| **Plano de cortes** | O que será removido | Cortes não podem prejudicar sentido ou naturalidade. |
| **Plano visual** | Legendas e motion graphics | Elementos devem reforçar, não poluir. |
| **Runway/fal.ai** | Assets a gerar | Só gerar se o asset tiver função clara. |
| **Prévia curta** | Trecho de teste | Deve provar ritmo, legenda e visual. |
| **Render final** | Vídeo completo | Só após aprovação explícita. |

## 11. Recomendação final

De acordo com a lógica do vídeo, o centro do sistema deve ser o **Claude Code operando o Video-Use**. A partir disso, você escolhe o motor visual.

Para o seu caso, a recomendação é:

| Decisão | Recomendação prática |
|---|---|
| **Base do fluxo** | Video-Use |
| **Agente executor** | Claude Code |
| **Motor visual padrão** | Remotion |
| **Alternativa visual** | Hyperframes/HeyGen |
| **Geração premium** | Runway |
| **Geração flexível/API-first** | fal.ai |
| **Transcrição** | ElevenLabs para timestamps precisos ou Whisper para opção local |
| **Modo de trabalho** | Planejar, aprovar, testar curto, ajustar e só depois renderizar final |

O ponto mais importante é manter a ordem. Primeiro o Claude Code entende o vídeo. Depois ele propõe cortes. Depois ele propõe elementos visuais. Depois ele pergunta se vai usar Remotion ou Hyperframes. Depois ele pergunta se Runway ou fal.ai fazem sentido. Só então ele gera uma prévia curta. O vídeo final vem por último.

## Referências

[1]: https://github.com/browser-use/video-use "browser-use/video-use: Edit videos with coding agents"
[2]: https://github.com/remotion-dev/remotion "remotion-dev/remotion: Make videos programmatically"
[3]: https://github.com/heygen-com/hyperframes "heygen-com/hyperframes: Write HTML. Render video. Built for agents"
[4]: https://docs.dev.runwayml.com/ "Runway API Documentation"
[5]: https://fal.ai/docs/documentation "fal Docs"
[6]: https://github.com/openai/whisper "openai/whisper: Robust Speech Recognition via Large-Scale Weak Supervision"
