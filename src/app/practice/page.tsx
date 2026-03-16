export default function PracticePage() {
  return (
    <section className="space-y-6">
      <header className="space-y-2">
        <h1 className="text-2xl font-semibold tracking-tight text-slate-50">
          Practice Questions
        </h1>
        <p className="max-w-2xl text-sm text-slate-300">
          Short prompts to test whether the ideas from the Learn section really
          clicked. Each group is meant to pair with posts you&apos;ll write
          later.
        </p>
      </header>

      <section className="space-y-2">
        <h2 className="text-sm font-semibold text-slate-50">Math for AI</h2>
        <ul className="list-disc space-y-1 pl-5 text-sm text-slate-300">
          <li>
            Explain the geometric meaning of the dot product between two
            vectors.
          </li>
          <li>
            Give an example where the chain rule appears inside a simple neural
            network.
          </li>
          <li>
            Describe what an eigenvector/eigenvalue pair means in your own
            words.
          </li>
        </ul>
      </section>

      <section className="space-y-2">
        <h2 className="text-sm font-semibold text-slate-50">
          Machine Learning
        </h2>
        <ul className="list-disc space-y-1 pl-5 text-sm text-slate-300">
          <li>What is overfitting? How can you detect it in practice?</li>
          <li>
            Compare mean squared error and cross‑entropy loss. When would you
            use each?
          </li>
          <li>
            Describe the difference between train, validation, and test sets.
          </li>
        </ul>
      </section>

      <section className="space-y-2">
        <h2 className="text-sm font-semibold text-slate-50">Deep Learning</h2>
        <ul className="list-disc space-y-1 pl-5 text-sm text-slate-300">
          <li>Why do we need nonlinear activation functions in a network?</li>
          <li>
            In backpropagation, what information flows backward through the
            network?
          </li>
          <li>
            How does a convolution differ from a fully connected layer in terms
            of parameters and inductive bias?
          </li>
        </ul>
      </section>
    </section>
  );
}

