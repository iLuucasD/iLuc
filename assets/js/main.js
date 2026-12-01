/* ==========================================================================
   iLuc · main.js
   JavaScript vanilla, sem bibliotecas. Carregado com "defer".
   --------------------------------------------------------------------------
   1. Configuração (número do WhatsApp)
   2. Header compacto ao rolar
   3. Menu mobile
   4. Revelação suave no scroll
   5. Galeria de produto com zoom e lightbox
   6. Lista de espera: validação e envio para o WhatsApp
   7. Pequenos ajustes (ano do rodapé)
   ========================================================================== */
(function () {
  "use strict";

  /* 1. CONFIGURAÇÃO ======================================================
     Substitua pelo número com DDI + DDD, somente dígitos.
     Exemplo: "5511999999999". Faça o mesmo nos links wa.me dos HTMLs. */
  var WHATSAPP = "[NÚMERO_WHATSAPP]";

  var reduzirMovimento = window.matchMedia("(prefers-reduced-motion: reduce)").matches;

  /* 2. HEADER COMPACTO =================================================== */
  var header = document.querySelector("[data-header]");
  if (header) {
    var atualizarHeader = function () {
      header.classList.toggle("is-compacto", window.scrollY > 24);
    };
    atualizarHeader();
    window.addEventListener("scroll", atualizarHeader, { passive: true });
  }

  /* 3. MENU MOBILE ======================================================= */
  var botaoMenu = document.querySelector("[data-menu-botao]");
  var menu = document.getElementById("menu-mobile");

  if (botaoMenu && menu) {
    var focaveis = function () {
      return Array.prototype.slice.call(menu.querySelectorAll("a[href], button:not([disabled])"));
    };

    var abrirMenu = function () {
      botaoMenu.setAttribute("aria-expanded", "true");
      botaoMenu.setAttribute("aria-label", "Fechar menu");
      menu.classList.add("is-aberto");
      menu.removeAttribute("inert");
      document.body.classList.add("menu-aberto");
      var lista = focaveis();
      if (lista[0]) lista[0].focus();
    };

    var fecharMenu = function (devolverFoco) {
      botaoMenu.setAttribute("aria-expanded", "false");
      botaoMenu.setAttribute("aria-label", "Abrir menu");
      menu.classList.remove("is-aberto");
      menu.setAttribute("inert", "");
      document.body.classList.remove("menu-aberto");
      if (devolverFoco) botaoMenu.focus();
    };

    menu.setAttribute("inert", "");

    botaoMenu.addEventListener("click", function () {
      if (botaoMenu.getAttribute("aria-expanded") === "true") fecharMenu(true);
      else abrirMenu();
    });

    // Fecha ao escolher um link (inclusive âncoras da mesma página)
    menu.addEventListener("click", function (e) {
      if (e.target.closest("a")) fecharMenu(false);
    });

    document.addEventListener("keydown", function (e) {
      if (!menu.classList.contains("is-aberto")) return;
      if (e.key === "Escape") { fecharMenu(true); return; }
      // Mantém o foco dentro do menu aberto (inclui o botão de fechar)
      if (e.key === "Tab") {
        var lista = [botaoMenu].concat(focaveis());
        var primeiro = lista[0];
        var ultimo = lista[lista.length - 1];
        if (e.shiftKey && document.activeElement === primeiro) { e.preventDefault(); ultimo.focus(); }
        else if (!e.shiftKey && document.activeElement === ultimo) { e.preventDefault(); primeiro.focus(); }
      }
    });

    // Se a tela crescer para desktop com o menu aberto, fecha
    window.matchMedia("(min-width: 64em)").addEventListener("change", function (m) {
      if (m.matches) fecharMenu(false);
    });
  }

  /* 4. REVELAÇÃO NO SCROLL =============================================== */
  var revelaveis = document.querySelectorAll("[data-revelar]");
  if (revelaveis.length) {
    if (reduzirMovimento || !("IntersectionObserver" in window)) {
      revelaveis.forEach(function (el) { el.classList.add("is-visivel"); });
    } else {
      var observador = new IntersectionObserver(function (entradas) {
        entradas.forEach(function (entrada) {
          if (entrada.isIntersecting) {
            entrada.target.classList.add("is-visivel");
            observador.unobserve(entrada.target);
          }
        });
      }, { rootMargin: "0px 0px -10% 0px", threshold: 0.12 });
      revelaveis.forEach(function (el) { observador.observe(el); });
    }
  }

  /* 5. GALERIA COM ZOOM ================================================== */
  document.querySelectorAll("[data-galeria]").forEach(function (galeria) {
    var principal = galeria.querySelector("[data-galeria-principal]");
    var imagem = principal ? principal.querySelector("img") : null;
    var miniaturas = galeria.querySelectorAll("[data-galeria-miniatura]");
    var dialogo = document.querySelector("[data-lightbox]");
    var imagemDialogo = dialogo ? dialogo.querySelector("img") : null;
    if (!principal || !imagem) return;

    // Troca a imagem principal pela miniatura escolhida
    miniaturas.forEach(function (mini) {
      mini.addEventListener("click", function () {
        imagem.src = mini.getAttribute("data-src");
        imagem.alt = mini.getAttribute("data-alt");
        miniaturas.forEach(function (m) { m.removeAttribute("aria-current"); });
        mini.setAttribute("aria-current", "true");
      });
    });

    // Zoom que acompanha o cursor (apenas dispositivos com mouse)
    var temMouse = window.matchMedia("(hover: hover) and (pointer: fine)").matches;
    if (temMouse) {
      principal.addEventListener("mousemove", function (e) {
        var r = principal.getBoundingClientRect();
        principal.style.setProperty("--zx", ((e.clientX - r.left) / r.width) * 100 + "%");
        principal.style.setProperty("--zy", ((e.clientY - r.top) / r.height) * 100 + "%");
      });
      principal.addEventListener("mouseenter", function () { principal.classList.add("is-zoom"); });
      principal.addEventListener("mouseleave", function () { principal.classList.remove("is-zoom"); });
    }

    // Clique ou Enter abre a imagem em tela cheia
    principal.addEventListener("click", function () {
      if (!dialogo || !imagemDialogo || typeof dialogo.showModal !== "function") return;
      imagemDialogo.src = imagem.src;
      imagemDialogo.alt = imagem.alt;
      dialogo.showModal();
    });

    if (dialogo) {
      dialogo.querySelector("[data-lightbox-fechar]").addEventListener("click", function () { dialogo.close(); });
      dialogo.addEventListener("click", function (e) { if (e.target === dialogo) dialogo.close(); });
    }
  });

  /* 6. LISTA DE ESPERA =================================================== */
  var form = document.querySelector("[data-lista-espera]");
  if (form) {
    var NOMES_PRODUTO = {
      "camisa-social": "a Camisa Social",
      "camiseta": "a Camiseta",
      "ambos": "a Camisa Social e a Camiseta"
    };

    // 6.1 Pré-seleciona o produto vindo da URL (?produto=camisa-social)
    var parametro = new URLSearchParams(window.location.search).get("produto");
    if (parametro && NOMES_PRODUTO[parametro]) {
      var opcao = form.querySelector('input[name="produto"][value="' + parametro + '"]');
      if (opcao) opcao.checked = true;
    }

    // 6.2 Máscara do WhatsApp: (11) 99999-9999
    var campoWhats = form.querySelector("#whatsapp");
    campoWhats.addEventListener("input", function () {
      var d = campoWhats.value.replace(/\D/g, "").slice(0, 11);
      var v = d;
      if (d.length > 2) v = "(" + d.slice(0, 2) + ") " + d.slice(2);
      if (d.length > 7) v = "(" + d.slice(0, 2) + ") " + d.slice(2, 7) + "-" + d.slice(7);
      else if (d.length > 6 && d.length <= 10) v = "(" + d.slice(0, 2) + ") " + d.slice(2, 6) + "-" + d.slice(6);
      campoWhats.value = v;
    });

    // 6.3 Regras de validação (mensagens diretas, sem desculpas)
    var regras = [
      {
        campo: "nome", alvo: "#nome", erro: "#erro-nome",
        valida: function () {
          var v = form.nome.value.trim();
          if (!v) return "Informe seu nome.";
          if (v.length < 3 || v.split(/\s+/).length < 2) return "Informe nome e sobrenome.";
          return "";
        }
      },
      {
        campo: "whatsapp", alvo: "#whatsapp", erro: "#erro-whatsapp",
        valida: function () {
          var d = form.whatsapp.value.replace(/\D/g, "");
          if (!d) return "Informe seu WhatsApp com DDD.";
          if (d.length < 10 || d.length > 11) return "Use o formato (11) 99999-9999.";
          return "";
        }
      },
      {
        campo: "produto", alvo: "[data-grupo-produto]", erro: "#erro-produto",
        valida: function () {
          return form.querySelector('input[name="produto"]:checked') ? "" : "Escolha o produto de interesse.";
        }
      },
      {
        campo: "tamanho", alvo: "#tamanho", erro: "#erro-tamanho",
        valida: function () { return form.tamanho.value ? "" : "Escolha seu tamanho."; }
      },
      {
        campo: "cidade", alvo: "#cidade", erro: "#erro-cidade",
        valida: function () { return form.cidade.value.trim().length >= 2 ? "" : "Informe sua cidade."; }
      },
      {
        campo: "uf", alvo: "#uf", erro: "#erro-uf",
        valida: function () { return form.uf.value ? "" : "Escolha o estado."; }
      },
      {
        campo: "aceite", alvo: "#aceite", erro: "#erro-aceite",
        valida: function () { return form.aceite.checked ? "" : "Para continuar, aceite a Política de Privacidade."; }
      }
    ];

    var aplicarRegra = function (regra) {
      var msg = regra.valida();
      var alvo = form.querySelector(regra.alvo);
      var erro = form.querySelector(regra.erro);
      erro.textContent = msg;
      if (msg) alvo.setAttribute("aria-invalid", "true");
      else alvo.removeAttribute("aria-invalid");
      return msg;
    };

    // Revalida o campo assim que a pessoa corrige
    regras.forEach(function (regra) {
      var evento = regra.campo === "produto" || regra.campo === "aceite" || regra.campo === "tamanho" || regra.campo === "uf" ? "change" : "blur";
      form.addEventListener(evento, function (e) {
        if (e.target.name === regra.campo && form.querySelector(regra.alvo).hasAttribute("aria-invalid")) aplicarRegra(regra);
        else if (e.target.name === regra.campo && evento === "blur" && e.target.value) aplicarRegra(regra);
      }, true);
    });

    // 6.4 Envio: monta a mensagem e abre o WhatsApp
    form.addEventListener("submit", function (e) {
      e.preventDefault();

      var primeiroErro = null;
      regras.forEach(function (regra) {
        if (aplicarRegra(regra) && !primeiroErro) primeiroErro = regra;
      });

      if (primeiroErro) {
        var foco = form.querySelector(primeiroErro.alvo);
        if (primeiroErro.campo === "produto") foco = form.querySelector('input[name="produto"]');
        foco.focus();
        return;
      }

      var nome = form.nome.value.trim().replace(/\s+/g, " ");
      var cidade = form.cidade.value.trim();
      var uf = form.uf.value;
      var produto = NOMES_PRODUTO[form.querySelector('input[name="produto"]:checked').value];
      var tamanho = form.tamanho.value === "orientacao"
        ? "tamanho a definir (gostaria de orientação)"
        : "tamanho " + form.tamanho.value;

      var mensagem = "Olá, sou " + nome + ", de " + cidade + "/" + uf + ". " +
        "Quero entrar na lista de espera da iLuc para " + produto + ", " + tamanho + ".";

      var numero = WHATSAPP.replace(/\D/g, "");
      if (!numero) {
        // Lembrete para quem está configurando o site
        console.warn("[iLuc] Configure o número do WhatsApp em assets/js/main.js (constante WHATSAPP).");
      }
      var url = "https://wa.me/" + numero + "?text=" + encodeURIComponent(mensagem);

      // Mostra a confirmação com link de reserva (caso o navegador bloqueie)
      var confirmacao = document.querySelector("[data-confirmacao]");
      if (confirmacao) {
        confirmacao.querySelector("[data-confirmacao-link]").href = url;
        confirmacao.hidden = false;
        form.hidden = true;
        confirmacao.focus();
      }

      window.location.href = url;
    });

    // Permite refazer o envio a partir da confirmação
    var refazer = document.querySelector("[data-refazer]");
    if (refazer) {
      refazer.addEventListener("click", function () {
        document.querySelector("[data-confirmacao]").hidden = true;
        form.hidden = false;
        form.nome.focus();
      });
    }
  }

  /* 7. AJUSTES =========================================================== */
  var ano = document.querySelector("[data-ano]");
  if (ano) ano.textContent = String(new Date().getFullYear());
})();
