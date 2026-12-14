const $ = (id) => document.getElementById(id);
$("year").textContent = new Date().getFullYear();

function openJane() { $("chatPanel").hidden = false; $("chatInput").focus(); }
function closeJane() { $("chatPanel").hidden = true; }
$("janeFab").addEventListener("click", openJane);
$("openJane").addEventListener("click", openJane);
$("chatFromCard").addEventListener("click", openJane);
$("closeChat").addEventListener("click", closeJane);

$("attachment").addEventListener("change", () => {
  const file = $("attachment").files[0];
  $("fileNote").textContent = file ? `Selected: ${file.name}. In this release only the filename is attached to the ticket; image storage and visual AI analysis are not yet enabled.` : "Image selection is recorded by filename in this starter release. Secure image storage and AI image analysis will be enabled in the next integration step.";
});

$("diagnoseButton").addEventListener("click", async () => {
  const description = $("description").value.trim();
  if (description.length < 8) { $("formNotice").textContent = "Please describe the issue in a little more detail first."; return; }
  $("diagnosisBox").textContent = "Jane is reviewing your description…";
  try {
    const response = await fetch("/api/diagnose", { method: "POST", headers: { "content-type": "application/json" }, body: JSON.stringify({ description }) });
    const data = await response.json();
    if (!response.ok) throw new Error(data.error || "Unable to review the description.");
    const d = data.diagnosis;
    $("diagnosisBox").textContent = `${d.category}\n${d.summary}\n\nSuggested first checks:\n${d.steps.map((s, i) => `${i + 1}. ${s}`).join("\n")}\n\n${d.disclaimer}`;
  } catch (error) { $("diagnosisBox").textContent = error.message; }
});

$("ticketForm").addEventListener("submit", async (event) => {
  event.preventDefault();
  const form = new FormData(event.currentTarget);
  const file = $("attachment").files[0];
  const payload = Object.fromEntries(form.entries());
  payload.attachmentName = file?.name || "";
  $("formNotice").textContent = "Submitting your ticket…";
  try {
    const response = await fetch("/api/tickets", { method: "POST", headers: { "content-type": "application/json" }, body: JSON.stringify(payload) });
    const data = await response.json();
    if (!response.ok) throw new Error(data.error || "Ticket submission failed.");
    $("formNotice").textContent = `Your ticket has been created. Reference: ${data.ticket.ticketNumber}. Category: ${data.ticket.category}. Please save this reference.`;
    event.currentTarget.reset();
    $("fileNote").textContent = "Image selection is recorded by filename in this starter release. Secure image storage and AI image analysis will be enabled in the next integration step.";
    $("diagnosisBox").textContent = "Your ticket has been submitted. Jane's initial guidance is included in the ticket for the support team.";
  } catch (error) { $("formNotice").textContent = error.message; }
});

function addMessage(text, who) {
  const el = document.createElement("div");
  el.className = `bubble ${who === "user" ? "user-message" : "jane-message"}`;
  el.textContent = text;
  $("chatMessages").appendChild(el);
  $("chatMessages").scrollTop = $("chatMessages").scrollHeight;
}
async function sendChat(text) {
  const message = text.trim();
  if (!message) return;
  addMessage(message, "user");
  $("chatInput").value = "";
  try {
    const response = await fetch("/api/diagnose", { method: "POST", headers: { "content-type": "application/json" }, body: JSON.stringify({ description: message }) });
    const data = await response.json();
    if (!response.ok) throw new Error(data.error || "I couldn't review that yet.");
    const d = data.diagnosis;
    addMessage(`${d.summary}\n\nSuggested next steps:\n${d.steps.map((s, i) => `${i + 1}. ${s}`).join("\n")}\n\nWould you like to submit a support ticket? You can use the ticket form on this page.`, "jane");
  } catch (error) { addMessage(error.message, "jane"); }
}
$("chatForm").addEventListener("submit", (event) => { event.preventDefault(); sendChat($("chatInput").value); });
$("chatMessages").addEventListener("click", (event) => {
  const button = event.target.closest("[data-prompt]");
  if (button) sendChat(button.dataset.prompt);
});
