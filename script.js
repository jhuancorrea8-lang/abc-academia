'use strict';

document.addEventListener('DOMContentLoaded', () => {
  const menuToggle = document.querySelector('.menu-toggle');
  const mainNavigation = document.querySelector('#menu-principal');
  const contactForm = document.querySelector('.contact-form');

  setupResponsiveMenu(menuToggle, mainNavigation);
  setupContactForm(contactForm);
  setupPlanButtons(contactForm);
});

function setupResponsiveMenu(menuToggle, mainNavigation) {
  if (!menuToggle || !mainNavigation) {
    return;
  }

  const setMenuState = (isOpen) => {
    menuToggle.setAttribute('aria-expanded', String(isOpen));
    menuToggle.querySelector('.menu-toggle-label').textContent = isOpen ? 'Fechar menu' : 'Abrir menu';
    mainNavigation.classList.toggle('is-open', isOpen);
  };

  menuToggle.addEventListener('click', () => {
    const isOpen = menuToggle.getAttribute('aria-expanded') === 'true';
    setMenuState(!isOpen);
  });

  mainNavigation.addEventListener('click', (event) => {
    if (event.target.closest('a')) {
      setMenuState(false);
    }
  });

  document.addEventListener('click', (event) => {
    const clickedInsideMenu = mainNavigation.contains(event.target) || menuToggle.contains(event.target);

    if (!clickedInsideMenu && menuToggle.getAttribute('aria-expanded') === 'true') {
      setMenuState(false);
    }
  });

  document.addEventListener('keydown', (event) => {
    if (event.key === 'Escape' && menuToggle.getAttribute('aria-expanded') === 'true') {
      setMenuState(false);
      menuToggle.focus();
    }
  });
}

function setupContactForm(contactForm) {
  if (!contactForm) {
    return;
  }

  const statusMessage = document.createElement('p');
  statusMessage.className = 'form-status';
  statusMessage.setAttribute('role', 'status');
  statusMessage.setAttribute('aria-live', 'polite');
  contactForm.append(statusMessage);

  contactForm.addEventListener('submit', async (event) => {
    event.preventDefault();
    statusMessage.textContent = '';

    if (!contactForm.checkValidity()) {
      contactForm.reportValidity();
      return;
    }

    const formAction = contactForm.getAttribute('action');

    if (!formAction || formAction.includes('COLE_SEU_ENDPOINT_AQUI')) {
      statusMessage.textContent = 'Configure o endpoint do Formspree no atributo action do formulário antes de enviar.';
      return;
    }

    const submitButton = contactForm.querySelector('button[type="submit"]');
    submitButton?.setAttribute('disabled', '');

    try {
      const response = await fetch(formAction, {
        method: 'POST',
        body: new FormData(contactForm),
        headers: {
          Accept: 'application/json'
        }
      });

      if (!response.ok) {
        throw new Error('Falha no envio do formulário.');
      }

      contactForm.reset();
      statusMessage.textContent = 'Mensagem enviada com sucesso! Em breve, nossa equipe entrará em contato.';
    } catch (error) {
      statusMessage.textContent = 'Não foi possível enviar sua mensagem. Tente novamente em instantes.';
    } finally {
      submitButton?.removeAttribute('disabled');
    }
  });
}

function setupPlanButtons(contactForm) {
  const planButtons = document.querySelectorAll('.plan-card .button');

  if (!contactForm || planButtons.length === 0) {
    return;
  }

  const subjectField = contactForm.querySelector('#assunto');
  const contactSection = document.querySelector('#contato');

  if (!subjectField || !contactSection) {
    return;
  }

  planButtons.forEach((planButton) => {
    planButton.addEventListener('click', (event) => {
      const planCard = planButton.closest('.plan-card');
      const planName = planCard?.querySelector('h3')?.textContent.trim();

      if (!planName) {
        return;
      }

      event.preventDefault();
      subjectField.value = `Interesse no ${planName}`;
      contactSection.scrollIntoView({ behavior: 'smooth', block: 'start' });
      subjectField.focus({ preventScroll: true });
    });
  });
}
