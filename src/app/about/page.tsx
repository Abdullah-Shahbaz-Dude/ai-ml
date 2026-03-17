export default function AboutPage() {
  return (
    <section className="space-y-8">
      <header className="space-y-2">
        <h1 className="text-2xl font-semibold tracking-tight text-slate-900">
          About
        </h1>
        <p className="max-w-2xl text-sm text-slate-600">
          Three sections only: story, skills as narrative, and contact.
        </p>
      </header>

      <section className="space-y-3">
        <h2 className="text-sm font-semibold text-slate-900">My story</h2>
        <p className="max-w-3xl text-sm text-slate-600">
          I studied physics. At some point, I realized machine learning felt
          like the same kind of thinking — modeling reality, testing
          assumptions, and searching for structure — just with data instead of
          experiments.
        </p>
        <p className="max-w-3xl text-sm text-slate-600">
          I took a detour into web development (MERN). It taught me how to build
          end-to-end products, but something felt hollow: I wanted the deeper
          “why” — the math and mechanics behind intelligence.
        </p>
        <p className="max-w-3xl text-sm text-slate-600">
          Now I’m building this site publicly as a living record: the posts, the
          projects, and the roadmap — one stage at a time.
        </p>
      </section>

      <section className="space-y-3">
        <h2 className="text-sm font-semibold text-slate-900">
          Skills (as a narrative)
        </h2>
        <p className="max-w-3xl text-sm text-slate-600">
          Mathematics &amp; physics intuition: I try to explain ideas as
          geometry first. Next: formalize more of this into reusable notes and
          diagrams.
        </p>
        <p className="max-w-3xl text-sm text-slate-600">
          ML/DL foundations: I’m building from first principles and tracking my
          progress in the roadmap. Next: publish the gradient descent series and
          backprop post.
        </p>
        <p className="max-w-3xl text-sm text-slate-600">
          Web development: MERN taught me shipping discipline. Next: apply that
          to AI engineering — evaluation, deployment, and monitoring.
        </p>
      </section>

      <section className="space-y-2">
        <h2 className="text-sm font-semibold text-slate-900">Contact</h2>
        <p className="text-sm text-slate-600">
          Email: <span className="text-slate-700">you@example.com</span>
        </p>
        <p className="text-sm text-slate-600">
          GitHub / YouTube / LinkedIn: add your links here.
        </p>
        <p className="text-[11px] text-slate-500">
          Reach out if you want to collaborate, hire, or just talk about physics
          and AI.
        </p>
      </section>
    </section>
  );
}

