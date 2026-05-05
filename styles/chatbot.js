// Chatbot DEMO - Garage Atlas (offline, règles simples)

const chatFab = document.getElementById("chatFab");
const chatbox = document.getElementById("chatbox");
const chatClose = document.getElementById("chatClose");

const chatMessages = document.getElementById("chatMessages");
const chatForm = document.getElementById("chatForm");
const chatText = document.getElementById("chatText");
const chips = document.querySelectorAll(".chip");

// Etat "mini flow" RDV
let rdvStep = 0;
const rdvData = { nom: "", tel: "", service: "", dispo: "" };

function openChat() {
  chatbox.classList.add("is-open");
  chatbox.setAttribute("aria-hidden", "false");
  if (chatMessages.children.length === 0) {
    botSay(
      "Bonjour 👋 Je suis l’assistant du Garage Atlas. Tape : horaires, services, inspection, pneus, freins, vidange, adresse, contact, rdv."
    );
  }
}

function closeChat() {
  chatbox.classList.remove("is-open");
  chatbox.setAttribute("aria-hidden", "true");
}

function addMessage(text, who = "bot") {
  const div = document.createElement("div");
  div.className = `msg ${who}`;
  div.textContent = text;
  chatMessages.appendChild(div);
  chatMessages.scrollTop = chatMessages.scrollHeight;
}

function botSay(text) { addMessage(text, "bot"); }
function userSay(text) { addMessage(text, "user"); }

function normalize(s) {
  return (s || "")
    .toLowerCase()
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    .trim();
}

function startRDV() {
  rdvStep = 1;
  rdvData.nom = "";
  rdvData.tel = "";
  rdvData.service = "";
  rdvData.dispo = "";
  botSay("Parfait ✅ Pour prendre RDV, quel est votre NOM complet ?");
}

function handleRDVFlow(message) {
  if (rdvStep === 1) {
    rdvData.nom = message;
    rdvStep = 2;
    botSay("Merci. Votre NUMÉRO de téléphone ?");
    return true;
  }
  if (rdvStep === 2) {
    rdvData.tel = message;
    rdvStep = 3;
    botSay("Quel service ? (vidange / freins / pneus / inspection / diagnostic / batterie)");
    return true;
  }
  if (rdvStep === 3) {
    rdvData.service = message;
    rdvStep = 4;
    botSay("Votre disponibilité ? (ex: mardi 10h / mercredi après-midi)");
    return true;
  }
  if (rdvStep === 4) {
    rdvData.dispo = message;
    rdvStep = 0;
    botSay(
      `✅ Demande reçue !\nNom: ${rdvData.nom}\nTél: ${rdvData.tel}\nService: ${rdvData.service}\nDispo: ${rdvData.dispo}\n\nUn conseiller vous rappelle dans la journée ouvrable.`
    );
    botSay("Autre chose ? Tapez : horaires, services, inspection, adresse, contact.");
    return true;
  }
  return false;
}

// Base FAQ - réponses simples
function reply(normalized) {
  // Déclenche RDV
  if (normalized.includes("rdv") || normalized.includes("rendez") || normalized.includes("rendez-vous")) {
    startRDV();
    return;
  }

  // Horaires
  if (normalized.includes("horaire") || normalized.includes("ouvert")) {
    botSay("⏱ Horaires : lundi à vendredi, 8h à 17h. Souhaitez-vous prendre RDV ?");
    return;
  }

  // Services
  if (normalized.includes("service") || normalized.includes("faites-vous")) {
    botSay("🔧 Services : vidange, freins, pneus, inspection, diagnostic, batterie. Dites-moi lequel vous intéresse.");
    return;
  }

  // Inspection
  if (normalized.includes("inspection") || normalized.includes("prix")) {
    botSay("🧾 Inspection générale : à partir de 69$ (selon le véhicule). Voulez-vous réserver ?");
    return;
  }

  // Freins
  if (normalized.includes("frein")) {
    botSay("🛑 Freins : oui (plaquettes/disques si nécessaire). Pour estimer : marque + modèle + année.");
    return;
  }

  // Pneus
  if (normalized.includes("pneu")) {
    botSay("🛞 Pneus : changement, équilibrage, rotation, réparation crevaison. Voulez-vous un RDV ?");
    return;
  }

  // Vidange
  if (normalized.includes("vidange") || normalized.includes("huile")) {
    botSay("🛢 Vidange : huile + filtre. Pour confirmer : marque + modèle + année + (régulière ou synthétique).");
    return;
  }

  // Adresse
  if (normalized.includes("adresse") || normalized.includes("ou") || normalized.includes("situe")) {
    botSay("📍 Adresse : 123 Rue Exemple, Montréal.");
    return;
  }

  // Assurance
  if (normalized.includes("assurance") || normalized.includes("assureur")) {
    botSay("🧾 Assurances : oui, selon le dossier. Dites-moi le type de réparation et si vous avez un numéro de réclamation.");
    return;
  }

  // Contact
  if (normalized.includes("contact") || normalized.includes("telephone") || normalized.includes("tel") || normalized.includes("numero")) {
    botSay("☎️ Contact : (514) 555-0123 • Email : contact@garageatlas.ca. Voulez-vous être rappelé ?");
    return;
  }

  // Fallback
  botSay("Je peux aider avec : horaires, services, inspection, pneus, freins, vidange, adresse, contact, rdv. Tapez un mot-clé 🙂");
}

// Events
chatFab?.addEventListener("click", openChat);
chatClose?.addEventListener("click", closeChat);

chips.forEach((chip) => {
  chip.addEventListener("click", () => {
    openChat();
    const q = chip.getAttribute("data-q") || "";
    userSay(q);
    reply(normalize(q));
  });
});

chatForm?.addEventListener("submit", (e) => {
  e.preventDefault();
  const text = chatText.value.trim();
  if (!text) return;

  userSay(text);
  chatText.value = "";

  // Si flow RDV en cours
  if (rdvStep > 0) {
    const handled = handleRDVFlow(text);
    if (handled) return;
  }

  reply(normalize(text));
});
