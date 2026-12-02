/*
 * Añade puntos de corte (<wbr>) dentro de los fragmentos `código` en línea de la prosa.
 *
 * El texto de la wiki está justificado y un identificador largo sin puntos de corte, como
 * `nombre_del_decorador(nombre_de_la_funcion)`, salta a la línea siguiente y deja la
 * anterior con huecos enormes entre palabras. Los cortes se permiten solo en límites
 * naturales (tras `_`, `.`, `/`, `(`, `,`, `=`, `:`, tras un guion entre letras y antes de
 * una mayúscula en camelCase), de modo que el identificador nunca se parte por la mitad
 * de una palabra. Los <wbr> no se copian al portapapeles, por lo que el código copiado
 * es siempre el original.
 */
const BREAK_AFTER = /([_./,=:(\[{])(?=[A-Za-z0-9"'\-])/g;
const BREAK_HYPHEN = /([A-Za-z0-9])(-)(?=[A-Za-z0-9])/g;
const BREAK_CAMEL = /([a-z0-9])(?=[A-Z])/g;
const MIN_LENGTH = 14;

function addBreakPoints(code) {
    if (code.dataset.wbr || code.childNodes.length !== 1) return;
    const node = code.firstChild;
    if (node.nodeType !== Node.TEXT_NODE || node.textContent.length < MIN_LENGTH) return;
    code.dataset.wbr = "1";

    const marked = node.textContent
        .replace(BREAK_AFTER, "$1\u0001")
        .replace(BREAK_HYPHEN, "$1$2\u0001")
        .replace(BREAK_CAMEL, "$1\u0001");

    const fragment = document.createDocumentFragment();
    marked.split("\u0001").forEach((part, i) => {
        if (i > 0) fragment.appendChild(document.createElement("wbr"));
        fragment.appendChild(document.createTextNode(part));
    });
    code.replaceChildren(fragment);
}

function wrapInlineCode() {
    document
        .querySelectorAll(".md-typeset :is(p, li) code")
        .forEach(addBreakPoints);
}

if (typeof document$ !== "undefined") {
    document$.subscribe(wrapInlineCode);
} else {
    document.addEventListener("DOMContentLoaded", wrapInlineCode);
}
