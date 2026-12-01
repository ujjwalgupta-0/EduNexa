const inlinePattern = /\*\*(.+?)\*\*|__(.+?)__|`([^`]+)`|\*([^*\n]+?)\*|_([^_\n]+?)_/g;

function renderInline(text) {
  const parts = [];
  let cursor = 0;
  let match;
  let key = 0;

  for (const token of text.matchAll(inlinePattern)) {
    match = token;
    if (match.index > cursor) parts.push(text.slice(cursor, match.index));

    const value = match[1] ?? match[2] ?? match[3] ?? match[4] ?? match[5];
    if (match[1] || match[2]) parts.push(<strong key={key++}>{value}</strong>);
    else if (match[3]) parts.push(<code key={key++} className="rounded bg-stone-100 px-1.5 py-0.5 font-mono text-[0.9em] text-stone-900">{value}</code>);
    else parts.push(<em key={key++}>{value}</em>);

    cursor = match.index + match[0].length;
  }

  if (cursor < text.length) parts.push(text.slice(cursor));
  return parts;
}

function isBlockStart(line) {
  return /^\s*(?:#{1,6}\s+|```|>\s?|[-*+]\s+|\d+[.)]\s+|(?:[-*_]\s*){3,}$)/.test(line);
}

export default function AssistantMessage({ content }) {
  const lines = String(content || "").replace(/\r\n?/g, "\n").split("\n");
  const blocks = [];
  let index = 0;
  let key = 0;

  while (index < lines.length) {
    const line = lines[index];
    if (!line.trim()) {
      index += 1;
      continue;
    }

    const fence = line.match(/^\s*```([\w+-]*)\s*$/);
    if (fence) {
      index += 1;
      const codeLines = [];
      while (index < lines.length && !/^\s*```\s*$/.test(lines[index])) {
        codeLines.push(lines[index]);
        index += 1;
      }
      if (index < lines.length) index += 1;
      blocks.push(<pre key={key++} className="my-2 overflow-x-auto rounded-xl bg-stone-900 p-3 text-xs leading-5 text-stone-50"><code>{codeLines.join("\n")}</code></pre>);
      continue;
    }

    const heading = line.match(/^\s*(#{1,6})\s+(.+?)\s*#*\s*$/);
    if (heading) {
      const level = Math.min(heading[1].length, 4);
      const Heading = `h${level}`;
      blocks.push(<Heading key={key++} className="mt-2 text-[0.95rem] font-bold leading-6 text-stone-950">{renderInline(heading[2])}</Heading>);
      index += 1;
      continue;
    }

    if (/^\s*(?:[-*_]\s*){3,}$/.test(line)) {
      blocks.push(<hr key={key++} className="my-2 border-stone-200" />);
      index += 1;
      continue;
    }

    const unordered = line.match(/^\s*[-*+]\s+(.+)$/);
    const ordered = line.match(/^\s*\d+[.)]\s+(.+)$/);
    if (unordered || ordered) {
      const listType = unordered ? "unordered" : "ordered";
      const items = [];
      while (index < lines.length) {
        const item = listType === "unordered"
          ? lines[index].match(/^\s*[-*+]\s+(.+)$/)
          : lines[index].match(/^\s*\d+[.)]\s+(.+)$/);
        if (!item) break;
        items.push(<li key={items.length}>{renderInline(item[1])}</li>);
        index += 1;
      }
      const List = listType === "unordered" ? "ul" : "ol";
      const marker = listType === "unordered" ? "list-disc" : "list-decimal";
      blocks.push(<List key={key++} className={`my-1 space-y-1 pl-5 ${marker}`}>{items}</List>);
      continue;
    }

    if (/^\s*>/.test(line)) {
      const quoteLines = [];
      while (index < lines.length && /^\s*>/.test(lines[index])) {
        quoteLines.push(lines[index].replace(/^\s*>\s?/, ""));
        index += 1;
      }
      blocks.push(<blockquote key={key++} className="border-l-2 border-amber-400 pl-3 text-stone-600">{renderInline(quoteLines.join(" "))}</blockquote>);
      continue;
    }

    const paragraph = [line.trim()];
    index += 1;
    while (index < lines.length && lines[index].trim() && !isBlockStart(lines[index])) {
      paragraph.push(lines[index].trim());
      index += 1;
    }
    blocks.push(<p key={key++} className="leading-6">{renderInline(paragraph.join(" "))}</p>);
  }

  return <div className="max-w-[85%] space-y-2 rounded-2xl rounded-tl-sm border border-stone-200 bg-white px-4 py-3 text-sm text-stone-800">{blocks}</div>;
}
