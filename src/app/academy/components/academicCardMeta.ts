/** Semantic academic presentation. No authored Markdown facts are replaced:
 * a leading source label is promoted into the card header. */
export function academicCardMeta(kind: string, originalTitle: string, raw: string) {
  let content = raw.trim();
  let title = "";
  const bold = content.match(/^\*\*([^*]+)\*\*\s*/);
  if (bold) {
    title = bold[1];
    content = content.slice(bold[0].length).trimStart();
  } else {
    const label = content.match(/^(Notation Convention:|Practical Habit:|Quick Degree Tip \(No Expanding Needed!\):|Helpful Check:|Supporting Visual\s*·|Calculus View\s*·)\s*/i);
    if (label) {
      title = label[1];
      content = content.slice(label[0].length).trimStart();
    }
  }
  if (!title && !/^(note|important|details|tip|step-by-step solution|mathematical proof)$/i.test(originalTitle)) title = originalTitle;
  const signal = (title || content.split("\n")[0]).toLowerCase();
  const table = /^\|\s*.+\|\s*$/m.test(content);

  let tone: "concept" | "method" | "condition" | "result" = "concept";
  if (kind === "important" || /final answer|official answer|easy tip|check the identity/.test(signal) || kind === "tip") tone = "result";
  else if (kind === "warning" || kind === "caution" || /domain|excluded|rational world|practical habit|helpful check|degree gate|notation convention|quick degree tip|never|watch signs/.test(signal)) tone = "condition";
  else if (kind === "proof" || kind === "solution" || /step|workflow|method|match coefficients|factor first|template|decomposition|factoring|long division|power staircase|repeated.*factor|worked|example|case [iv]+|supporting visual|calculus view/.test(signal)) tone = "method";

  if (kind === "intuition" && !title) title = "Easy intuition";
  if (!title) title = tone === "method" ? "Worked illustration" : tone === "condition" ? "Conditions to remember" : tone === "result" ? "Check your result" : "Visual insight";

  const labels = { concept: "Concept", method: "Method", condition: "Condition", result: "Result" } as const;
  const icons = { concept: "lightbulb", method: "functions", condition: "warning_amber", result: "check_circle" } as const;
  const layout = /^Easy intuition:?$/i.test(title) ? "intuition"
    : /^Easy tip:?$/i.test(title) ? "easy-tip"
    : /^Notation Convention:?$/i.test(title) ? "notation-note"
    : /^(Practical Habit:?|Quick Degree Tip(?: \(No Expanding Needed!\))?:?|Helpful Check:?)$/i.test(title) ? "habit-note"
    : /^(Five-step resolution workflow|Polynomial division, step by step)$/i.test(title) ? "workflow"
    : /^(Official answer|Final answer):?$/i.test(title) ? "answer-highlight"
    : /^Why every slot is needed$/i.test(title) ? "slot-map"
    : /^Repeated linear factors: the power staircase$/i.test(title) ? "power-staircase"
    : /combine and resolve/i.test(title) ? "combine" : table ? "table" : content.includes("\n") ? "standard" : "compact";
  return { title, content, tone, label: labels[tone], icon: icons[tone], layout };
}
