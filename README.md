# Plataforma de orçamentos web

Site de orçamento feito com HTML, CSS e JavaScript puros. O visitante informa a área e o acabamento, vê uma estimativa e segue para o contato com o resumo já preenchido no WhatsApp.

[Ver a demonstração](https://3kbsk.github.io/plataforma-orcamentos-web/)

![Tela inicial do site, com o título, a chamada para calcular e o logo](docs/tela-inicial.png)

![Calculadora funcionando: escolha do acabamento, área e cálculo do orçamento](docs/calculo.gif)

<br>

## Sobre o projeto

O exemplo deste repositório é o site de restauração de pisos de madeira da CGL. Para usar em outro negócio, basta trocar os textos, as imagens e os preços. Veja [Adaptar para outro negócio](#adaptar-para-outro-negócio).

Funcionalidades:

- Estimativa a partir da área e do acabamento, com área mínima configurável
- Aceita números no formato brasileiro: 1.200, 45,5 ou 45 m²
- Valor atualizado sozinho quando os dados mudam
- Mensagem de WhatsApp já preenchida com o resumo
- Menu que acompanha a seção visível na tela
- Layout adaptável de 320 px a 1920 px

<br>

## Decisões técnicas

Entrada numérica: valores inválidos mostram erro, em vez de um total errado. A leitura fica na função `lerArea()`, em js/script.js.

Dados relidos no fim da animação: o botão vira barra de progresso por 1,1 segundo. Como a pessoa pode mudar o formulário nesse tempo, os dados são lidos de novo antes de mostrar o valor.

Animação sem deslocamento: o botão usa `clip-path`, então o restante da página não se move.

Segurança: a Content Security Policy aceita apenas arquivos do próprio site e a fonte vinda do Fontshare, sem scripts ou estilos embutidos no HTML.

Acessibilidade: navegação completa por teclado, erros ligados aos campos com `aria-invalid` e animações desligadas quando o sistema pede menos movimento.

<br>

## Como o cálculo funciona

```
total = preço por m² × maior valor entre a área informada e a área mínima
```

Com os valores padrão (área mínima de 30 m²):

- 20 m² com Tipo Sinteco: cobra 30 m², total R$ 2.550,00
- 45,5 m² com Tipo Bona: cobra 45,5 m², total R$ 4.322,50

Área vazia, zero, negativa, em formato inválido ou acima de `AREA_MAXIMA` não gera total e mostra uma mensagem de erro.

<br>

## Executar localmente

Não há build nem dependências. Clone o repositório e abra o arquivo `index.html` no navegador:

```bash
git clone https://github.com/3KBSK/plataforma-orcamentos-web.git
```

Para testar com um servidor local, use `npx serve .`.

<br>

## Configuração

As configurações ficam no início de `js/script.js`:

- `materiais`: acabamentos e preço por m² (Tipo Bona 95, Tipo Sinteco 85). Os preços aparecem sozinhos na página.
- `WHATSAPP_NUM`: número de destino, no formato 55 + DDD + número. Vazio, o visitante escolhe o contato.
- `AREA_MINIMA`: área mínima cobrada, em m² (padrão 30). Ao mudar, atualize também os textos com "30 m²" no `index.html`.
- `AREA_MAXIMA`: acima desse valor, o orçamento é feito em conversa (padrão 2000).
- `TEMPO_CALCULO`: duração da animação do botão, em milissegundos (padrão 1100).

Para adicionar um acabamento, inclua a opção em `materiais` e um elemento com `data-preco` igual ao nome, no `index.html`.

<br>

## Adaptar para outro negócio

1. Textos e marca: edite o `index.html` (título, cabeçalho, seções e rodapé) e a meta description.
2. Imagens: troque os arquivos em `img/`, mantendo os nomes ou ajustando as referências.
3. Preços e contato: altere as constantes descritas acima.
4. Cores e fontes: ajuste as variáveis em `css/style.css`.
5. Teste: use valores válidos, inválidos e acima do limite, no celular e no computador.

<br>

## Estrutura

```
index.html    página única
css/          estilos
js/           cálculo, validação, menu e animações
img/          logo e fotos em WebP
fonts/        Instrument Sans (reserva) e licença OFL
docs/         imagens deste README
```

<br>

## Tecnologias

HTML5, CSS3 e JavaScript (ES2022), sem frameworks. Ícones Lucide e fonte General Sans, carregada do Fontshare, com a Instrument Sans hospedada no projeto como reserva.

<br>

## Créditos e licenças

Desenvolvido por Erik Garcia ([@3KBSK](https://github.com/3KBSK)), com apoio de IA (Claude Code).

A fonte General Sans é da Indian Type Foundry e usa a [ITF Free Font License](https://www.fontshare.com/licenses/itf-ffl). A fonte Instrument Sans usa a licença SIL OFL 1.1 ([fonts/OFL.txt](fonts/OFL.txt)). As fotos em `img/` pertencem a uma empresa real e são usadas apenas para demonstração.
