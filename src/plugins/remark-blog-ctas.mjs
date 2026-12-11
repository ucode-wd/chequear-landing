// Inserta CTAs dentro de los artículos del blog, sin tocar cada .mdx:
//   - <BlogCTA posicion="intro" /> al terminar la introducción (antes del primer H2)
//   - <BlogCTA posicion="medio" /> antes del H2 del medio (artículos con 4 o más H2)
// El componente BlogCTA se pasa a <Content components={{ BlogCTA }} /> en /blog/[...slug].astro.

function ctaNode(posicion) {
  return {
    type: "mdxJsxFlowElement",
    name: "BlogCTA",
    attributes: [{ type: "mdxJsxAttribute", name: "posicion", value: posicion }],
    children: [],
  };
}

export default function remarkBlogCtas() {
  return (tree, file) => {
    const path = String(file.path || file.history?.[0] || "").replace(/\\/g, "/");
    if (path && !path.includes("/content/blog/")) return;

    const h2s = [];
    tree.children.forEach((node, i) => {
      if (node.type === "heading" && node.depth === 2) h2s.push(i);
    });
    if (h2s.length === 0) return;

    // Si el H2 viene después de un separador (---), el CTA va antes del separador.
    const before = (i) => (tree.children[i - 1]?.type === "thematicBreak" ? i - 1 : i);

    const inserts = [{ at: before(h2s[0]), posicion: "intro" }];
    if (h2s.length >= 4) {
      inserts.push({ at: before(h2s[Math.floor(h2s.length / 2)]), posicion: "medio" });
    }

    // De atrás para adelante, para no correr los índices.
    for (const { at, posicion } of inserts.sort((a, b) => b.at - a.at)) {
      tree.children.splice(at, 0, ctaNode(posicion));
    }
  };
}
