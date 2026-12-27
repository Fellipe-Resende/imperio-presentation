/* =========================================================
   animations.js — Scroll reveal, contadores, filtro de galeria,
   lightbox e slider antes/depois
   ========================================================= */
(function () {
  "use strict";

  document.addEventListener("DOMContentLoaded", function () {

    /* ---------- Scroll Reveal via IntersectionObserver ---------- */
    var elementos = document.querySelectorAll(".revelar");
    if ("IntersectionObserver" in window && elementos.length) {
      var observador = new IntersectionObserver(function (entradas) {
        entradas.forEach(function (entrada) {
          if (entrada.isIntersecting) {
            entrada.target.classList.add("visivel");
            observador.unobserve(entrada.target);
          }
        });
      }, { threshold: 0.15, rootMargin: "0px 0px -60px 0px" });

      elementos.forEach(function (el) { observador.observe(el); });
    } else {
      elementos.forEach(function (el) { el.classList.add("visivel"); });
    }

    /* ---------- Contadores numéricos (métricas do hero) ---------- */
    var contadores = document.querySelectorAll("[data-contagem]");
    if (contadores.length) {
      var animarContador = function (el) {
        var alvo = parseFloat(el.getAttribute("data-contagem"));
        var sufixo = el.getAttribute("data-sufixo") || "";
        var duracao = 1400;
        var inicio = null;

        function passo(timestamp) {
          if (!inicio) inicio = timestamp;
          var progresso = Math.min((timestamp - inicio) / duracao, 1);
          var valorAtual = Math.floor(progresso * alvo);
          el.textContent = valorAtual + sufixo;
          if (progresso < 1) {
            window.requestAnimationFrame(passo);
          } else {
            el.textContent = alvo + sufixo;
          }
        }
        window.requestAnimationFrame(passo);
      };

      if ("IntersectionObserver" in window) {
        var obsContador = new IntersectionObserver(function (entradas) {
          entradas.forEach(function (entrada) {
            if (entrada.isIntersecting) {
              animarContador(entrada.target);
              obsContador.unobserve(entrada.target);
            }
          });
        }, { threshold: 0.5 });
        contadores.forEach(function (c) { obsContador.observe(c); });
      }
    }

    /* ---------- Filtro de Galeria ---------- */
    var filtros = document.querySelectorAll(".filtro-btn");
    var itensGaleria = document.querySelectorAll(".item-galeria");
    if (filtros.length && itensGaleria.length) {
      filtros.forEach(function (botao) {
        botao.addEventListener("click", function () {
          filtros.forEach(function (b) { b.classList.remove("ativo"); });
          botao.classList.add("ativo");
          var categoria = botao.getAttribute("data-categoria");

          itensGaleria.forEach(function (item) {
            var pertence = categoria === "todos" || item.getAttribute("data-categoria") === categoria;
            if (pertence) {
              item.style.display = "";
              item.style.animation = "escalaSuave 0.5s cubic-bezier(.22,.61,.36,1)";
            } else {
              item.style.display = "none";
            }
          });
        });
      });
    }

    /* ---------- Lightbox da Galeria ---------- */
    var lightbox = document.querySelector(".lightbox");
    if (lightbox) {
      var imagemLightbox = lightbox.querySelector(".lightbox-imagem");
      var legendaLightbox = lightbox.querySelector(".lightbox-legenda");
      var botaoFechar = lightbox.querySelector(".lightbox-fechar");
      var botaoAnterior = lightbox.querySelector(".lightbox-nav.anterior");
      var botaoProximo = lightbox.querySelector(".lightbox-nav.proximo");
      var listaVisivel = [];
      var indiceAtual = 0;

      function abrirLightbox(indice) {
        listaVisivel = Array.prototype.filter.call(itensGaleria, function (item) {
          return item.style.display !== "none";
        });
        indiceAtual = listaVisivel.indexOf(document.querySelectorAll(".item-galeria")[indice]);
        if (indiceAtual === -1) indiceAtual = 0;
        atualizarLightbox();
        lightbox.classList.add("aberto");
        document.body.style.overflow = "hidden";
      }

      function atualizarLightbox() {
        var item = listaVisivel[indiceAtual];
        if (!item) return;
        var titulo = item.querySelector("h4") ? item.querySelector("h4").textContent : "";
        var categoria = item.querySelector(".categoria") ? item.querySelector(".categoria").textContent : "";
        legendaLightbox.textContent = categoria + " — " + titulo;
      }

      function fecharLightbox() {
        lightbox.classList.remove("aberto");
        document.body.style.overflow = "";
      }

      itensGaleria.forEach(function (item, indice) {
        item.addEventListener("click", function () { abrirLightbox(indice); });
      });

      if (botaoFechar) botaoFechar.addEventListener("click", fecharLightbox);
      lightbox.addEventListener("click", function (e) {
        if (e.target === lightbox) fecharLightbox();
      });
      if (botaoProximo) botaoProximo.addEventListener("click", function () {
        indiceAtual = (indiceAtual + 1) % listaVisivel.length;
        atualizarLightbox();
      });
      if (botaoAnterior) botaoAnterior.addEventListener("click", function () {
        indiceAtual = (indiceAtual - 1 + listaVisivel.length) % listaVisivel.length;
        atualizarLightbox();
      });
      window.addEventListener("keydown", function (e) {
        if (!lightbox.classList.contains("aberto")) return;
        if (e.key === "Escape") fecharLightbox();
        if (e.key === "ArrowRight" && botaoProximo) botaoProximo.click();
        if (e.key === "ArrowLeft" && botaoAnterior) botaoAnterior.click();
      });
    }

    /* ---------- Slider Antes e Depois ---------- */
    var antesDepois = document.querySelector(".antes-depois");
    if (antesDepois) {
      var camadaDepois = antesDepois.querySelector(".camada.depois");
      var divisor = antesDepois.querySelector(".divisor");
      var controle = antesDepois.querySelector(".antes-depois-slider");

      /* percentual = posição da linha: ANTES fica à esquerda, DEPOIS à direita */
      function definirPosicao(percentual) {
        camadaDepois.style.clipPath = "inset(0 0 0 " + percentual + "%)";
        divisor.style.left = percentual + "%";
      }
      definirPosicao(50);

      /* O controle cobre a foto toda: serve para mouse, dedo e teclado */
      var mexeu = false;
      controle.addEventListener("input", function () {
        mexeu = true;
        definirPosicao(Number(controle.value));
      });

      /* Na primeira vez que aparece, a linha balança sozinha para mostrar que arrasta */
      if ("IntersectionObserver" in window && !window.matchMedia("(prefers-reduced-motion: reduce)").matches) {
        var obsDica = new IntersectionObserver(function (entradas) {
          if (!entradas[0].isIntersecting) return;
          obsDica.disconnect();
          var inicio = null;
          requestAnimationFrame(function balancar(agora) {
            if (mexeu) return;
            if (!inicio) inicio = agora;
            var t = Math.min((agora - inicio) / 2600, 1);
            var pos = 50 - Math.sin(t * Math.PI * 2) * 28 * (1 - t * 0.4);
            definirPosicao(pos);
            controle.value = pos;
            if (t < 1) requestAnimationFrame(balancar);
          });
        }, { threshold: 0.5 });
        obsDica.observe(antesDepois);
      }
    }

  });
})();
