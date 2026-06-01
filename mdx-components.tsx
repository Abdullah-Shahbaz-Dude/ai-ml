import type { MDXComponents } from "mdx/types";
import CodeBlock from "@/app/learn/components/CodeBlock";
import Tabs, { Tab } from "@/app/learn/components/Tabs";

export function useMDXComponents(components: MDXComponents): MDXComponents {
  return {
    ...components,
    Tabs,
    Tab,
    h2: (props) => (
      <h2
        {...props}
        className="scroll-mt-24 text-3xl font-semibold tracking-tight text-slate-900"
      />
    ),
    h3: (props) => (
      <h3
        {...props}
        className="scroll-mt-24 text-2xl font-semibold tracking-tight text-slate-900"
      />
    ),
    hr: (props) => <hr {...props} className="my-10 border-slate-200" />,
    pre: (props) => {
      const child: any = Array.isArray((props as any).children)
        ? (props as any).children[0]
        : (props as any).children;
      const className = child?.props?.className as string | undefined;
      const language = className?.startsWith("language-")
        ? className.replace("language-", "")
        : undefined;
      const code =
        typeof child?.props?.children === "string" ? child.props.children : "";

      if (language || className) {
        return <CodeBlock code={code} language={language} />;
      }

      return (
        <pre
          {...props}
          className="my-8 overflow-x-auto rounded-2xl border border-slate-200 bg-slate-50 px-5 py-5 text-[13px] leading-relaxed text-slate-900 shadow-[0_10px_24px_rgba(15,23,42,0.06)]"
        />
      );
    },
    code: (props) => {
      const inline = typeof props.className !== "string";
      if (inline) {
        return (
          <code
            {...props}
            className="rounded-md border border-slate-200 bg-slate-50 px-1.5 py-0.5 text-[0.92em] text-slate-900"
          />
        );
      }
      return <code {...props} />;
    },
    img: (props) => (
      // eslint-disable-next-line @next/next/no-img-element
      <img
        {...props}
        className="my-10 w-full rounded-2xl border border-slate-200 shadow-[0_16px_40px_rgba(15,23,42,0.08)]"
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
  };
}
