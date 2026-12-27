# CGL Pisos: site com calculadora de orçamento

Proposta de site para a CGL, empresa de raspagem e restauração de pisos de madeira em São Paulo. O visitante calcula uma estimativa pela área e pelo acabamento e continua a conversa no WhatsApp com os dados já preenchidos.

**[Ver o site no ar](https://3kbsk.github.io/cgl-pisos/)**

![Calculadora com o acabamento Bona, área de 45,5 m² e total estimado de R$ 3.867,50](docs/calculadora.png)

> [!NOTE]
> Projeto de demonstração: não é o site oficial da empresa. Os preços e o telefone são fictícios, e o link do WhatsApp não aponta para ninguém.

## O que o site faz

- Calcula a estimativa, aplica a área mínima de 30 m² e atualiza o valor quando os dados mudam
- Monta a mensagem do WhatsApp com o resumo do orçamento
- Mostra no menu a seção que está na tela, com uma aba que desliza entre as opções
- Funciona por teclado e se adapta a telas de 320 a 1920 px (testado no Chrome)

![O botão "Calcular orçamento" vira uma barra de progresso e o total aparece ao lado](docs/calculo.gif)

## No celular

<p>
  <img src="docs/celular-calculadora.png" width="280" alt="Formulário da calculadora no celular">
  <img src="docs/celular-resultado.png" width="280" alt="Resultado do orçamento no celular">
</p>

## Tecnologias

HTML, CSS e JavaScript puros, sem framework nem etapa de build. Ícones Lucide e fonte Instrument Sans.

## Decisões técnicas

- **Números no formato brasileiro:** `1.200` é lido como mil e duzentos, e `45,5`, `45.5` e `45 m²` também funcionam. O que não encaixa mostra um erro em vez de um valor errado. Está em `lerArea()`, no [script.js](js/script.js).
- **Dados relidos no fim da animação:** o botão vira barra de progresso por 1,1 segundo. Como a pessoa pode mudar algo nesse tempo, o formulário é lido de novo antes de mostrar o valor.
- **Animação sem mexer na página:** o botão afina com `clip-path`, então nada ao redor sai do lugar.
- **Botões ímã só com mouse:** eles acompanham o cursor quando ele chega perto. Não agem no toque nem para quem pediu menos movimento no sistema.
- **Política de segurança restrita:** a CSP só permite arquivos do próprio site, sem scripts ou estilos embutidos no HTML. Por isso a fonte fica no projeto.

## Como rodar

```bash
git clone https://github.com/3KBSK/cgl-pisos.git
```

Abra o `index.html` no navegador. Não precisa instalar nada. Os preços por m² ficam no começo de `js/script.js`.

## Autoria e direitos

Feito por Erik Garcia ([@3KBSK](https://github.com/3KBSK)), com ajuda de IA (Claude Code).

A marca CGL e as fotos pertencem à empresa e não podem ser reutilizadas. A fonte Instrument Sans usa a [licença OFL](fonts/OFL.txt).
