(function () {
  const templates = [];
  function getTemplate(id) {
    return templates.find((t) => t.id === id);
  }
  if (typeof module !== 'undefined') module.exports = { templates, getTemplate };
  else {
    const P = (window.Poster = window.Poster || {});
    P.templates = templates;
    P.getTemplate = getTemplate;
  }
})();
