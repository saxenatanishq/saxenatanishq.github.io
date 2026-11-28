// Navigate to a homepage section ("about", "projects", ...), the Blogs
// route ("blogs") or the top ("home") via the hash routing in App.js.
// Shared by the terminal and Miss Minutes.
export const goTo = (target) => {
  if (target === "home") {
    if (window.location.hash.startsWith("#/")) window.location.hash = "";
    window.scrollTo({ top: 0, behavior: "smooth" });
    return;
  }
  const hash = target === "blogs" ? "#/blogs" : "#" + target;
  if (window.location.hash === hash) {
    const el = document.getElementById(target);
    if (el) el.scrollIntoView({ behavior: "smooth" });
    else window.scrollTo({ top: 0, behavior: "smooth" });
  } else {
    window.location.hash = hash;
  }
};
