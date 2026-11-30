document.addEventListener('DOMContentLoaded', () => {
  const toggle = document.querySelector('.header__toggle');
  const nav = document.getElementById('primary-navigation');
  const desktop = matchMedia('(min-width: 768px)');

  function setMenu(open) {
    nav.classList.toggle('header__nav--active', open);
    toggle.setAttribute('aria-expanded', String(open));
  }

  function menuIsOpen() {
    return toggle.getAttribute('aria-expanded') === 'true';
  }

  if (toggle && nav) {
    const header = toggle.closest('header');
    toggle.addEventListener('click', () => setMenu(!menuIsOpen()));

    header.addEventListener('keydown', event => {
      if (event.key === 'Escape' && menuIsOpen()) {
        event.preventDefault();
        toggle.focus();
        setMenu(false);
      }
    });

    header.addEventListener('focusout', event => {
      if (menuIsOpen() && event.relatedTarget && !header.contains(event.relatedTarget)) {
        setMenu(false);
      }
    });

    header.addEventListener('click', event => {
      const link = event.target.closest('.nav__link');
      if (link && menuIsOpen() && !event.metaKey && !event.ctrlKey && !event.shiftKey && !event.altKey) {
        // Native fragment navigation handles scrolling and honors the CSS motion preference.
        document.getElementById(link.hash.slice(1))?.focus({ preventScroll: true });
        setMenu(false);
      }
    });

    desktop.addEventListener('change', ({ matches }) => {
      if (!matches && nav.contains(document.activeElement)) toggle.focus();
      setMenu(false);
    });
  }

  const year = document.getElementById('year');
  if (year) year.textContent = new Date().getFullYear();

  const form = document.getElementById('contact-form');
  if (!form) return;

  const phone = form.elements.phone;
  const text = form.elements.pref_text;
  const call = form.elements.pref_call;
  const phoneError = document.getElementById('phone-error');
  const preferenceError = document.getElementById('phone-pref-error');
  let submitted = false;

  function showError(region, message, controls) {
    if (region.textContent !== message) region.textContent = message;
    controls.forEach(control => {
      if (message) control.setAttribute('aria-invalid', 'true');
      else control.removeAttribute('aria-invalid');
    });
  }

  function validatePhone() {
    const hasNumber = phone.value !== '';
    const hasPreference = text.checked || call.checked;
    const needsNumber = form.elements.preferred_contact.value === 'phone' || hasPreference;
    let numberMessage = '';
    if (!hasNumber && needsNumber) numberMessage = 'Enter a phone number for phone contact.';
    if (hasNumber && !/^\(\d{3}\) \d{3}-\d{4}$/.test(phone.value)) {
      numberMessage = 'Enter a valid 10-digit phone number.';
    }
    const preferenceMessage = hasNumber && !hasPreference ? 'Choose Text or Call for this phone number.' : '';
    showError(phoneError, numberMessage, [phone]);
    showError(preferenceError, preferenceMessage, [text, call]);
    if (numberMessage) return phone;
    if (preferenceMessage) return text;
    return null;
  }

  phone.addEventListener('input', () => {
    const digits = phone.value.replace(/\D/g, '').slice(0, 10);
    if (digits.length > 6) phone.value = `(${digits.slice(0, 3)}) ${digits.slice(3, 6)}-${digits.slice(6)}`;
    else if (digits.length > 3) phone.value = `(${digits.slice(0, 3)}) ${digits.slice(3)}`;
    else phone.value = digits ? `(${digits}` : '';
    if (submitted) validatePhone();
  });

  form.addEventListener('change', () => {
    if (submitted) validatePhone();
  });

  form.addEventListener('submit', event => {
    submitted = true;
    const invalidControl = validatePhone();
    if (invalidControl) {
      event.preventDefault();
      invalidControl.focus();
    }
  });
});
