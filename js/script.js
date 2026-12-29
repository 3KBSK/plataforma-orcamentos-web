// PREÇOS POR m²: mude só aqui. As opções da calculadora se atualizam sozinhas.
const materiais = { "Tipo Bona": 95.00, "Tipo Sinteco": 85.00 };
const WHATSAPP_NUM = ""; // demonstração: vazio, a pessoa escolhe o contato. Formato: 55 + DDD + número
const AREA_MINIMA = 30;
const AREA_MAXIMA = 2000; // acima disso, o orçamento é feito em conversa

const $ = id => document.getElementById(id);
const numero = n => n.toLocaleString("pt-BR");
const reais = n => `R$ ${n.toLocaleString("pt-BR", { minimumFractionDigits: 2, maximumFractionDigits: 2 })}`;

// Escreve os preços na página a partir de "materiais"
const semQuebra = texto => texto.replace(" ", "\u00a0");
document.querySelectorAll("[data-preco]").forEach(el => {
  el.textContent = semQuebra(reais(materiais[el.dataset.preco]));
});

const form = $("formCalc");
const campoArea = $("area");
const grupoMaterial = $("grupoMaterial");
const resultado = $("resultado");
let jaCalculou = false;

// Aceita 45 | 45,5 | 45.5 | 1.200 | 1.200,50 | 45 m² | 45m2. Devolve NaN para o resto.
function lerArea(texto) {
  const t = texto.trim().replace(/\s*m[²2]?$/i, "");
  if (/^[1-9]\d{0,2}(\.\d{3})+(,\d{1,2})?$/.test(t)) {
    return parseFloat(t.replace(/\./g, "").replace(",", "."));
  }
  if (/^\d+([.,]\d{1,2})?$/.test(t)) return parseFloat(t.replace(",", "."));
  return NaN;
}

function erroDaArea(texto, area) {
  if (!texto.trim()) return "Informe a área do piso";
  if (Number.isNaN(area)) return "Digite só o número, por exemplo 45,5";
  if (area <= 0) return "Informe uma área maior que zero";
  if (area > AREA_MAXIMA) return `Para áreas acima de ${numero(AREA_MAXIMA)} m², fale com a gente pelo WhatsApp`;
  return "";
}

function mostrarErro(elErro, alvo, texto) {
  elErro.textContent = texto;
  alvo.classList.toggle("invalido", Boolean(texto));
  if (alvo === campoArea) alvo.setAttribute("aria-invalid", Boolean(texto));
}

function lerFormulario() {
  const material = form.elements.material.value;
  const area = lerArea(campoArea.value);
  return {
    material,
    area,
    erroMaterial: Object.hasOwn(materiais, material) ? "" : "Escolha um acabamento",
    erroArea: erroDaArea(campoArea.value, area)
  };
}

function mostrarResultado({ material, area }) {
  const precoM2 = materiais[material];
  const areaCobrada = Math.max(area, AREA_MINIMA);
  const total = precoM2 * areaCobrada;

  $("resTotal").textContent = reais(total);
  $("resMaterial").textContent = material;
  $("resArea").textContent = `${numero(area)} m²`;
  $("resAreaCobrada").textContent = `${numero(areaCobrada)} m²`;
  $("resPrecoM2").textContent = reais(precoM2);
  $("resAlerta").hidden = area >= AREA_MINIMA;

  const msg = encodeURIComponent(
    `Olá! Quero confirmar um orçamento:\n` +
    `• Material: ${material}\n` +
    `• Área: ${numero(area)} m²\n` +
    `• Área cobrada: ${numero(areaCobrada)} m²\n` +
    `• Total estimado: ${reais(total)} (sujeito a confirmação na visita)\n\n` +
    `Gostaria de agendar uma visita técnica e combinar o prazo.\n` +
    `Tacos soltos ou quebrados: `
  );
  $("resWhatsapp").href = `https://wa.me/${WHATSAPP_NUM}?text=${msg}`;
  resultado.classList.add("visible");
}

// Botão "Calcular orçamento": vira barra de progresso e depois mostra o valor
const btnCalcular = $("btnCalcular");
const TEMPO_CALCULO = 1100; // em milissegundos
const semMovimento = window.matchMedia("(prefers-reduced-motion: reduce)");
let calculando = false;

function concluirCalculo() {
  calculando = false;
  btnCalcular.classList.remove("calculando");
  btnCalcular.removeAttribute("aria-busy");

  // Relê o formulário: a pessoa pode ter mudado algo durante a animação
  const dados = lerFormulario();
  if (dados.erroMaterial || dados.erroArea) return;

  jaCalculou = true;
  mostrarResultado(dados);

  // Leva até o resultado quando ele fica fora da tela (celular)
  if (resultado.getBoundingClientRect().bottom > window.innerHeight) {
    campoArea.blur(); // fecha o teclado do celular
    const empilhado = window.matchMedia("(max-width: 860px)").matches;
    resultado.scrollIntoView({ block: empilhado ? "start" : "nearest" });
  }
}

form.addEventListener("submit", e => {
  e.preventDefault();
  if (calculando) return;

  const dados = lerFormulario();
  mostrarErro($("erroMaterial"), grupoMaterial, dados.erroMaterial);
  mostrarErro($("erroArea"), campoArea, dados.erroArea);

  if (dados.erroMaterial || dados.erroArea) {
    resultado.classList.remove("visible");
    (dados.erroMaterial ? form.elements.material[0] : campoArea).focus();
    return;
  }

  if (semMovimento.matches) return concluirCalculo();

  calculando = true;
  soltarIma();
  btnCalcular.style.setProperty("--tempo-calculo", `${TEMPO_CALCULO}ms`);
  btnCalcular.setAttribute("aria-busy", "true");
  btnCalcular.classList.add("calculando");
  setTimeout(concluirCalculo, TEMPO_CALCULO);
});

// Botões ímã: puxados pelo cursor quando ele chega perto (só com mouse)
const IMA = { alcance: 56, maxX: 14, maxY: 10 };
const limitar = (v, max) => Math.max(-max, Math.min(max, v));

// "area" é o trecho da página em que o movimento do mouse é observado
function criarIma(botao, area, bloqueado = () => false, forca = 1) {
  const texto = botao.querySelector(".calc-btn-texto");
  const mover = (x, y) => {
    botao.style.translate = x || y ? `${x.toFixed(1)}px ${y.toFixed(1)}px` : "";
    if (texto) texto.style.translate = x || y ? `${(x * 0.6).toFixed(1)}px ${(y * 0.3).toFixed(1)}px` : "";
  };
  const soltar = () => mover(0, 0);

  area.addEventListener("pointermove", e => {
    if (e.pointerType !== "mouse" || semMovimento.matches || bloqueado()) return;

    // Posição de repouso: desconta o deslocamento atual do ímã
    const r = botao.getBoundingClientRect();
    const [tx = 0, ty = 0] = (getComputedStyle(botao).translate.match(/-?[\d.]+/g) || []).map(Number);
    const meiaL = r.width / 2;
    const meiaA = r.height / 2;
    const dx = e.clientX - (r.left - tx + meiaL);
    const dy = e.clientY - (r.top - ty + meiaA);

    const alcance = IMA.alcance * forca;
    if (Math.abs(dx) > meiaL + alcance || Math.abs(dy) > meiaA + alcance) return soltar();
    mover(limitar(dx / meiaL, 1) * IMA.maxX * forca, limitar(dy / (meiaA + alcance), 1) * IMA.maxY * forca);
  });
  area.addEventListener("pointerleave", soltar);
  return soltar;
}

const soltarIma = criarIma(btnCalcular, form, () => calculando);
criarIma($("resWhatsapp"), resultado);
criarIma($("btnAvaliar"), $("cardAvaliar"), undefined, 1.6); // ímã mais forte: é o chamado principal da seção
criarIma($("btnContato"), $("contato"));

// Depois do primeiro cálculo, o valor acompanha o formulário
form.addEventListener("input", e => {
  const dados = lerFormulario();
  if (e.target === campoArea) mostrarErro($("erroArea"), campoArea, "");
  else mostrarErro($("erroMaterial"), grupoMaterial, "");

  if (!jaCalculou) return;
  if (dados.erroMaterial || dados.erroArea) resultado.classList.remove("visible");
  else mostrarResultado(dados);
});

// Menu no celular
const btnMenu = $("btnMenu");
const menu = $("menu");
const menuAberto = () => menu.classList.contains("aberto");

function alternarMenu(aberto) {
  menu.classList.toggle("aberto", aberto);
  btnMenu.setAttribute("aria-expanded", aberto);
}

btnMenu.addEventListener("click", () => alternarMenu(!menuAberto()));
menu.addEventListener("click", e => {
  if (e.target.closest("a")) alternarMenu(false);
});
// Toque fora só fecha o menu, sem acionar o que está atrás
document.addEventListener("click", e => {
  if (!menuAberto() || e.target.closest(".nav")) return;
  e.preventDefault();
  e.stopPropagation();
  alternarMenu(false);
}, true);
document.addEventListener("keydown", e => {
  if (e.key === "Escape" && menuAberto()) {
    alternarMenu(false);
    btnMenu.focus();
  }
});

// Abas do menu: a marca desliza até a opção sob o cursor e volta para a seção atual
const abas = $("abas");
const linksAbas = [...abas.querySelectorAll("a")];
let abaAtual = linksAbas[0];
let rolandoPorClique = 0;

function moverMarca(link) {
  abas.classList.toggle("sem-marca", !link);
  if (!link) return;
  abas.style.setProperty("--aba-x", `${link.offsetLeft}px`);
  abas.style.setProperty("--aba-largura", `${link.offsetWidth}px`);
}

function marcarSecao(id) {
  abaAtual = linksAbas.find(a => a.hash === `#${id}`); // o contato não tem aba
  linksAbas.forEach(a => a === abaAtual ? a.setAttribute("aria-current", "true") : a.removeAttribute("aria-current"));
  moverMarca(abaAtual);
}

linksAbas.forEach(a => {
  a.addEventListener("pointerenter", e => { if (e.pointerType === "mouse") moverMarca(a); });
  a.addEventListener("focus", () => moverMarca(a));
});
abas.addEventListener("pointerleave", () => moverMarca(abaAtual));
abas.addEventListener("focusout", () => moverMarca(abaAtual));

// Clique: marca o destino na hora, sem passar pelas seções do caminho
document.addEventListener("click", e => {
  const link = e.target.closest('a[href^="#"]');
  if (!link || link.hash.length < 2) return;
  rolandoPorClique = Date.now() + 1000;
  marcarSecao(link.hash.slice(1));
});

// Seção atual: a que cruza a linha a 40% da altura da tela
const secoes = [...document.querySelectorAll("main > section")];
function secaoNaTela() {
  const linha = window.innerHeight * 0.4;
  const fim = window.innerHeight + window.scrollY >= document.documentElement.scrollHeight - 2;
  return fim ? secoes[secoes.length - 1] : secoes.findLast(s => s.getBoundingClientRect().top <= linha) || secoes[0];
}

let quadro = 0;
window.addEventListener("scroll", () => {
  if (quadro || Date.now() < rolandoPorClique) return;
  quadro = requestAnimationFrame(() => {
    quadro = 0;
    const id = secaoNaTela().id;
    if (`#${id}` !== (abaAtual ? abaAtual.hash : "#contato")) marcarSecao(id);
  });
}, { passive: true });
window.addEventListener("scrollend", () => {
  rolandoPorClique = 0;
  marcarSecao(secaoNaTela().id);
});

window.addEventListener("resize", () => moverMarca(abaAtual));
document.fonts.ready.then(() => {
  marcarSecao(secaoNaTela().id);
  abas.classList.add("pronta");
  requestAnimationFrame(() => requestAnimationFrame(() => abas.classList.add("animada")));
});
