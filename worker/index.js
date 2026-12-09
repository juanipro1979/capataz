export default {
  async fetch(request, env) {
    const response = await env.ASSETS.fetch(request);
    if (response.status === 404) {
      const url = new URL(request.url);
      const path = url.pathname.endsWith("/") ? url.pathname : `${url.pathname}/`;
      const fallback = await env.ASSETS.fetch(new URL(path, url).toString());
      if (fallback.status !== 404) return fallback;
    }
    return response;
  },
};
