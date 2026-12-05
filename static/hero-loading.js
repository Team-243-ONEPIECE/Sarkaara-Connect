(() => {
  const link = document.querySelector('.sc-hero__action');
  const loading = document.querySelector('.sc-loading');
  let navigating = false;
  link.addEventListener('click', event => {
    if (event.button !== 0 || event.metaKey || event.ctrlKey || event.shiftKey || event.altKey) return;
    event.preventDefault();
    if (navigating) return;
    navigating = true;
    document.querySelector('.sc-hero').hidden = true;
    loading.hidden = false;
    loading.querySelector('[role="status"]').focus();
    setTimeout(() => { window.location.href = link.href; }, 500);
  });
  window.addEventListener('pageshow', event => {
    if (event.persisted) {
      navigating = false;
      loading.hidden = true;
      document.querySelector('.sc-hero').hidden = false;
    }
  });
})();
