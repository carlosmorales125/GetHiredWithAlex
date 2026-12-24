/** Sends www.gethiredwithalex.com to the site's one address, with the same page and query. */
export default {
  fetch(request: Request): Response {
    const { pathname, search } = new URL(request.url);
    // Put together as text, so a path such as `//example.com` can't lead to another site.
    return new Response(null, {
      status: 301,
      headers: { location: `https://gethiredwithalex.com${pathname}${search}` },
    });
  },
};
