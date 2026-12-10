// DEV ONLY: a canned /ask stream so the answer view can be designed on localhost,
// where the live API refuses cross-origin calls. Only used when import.meta.env.DEV
// and the URL has ?demo=1, so production builds never take this path.
const SOURCES = [
  { case_id: "demo-rame", title: "Rame Gowda v. M. Varadappa Naidu", citation: "(2004) 1 SCC 769", court: "Supreme Court of India", year: 2003, doc_type: "judgment", score: 0.92, cited_by_count: 0 },
  { case_id: "demo-sra6", title: "Specific Relief Act, 1963, Section 6", citation: "Section 6: suit by person dispossessed of immovable property", year: 1963, doc_type: "statute", score: 0.88 },
  { case_id: "demo-tpa106", title: "Transfer of Property Act, 1882, Section 106", citation: "Section 106: duration of certain leases in absence of written contract", year: 1882, doc_type: "statute", score: 0.81 },
  { case_id: "demo-bns329", title: "Bharatiya Nyaya Sanhita, 2023, Section 329", citation: "Section 329: criminal trespass and house-trespass", year: 2023, doc_type: "statute", score: 0.74 },
];

const ANSWER = `Your landlord cannot lock you out on their own, even if you owe rent; a tenant in settled possession can only be removed through a court [Source 1].

**What the law says**

- The Supreme Court held that a person in settled possession cannot be thrown out by force, even by the true owner; the owner has to go to court [Source 1].
- If you are dispossessed without your consent and without due process, you can file a suit to get possession back under Section 6 of the Specific Relief Act. You must file it **within six months** of the date you were locked out [Source 2].
- To end a monthly tenancy, the landlord must give you written notice; without a written agreement, 15 days' notice is required. Even after notice, the landlord still needs a court order to remove you, and your state's rent control law may protect you further [Source 3].
- If the landlord enters your home without your consent to intimidate or annoy you, that may be house-trespass under the BNS, which you can report to the police [Source 4].

**What you can do now**

1. Write down the date and time you were locked out, and keep your rent receipts and any messages.
2. Send the landlord a written request to restore access.
3. If access is not restored, speak to a lawyer or call free legal aid on 15100 about a Section 6 suit before the six months run out.`;

export function demoAskResponse() {
  const enc = new TextEncoder();
  const lines = [];
  lines.push({ type: "sources", sources: SOURCES });
  const words = ANSWER.split(/(\s+)/);
  for (let i = 0; i < words.length; i += 3) lines.push({ type: "delta", text: words.slice(i, i + 3).join("") });
  lines.push({ type: "check", cited: [1, 2, 3, 4], invalid: [], unverified: [] });
  lines.push({ type: "done" });
  let i = 0;
  const body = new ReadableStream({
    async pull(ctrl) {
      if (i >= lines.length) { ctrl.close(); return; }
      await new Promise((r) => setTimeout(r, i === 0 ? 900 : 28));
      ctrl.enqueue(enc.encode(JSON.stringify(lines[i++]) + "\n"));
    },
  });
  return new Response(body, { status: 200, headers: { "Content-Type": "application/x-ndjson" } });
}
