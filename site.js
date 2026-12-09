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
    navigator.clipboard.writeText(location.href).then(function () { comp.textContent = "Link copiado!"; });
  };
})();
