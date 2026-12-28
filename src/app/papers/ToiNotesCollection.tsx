import Image from "next/image";

const chapters = [
  { number: 1, title: "Complex Numbers", pages: 261, topics: "Complex arithmetic, conjugates and geometric intuition." },
  { number: 2, title: "Functions and Graphs", pages: 139, topics: "Domain, range, functions and visual graph interpretation." },
  { number: 3, title: "Theory of Quadratic Functions", pages: 133, topics: "Quadratic equations, roots and their graphical interpretation." },
  { number: 4, title: "Matrices and Determinants", pages: 207, topics: "Matrix operations, determinants and geometric transformations." },
];

interface ToiNotesCollectionProps {
  grade: string;
  subject: string;
  search: string;
}

export function ToiNotesCollection({ grade, subject, search }: ToiNotesCollectionProps) {
  if (grade !== "all" && grade !== "11th") return null;
  if (subject !== "all" && subject !== "Mathematics") return null;

  const query = search.trim().toLowerCase();
  const visible = chapters.filter((chapter) =>
    `${chapter.title} ${chapter.topics} chapter ${chapter.number} class 11 mathematics fsc toi visual notes`.toLowerCase().includes(query),
  );
  if (!visible.length) return null;

  return (
    <section id="toi-visual-notes" aria-labelledby="toi-notes-title" className="scroll-mt-24 rounded-2xl border border-teal-200/80 bg-white p-5 sm:p-7 dark:border-[#00D2B4]/25 dark:bg-[#0A0A0A] shadow-sm">
      <div className="mb-6 flex flex-wrap items-start justify-between gap-3">
        <div>
          <div className="flex items-center gap-2 text-[11px] font-bold uppercase tracking-wider text-[#0F766E] dark:text-[#00D2B4]">
            <span className="material-symbols-outlined text-lg">auto_stories</span>
            Theory of Intelligence · Original publications
          </div>
          <h2 id="toi-notes-title" className="mt-2 text-2xl font-bold tracking-tight text-[#0F172A] sm:text-3xl dark:text-white">
            TOI Visual Notes
          </h2>
          <p className="mt-1 max-w-2xl text-sm leading-relaxed text-slate-600 dark:text-slate-400">
            Class 11 Mathematics (FSc Part I). Explore visual explanations, worked examples and chapter practice. Read a free sample before requesting the complete digital notes.
          </p>
        </div>
        <span className="rounded-full bg-teal-50 px-3 py-1 text-xs font-semibold text-[#0F766E] dark:bg-[#00D2B4]/10 dark:text-[#00D2B4]">
          {visible.length} chapters
        </span>
      </div>
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4">
        {visible.map((chapter) => {
          const base = `/toi-notes/class-11-math/ch${String(chapter.number).padStart(2, "0")}`;
          const email = `mailto:abdullah1shahbaz12@gmail.com?subject=${encodeURIComponent(`TOI Class 11 Mathematics – Chapter ${chapter.number}: ${chapter.title}`)}&body=${encodeURIComponent(`Salam! I would like to know the price and how to get the complete TOI notes for Chapter ${chapter.number}: ${chapter.title}.`)}`;
          return (
            <article key={chapter.number} className="flex flex-col overflow-hidden rounded-2xl border border-slate-200 bg-[#f7f9fb] dark:border-[#222222] dark:bg-[#111111]">
              <a href={`${base}-preview.pdf`} target="_blank" rel="noopener noreferrer" aria-label={`Preview Chapter ${chapter.number}: ${chapter.title}`} className="flex h-64 items-center justify-center overflow-hidden bg-slate-100/70 px-5 py-4 dark:bg-[#181818]">
                <Image src={`${base}-cover.jpg`} alt={`TOI Chapter ${chapter.number} – ${chapter.title} cover`} width={488} height={650} unoptimized className="h-full w-auto max-w-full rounded-md object-contain shadow-md transition-transform hover:scale-[1.02]" />
              </a>
              <div className="flex flex-1 flex-col p-4">
                <p className="text-[11px] font-bold uppercase tracking-wider text-[#0F766E] dark:text-[#00D2B4]">Chapter {chapter.number} · {chapter.pages} PDF pages</p>
                <h3 className="mt-1 text-lg font-bold leading-snug text-[#0F172A] dark:text-white">{chapter.title}</h3>
                <p className="mt-2 flex-1 text-sm leading-relaxed text-slate-600 dark:text-slate-400">{chapter.topics}</p>
                <div className="mt-4 flex flex-col gap-2">
                  <a href={`${base}-preview.pdf`} target="_blank" rel="noopener noreferrer" className="flex items-center justify-center gap-2 rounded-xl border border-teal-200 bg-white px-3 py-2.5 text-sm font-semibold text-[#0F766E] transition-colors hover:bg-teal-50 dark:border-[#00D2B4]/30 dark:bg-[#181818] dark:text-[#00D2B4]">
                    <span className="material-symbols-outlined text-base">picture_as_pdf</span> Read free preview
                  </a>
                  <a href={email} className="flex items-center justify-center gap-2 rounded-xl bg-[#0F172A] px-3 py-2.5 text-sm font-semibold text-white transition-colors hover:bg-slate-700 dark:bg-[#00A890] dark:text-[#06241F]">
                    Get complete notes <span aria-hidden="true">→</span>
                  </a>
                </div>
                <p className="mt-2 text-center text-[10px] text-slate-500 dark:text-slate-400">8-page free sample · Request pricing by email</p>
              </div>
            </article>
          );
        })}
      </div>
    </section>
  );
}
