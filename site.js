// Traducoes curtas: nas paginas /en/ e /es/ o gerador define window.TXT (chave = texto em portugues).
function tx(s) { return (window.TXT && window.TXT[s]) || s; }

// Barra de leitura, tamanho da letra, voltar ao topo e compartilhar.
(function () {
  var barra = document.getElementById("progresso");
  var subir = document.getElementById("subir");
  function rolar() {
    var h = document.documentElement;
    var max = h.scrollHeight - h.clientHeight;
    if (barra) barra.style.width = (max > 0 ? (h.scrollTop / max) * 100 : 0) + "%";
    if (subir) subir.classList.toggle("ver", h.scrollTop > 900);
  }
  window.addEventListener("scroll", rolar, { passive: true });
  rolar();
  if (subir) subir.onclick = function () { window.scrollTo({ top: 0 }); };

  var tam = parseFloat(localStorage.getItem("tamLetra") || "1.08");
  function aplicar() { document.documentElement.style.setProperty("--tam", tam + "rem"); localStorage.setItem("tamLetra", tam); }
  aplicar();
  var mais = document.getElementById("mais"), menos = document.getElementById("menos");
  if (mais) mais.onclick = function () { tam = Math.min(1.5, tam + 0.08); aplicar(); };
  if (menos) menos.onclick = function () { tam = Math.max(0.9, tam - 0.08); aplicar(); };

  var comp = document.getElementById("compartilhar");
  if (comp) comp.onclick = function () {
    var dados = { title: document.title, url: location.href };
    if (navigator.share) { navigator.share(dados).catch(function () {}); return; }
    navigator.clipboard.writeText(location.href).then(function () { comp.textContent = tx("Link copiado!"); });
  };
})();

// Pesquisa de estudos (portal e lista) e botao de busca do topo.
(function () {
  var q = document.getElementById("q");
  if (!q) return;
  var semAcento = function (s) { return s.normalize("NFD").replace(/[\u0300-\u036f]/g, "").toLowerCase(); };
  var cards = document.querySelectorAll(".card[data-busca]");
  var vazio = document.getElementById("sem-result");
  q.addEventListener("input", function () {
    var termo = semAcento(q.value.trim());
    var achou = 0;
    cards.forEach(function (c) {
      var ok = !termo || semAcento(c.getAttribute("data-busca")).indexOf(termo) !== -1;
      c.hidden = !ok;
      if (ok) achou++;
    });
    if (vazio) vazio.hidden = achou > 0;
  });
  var abrir = document.getElementById("abrir-busca");
  if (abrir) abrir.onclick = function () {
    document.getElementById("estudos").scrollIntoView();
    setTimeout(function () { q.focus(); }, 300);
  };
})();

// Formulario de pedidos de oracao (envio pelo Web3Forms; o e-mail de destino fica no servico, nao no site).
(function () {
  var f = document.getElementById("form-oracao");
  if (!f) return;
  var st = document.getElementById("form-status");
  f.addEventListener("submit", function (ev) {
    ev.preventDefault();
    var chave = f.getAttribute("data-chave");
    var pedido = f.pedido.value.trim();
    if (!pedido) { st.textContent = tx("Escreva o seu pedido antes de enviar."); f.pedido.focus(); return; }
    if (!f.consentimento.checked) { st.textContent = tx("Marque a caixa de concordância para enviar."); return; }
    if (f.botcheck.checked || !chave) return;
    var anon = f.anonimo.checked;
    var dados = {
      access_key: chave,
      subject: f.subject.value,
      from_name: f.from_name.value,
      nome: anon ? "(anônimo)" : (f.nome.value.trim() || "(não informado)"),
      pedido: pedido,
      email_para_resposta: f.email.value.trim() || "(não informado)",
      botcheck: false
    };
    if (f.email.value.trim()) dados.replyto = f.email.value.trim();
    var btn = f.querySelector("button[type=submit]");
    btn.disabled = true; st.textContent = tx("Enviando…");
    fetch("https://api.web3forms.com/submit", {
      method: "POST", headers: { "Content-Type": "application/json", Accept: "application/json" },
      body: JSON.stringify(dados)
    }).then(function (r) { return r.json(); }).then(function (j) {
      if (j.success) {
        f.reset();
        st.textContent = tx("Pedido recebido. Estaremos orando por você. Deus abençoe!");
      } else { st.textContent = tx("Não foi possível enviar agora. Tente de novo em instantes."); }
    }).catch(function () { st.textContent = tx("Sem conexão. Tente de novo em instantes."); })
      .finally(function () { btn.disabled = false; });
  });
})();

// Palavra do dia: troca sozinha a cada dia (mesma escolha para todos no mesmo dia).
(function () {
  var dados = document.getElementById("palavras");
  if (!dados) return;
  var lista = JSON.parse(dados.textContent);
  var hoje = new Date();
  var dia = Math.floor(Date.UTC(hoje.getFullYear(), hoje.getMonth(), hoje.getDate()) / 86400000);
  var p = lista[dia % lista.length];
  document.getElementById("palavra-texto").textContent = p.r ? "“" + p.t + "”" : p.t;
  var ref = document.getElementById("palavra-ref");
  if (p.r) { ref.textContent = p.r; ref.hidden = false; }
  var link = document.getElementById("palavra-link");
  if (p.u) { link.querySelector("a").href = p.u; link.hidden = false; }
  var data = document.getElementById("palavra-data");
  data.textContent = hoje.toLocaleDateString((window.TXT && window.TXT._data) || "pt-BR", { weekday: "long", day: "numeric", month: "long" });
})();

// ---------- Animacoes discretas (desligadas para quem pede "reduzir movimento") ----------
(function () {
  var reduz = window.matchMedia && window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  if (reduz) return;
  document.documentElement.classList.add("anim");

  // 1) Surgir ao rolar
  var alvos = document.querySelectorAll(
    ".secao, .foto, .verso, .resumo, .refletir, .sugestao, .destaque, .comparar, .lista-nao, .pensamento," +
    ".card, .album, .tile, .playlist, .ep, .bloco > h2, .cta, .indice, .faixas li, .form-oracao, .player");
  if ("IntersectionObserver" in window) {
    var io = new IntersectionObserver(function (es) {
      es.forEach(function (e) {
        if (e.isIntersecting) { e.target.classList.add("vis"); io.unobserve(e.target); }
      });
    }, { rootMargin: "0px 0px -8% 0px", threshold: 0.08 });
    alvos.forEach(function (el, k) {
      el.classList.add("rev");
      if (el.matches(".tile, .album, .faixas li")) el.style.transitionDelay = (k % 6) * 70 + "ms";
      io.observe(el);
    });
  }

  // 2) Parallax na imagem de capa
  var capa = document.querySelector(".capa-img, .hero-fundo");
  var pedido = false;
  function parallax() {
    pedido = false;
    var y = window.scrollY;
    if (capa && y < window.innerHeight * 1.2) capa.style.transform = "translate3d(0," + (y * 0.35) + "px,0) scale(1.06)";
  }
  if (capa) {
    window.addEventListener("scroll", function () { if (!pedido) { pedido = true; requestAnimationFrame(parallax); } }, { passive: true });
    parallax();
  }

  // 4) Poeira dourada na capa
  var topo = document.querySelector(".capa, .hero-portal");
  if (!topo) return;
  var cv = document.createElement("canvas");
  cv.className = "poeira";
  cv.setAttribute("aria-hidden", "true");
  topo.appendChild(cv);
  var ctx = cv.getContext("2d"), W = 0, H = 0, dpr = Math.min(window.devicePixelRatio || 1, 2), parts = [];
  function medir() {
    W = topo.clientWidth; H = topo.clientHeight;
    cv.width = W * dpr; cv.height = H * dpr; cv.style.width = W + "px"; cv.style.height = H + "px";
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    var n = Math.round(Math.min(70, W * H / 9000));
    parts = [];
    for (var i = 0; i < n; i++) parts.push(nova(true));
  }
  function nova(inicio) {
    return { x: Math.random() * W, y: inicio ? Math.random() * H : H + 10, r: Math.random() * 1.8 + 0.4,
             v: Math.random() * 0.35 + 0.12, d: (Math.random() - 0.5) * 0.25, a: Math.random() * 0.6 + 0.25,
             f: Math.random() * Math.PI * 2 };
  }
  var visivel = true;
  if ("IntersectionObserver" in window) new IntersectionObserver(function (es) { visivel = es[0].isIntersecting; }).observe(topo);
  function quadro(t) {
    if (visivel && !document.hidden) {
      ctx.clearRect(0, 0, W, H);
      for (var i = 0; i < parts.length; i++) {
        var p = parts[i];
        p.y -= p.v; p.x += p.d + Math.sin(t / 2400 + p.f) * 0.15;
        if (p.y < -10) parts[i] = p = nova(false);
        var brilho = p.a * (0.75 + 0.25 * Math.sin(t / 700 + p.f));
        ctx.beginPath(); ctx.arc(p.x, p.y, p.r, 0, Math.PI * 2);
        ctx.fillStyle = "rgba(240,205,120," + brilho.toFixed(3) + ")";
        ctx.shadowColor = "rgba(240,205,120,.8)"; ctx.shadowBlur = 6;
        ctx.fill();
      }
    }
    requestAnimationFrame(quadro);
  }
  medir();
  window.addEventListener("resize", medir);
  requestAnimationFrame(quadro);
})();

// Compartilhar, copiar link e imprimir (estudos).
(function () {
  function copiar(btn) {
    var feito = function () { var t = btn.querySelector("span") || btn; var o = t.textContent; t.textContent = tx("Link copiado!"); setTimeout(function () { t.textContent = o; }, 2000); };
    if (navigator.clipboard) navigator.clipboard.writeText(location.href.split("#")[0]).then(feito);
  }
  document.querySelectorAll("[data-compartilhar]").forEach(function (b) {
    b.addEventListener("click", function () {
      var dados = { title: document.title, text: document.title, url: location.href.split("#")[0] };
      if (navigator.share) navigator.share(dados).catch(function () {});
      else copiar(b);
    });
  });
  document.querySelectorAll("[data-copiar]").forEach(function (b) { b.addEventListener("click", function () { copiar(b); }); });
  document.querySelectorAll("[data-imprimir]").forEach(function (b) {
    b.addEventListener("click", function () {
      document.querySelectorAll(".rev").forEach(function (el) { el.classList.add("vis"); });  // mostra tudo antes de imprimir
      document.querySelectorAll("img[loading=lazy]").forEach(function (im) { im.loading = "eager"; });
      setTimeout(function () { window.print(); }, 400);
    });
  });
})();

// Videos de cena: so baixam e tocam quando aparecem na tela (economiza dados no 4G).
(function () {
  var vids = document.querySelectorAll("video[data-src]");
  if (!vids.length) return;
  var reduz = window.matchMedia && window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  if (reduz || !("IntersectionObserver" in window)) return;  // fica so a imagem parada
  var io = new IntersectionObserver(function (es) {
    es.forEach(function (e) {
      var v = e.target;
      if (e.isIntersecting) {
        if (!v.src) {
          var m = v.getAttribute("data-src-m");
          v.src = (m && window.innerWidth < 760) ? m : v.getAttribute("data-src");
        }
        var p = v.play(); if (p && p.catch) p.catch(function () {});
      } else { v.pause(); }
    });
  }, { rootMargin: "200px 0px" });
  vids.forEach(function (v) { io.observe(v); });
})();

// Numeros que contam ate o valor quando aparecem.
(function () {
  var els = document.querySelectorAll("[data-contar]");
  if (!els.length || !("IntersectionObserver" in window)) return;
  if (window.matchMedia && window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
  var io = new IntersectionObserver(function (es) {
    es.forEach(function (e) {
      if (!e.isIntersecting) return;
      io.unobserve(e.target);
      var el = e.target, fim = +el.getAttribute("data-contar"), suf = el.getAttribute("data-sufixo") || "", t0 = null;
      function passo(t) {
        if (!t0) t0 = t;
        var p = Math.min(1, (t - t0) / 1400), v = Math.round(fim * (1 - Math.pow(1 - p, 3)));
        el.textContent = v + suf;
        if (p < 1) requestAnimationFrame(passo);
      }
      requestAnimationFrame(passo);
    });
  }, { threshold: 0.4 });
  els.forEach(function (el) { io.observe(el); });
})();

// escolha de voz da narracao (mantem o ponto em que estava)
document.querySelectorAll(".vozes").forEach(function (g) {
  var a = g.parentNode.querySelector("audio");
  g.addEventListener("click", function (ev) {
    var b = ev.target.closest("button"); if (!b || b.classList.contains("on")) return;
    var t = a.duration ? a.currentTime / a.duration : 0, tocando = !a.paused;
    g.querySelectorAll("button").forEach(function (x) { x.classList.toggle("on", x === b); });
    a.src = b.dataset.voz; a.load();
    a.addEventListener("loadedmetadata", function f() { a.removeEventListener("loadedmetadata", f);
      try { a.currentTime = t * a.duration; } catch (e) {} if (tocando) a.play(); });
  });
});

// estatisticas internas (GoatCounter: sem cookies, nada aparece para o visitante)
function marcar(nome) {
  try { if (window.goatcounter && window.goatcounter.count) window.goatcounter.count({ path: "evento/" + nome, title: nome, event: true }); } catch (e) {}
}
document.querySelectorAll(".ouvir audio").forEach(function (a) {
  var ja = {};
  a.addEventListener("play", function () {
    var g = a.parentNode.querySelector(".vozes button.on");
    var voz = g ? g.textContent.trim().toLowerCase() : ((/\.(en|es)\.mp3/.exec(a.src) || [0, "paulo"])[1]);
    var est = location.pathname.split("/").pop().replace(".html", "") || "inicio";
    if (!ja[voz]) { ja[voz] = 1; marcar("ouviu-" + voz + "/" + est); }
  });
});
document.querySelectorAll(".vozes").forEach(function (g) {
  g.addEventListener("click", function (ev) {
    var b = ev.target.closest("button"); if (b) marcar("escolheu-" + b.textContent.trim().toLowerCase());
  });
});

// Pagina Apoie: monta a chave PIX (fica dividida no HTML) e copia.
(function () {
  var el = document.getElementById("pix-chave"), btn = document.getElementById("pix-copiar");
  if (!el || !btn) return;
  var chave = el.dataset.a + "@" + el.dataset.b;
  el.textContent = chave;
  var st = document.getElementById("pix-status");
  btn.addEventListener("click", function () {
    function ok() { st.textContent = tx("Chave copiada! Cole no app do seu banco, na opção PIX."); }
    if (navigator.clipboard) navigator.clipboard.writeText(chave).then(ok, function () { st.textContent = tx("Copie a chave acima."); });
    else st.textContent = tx("Copie a chave acima.");
    if (window.goatcounter && goatcounter.count) goatcounter.count({ path: "evento/copiou-pix", title: "copiou-pix", event: true });
  });
})();

// Curtidas com numero visivel (Supabase, projeto atalaia-curtidas). A chave publica e feita para ficar no site.
(function () {
  var URL_SB = "https://ctknomzlclejkuoskxka.supabase.co/rest/v1/";
  var CHAVE = "sb_publishable_tRgcZ7VC5Azb1jbxFygVfQ_TtH-oUzb";
  var botoes = document.querySelectorAll("[data-curtir]"), cards = document.querySelectorAll("[data-curtidas-card]");
  if (!botoes.length && !cards.length) return;
  var H = { apikey: CHAVE, "Content-Type": "application/json" };
  function mostrar(slug, n) {
    document.querySelectorAll('[data-curtidas="' + slug + '"]').forEach(function (el) { el.textContent = n > 0 ? n : ""; });
    document.querySelectorAll('[data-curtidas-card="' + slug + '"]').forEach(function (el) {
      el.hidden = !(n > 0); var b = el.querySelector("b"); if (b) b.textContent = n;
    });
  }
  function marcar(slug, on) {
    document.querySelectorAll('[data-curtir="' + slug + '"]').forEach(function (b) {
      b.classList.toggle("on", on); b.setAttribute("aria-pressed", on ? "true" : "false");
      b.querySelector(".curtir-txt").textContent = on ? tx("Curtido") : tx("Curtir");
    });
  }
  fetch(URL_SB + "curtidas?select=slug,total", { headers: H }).then(function (r) { return r.json(); }).then(function (l) {
    (l || []).forEach(function (x) { mostrar(x.slug, x.total); });
  }).catch(function () {});
  var vistos = {};
  botoes.forEach(function (b) {
    var slug = b.dataset.curtir;
    if (!vistos[slug]) { vistos[slug] = 1; try { marcar(slug, localStorage.getItem("curtiu:" + slug) === "1"); } catch (e) {} }
    b.addEventListener("click", function () {
      var on = !b.classList.contains("on");
      marcar(slug, on);
      if (on) { b.classList.remove("pulsa"); void b.offsetWidth; b.classList.add("pulsa"); }
      try { localStorage.setItem("curtiu:" + slug, on ? "1" : "0"); } catch (e) {}
      fetch(URL_SB + "rpc/curtir", { method: "POST", headers: H, body: JSON.stringify({ p_slug: slug, p_curtiu: on }) })
        .then(function (r) { return r.json(); }).then(function (n) { if (typeof n === "number") mostrar(slug, n); }).catch(function () {});
      if (on && window.goatcounter && goatcounter.count) goatcounter.count({ path: "evento/curtiu/" + slug, title: "curtiu/" + slug, event: true });
    });
  });
})();

// Estudos longos: guarda o ultimo assunto lido e oferece "Continuar de onde parou".
(function () {
  var marcas = [].slice.call(document.querySelectorAll("article.estudo .secao[id], article.estudo .subtitulo[id]"));
  if (!document.querySelector(".indice") || marcas.length < 8) return;
  var chave = "lendo:" + location.pathname, salvo = null;
  try { salvo = JSON.parse(localStorage.getItem(chave) || "null"); } catch (e) {}
  if (salvo && salvo.id && window.scrollY < 300 && !location.hash && document.getElementById(salvo.id)) {
    var bar = document.createElement("div");
    bar.className = "continuar";
    var a = document.createElement("a");
    a.href = "#" + salvo.id;
    a.innerHTML = "<small>" + tx("Continuar de onde parou") + "</small><strong></strong>";
    a.querySelector("strong").textContent = salvo.t;
    var x = document.createElement("button");
    x.type = "button"; x.setAttribute("aria-label", "×"); x.textContent = "×";
    x.onclick = function () { bar.remove(); };
    a.onclick = function () { setTimeout(function () { bar.remove(); }, 300); };
    bar.appendChild(a); bar.appendChild(x);
    document.body.appendChild(bar);
    setTimeout(function () { bar.classList.add("vis"); }, 600);
  }
  var pend = false;
  window.addEventListener("scroll", function () {
    if (pend) return; pend = true;
    setTimeout(function () {
      pend = false;
      var atual = null;
      for (var i = 0; i < marcas.length; i++) { if (marcas[i].getBoundingClientRect().top < 140) atual = marcas[i]; else break; }
      try {
        if (atual) localStorage.setItem(chave, JSON.stringify({ id: atual.id, t: (atual.querySelector("h2") || atual).textContent.trim() }));
      } catch (e) {}
    }, 400);
  }, { passive: true });
})();
