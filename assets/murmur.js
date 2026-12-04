(() => {
  const root = document.getElementById("konshu-murmur");
  if (!root) return;
  const entries = Array.from(root.querySelectorAll("template[data-state]"))
    .filter(entry => entry.dataset.state === "approved")
    .map(entry => entry.content.textContent.trim()).filter(Boolean);
  if (!entries.length) return;
  const message = root.querySelector("[data-murmur-message]");
  const button = root.querySelector("[data-murmur-next]");
  let index = Math.floor(Math.random() * entries.length);
  const render = () => { message.textContent = entries[index]; };
  render();
  root.hidden = false;
  if (entries.length < 2) return;
  button.hidden = false;
  button.addEventListener("click", () => {
    index = (index + 1 + Math.floor(Math.random() * (entries.length - 1))) % entries.length;
    render();
  });
})();
