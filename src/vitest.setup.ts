// jsdom não implementa matchMedia; testes que precisam de outro valor fazem vi.stubGlobal.
if (!window.matchMedia) {
  window.matchMedia = (query: string) =>
    ({
      matches: false,
      media: query,
      onchange: null,
      addEventListener: () => {},
      removeEventListener: () => {},
      addListener: () => {},
      removeListener: () => {},
      dispatchEvent: () => false,
    }) as MediaQueryList
}

// jsdom não implementa scrollTo (usado pelo scrollBehavior do router).
window.scrollTo = () => {}

// jsdom não implementa scrollIntoView.
Element.prototype.scrollIntoView = () => {}
