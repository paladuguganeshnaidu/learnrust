const routeView = document.querySelector("#route-view");

export function getRoute() {
  const hash = window.location.hash || "#/";
  const path = hash.slice(1).replace(/\/+$/, "") || "/";

  if (path === "/") return { name: "home" };
  if (path === "/path") return { name: "path" };
  const lessonMatch = path.match(/^\/lesson\/([a-z0-9-]+)$/i);
  if (lessonMatch) return { name: "lesson", lessonId: lessonMatch[1], path };
  return { name: "not-found", path };
}

export function renderRoute(renderers) {
  const route = getRoute();
  const render = renderers[route.name];
  if (!render) throw new Error(`Missing renderer for route "${route.name}".`);
  routeView.replaceChildren(render(route));

  const selectedTopRoute = route.name === "home"
    ? "#/"
    : route.name === "path"
      ? "#/path"
      : null;

  document.querySelectorAll(".top-nav a").forEach((link) => {
    const selected = selectedTopRoute && link.getAttribute("href") === selectedTopRoute;
    if (selected) link.setAttribute("aria-current", "page");
    else link.removeAttribute("aria-current");
  });

  document.querySelectorAll(".side-link").forEach((link) => {
    const href = link.getAttribute("href");
    const selected = route.name === "home"
      ? href === "#/"
      : route.name === "path"
        ? href === "#/path"
        : route.name === "lesson"
          ? href === `#/lesson/${route.lessonId}`
          : false;
    if (selected) {
      link.setAttribute("aria-current", "page");
    } else {
      link.removeAttribute("aria-current");
    }
  });

  return route;
}
