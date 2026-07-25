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

      function definirPosicao(percentual) {
        percentual = Math.max(0, Math.min(100, percentual));
        camadaDepois.style.clipPath = "inset(0 " + (100 - percentual) + "% 0 0)";
        divisor.style.left = percentual + "%";
      }
      definirPosicao(50);

      if (controle) {
        controle.addEventListener("input", function () {
          definirPosicao(Number(controle.value));
        });
      }

      var arrastando = false;
      function calcularPercentual(clienteX) {
        var retangulo = antesDepois.getBoundingClientRect();
        return ((clienteX - retangulo.left) / retangulo.width) * 100;
      }
      divisor.addEventListener("mousedown", function () { arrastando = true; });
      window.addEventListener("mouseup", function () { arrastando = false; });
      window.addEventListener("mousemove", function (e) {
        if (!arrastando) return;
        definirPosicao(calcularPercentual(e.clientX));
        if (controle) controle.value = calcularPercentual(e.clientX);
      });
      divisor.addEventListener("touchstart", function () { arrastando = true; }, { passive: true });
      window.addEventListener("touchend", function () { arrastando = false; });
      window.addEventListener("touchmove", function (e) {
        if (!arrastando || !e.touches[0]) return;
        definirPosicao(calcularPercentual(e.touches[0].clientX));
      }, { passive: true });
    }

  });
})();
