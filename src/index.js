const json = (data, status = 200) =>
  new Response(JSON.stringify(data), {
    status,
    headers: { "content-type": "application/json; charset=utf-8", "cache-control": "no-store" }
  });

function makeId() {
  return crypto.randomUUID();
}

function diagnose(text) {
  const value = (text || "").toLowerCase();
  const rules = [
    { terms: ["wifi", "wi-fi", "internet", "network", "dns", "connection"], category: "Network Support", summary: "The description suggests a network or connectivity issue.", steps: ["Check whether other devices can connect to the same network.", "Restart the affected device's network connection.", "Record any exact error message and whether VPN is enabled."] },
    { terms: ["password", "login", "sign in", "signin", "locked", "mfa", "authentication"], category: "Account & Access", summary: "The description suggests an account access or authentication issue.", steps: ["Confirm the username and sign-in address.", "Check whether the account is locked or an MFA prompt is pending.", "Do not share passwords or verification codes in the ticket."] },
    { terms: ["printer", "printing", "print", "scanner"], category: "Hardware & Peripherals", summary: "The description suggests a printer or peripheral issue.", steps: ["Check power, cables, and device connectivity.", "Confirm the correct printer is selected.", "Check for paper, toner, or queue errors."] },
    { terms: ["outlook", "teams", "microsoft 365", "excel", "word", "application", "app crash", "software"], category: "Software Support", summary: "The description suggests an application or software issue.", steps: ["Close and reopen the application.", "Check whether the issue affects other users or devices.", "Capture the exact error message and application version."] },
    { terms: ["slow", "freezing", "overheat", "battery", "screen", "keyboard", "laptop", "computer"], category: "Device Support", summary: "The description suggests a computer or device performance issue.", steps: ["Restart the device if safe to do so.", "Note when the issue occurs and which applications are open.", "Check available storage and whether the device feels unusually hot."] }
  ];
  const match = rules.find(rule => rule.terms.some(term => value.includes(term)));
  return {
    category: match?.category || "General Support",
    summary: match?.summary || "Jane has captured your description. A support technician should review the details to identify the cause.",
    steps: match?.steps || ["Describe what you were doing when the issue started.", "Include the exact error message, if one appears.", "Tell support whether the issue affects one person or multiple people."],
    disclaimer: "This is an initial, rule-based suggestion—not a confirmed diagnosis. Do not share passwords, payment details, or sensitive personal information."
  };
}

async function handleApi(request, env) {
  const url = new URL(request.url);
  if (url.pathname === "/api/health" && request.method === "GET") {
    return json({ ok: true, service: "AdCypherTicketing", databaseConfigured: Boolean(env.DB) });
  }

  if (url.pathname === "/api/diagnose" && request.method === "POST") {
    const body = await request.json().catch(() => ({}));
    if (!body.description || body.description.trim().length < 8) {
      return json({ error: "Please describe the issue in at least 8 characters." }, 400);
    }
    return json({ diagnosis: diagnose(body.description) });
  }

  if (url.pathname === "/api/tickets" && request.method === "POST") {
    if (!env.DB) return json({ error: "Database is not configured yet." }, 503);
    const body = await request.json().catch(() => ({}));
    const required = ["name", "email", "subject", "description"];
    if (required.some(key => !String(body[key] || "").trim())) {
      return json({ error: "Please complete your name, email, subject, and issue description." }, 400);
    }
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(body.email)) return json({ error: "Enter a valid email address." }, 400);
    if (body.description.length > 6000 || body.subject.length > 160) return json({ error: "The description or subject is too long." }, 400);

    const diagnosis = diagnose(body.description);
    const id = makeId();
    const ticketNumber = `ACY-${new Date().getFullYear()}-${crypto.randomUUID().slice(0, 6).toUpperCase()}`;
    const now = new Date().toISOString();
    await env.DB.prepare(`INSERT INTO tickets
      (id, ticket_number, requester_name, requester_email, subject, description, category, priority, status, attachment_name, ai_summary, ai_suggestions, created_at, updated_at)
      VALUES (?, ?, ?, ?, ?, ?, ?, ?, 'Open', ?, ?, ?, ?, ?)`)
      .bind(id, ticketNumber, body.name.trim(), body.email.trim().toLowerCase(), body.subject.trim(), body.description.trim(),
        diagnosis.category, body.priority || "Normal", body.attachmentName || null, diagnosis.summary,
        JSON.stringify(diagnosis.steps), now, now).run();

    return json({ ok: true, ticket: { ticketNumber, status: "Open", category: diagnosis.category, diagnosis } }, 201);
  }

  if (url.pathname === "/api/tickets" && request.method === "GET") {
    const adminEmail = request.headers.get("cf-access-authenticated-user-email");
    if (!adminEmail) return json({ error: "Administrator access is required. Protect the admin area with Cloudflare Access." }, 401);
    if (!env.DB) return json({ error: "Database is not configured." }, 503);
    const result = await env.DB.prepare(`SELECT ticket_number, requester_name, requester_email, subject, description, category, priority, status, ai_summary, created_at, updated_at FROM tickets ORDER BY created_at DESC LIMIT 200`).all();
    return json({ tickets: result.results || [] });
  }

  if (url.pathname.startsWith("/api/tickets/") && request.method === "PATCH") {
    const adminEmail = request.headers.get("cf-access-authenticated-user-email");
    if (!adminEmail) return json({ error: "Administrator access is required." }, 401);
    if (!env.DB) return json({ error: "Database is not configured." }, 503);
    const ticketNumber = decodeURIComponent(url.pathname.split("/").pop());
    const body = await request.json().catch(() => ({}));
    const allowed = ["Open", "In Progress", "Waiting for Customer", "Resolved", "Closed"];
    if (!allowed.includes(body.status)) return json({ error: "Invalid ticket status." }, 400);
    const result = await env.DB.prepare("UPDATE tickets SET status = ?, updated_at = ? WHERE ticket_number = ?")
      .bind(body.status, new Date().toISOString(), ticketNumber).run();
    if (!result.meta?.changes) return json({ error: "Ticket not found." }, 404);
    return json({ ok: true, ticketNumber, status: body.status });
  }

  return json({ error: "API route not found." }, 404);
}

export default {
  async fetch(request, env) {
    const url = new URL(request.url);
    if (url.pathname.startsWith("/api/")) {
      try { return await handleApi(request, env); }
      catch (error) {
        console.error("API error:", error);
        return json({ error: "The request could not be completed. Please try again." }, 500);
      }
    }
    return env.ASSETS.fetch(request);
  }
};