"use strict";

const sourceText = document.querySelector("#source-text");
const renderedNotes = document.querySelector("#rendered-notes");
const paper = document.querySelector("#paper");
const textCount = document.querySelector("#text-count");

const inlinePatterns = [
  {
    expression: /^(`+)([\s\S]*?)\1(?!`)/,
    tag: "code",
    raw: true,
  },
  {
    expression: /^(\*\*|__)(?=\S)([\s\S]*?\S)\1/,
    tag: "strong",
    className: "mark-bold",
  },
  {
    expression: /^(~~)(?=\S)([\s\S]*?\S)\1/,
    tag: "del",
    className: "mark-strike",
  },
  {
    expression: /^(\*|_)(?=\S)([\s\S]*?\S)\1(?!\1)/,
    tag: "em",
    className: "mark-italic",
  },
];

function appendInline(parent, text) {
  let position = 0;

  while (position < text.length) {
    const remaining = text.slice(position);
    let matched = false;

    for (const pattern of inlinePatterns) {
      const match = pattern.expression.exec(remaining);
      if (!match) continue;

      const element = document.createElement(pattern.tag);
      if (pattern.className) element.className = pattern.className;
      if (pattern.raw) {
        element.textContent = match[2];
      } else {
        appendInline(element, match[2]);
      }
      parent.append(element);
      position += match[0].length;
      matched = true;
      break;
    }

    if (!matched) {
      parent.append(document.createTextNode(text[position]));
      position += 1;
    }
  }
}

function makeBlock(tag, lines, className) {
  const element = document.createElement(tag);
  if (className) element.className = className;

  if (tag === "pre") {
    const code = document.createElement("code");
    code.textContent = lines.join("\n");
    element.append(code);
  } else {
    appendInline(element, lines.join("\n"));
  }

  return element;
}

function renderMarkdown(source) {
  const lines = source.replace(/\r\n?/g, "\n").split("\n");
  const fragment = document.createDocumentFragment();
  let index = 0;

  while (index < lines.length) {
    const line = lines[index];
    if (!line.trim()) {
      index += 1;
      continue;
    }

    const fence = line.match(/^\s*(```+|~~~+)/);
    if (fence) {
      const codeLines = [];
      const closingFence = new RegExp(`^\\s*${fence[1][0]}{${fence[1].length},}\\s*$`);
      index += 1;
      while (index < lines.length && !closingFence.test(lines[index])) {
        codeLines.push(lines[index]);
        index += 1;
      }
      if (index < lines.length) index += 1;
      fragment.append(makeBlock("pre", codeLines));
      continue;
    }

    const heading = line.match(/^\s{0,3}(#{1,6})\s+(.+?)\s*#*\s*$/);
    if (heading) {
      fragment.append(makeBlock(`h${heading[1].length}`, [heading[2]]));
      index += 1;
      continue;
    }

    if (/^\s{0,3}(?:(?:\*\s*){3,}|(?:-\s*){3,}|(?:_\s*){3,})$/.test(line)) {
      fragment.append(document.createElement("hr"));
      index += 1;
      continue;
    }

    const listItem = line.match(/^\s{0,3}([-+*]|\d+[.)])\s+(.+)$/);
    if (listItem) {
      const ordered = /^\d/.test(listItem[1]);
      const list = document.createElement(ordered ? "ol" : "ul");
      if (ordered && listItem[1].endsWith(")")) list.setAttribute("type", "1");

      while (index < lines.length) {
        const item = lines[index].match(/^\s{0,3}([-+*]|\d+[.)])\s+(.+)$/);
        if (!item || /^\d/.test(item[1]) !== ordered) break;
        const listElement = document.createElement("li");
        appendInline(listElement, item[2]);
        list.append(listElement);
        index += 1;
      }
      fragment.append(list);
      continue;
    }

    if (/^\s{0,3}>\s?/.test(line)) {
      const quoteLines = [];
      while (index < lines.length && /^\s{0,3}>\s?/.test(lines[index])) {
        quoteLines.push(lines[index].replace(/^\s{0,3}>\s?/, ""));
        index += 1;
      }
      const quote = document.createElement("blockquote");
      quote.append(makeBlock("p", quoteLines));
      fragment.append(quote);
      continue;
    }

    const paragraphLines = [line.trim()];
    index += 1;
    while (
      index < lines.length &&
      lines[index].trim() &&
      !/^\s{0,3}(?:#{1,6}\s|[-+*]\s|\d+[.)]\s|>\s?|```|~~~)/.test(lines[index]) &&
      !/^\s{0,3}(?:(?:\*\s*){3,}|(?:-\s*){3,}|(?:_\s*){3,})$/.test(lines[index])
    ) {
      paragraphLines.push(lines[index].trim());
      index += 1;
    }
    fragment.append(makeBlock("p", paragraphLines));
  }

  return fragment;
}

function updatePreview() {
  const value = sourceText.value;
  textCount.textContent = `${value.length.toLocaleString("id-ID")} karakter`;

  if (!value.trim()) {
    renderedNotes.replaceChildren();
    const emptyState = document.createElement("div");
    emptyState.className = "empty-state";

    const illustration = document.createElement("span");
    illustration.className = "empty-illustration";
    illustration.setAttribute("aria-hidden", "true");
    illustration.textContent = "✎";

    const title = document.createElement("h3");
    title.textContent = "Catatanmu dimulai di sini";

    const message = document.createElement("p");
    message.textContent = "Tempel materi di sebelah kiri untuk melihat hasilnya.";

    emptyState.append(illustration, title, message);
    renderedNotes.append(emptyState);
    return;
  }

  renderedNotes.replaceChildren(renderMarkdown(value));
}

sourceText.addEventListener("input", updatePreview);

document.querySelector("#clear-button").addEventListener("click", () => {
  sourceText.value = "";
  updatePreview();
  sourceText.focus();
});

document.querySelectorAll('input[name="paper-style"]').forEach((input) => {
  input.addEventListener("change", () => {
    paper.classList.remove("paper-lined", "paper-grid", "paper-blank");
    paper.classList.add(`paper-${input.value}`);
  });
});

document.querySelector("#export-button").addEventListener("click", () => {
  if (!sourceText.value.trim()) {
    sourceText.focus();
    sourceText.setCustomValidity("Masukkan materi terlebih dahulu sebelum mengekspor catatan.");
    sourceText.reportValidity();
    sourceText.addEventListener("input", () => sourceText.setCustomValidity(""), { once: true });
    return;
  }

  window.print();
});

updatePreview();
