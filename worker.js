export default {
  async fetch(req, env) {
    const head = { "Access-Control-Allow-Origin": env.SITE, "Content-Type": "application/json" };
    if (req.method !== "POST" || req.headers.get("Origin") !== env.SITE) return new Response("{}", { status: 403, headers: head });
    try {
      const { talk } = await req.json();
      const input = talk.slice(0, 8).join("\n").slice(0, 1000);
      const D = await (await fetch(env.CODES_URL)).json();
      const list = o => Object.entries(o).map(([c, v]) => c + " " + v[0]).join("\n");
      const system = `You code Indian Census 2027 questions 19-21. Q19: 1 cultivator, 2 agricultural labourer, 3 household industry worker, 4 plantation, livestock, forestry, fishing, hunting, 5 manufacturing, 6 construction, 7 services, 8 other. Q20 is the NCO code for what the person does; Q21 is the NIC code for what the establishment does. If a fact that changes a code is unknown, ask ONE short Malayalam question with 2-4 options; after 3 answers ask no more. If unsure set codes to null. Reply with JSON only: {"question":string|null,"options":[],"q19":number|null,"nco":"code","nic":"code","nco_ml":Malayalam title,"nic_ml":Malayalam title}\nNCO:\n${list(D.nco)}\nNIC:\n${list(D.nic)}`;
      const res = await fetch("https://api.anthropic.com/v1/messages", {
        method: "POST",
        headers: { "x-api-key": env.ANTHROPIC_API_KEY, "anthropic-version": "2023-06-01", "content-type": "application/json" },
        body: JSON.stringify({ model: "claude-haiku-5-5", max_tokens: 4000, system, messages: [{ role: "user", content: input }] })
      });
      if (!res.ok) return new Response("{}", { status: res.status, headers: head });
      const data = await res.json();
      const text = data.content.filter(b => b.type === "text").map(b => b.text).join("");
      const out = JSON.parse(text.slice(text.indexOf("{"), text.lastIndexOf("}") + 1));
      return new Response(JSON.stringify(out), { headers: head });
    } catch {
      return new Response("{}", { status: 500, headers: head });
    }
  }
};
