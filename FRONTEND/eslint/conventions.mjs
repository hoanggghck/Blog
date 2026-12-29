import path from "node:path";

const forbid = (selector, message) => ({
  create: (context) => ({ [selector]: (node) => context.report({ node, message }) }),
});

const COMMENT_PROBLEMS = [
  [/[\u00C0-\u1EF9]/, "Write comments in English."],
  [/[-=─*]{4,}/, "Do not write banners. Split the file when it needs sections."],
  [/^[\w./()[\]-]+\.(ts|tsx|mjs)$/, "Do not repeat the file path."],
  [/^(define|states?|hooks?|handlers?|methods?|types?|props|fe[ct]+h api|schema validate)$/i, "Do not write section labels."],
  [/^(import|export|const|let|return|await)\b.*[;{(]$|^<\/?\w+.*>$|;$/m, "Delete commented-out code. Git has the history."],
  [/\bTODO\b(?!\([\w-]+\): )/, "Write unfinished work as TODO(<id>): <what is missing>."],
];

const commentStyle = {
  create: (context) => ({
    Program() {
      const { sourceCode } = context;
      for (const comment of sourceCode.getAllComments()) {
        const text = comment.value.replace(/^\*/, "").trim();
        const isInJsx = sourceCode.text[comment.range[0] - 1] === "{" && sourceCode.text[comment.range[1]] === "}";
        const isLabel = isInJsx && text.split(/\s+/).length <= 4;
        const problem = isLabel
          ? "Do not label blocks of JSX. Name a component instead."
          : COMMENT_PROBLEMS.find(([pattern]) => pattern.test(text))?.[1];
        if (problem) context.report({ loc: comment.loc, message: problem });
      }
    },
  }),
};

const componentFileName = {
  create(context) {
    const expected = path.basename(context.filename, ".tsx");
    const exported = [];
    return {
      "ExportNamedDeclaration, ExportDefaultDeclaration"(node) {
        const { declaration } = node;
        const names = declaration?.declarations?.map((item) => item.id.name)
          ?? [declaration?.id?.name ?? declaration?.name ?? declaration?.arguments?.[0]?.name];
        exported.push(...names);
      },
      "Program:exit"(node) {
        if (!exported.includes(expected)) {
          context.report({ node, message: `Export a component named ${expected}, like the file.` });
        }
      },
    };
  },
};

const isIcon = (node) => node.type === "JSXElement" && node.children.length === 0;
const isBlank = (node) => node.type === "JSXText" && !node.value.trim();

const iconButtonLabel = {
  create: (context) => ({
    "JSXElement[openingElement.name.name=/^[Bb]utton$/]"(node) {
      const content = node.children.filter((child) => !isBlank(child));
      const hasLabel = node.openingElement.attributes.some((attribute) => attribute.name?.name === "aria-label");
      if (!hasLabel && content.length > 0 && content.every(isIcon)) {
        context.report({
          node: node.openingElement,
          message: "Give a button that shows only an icon a Vietnamese aria-label.",
        });
      }
    },
  }),
};

const RAW_BRAND_COLOR = "/(^|[\\s:])[a-z]+(-[a-z]+)*-(purple|indigo|violet)-\\d/";

/** The conventions of `AGENTS.md` that no published ESLint rule covers. */
export default {
  rules: {
    "comment-style": commentStyle,
    "component-file-name": componentFileName,
    "icon-button-label": iconButtonLabel,
    "brand-color": forbid(
      `Literal[value=${RAW_BRAND_COLOR}], TemplateElement[value.raw=${RAW_BRAND_COLOR}]`,
      "Use a token of src/styles/theme.css, such as bg-primary.",
    ),
    "client-page": forbid(
      "ExpressionStatement[directive='use client']",
      "Keep pages on the server. Move the interactive part to features/.",
    ),
    "clickable-element": forbid(
      ":matches(JSXOpeningElement[name.name=/^(div|span|li|p)$/], JSXOpeningElement[name.name='a']:not(:has(JSXAttribute[name.name='href']))) > JSXAttribute[name.name='onClick']",
      "Use a button or a link for anything clickable.",
    ),
    "next-image": forbid("JSXOpeningElement[name.name='img']", "Use next/image."),
    "next-link": forbid(
      "JSXOpeningElement[name.name='a'] > JSXAttribute[name.name='href'][value.value=/^\\u002F/]",
      "Use next/link for internal links.",
    ),
  },
};
