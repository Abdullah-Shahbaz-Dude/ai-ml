import remarkGfm from "remark-gfm";
import ReactMarkdown from "react-markdown";
import remarkMath from "remark-math";
import rehypeKatex from "rehype-katex";
import CodeBlock from "@/app/ai-ml/components/CodeBlock";
import MermaidDiagram from "@/app/ai-ml/components/MermaidDiagram";

type Props = {
  markdown: string;
  headingId: (text: string) => string;
};

function normalizeText(children: unknown): string {
  if (typeof children === "string") return children;
  if (Array.isArray(children)) return children.map(normalizeText).join("");
  if (children && typeof children === "object" && "props" in (children as any)) {
    return normalizeText((children as any).props?.children);
  }
  return "";
}

export default function BlogMarkdown({ markdown, headingId }: Props) {
  return (
    <div className="blog-article-content max-w-none font-sans text-slate-800">
      <ReactMarkdown
        remarkPlugins={[remarkGfm, remarkMath]}
        rehypePlugins={[[rehypeKatex, { strict: false }]]}
        components={{
          h1: (props: any) => {
            const txt = normalizeText(props.children);
            return (
              <h1
                id={headingId(txt)}
                className="scroll-mt-24 text-3xl sm:text-4xl font-black tracking-tight text-[#0F172A] mt-12 mb-4"
              >
                {props.children}
              </h1>
            );
          },
          h2: (props: any) => {
            const txt = normalizeText(props.children);
            return (
              <h2
                id={headingId(txt)}
                className="scroll-mt-24 text-2xl sm:text-3xl font-bold tracking-tight text-[#0F172A] mt-12 mb-4 pb-2 border-b border-slate-100"
              >
                {props.children}
              </h2>
            );
          },
          h3: (props: any) => {
            const txt = normalizeText(props.children);
            return (
              <h3
                id={headingId(txt)}
                className="scroll-mt-24 text-xl sm:text-2xl font-bold tracking-tight text-[#0F172A] mt-8 mb-3"
              >
                {props.children}
              </h3>
            );
          },
          p: ({ children }) => (
            <p className="my-5 text-[17px] sm:text-[18px] leading-[1.8] text-slate-700 font-normal">
              {children}
            </p>
          ),
          ul: ({ children }) => (
            <ul className="my-5 list-disc pl-6 space-y-2 text-[17px] leading-[1.75] text-slate-700">
              {children}
            </ul>
          ),
          ol: ({ children }) => (
            <ol className="my-5 list-decimal pl-6 space-y-2 text-[17px] leading-[1.75] text-slate-700">
              {children}
            </ol>
          ),
          li: ({ children }) => <li className="leading-relaxed">{children}</li>,
          hr: () => <hr className="my-10 border-0 border-t border-slate-200" />,
          blockquote: ({ children }) => (
            <blockquote className="my-7 rounded-r-xl border-l-[3px] border-[#00D2B4] bg-teal-50/40 px-5 py-3.5 text-[16px] sm:text-[17px] italic leading-relaxed text-slate-700">
              {children}
            </blockquote>
          ),
          strong: ({ children }) => (
            <strong className="font-bold text-[#0F172A]">{children}</strong>
          ),
          code: (props: any) => {
            const inline = !props.className;
            if (inline) {
              return (
                <code className="rounded-md border border-slate-200 bg-slate-100 px-1.5 py-0.5 font-mono text-[0.88em] font-semibold text-[#0F172A]">
                  {props.children}
                </code>
              );
            }
            return <code {...props} />;
          },
          pre: (props: any) => {
            const child = Array.isArray(props.children)
              ? props.children[0]
              : props.children;
            const className = (child as any)?.props?.className as string | undefined;
            const code = normalizeText((child as any)?.props?.children);
            const language = className?.startsWith("language-")
              ? className.replace("language-", "")
              : undefined;

            if (language === "mermaid") {
              return <MermaidDiagram chart={code} />;
            }

            if (language || className) {
              return <CodeBlock code={code} language={language} />;
            }

            return (
              <pre className="my-8 overflow-x-auto rounded-xl border border-slate-800 bg-[#0F172A] p-5 text-sm leading-relaxed text-slate-100 shadow-sm">
                {props.children}
              </pre>
            );
          },
        }}
      >
        {markdown}
      </ReactMarkdown>
    </div>
  );
}
