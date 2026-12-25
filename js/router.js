const routeView = document.querySelector("#route-view");

export function getRoute() {
  const hash = window.location.hash || "#/";
  const path = hash.slice(1).replace(/\/+$/, "") || "/";

  if (path === "/") return { name: "home" };
  if (path === "/path") return { name: "path" };
  return { name: "not-found", path };
}

export function renderRoute(renderers) {
  const route = getRoute();
  const render = renderers[route.name];
  if (!render) throw new Error(`Missing renderer for route "${route.name}".`);
  routeView.replaceChildren(render(route));

  document.querySelectorAll(".top-nav a").forEach((link) => {
    const selected = link.getAttribute("href") === `#${route.name === "path" ? "/path" : "/"}`;
    if (selected) link.setAttribute("aria-current", "page");
    else link.removeAttribute("aria-current");
  });

  document.querySelectorAll(".side-link").forEach((link) => {
    if (link.getAttribute("href") === `#${route.name === "path" ? "/path" : "/"}`) {
      link.setAttribute("aria-current", "page");
    } else {
      link.removeAttribute("aria-current");
    }
  });

  return route;
}
