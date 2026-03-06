export function showToast(message, kind = 'info') {
  const container = document.getElementById('toast-container') || createContainer();
  const item = document.createElement('div');
  item.className = `toast ${kind}`;
  item.textContent = message;
  container.appendChild(item);

  setTimeout(() => {
    item.classList.add('hide');
    setTimeout(() => item.remove(), 260);
  }, 2500);
}

function createContainer() {
  const node = document.createElement('div');
  node.id = 'toast-container';
  document.body.appendChild(node);
  return node;
}
