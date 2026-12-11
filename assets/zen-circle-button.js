(() => {
  const BUTTON_SELECTOR =
    'a.button, button.button, .shopify-challenge__button, .customer button, a.zen-header__cta';

  function getButtonLabelNodes(btn) {
    const fragment = document.createDocumentFragment();
    btn.childNodes.forEach((node) => {
      if (node.nodeType === Node.ELEMENT_NODE) {
        if (
          node.classList.contains('q-btn-overlay') ||
          node.classList.contains('loading__spinner') ||
          node.classList.contains('visually-hidden')
        ) {
          return;
        }
        fragment.appendChild(node.cloneNode(true));
      } else if (node.nodeType === Node.TEXT_NODE && node.textContent.trim() !== '') {
        fragment.appendChild(document.createTextNode(node.textContent));
      }
    });
    return fragment;
  }

  function enhanceButton(btn) {
    if (!btn || btn.dataset.zenCircleInit === 'true') return;
    if (
      btn.classList.contains('button--tertiary') ||
      btn.classList.contains('visually-hidden') ||
      btn.classList.contains('skip-to-content-link') ||
      btn.closest('.quantity')
    ) {
      return;
    }
    if (!btn.textContent || btn.textContent.trim() === '') return;

    btn.dataset.zenCircleInit = 'true';
    btn.classList.add('q-circle-btn');

    const overlay = document.createElement('span');
    overlay.className = 'q-btn-overlay';
    overlay.setAttribute('aria-hidden', 'true');
    overlay.appendChild(getButtonLabelNodes(btn));
    btn.appendChild(overlay);

    const updatePos = (e) => {
      const rect = btn.getBoundingClientRect();
      overlay.style.setProperty('--x', `${e.clientX - rect.left}px`);
      overlay.style.setProperty('--y', `${e.clientY - rect.top}px`);
    };

    btn.addEventListener('mouseenter', updatePos);
    btn.addEventListener('mousemove', updatePos);
    btn.addEventListener('mouseleave', updatePos);
  }

  function initAllButtons(root = document) {
    if (!(root instanceof Document || root instanceof HTMLElement)) return;
    if (root instanceof HTMLElement && root.matches(BUTTON_SELECTOR)) {
      enhanceButton(root);
    }
    root.querySelectorAll(BUTTON_SELECTOR).forEach(enhanceButton);
  }

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', () => initAllButtons());
  } else {
    initAllButtons();
  }

  document.addEventListener('shopify:section:load', (e) => initAllButtons(e.target));

  // Catch dynamically injected buttons (e.g., cart drawer, quick-add modals)
  const observer = new MutationObserver((mutations) => {
    for (const mutation of mutations) {
      for (const node of mutation.addedNodes) {
        if (node.nodeType === Node.ELEMENT_NODE) {
          initAllButtons(node);
        }
      }
    }
  });

  if (document.body) {
    observer.observe(document.body, { childList: true, subtree: true });
  } else {
    document.addEventListener('DOMContentLoaded', () => {
      observer.observe(document.body, { childList: true, subtree: true });
    });
  }
})();
