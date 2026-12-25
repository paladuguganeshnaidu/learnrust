export const modules = [
  { id: "m01", title: "Start", summary: "Meet Rust, Cargo, and the compiler." },
  { id: "m02", title: "Basics", summary: "Names, types, and simple functions." },
  { id: "m03", title: "Control flow", summary: "Choose and repeat actions." },
  { id: "m04", title: "Ownership", summary: "Use memory safely." },
  { id: "m05", title: "Structuring data", summary: "Group values and handle choices." },
  { id: "m06", title: "Organising code", summary: "Split programs into useful parts." },
  { id: "m07", title: "Collections and errors", summary: "Store groups of data and handle failure." },
  { id: "m08", title: "Generics and traits", summary: "Write code that works across types." },
  { id: "m09", title: "Lifetimes", summary: "Describe how references stay valid." },
  { id: "m10", title: "Functional style and testing", summary: "Work with iterators and check your code." },
  { id: "m11", title: "Smart pointers and concurrency", summary: "Share data and work safely in parallel." },
  { id: "m12", title: "Advanced Rust", summary: "Explore async, unsafe, and macros." }
];

export function moduleHref(module) {
  return module.id === "m04" ? "#/lesson/m04-move-and-copy" : "#/path";
}

function makeLink(href, content, className = "side-link") {
  const link = document.createElement("a");
  link.className = className;
  link.href = href;
  link.append(content);
  return link;
}

export function createSidebar() {
  const sidebar = document.createElement("div");
  const heading = document.createElement("p");
  heading.className = "sidebar-heading";
  heading.textContent = "Your learning path";
  sidebar.append(heading);

  const homeText = document.createElement("span");
  homeText.textContent = "Course overview";
  sidebar.append(makeLink("#/", homeText));

  const pathText = document.createElement("span");
  pathText.textContent = "All modules";
  sidebar.append(makeLink("#/path", pathText));

  const divider = document.createElement("div");
  divider.className = "sidebar-divider";
  divider.setAttribute("role", "separator");
  sidebar.append(divider);

  modules.forEach((module, index) => {
    const number = document.createElement("span");
    number.className = "module-number";
    number.textContent = String(index + 1).padStart(2, "0");
    number.setAttribute("aria-hidden", "true");

    const title = document.createElement("span");
    title.textContent = module.title;

    sidebar.append(makeLink(moduleHref(module), [number, title].reduce((fragment, node) => {
      fragment.append(node);
      return fragment;
    }, document.createDocumentFragment())));
  });

  return sidebar;
}
