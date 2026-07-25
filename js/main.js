/* =========================================================
   main.js — Lógica geral do site e Lightbox da Galeria
   ========================================================= */
(function () {
  "use strict";

  /* Número de WhatsApp da empresa */
  var WHATSAPP_NUMERO = "5564996175235";

  document.addEventListener("DOMContentLoaded", function () {

    /* ---------- Ano dinâmico no rodapé ---------- */
    var anoEl = document.querySelector("[data-ano]");
    if (anoEl) anoEl.textContent = new Date().getFullYear();

    /* ---------- Botão WhatsApp flutuante e do hero ---------- */
    document.querySelectorAll("[data-whatsapp-geral]").forEach(function (el) {
      var mensagem = encodeURIComponent("Olá! Vim pelo site e gostaria de solicitar um orçamento para forro/divisória.");
      el.setAttribute("href", "https://wa.me/" + WHATSAPP_NUMERO + "?text=" + mensagem);
      el.setAttribute("target", "_blank");
      el.setAttribute("rel", "noopener noreferrer");
    });

    /* ---------- Formulário de Orçamento -> WhatsApp ---------- */
    var formOrcamento = document.querySelector("#form-orcamento");
    if (formOrcamento) {
      formOrcamento.addEventListener("submit", function (e) {
        e.preventDefault();

        var campos = {
          nome: formOrcamento.querySelector("#nome"),
          telefone: formOrcamento.querySelector("#telefone"),
          cidade: formOrcamento.querySelector("#cidade"),
          servico: formOrcamento.querySelector("#servico"),
          mensagem: formOrcamento.querySelector("#mensagem")
        };

        var valido = true;
        Object.keys(campos).forEach(function (chave) {
          var campo = campos[chave];
          if (!campo) return;
          var container = campo.closest(".campo");
          var obrigatorio = campo.hasAttribute("required");
          if (obrigatorio && !campo.value.trim()) {
            valido = false;
            if (container) container.classList.add("invalido");
          } else if (container) {
            container.classList.remove("invalido");
          }
        });

        if (!valido) return;

        var texto = "Olá, Império dos Forros e Divisórias! Gostaria de solicitar um orçamento:%0A%0A" +
          "*Nome:* " + encodeURIComponent(campos.nome.value.trim()) + "%0A" +
          "*Telefone:* " + encodeURIComponent(campos.telefone.value.trim()) + "%0A" +
          "*Cidade:* " + encodeURIComponent(campos.cidade.value.trim()) + "%0A" +
          "*Serviço de interesse:* " + encodeURIComponent(campos.servico.value) + "%0A" +
          "*Mensagem:* " + encodeURIComponent(campos.mensagem ? campos.mensagem.value.trim() : "");

        var url = "https://wa.me/" + WHATSAPP_NUMERO + "?text=" + texto;
        window.open(url, "_blank", "noopener,noreferrer");
      });

      /* Remove destaque de erro ao digitar */
      formOrcamento.querySelectorAll("input, select, textarea").forEach(function (campo) {
        campo.addEventListener("input", function () {
          var container = campo.closest(".campo");
          if (container) container.classList.remove("invalido");
        });
      });
    }

    /* ---------- Marca o link ativo da navegação ---------- */
    var paginaAtual = window.location.pathname.split("/").pop() || "index.html";
    document.querySelectorAll(".nav-lista a, .menu-mobile a").forEach(function (link) {
      var href = link.getAttribute("href");
      if (href === paginaAtual) link.classList.add("ativo");
    });

    /* ---------- SISTEMA DE LIGHTBOX (TELA CHEIA) ---------- */
    var lightbox = document.querySelector(".lightbox");
    var lightboxImg = lightbox ? lightbox.querySelector(".lightbox-imagem img") : null;
    var lightboxLegenda = lightbox ? lightbox.querySelector(".lightbox-legenda") : null;
    var btnFechar = lightbox ? lightbox.querySelector(".lightbox-fechar") : null;
    var btnAnterior = lightbox ? lightbox.querySelector(".lightbox-nav.anterior") : null;
    var btnProximo = lightbox ? lightbox.querySelector(".lightbox-nav.proximo") : null;

    var itensGaleria = Array.from(document.querySelectorAll(".item-galeria"));
    var indiceAtual = 0;

    function atualizarLightbox(index) {
      var itensVisiveis = itensGaleria.filter(function(item) {
        return item.style.display !== "none";
      });

      if (itensVisiveis.length === 0) return;

      if (index < 0) index = itensVisiveis.length - 1;
      if (index >= itensVisiveis.length) index = 0;
      indiceAtual = index;

      var itemSel = itensVisiveis[indiceAtual];
      var img = itemSel.querySelector("img");
      var titulo = itemSel.querySelector("h4") ? itemSel.querySelector("h4").textContent : "";
      var cat = itemSel.querySelector(".categoria") ? itemSel.querySelector(".categoria").textContent : "";

      if (lightboxImg && img) {
        lightboxImg.src = img.src;
        lightboxImg.alt = img.alt;
      }
      if (lightboxLegenda) {
        lightboxLegenda.textContent = cat ? (cat + " — " + titulo) : titulo;
      }
    }

    itensGaleria.forEach(function (item) {
      item.addEventListener("click", function () {
        var itensVisiveis = itensGaleria.filter(function(i) {
          return i.style.display !== "none";
        });
        var index = itensVisiveis.indexOf(item);
        
        if (lightbox) {
          lightbox.classList.add("ativo");
          atualizarLightbox(index >= 0 ? index : 0);
        }
      });
    });

    if (btnFechar) {
      btnFechar.addEventListener("click", function () {
        lightbox.classList.remove("ativo");
      });
    }

    if (lightbox) {
      lightbox.addEventListener("click", function (e) {
        if (e.target === lightbox) {
          lightbox.classList.remove("ativo");
        }
      });
    }

    if (btnAnterior) {
      btnAnterior.addEventListener("click", function (e) {
        e.stopPropagation();
        atualizarLightbox(indiceAtual - 1);
      });
    }

    if (btnProximo) {
      btnProximo.addEventListener("click", function (e) {
        e.stopPropagation();
        atualizarLightbox(indiceAtual + 1);
      });
    }

  });
})();
