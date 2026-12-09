/** Esmaece a tela de carregamento do index.html e a remove do DOM. */
export function hideSplash() {
  const splash = document.getElementById('splash')
  if (!splash) return

  const remove = () => splash.remove()
  splash.addEventListener('transitionend', remove, { once: true })
  // Garantia para quando a transição não dispara (movimento reduzido, aba em segundo plano).
  setTimeout(remove, 700)
  splash.classList.add('is-leaving')
}
