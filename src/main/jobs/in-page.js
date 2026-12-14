// Runs inside a job page, apart from the page's own scripts. `Readability` is put in front of it.
(() => {
  const limit = 2_000_000;
  const data = [...document.querySelectorAll('script[type="application/ld+json"]')].map((script) =>
    (script.textContent ?? '').slice(0, limit),
  );
  let article = '';
  try {
    // It takes the document apart, so it gets a copy.
    article = new Readability(document.cloneNode(true)).parse()?.content ?? '';
  } catch {
    // The whole text is used instead.
  }
  return {
    title: document.title.slice(0, 1000),
    data,
    article: article.slice(0, limit),
    body: (document.body?.innerText ?? '').slice(0, limit),
  };
})();
