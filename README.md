# Chamada do Turno

App web instalável (PWA) para padronizar a chamada de presença dos turnos de produção de uma indústria têxtil. Cada supervisor preenche os números do turno no celular e o app monta a mensagem no formato combinado, pronta para enviar ao grupo de WhatsApp da supervisão.

**Acesse:** https://chamada-turno.vercel.app

---

## O problema

Ao fim de cada turno, os supervisores enviam a chamada para o grupo de WhatsApp da supervisão: quantas pessoas trabalharam, quem estava de férias ou em treinamento e quem faltou, com o motivo.

Não havia um formato único. Cada supervisor escrevia a mensagem do seu jeito, com ordem, abreviações e nível de detalhe diferentes. Isso causava três problemas:

- **Difícil de ler:** quem acompanhava o grupo precisava interpretar cada mensagem para encontrar a mesma informação.
- **Difícil de consolidar:** juntar as chamadas de vários setores e turnos exigia reescrever tudo à mão.
- **Trabalhoso para quem envia:** montar a mensagem do zero a cada turno tomava tempo e abria espaço para esquecer informações.

## Como a solução nasceu

Antes de escrever qualquer código, conversei com cada supervisor para entender como montavam a chamada, o que achavam difícil e o que gostariam de ter. A partir dessas sugestões, defini um formato único de mensagem e uma tela simples para preenchê-la.

O resultado foi um app pequeno, pensado para quem usa o celular no chão de fábrica: poucos campos, botões grandes e nenhum cadastro.

**Adoção:** o app é usado hoje por **6 dos 13 supervisores** para organizar e enviar a chamada.

## O que o app faz

1. O supervisor escolhe **setor, unidade, turno e data**. A data já vem preenchida com o dia atual.
2. Informa as contagens com botões de **+ / −**: operadores, treinandos, férias, aprendizes e ausências.
3. Para cada falta, adiciona a **matrícula e o motivo** a partir de uma lista fixa: injustificado, atestado, declaração, não assinou a folha de extra, assinou mas não veio, ou outro (com campo livre).
4. O app mostra a **prévia da mensagem** em tempo real e avisa se falta escolher algum campo obrigatório.
5. O supervisor toca em **Enviar**, que abre o WhatsApp com a mensagem pronta, ou em **Copiar** para colar onde quiser.

### Formato padronizado da mensagem

```
Fiação 2 A 03/12/2026
32 operadores
2 treinandos
1 férias
3 aprendizes

2 ausências
000000 - atestado
000000 - injustificado
```

*(matrículas fictícias)*

Como toda mensagem sai na mesma ordem e com os mesmos termos, a leitura no grupo fica rápida e os dados podem ser consolidados sem reescrita.

## Recursos

- **Instalável no celular (PWA):** funciona como app na tela inicial no Android e no iPhone, com instruções de instalação na própria tela.
- **Abre sem internet:** o service worker guarda os arquivos do app. Com conexão, carrega sempre a versão mais recente.
- **Plural automático:** "1 operador" ou "2 operadores", "1 ausência" ou "3 ausências".
- **Sem login e sem banco de dados:** nada fica gravado em servidor. Os dados existem só na tela até o envio, o que evita guardar informações de funcionários.
- **Botão Limpar com confirmação**, para não apagar uma chamada por engano.
- **Aviso de erro visível:** se algo falhar, a tela mostra a mensagem para o supervisor mandar um print ao suporte.

## Tecnologias

| Parte | Tecnologia |
| --- | --- |
| Interface | HTML, CSS e JavaScript puro (sem framework e sem etapa de build) |
| App instalável | Web App Manifest + Service Worker (cache com rede em primeiro lugar) |
| Envio | Link `wa.me` do WhatsApp e API de área de transferência (Clipboard API) |
| Hospedagem | Vercel |
| Segurança | Headers HTTP no `vercel.json`: Content-Security-Policy, X-Frame-Options, X-Content-Type-Options, Referrer-Policy e Permissions-Policy |

## Estrutura

```
index.html      tela única do app
css/style.css   visual (segue o padrão dos sistemas internos da empresa)
js/app.js       lógica: campos, prévia, envio, cópia e instalação
sw.js           service worker (cache para abrir sem internet)
manifest.json   dados do app instalável (nome, ícones, cores)
icons/          ícones do app
vercel.json     headers de segurança e de cache
```

## Como adaptar

As listas de setores, unidades, turnos e motivos ficam no topo de `js/app.js`, no bloco **CONFIGURAÇÃO**:

```js
const SETORES  = ["Embalagem","Fiação","Preparação"];
const UNIDADES = ["1","2"];
const TURNOS   = ["A","B","C"];
const MOTIVOS  = ["injustificado","atestado","declaração", ...];
```

Depois de qualquer alteração, troque a versão do cache em `sw.js` (por exemplo, `chamada-v3` para `chamada-v4`) para que os celulares baixem a versão nova.

## Como rodar localmente

O app é estático. Basta servir a pasta com qualquer servidor local:

```bash
npx serve .
```

O service worker só funciona em `localhost` ou em HTTPS.

## Próximos passos

- Ampliar a adoção para os demais supervisores.
- Avaliar uma versão com o mesmo formato para o registro de paradas de máquinas.
