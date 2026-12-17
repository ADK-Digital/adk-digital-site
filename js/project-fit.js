const form = document.querySelector('.project-fit-form');
const field = document.getElementById('project-need');
const button = form.querySelector('button');
const title = document.getElementById('project-fit-title');
const message = document.getElementById('project-fit-message');
const link = document.getElementById('project-fit-link');
let matcher;

function showResult(text, service = null) {
  title.hidden = !service;
  title.textContent = service?.title ?? '';
  message.textContent = text;
  link.hidden = !service;
  if (service) {
    link.href = service.link;
    link.textContent = service.linkText;
  } else {
    link.removeAttribute('href');
    link.textContent = '';
  }
}

form.addEventListener('submit', async event => {
  event.preventDefault();
  if (button.getAttribute('aria-disabled') === 'true') return;
  const request = field.value.trim();
  if (!request) {
    showResult('Describe your business need to get a match.');
    field.focus();
    return;
  }

  button.setAttribute('aria-disabled', 'true');
  try {
    if (!matcher) {
      showResult('Loading the matching model…');
      const { loadMatcher } = await import('./project-fit-model.js');
      matcher = await loadMatcher();
    }
    const { service } = matcher(request);
    if (field.value.trim() !== request) {
      showResult('Your description changed. Select Find a service to match the new text.');
    } else if (service) {
      showResult(service.advice, service);
    } else {
      showResult('There isn’t a clear service match. Browse Services or Contact ADK Digital to discuss your project.');
    }
  } catch {
    showResult('The matching model couldn’t load. You can try again, browse Services, or Contact ADK Digital.');
  } finally {
    button.removeAttribute('aria-disabled');
  }
});

button.disabled = false;
