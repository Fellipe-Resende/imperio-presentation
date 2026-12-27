/* =========================================================
   efeitos.js — Efeitos visuais (trabalha junto com css/efeitos.css)
   Precisa vir ANTES do animations.js, porque marca quem vai aparecer ao rolar.
   ========================================================= */
document.addEventListener("DOMContentLoaded", function () {
  var semAnimacao = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  var temMouse = window.matchMedia("(hover: hover) and (pointer: fine)").matches;

  /* 1. Réguas de forro que descem no topo do Início */
  var hero = document.querySelector(".hero-logo") && document.querySelector(".hero");
  if (hero) {
    var reguas = document.createElement("div");
    reguas.className = "hero-reguas";
    reguas.setAttribute("aria-hidden", "true");
    var quantidade = window.innerWidth < 769 ? 7 : 16;
    for (var i = 0; i < quantidade; i++) {
      var regua = document.createElement("i");
      regua.style.setProperty("--i", i);
      reguas.appendChild(regua);
    }
    hero.prepend(reguas);
  }

  /* 2. Itens que ainda não tinham animação passam a aparecer em sequência */
  document.querySelectorAll(".grade-galeria, section div[style*='auto-fit']").forEach(function (grade) {
    Array.from(grade.children).forEach(function (item, n) {
      if (item.classList.contains("revelar")) return;
      item.classList.add("revelar", "es");
      item.setAttribute("data-atraso", (n % 4) + 1);
    });
  });
  document.querySelectorAll(".form-card, .rodape-col, .hero-pequeno .container > *").forEach(function (item) {
    if (!item.closest(".revelar")) item.classList.add("revelar", "fu");
  });

  /* Quando a entrada termina, tira as classes para o efeito do mouse funcionar */
  document.addEventListener("animationend", function (e) {
    if (e.pseudoElement || !e.target.classList.contains("visivel")) return;
    if (e.target.classList.contains("revelar")) {
      e.target.classList.remove("revelar", "fu", "de", "dd", "es", "fi");
    }
  });

  /* 3. Cartões: inclinam com o mouse; no celular, acendem ao passar no meio da tela */
  var cartoes = document.querySelectorAll(".card-servico, .card-depoimento, .item-galeria, section div[style*='auto-fit'] > div");
  if (temMouse && !semAnimacao) {
    cartoes.forEach(function (cartao) {
      cartao.classList.add("inclina");
      cartao.addEventListener("mousemove", function (e) {
        var r = cartao.getBoundingClientRect();
        cartao.style.setProperty("--ry", ((e.clientX - r.left) / r.width - 0.5) * 8 + "deg");
        cartao.style.setProperty("--rx", (0.5 - (e.clientY - r.top) / r.height) * 8 + "deg");
        cartao.classList.add("mexendo");
      });
      cartao.addEventListener("mouseleave", function () { cartao.classList.remove("mexendo"); });
    });
  } else if (!temMouse && "IntersectionObserver" in window) {
    var foco = new IntersectionObserver(function (entradas) {
      entradas.forEach(function (en) { en.target.classList.toggle("em-foco", en.isIntersecting); });
    }, { rootMargin: "-35% 0px -35% 0px" });
    cartoes.forEach(function (cartao) { foco.observe(cartao); });
  }

  /* 4. Barra de progresso, cabeçalho menor ao rolar e botão "voltar ao topo" */
  var barra = document.createElement("div");
  barra.className = "barra-progresso";
  document.body.appendChild(barra);
  var cabecalho = document.querySelector(".cabecalho");
  var topo = document.querySelector(".topo-btn");
  var esperando = false;

  function aoRolar() {
    var total = document.documentElement.scrollHeight - window.innerHeight;
    barra.style.transform = "scaleX(" + (total > 0 ? window.scrollY / total : 0) + ")";
    if (cabecalho) cabecalho.classList.toggle("rolado", window.scrollY > 60);
    if (topo) topo.classList.toggle("visivel", window.scrollY > 600);
    esperando = false;
  }
  window.addEventListener("scroll", function () {
    if (!esperando) { esperando = true; requestAnimationFrame(aoRolar); }
  }, { passive: true });
  aoRolar();
  if (topo) topo.addEventListener("click", function () { window.scrollTo({ top: 0, behavior: semAnimacao ? "auto" : "smooth" }); });
});
