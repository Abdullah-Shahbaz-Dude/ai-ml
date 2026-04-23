export default function YamlTopicPage() {
  return (
    <section className="space-y-6">
      <header className="space-y-2">
        <p className="text-[11px] font-medium uppercase tracking-[0.2em] text-emerald-600">
          Learn / Software Engineering for AI
        </p>
        <h1 className="text-2xl font-semibold tracking-tight text-slate-900">
          YAML: The Language of Configuration
        </h1>
        <p className="max-w-2xl text-sm text-slate-600">
          YAML Ain&apos;t Markup Language (YAML) is a human-readable data serialization format used
          everywhere in modern software engineering — from CI/CD to Kubernetes.
        </p>
      </header>

      <div className="prose prose-slate max-w-none">
        <h2>What does YAML stand for?</h2>
        <p>
          YAML stands for <strong>YAML Ain&apos;t Markup Language</strong> (a recursive acronym). It is a
          human-readable data serialization language commonly used for configuration files, and also
          for storing or transmitting structured data.
        </p>

        <h2>Why use YAML?</h2>
        <p>
          The primary goal of YAML is to be easily readable by humans. Unlike JSON or XML, it avoids
          heavy syntax (braces, brackets, closing tags) and instead uses <strong>indentation</strong> to
          represent structure.
        </p>
        <ul>
          <li>
            <strong>Case sensitive</strong>: <code>Name</code> and <code>name</code> are different keys.
          </li>
          <li>
            <strong>Indentation matters</strong>: use spaces (commonly two). Avoid tabs.
          </li>
          <li>
            <strong>Simple syntax</strong>: reads like a clean list.
          </li>
        </ul>

        <h2>Basic YAML syntax</h2>

        <h3>1) Key-value pairs</h3>
        <pre>
          <code>{`fruit: Apple\ncolor: Red`}</code>
        </pre>

        <h3>2) Lists (arrays)</h3>
        <pre>
          <code>{`shopping_list:\n  - Milk\n  - Eggs\n  - Bread`}</code>
        </pre>

        <h3>3) Nested objects (dictionaries)</h3>
        <pre>
          <code>{`user:\n  name: John Doe\n  job: Developer\n  skills:\n    - Python\n    - YAML`}</code>
        </pre>

        <h3>4) Comments</h3>
        <pre>
          <code>{`# This is a comment\napi_version: v1`}</code>
        </pre>

        <h2>YAML vs JSON</h2>
        <div className="not-prose overflow-x-auto rounded-lg border border-slate-200">
          <table className="w-full border-collapse text-left text-sm">
            <thead>
              <tr className="bg-slate-50">
                <th className="border-b border-slate-200 px-4 py-2 font-semibold text-slate-900">
                  Feature
                </th>
                <th className="border-b border-slate-200 px-4 py-2 font-semibold text-slate-900">
                  YAML
                </th>
                <th className="border-b border-slate-200 px-4 py-2 font-semibold text-slate-900">
                  JSON
                </th>
              </tr>
            </thead>
            <tbody>
              <tr>
                <td className="border-b border-slate-200 px-4 py-2">Readability</td>
                <td className="border-b border-slate-200 px-4 py-2">High (human-centric)</td>
                <td className="border-b border-slate-200 px-4 py-2">Medium (machine-centric)</td>
              </tr>
              <tr>
                <td className="border-b border-slate-200 px-4 py-2">Structure</td>
                <td className="border-b border-slate-200 px-4 py-2">Indentation-based</td>
                <td className="border-b border-slate-200 px-4 py-2">Brace/bracket-based</td>
              </tr>
              <tr>
                <td className="border-b border-slate-200 px-4 py-2">Comments</td>
                <td className="border-b border-slate-200 px-4 py-2">Supported</td>
                <td className="border-b border-slate-200 px-4 py-2">Not supported (officially)</td>
              </tr>
              <tr>
                <td className="border-b border-slate-200 px-4 py-2">Complexity</td>
                <td className="border-b border-slate-200 px-4 py-2">Great for configs</td>
                <td className="border-b border-slate-200 px-4 py-2">Great for payloads</td>
              </tr>
            </tbody>
          </table>
        </div>

        <h2>Where you&apos;ll use YAML in professional software development</h2>
        <h3>1) Containerization &amp; orchestration</h3>
        <ul>
          <li>
            <strong>Docker Compose</strong>: multi-container definitions in <code>docker-compose.yml</code>.
          </li>
          <li>
            <strong>Kubernetes</strong>: pods, deployments, services, ingress rules, configs.
          </li>
        </ul>

        <h3>2) CI/CD pipelines</h3>
        <ul>
          <li>
            <strong>GitHub Actions</strong>: <code>.github/workflows/*.yml</code>
          </li>
          <li>
            <strong>GitLab CI</strong>: <code>.gitlab-ci.yml</code>
          </li>
          <li>
            <strong>Azure Pipelines</strong>: YAML build &amp; deploy definitions
          </li>
        </ul>

        <h3>3) Infrastructure as Code (IaC)</h3>
        <ul>
          <li>
            <strong>Ansible</strong>: playbooks for automation
          </li>
          <li>
            <strong>AWS CloudFormation</strong>: YAML templates for resources
          </li>
        </ul>

        <h3>4) API documentation &amp; design</h3>
        <ul>
          <li>
            <strong>OpenAPI (Swagger)</strong>: REST API specs in YAML
          </li>
          <li>
            <strong>AsyncAPI</strong>: event-driven/message-based API specs
          </li>
        </ul>

        <h3>5) Application configuration</h3>
        <ul>
          <li>
            <strong>Spring Boot</strong>: <code>application.yml</code>
          </li>
          <li>
            <strong>Rails</strong>: <code>database.yml</code>
          </li>
          <li>
            <strong>Flutter</strong>: <code>pubspec.yaml</code>
          </li>
        </ul>

        <h2>Safety note</h2>
        <p>
          YAML can sometimes be “too smart”. For example, it may interpret values like <code>NO</code>
          as boolean false. When in doubt, wrap ambiguous strings in quotes.
        </p>
        <pre>
          <code>{`country_code: "NO"`}</code>
        </pre>
      </div>
    </section>
  );
}
