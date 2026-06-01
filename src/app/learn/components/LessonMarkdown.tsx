import remarkGfm from "remark-gfm";
import ReactMarkdown from "react-markdown";
import CodeBlock from "@/app/learn/components/CodeBlock";

type Props = {
  markdown: string;
  headingId: (text: string) => string;
};

function normalizeText(children: unknown) {
  if (typeof children === "string") return children;
  if (Array.isArray(children)) return children.map(normalizeText).join("");
  if (
    children &&
    typeof children === "object" &&
    "props" in (children as any)
  ) {
    return normalizeText((children as any).props?.children);
  }
  return "";
}

export default function LessonMarkdown({ markdown, headingId }: Props) {
  const normalized = markdown
    .replace(/^\s*#\s+.*\n+/, "")
    .replace(/^\s*\n+/, "");

  return (
    <ReactMarkdown
      remarkPlugins={[remarkGfm]}
      components={{
        h2: (props) => {
          const txt = normalizeText(props.children);
          return <h2 id={headingId(txt)}>{props.children}</h2>;
        },
        h3: (props) => {
          const txt = normalizeText(props.children);
          return <h3 id={headingId(txt)}>{props.children}</h3>;
        },
        hr: () => <hr className="my-10" />,
        img: (props) => (
          // eslint-disable-next-line @next/next/no-img-element
          <img
            {...props}
            className={
              "my-10 w-full rounded-2xl border border-slate-200 shadow-[0_16px_40px_rgba(15,23,42,0.08)]"
            }
            alt={props.alt ?? ""}
          />
        ),
        table: ({ children }) => (
          <div className="not-prose my-10 overflow-x-auto rounded-2xl border border-slate-200 bg-white shadow-[0_10px_24px_rgba(15,23,42,0.06)]">
            <table className="w-full border-collapse text-sm">{children}</table>
          </div>
        ),
        thead: ({ children }) => (
          <thead className="bg-slate-50/80 text-slate-900">{children}</thead>
        ),
        th: ({ children }) => (
          <th className="px-4 py-3 text-left font-semibold">{children}</th>
        ),
        td: ({ children }) => (
          <td className="px-4 py-3 align-top text-slate-700">{children}</td>
        ),
        pre: (props) => {
          const child = Array.isArray(props.children)
            ? props.children[0]
            : props.children;
          const className = (child as any)?.props?.className as
            | string
            | undefined;
          const code = normalizeText((child as any)?.props?.children);
          const language = className?.startsWith("language-")
            ? className.replace("language-", "")
            : undefined;

          if (language || className) {
            return <CodeBlock code={code} language={language} />;
          }

          return (
            <pre className="my-8 overflow-x-auto rounded-2xl border border-slate-200 bg-slate-50 px-5 py-5 text-[13px] leading-relaxed text-slate-900 shadow-[0_10px_24px_rgba(15,23,42,0.06)]">
              {props.children}
            </pre>
          );
        },
        code: (props) => {
          const inline = !props.className;
          if (inline) {
            return (
              <code className="rounded-md border border-slate-200 bg-slate-50 px-1.5 py-0.5 text-[0.92em] text-slate-900">
                {props.children}
              </code>
            );
          }
          return <code {...props} />;
        },
      }}
    >
      {normalized}
    </ReactMarkdown>
  );
}
