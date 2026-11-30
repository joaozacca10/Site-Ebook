const CHAVE_SACOLA = "noxNovaTrilhaEtapa6";
const ABAS = [["todos","Todos"],["romance","Romance"],["fantasia","Fantasia"],["suspense","Suspense"],["classicos","Clássicos"],["manga","Mangás"],["promocao","Promoções"]];
const MAIS_LIDOS = ["alchemised","garota-exemplar","o-idiota","jujutsu-kaisen-1"];
let abaAtual = "todos";


function el(id) { return document.getElementById(id); }
function parametro(nome) { return new URLSearchParams(location.search).get(nome); } /* lê ?id=... da URL */
function reais(v) { return "R$ " + v.toFixed(2).replace(".", ","); }
function acharLivro(id) { return livros.find(l => l.id === id); }
function rotulo(chave) { return ABAS.find(a => a[0] === chave)[1]; }

function precoFinal(l) { return l.desconto ? Math.round(l.preco * (100 - l.desconto)) / 100 : l.preco; }
function htmlPreco(l) { return l.desconto ? `<s>${reais(l.preco)}</s> ${reais(precoFinal(l))}` : reais(l.preco); }


function htmlCapa(l) {
  if (l.capa) return `<img src="../imagens de livros/${l.capa}" alt="Capa ${l.titulo}">`;
  return `<div class="capa-padrao capa-${l.genero}"><span>${l.titulo}</span><small>${l.autor}</small></div>`;
}


function htmlCard(l) {
  const selo = l.desconto ? `<span class="selo">-${l.desconto}%</span>` : "";
  return `<a class="item-catalogo" href="livro.html?id=${l.id}">
    <div class="capa-box">${selo}${htmlCapa(l)}<span class="ver">VER DETALHES</span></div>
    <p class="genero">${rotulo(l.genero).toUpperCase()}</p>
    <h3>${l.titulo}</h3><p class="autor">${l.autor}</p><p class="preco">${htmlPreco(l)}</p></a>`;
}
function preencher(idCaixa, lista) {
  el(idCaixa).innerHTML = lista.length ? lista.map(htmlCard).join("") : '<p class="vazio">Novos títulos chegando em breve.</p>';
}


function desenharAbas() {
  el("abas").innerHTML = ABAS.map(a =>
    `<button class="aba ${a[0] === abaAtual ? "ativa" : ""}" onclick="trocarAba('${a[0]}')">${a[1]}</button>`).join("");
}
function trocarAba(chave) { abaAtual = chave; desenharAbas(); mostrarLivros(); }
function mostrarLivros() {
  const ordem = el("ordem").value;
  let lista = livros.filter(l => abaAtual === "todos" || (abaAtual === "promocao" ? l.desconto : l.genero === abaAtual));
  if (ordem === "menor") lista.sort((a, b) => precoFinal(a) - precoFinal(b));
  if (ordem === "maior") lista.sort((a, b) => precoFinal(b) - precoFinal(a));
  if (ordem === "az") lista.sort((a, b) => a.titulo.localeCompare(b.titulo));
  preencher("vitrine", lista);
}


function htmlAvaliacao(livro) {
  const notaFormatada = Number(livro.nota).toFixed(2).replace(".", ",");
  if (!livro.urlNota) {
    return `<div class="avaliacao"><p class="nota">Avaliação fictícia: ${notaFormatada} / 5</p>
      <p>Dados demonstrativos do projeto; sem fonte externa verificada.</p></div>`;
  }
  return `<div class="avaliacao"><p class="nota">Avaliação: ${notaFormatada} / 5</p>
    <p>Fonte: <a href="${livro.urlNota}" target="_blank" rel="noopener noreferrer">${livro.fonteNota} (abre em outra aba)</a></p>
    <p>Consultada em ${livro.consultaNota}. O resultado indexado pode estar desatualizado; não há atualização automática.</p></div>`;
}


function mostrarLivro() {
  const l = acharLivro(parametro("id"));
  if (!l) { el("pagina-livro").innerHTML = '<p class="vazio">Livro não encontrado. <a href="catalogo.html">Voltar ao catálogo</a>.</p>'; return; }
  document.title = l.titulo + " - NOX";
  el("pagina-livro").innerHTML = `
    <div class="lado-capa" id="capa-inclina">${htmlCapa(l)}</div>
    <div class="lado-info">
      <p class="genero">${rotulo(l.genero).toUpperCase()}</p>
      <h1 class="nome-livro">${l.titulo}</h1><p class="nome-autor">${l.autor}</p>
      <p class="texto-sinopse">${l.sinopse}</p>
      ${htmlAvaliacao(l)}
      <h2 class="preco-livro">${htmlPreco(l)}</h2>
      <button class="botao" onclick="adicionarNaSacola('${l.id}')">ADICIONAR À SACOLA</button>
      <p class="aviso" id="aviso"></p>
      <h3>PRODUTO DIGITAL</h3><p class="formatos">Ebooks em PDF / EPUB, sem entrega física.<br>Neste projeto: download apenas de uma amostra demonstrativa em PDF.</p>
    </div>`;
  preencher("vitrine-relacionados", livros.filter(x => x.genero === l.genero && x.id !== l.id).slice(0, 4));
  
  const capa = el("capa-inclina");
  capa.addEventListener("mousemove", function (e) {
    const r = capa.getBoundingClientRect();
    const x = (e.clientX - r.left) / r.width - 0.5;
    const y = (e.clientY - r.top) / r.height - 0.5;
    capa.style.transform = `perspective(600px) rotateY(${x * 14}deg) rotateX(${-y * 14}deg)`;
  });
  capa.addEventListener("mouseleave", () => capa.style.transform = "");
}


function lerSacola() { const s = localStorage.getItem(CHAVE_SACOLA); return s ? JSON.parse(s) : []; }
function salvarSacola(s) { localStorage.setItem(CHAVE_SACOLA, JSON.stringify(s)); }
function atualizarContador(animar) {
  const c = el("contador-sacola");
  c.textContent = lerSacola().length;
  if (animar) { c.classList.add("pulo"); setTimeout(() => c.classList.remove("pulo"), 400); }
}
function adicionarNaSacola(id) {
  const sacola = lerSacola();
  if (sacola.includes(id)) { el("aviso").textContent = "Este ebook já está na sua sacola."; return; }
  sacola.push(id); salvarSacola(sacola); atualizarContador(true);
  el("aviso").textContent = "Ebook adicionado à sacola!";
}
function removerDaSacola(id) { salvarSacola(lerSacola().filter(x => x !== id)); atualizarContador(); mostrarSacola(); }
function esvaziarSacola() { localStorage.removeItem(CHAVE_SACOLA); atualizarContador(); mostrarSacola(); }
function totalSacola() { return lerSacola().reduce((soma, id) => soma + precoFinal(acharLivro(id)), 0); }

function mostrarSacola() {
  const sacola = lerSacola();
  if (sacola.length === 0) {
    el("itens-sacola").innerHTML = '<p class="vazio">Sua sacola está vazia. <a href="catalogo.html">Explore o catálogo</a>.</p>';
    el("resumo-sacola").innerHTML = ""; return;
  }
  el("itens-sacola").innerHTML = sacola.map(id => {
    const l = acharLivro(id);
    return `<div class="item-sacola"><div class="mini-capa">${htmlCapa(l)}</div>
      <div class="info"><h3>${l.titulo}</h3><p class="autor">${l.autor}</p></div>
      <p class="preco">${reais(precoFinal(l))}</p>
      <button class="botao botao-claro" onclick="removerDaSacola('${l.id}')">Remover</button></div>`;
  }).join("");
  el("resumo-sacola").innerHTML = `<p class="total">Total: ${reais(totalSacola())}</p>
    <button class="botao botao-claro" onclick="esvaziarSacola()">Esvaziar</button>
    <a class="botao" href="pagamento.html">IR PARA O PAGAMENTO →</a>`;
}


function mostrarPagamento() {
  const sacola = lerSacola();
  if (sacola.length === 0) {
    el("area-pagamento").innerHTML = '<p class="vazio">Sua sacola está vazia. <a href="catalogo.html">Explore o catálogo</a>.</p>'; return;
  }
  el("resumo-pedido").innerHTML = sacola.map(id => {
    const l = acharLivro(id);
    return `<div class="linha-pedido"><span>${l.titulo}</span><span>${reais(precoFinal(l))}</span></div>`;
  }).join("") + `<div class="linha-pedido total-linha"><b>Total</b><b>${reais(totalSacola())}</b></div>`;
}

function trocarMetodo() {
  const m = document.querySelector('input[name="metodo"]:checked').value;
  ["pix", "cartao", "boleto"].forEach(x => el("info-" + x).hidden = (x !== m));
}

function confirmarPagamento(evento) {
  evento.preventDefault();
  const nome = el("nome").value.trim();
  const email = el("email").value.trim();
  let erro = "";
  if (nome.length < 3) erro = "Digite um nome de exemplo com pelo menos 3 letras.";
  else if (!email.includes("@") || !email.includes(".")) erro = "Digite um e-mail fictício válido, como aluno@example.com.";
  el("erro-pagamento").textContent = erro;
  if (erro) return;

  const itensDoPedido = lerSacola();
  if (itensDoPedido.length === 0) {
    el("erro-pagamento").textContent = "Sua sacola está vazia. Volte ao catálogo.";
    return;
  }

  const downloads = itensDoPedido.map(id => {
    const livro = acharLivro(id);
    return `<div class="download-item">
      <div><h3>${livro.titulo}</h3><p>PDF de exemplo: a mesma amostra para todos os títulos.</p></div>
      <a class="botao" href="${livro.arquivoDemo}" download="amostra-nox.pdf">BAIXAR AMOSTRA PDF</a>
    </div>`;
  }).join("");

  el("area-pagamento").innerHTML = `<section class="confirmacao">
    <p class="etiqueta">COMPRA DEMONSTRATIVA</p>
    <h2>Simulação concluída. Sua amostra está pronta!</h2>
    <p>Nenhuma cobrança foi realizada. Nenhum e-mail foi enviado.</p>
    <p>O PDF contém um texto original do projeto NOX, não as obras anunciadas no catálogo.</p>
    <div class="lista-downloads">${downloads}</div>
    <p>Baixe antes de atualizar a página. Esta demonstração não salva um histórico de pedidos.</p>
    <a class="botao botao-claro" href="catalogo.html">VOLTAR AO CATÁLOGO</a>
  </section>`;

  localStorage.removeItem(CHAVE_SACOLA);
  atualizarContador();
}



atualizarContador();
if (el("abas")) { abaAtual = parametro("genero") || "todos"; desenharAbas(); mostrarLivros(); }
if (el("pagina-livro")) mostrarLivro();
if (el("itens-sacola")) mostrarSacola();
if (el("resumo-pedido")) mostrarPagamento();
if (el("vitrine-promo")) {
  preencher("vitrine-promo", livros.filter(l => l.desconto).slice(0, 4));
  preencher("vitrine-lidos", MAIS_LIDOS.map(acharLivro));
}
