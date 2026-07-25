document.addEventListener('DOMContentLoaded', function () {
  // Pegando os elementos com a classe CORRETA do seu HTML
  const btnToggle = document.querySelector('.menu-toggle');
  const navPrincipal = document.querySelector('.nav-principal');
  const menuFundo = document.querySelector('.menu-mobile-fundo');

  if (btnToggle && navPrincipal) {
    btnToggle.addEventListener('click', function (e) {
      e.stopPropagation();
      e.preventDefault();

      // Alterna a classe 'ativo' ou 'open' no nav-principal
      navPrincipal.classList.toggle('ativo');
      navPrincipal.classList.toggle('open');

      if (menuFundo) {
        menuFundo.classList.toggle('ativo');
      }
    });

    // Fecha se clicar fora
    if (menuFundo) {
      menuFundo.addEventListener('click', function () {
        navPrincipal.classList.remove('ativo', 'open');
        menuFundo.classList.remove('ativo');
      });
    }

    // Fecha ao clicar em qualquer link do menu
    const links = navPrincipal.querySelectorAll('a');
    links.forEach(function (link) {
      link.addEventListener('click', function () {
        navPrincipal.classList.remove('ativo', 'open');
        if (menuFundo) menuFundo.classList.remove('ativo');
      });
    });
  }
});