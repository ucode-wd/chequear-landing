// Envuelve cada tabla de los artículos en <div class="table-scroll">:
// en el celular se puede desplazar horizontalmente y en escritorio lleva borde redondeado.
// Los estilos están en src/styles/global.css (.article-body .table-scroll).
export default function remarkTableScroll() {
  return (tree) => {
    tree.children = tree.children.map((node) =>
      node.type === "table"
        ? {
            type: "mdxJsxFlowElement",
            name: "div",
            attributes: [{ type: "mdxJsxAttribute", name: "class", value: "table-scroll" }],
            children: [node],
          }
        : node,
    );
  };
}
