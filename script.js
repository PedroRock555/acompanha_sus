const registerScreen = document.getElementById("registerScreen");
const loginScreen = document.getElementById("loginScreen");
const homeScreen = document.getElementById("homeScreen");
const bookingScreen = document.getElementById("bookingScreen");
const confirmationScreen = document.getElementById("confirmationScreen");
const appointmentsScreen = document.getElementById("appointmentsScreen");
const teleScreen = document.getElementById("teleScreen");
const callScreen = document.getElementById("callScreen");
const examsScreen = document.getElementById("examsScreen");
const recipesScreen = document.getElementById("recipesScreen");
const vaccinesScreen = document.getElementById("vaccinesScreen");
const medicationsScreen = document.getElementById("medicationsScreen");
const professionalLoginScreen = document.getElementById("professionalLoginScreen");
const professionalHomeScreen = document.getElementById("professionalHomeScreen");
const profileScreen = document.getElementById("profileScreen");
const resetPasswordScreen = document.getElementById("resetPasswordScreen");
const professionalDetailScreen = document.getElementById("professionalDetailScreen");
const allScreens = [registerScreen, loginScreen, professionalLoginScreen, resetPasswordScreen, homeScreen, professionalHomeScreen, profileScreen, professionalDetailScreen, bookingScreen, confirmationScreen, appointmentsScreen, teleScreen, callScreen, examsScreen, recipesScreen, vaccinesScreen, medicationsScreen];
let screenHistory = [];
let currentAccount = null;
const toast = document.getElementById("toast");

function showToast(message) {
  toast.textContent = message;
  toast.classList.add("show");
  window.clearTimeout(showToast.timer);
  showToast.timer = window.setTimeout(() => toast.classList.remove("show"), 3000);
}

function showScreen(screenId, remember = true) {
  const current = allScreens.find(screen => screen.classList.contains("active"));
  if (remember && current && current.id !== screenId) screenHistory.push(current.id);
  allScreens.forEach(screen => {
    screen.classList.toggle("active", screen.id === screenId);
  });
  const menu = document.getElementById("sideMenu");
  if (menu) menu.classList.remove("open");
  if (screenId !== "teleScreen" && screenId !== "callScreen") stopMedia();
  if (screenId !== "callScreen") stopCallTimer();
}

document.querySelectorAll("[data-go]").forEach(button => {
  button.addEventListener("click", () => showScreen(button.dataset.go));
});
document.querySelectorAll("[data-back]").forEach(button => {
  button.addEventListener("click", () => {
    const previous = screenHistory.pop();
    showScreen(previous || (currentAccount?.type === "professional" ? "professionalHomeScreen" : "homeScreen"), false);
  });
});

// Cadastro demonstrativo: alterna entre paciente e profissional.
const professionalChoice = document.getElementById("professionalChoice");
const professionalRegisterFields = document.getElementById("professionalRegisterFields");
const patientRegisterFields = document.getElementById("patientRegisterFields");
const registerCpf = document.getElementById("registerCpf");
const professionalRegistry = document.getElementById("professionalRegistry");
const professionalType = document.getElementById("professionalType");
professionalChoice.addEventListener("change", () => {
  const isProfessional = professionalChoice.checked;
  professionalRegisterFields.hidden = !isProfessional;
  patientRegisterFields.hidden = isProfessional;
  registerCpf.required = !isProfessional;
  professionalRegistry.required = isProfessional;
  document.getElementById("professionalRegistryLabel").textContent = professionalType.value === "Médico" ? "CRM" : "CRO";
  professionalRegistry.placeholder = professionalType.value === "Médico" ? "Digite seu CRM" : "Digite seu CRO";
});
professionalType.addEventListener("change", () => {
  const label = professionalType.value === "Médico" ? "CRM" : "CRO";
  document.getElementById("professionalRegistryLabel").textContent = label;
  professionalRegistry.placeholder = `Digite seu ${label}`;
});
registerCpf.addEventListener("input", event => {
  let value = event.target.value.replace(/\D/g, "").slice(0, 11);
  value = value.replace(/(\d{3})(\d)/, "$1.$2").replace(/(\d{3})(\d)/, "$1.$2").replace(/(\d{3})(\d{1,2})$/, "$1-$2");
  event.target.value = value;
});

document.getElementById("registerForm").addEventListener("submit", event => {
  event.preventDefault();
  const name = document.getElementById("registerName").value.trim();
  const email = document.getElementById("registerEmail").value.trim().toLowerCase();
  const password = document.getElementById("registerPassword").value;
  if (professionalChoice.checked) {
    const account = { type:"professional", name, email, password, profession:professionalType.value, registry:professionalRegistry.value.trim() };
    localStorage.setItem("acompanhaSusDemoProfessional", JSON.stringify(account));
    document.getElementById("professionalLoginName").value = name;
    document.getElementById("professionalLoginEmail").value = email;
    document.getElementById("professionalLoginPassword").value = "";
    document.getElementById("professionalLoginRegistry").value = account.registry;
    showToast("Cadastro profissional demonstrativo realizado. Faça seu login.");
    showScreen("professionalLoginScreen");
  } else {
    const cpf = registerCpf.value;
    if (cpf.replace(/\D/g, "").length !== 11) { showToast("Digite um CPF com 11 números."); return; }
    const patient = { type:"patient", name, email, cpf, password };
    localStorage.setItem("acompanhaSusDemoPatient", JSON.stringify(patient));
    document.getElementById("loginEmail").value = email;
    document.getElementById("loginPassword").value = "";
    showToast("Cadastro demonstrativo realizado! Agora faça seu login.");
    showScreen("loginScreen");
  }
});

document.getElementById("loginForm").addEventListener("submit", event => {
  event.preventDefault();
  const email = document.getElementById("loginEmail").value.trim().toLowerCase();
  const password = document.getElementById("loginPassword").value;
  const savedPatient = localStorage.getItem("acompanhaSusDemoPatient");
  if (!savedPatient) { showToast("Nenhum cadastro encontrado. Cadastre-se primeiro."); showScreen("registerScreen"); return; }
  const patient = JSON.parse(savedPatient);
  if (email !== patient.email || password !== patient.password) { showToast("E-mail ou senha incorretos."); return; }
  currentAccount = patient;
  document.getElementById("patientName").textContent = patient.name.split(" ")[0];
  showScreen("homeScreen");
  showToast("Login realizado com sucesso!");
});

document.getElementById("professionalLoginForm").addEventListener("submit", event => {
  event.preventDefault();
  const saved = localStorage.getItem("acompanhaSusDemoProfessional");
  if (!saved) { showToast("Nenhum cadastro profissional encontrado. Cadastre-se primeiro."); showScreen("registerScreen"); professionalChoice.checked = true; professionalChoice.dispatchEvent(new Event("change")); return; }
  const professional = JSON.parse(saved);
  document.getElementById("professionalLoginRegistryLabel").textContent = professional.profession === "Médico" ? "CRM" : "CRO";
  document.getElementById("professionalLoginRegistry").placeholder = professional.profession === "Médico" ? "Digite seu CRM" : "Digite seu CRO";
  const name = document.getElementById("professionalLoginName").value.trim();
  const email = document.getElementById("professionalLoginEmail").value.trim().toLowerCase();
  const password = document.getElementById("professionalLoginPassword").value;
  const registry = document.getElementById("professionalLoginRegistry").value.trim();
  if (name.toLowerCase() !== professional.name.toLowerCase() || email !== professional.email || password !== professional.password || registry.toLowerCase() !== professional.registry.toLowerCase()) { showToast("Confira nome, e-mail, senha e CRM/CRO."); return; }
  currentAccount = professional;
  document.getElementById("professionalName").textContent = professional.name.split(" ")[0];
  showScreen("professionalHomeScreen");
  showToast("Acesso profissional realizado com sucesso!");
});

// ---------- Redefinição de senha ----------
// Passo 1: confirma e-mail + CPF (paciente) ou CRM/CRO (profissional) da conta salva.
// Passo 2: define e confirma a nova senha.
const ACCOUNT_KEYS = { patient: "acompanhaSusDemoPatient", professional: "acompanhaSusDemoProfessional" };
const resetVerifyForm = document.getElementById("resetVerifyForm");
const resetNewForm = document.getElementById("resetNewForm");
const resetEmail = document.getElementById("resetEmail");
const resetIdentifier = document.getElementById("resetIdentifier");
let resetKind = "patient";
let resetOrigin = "loginScreen";
let resetVerified = false;

function maskCpf(value) {
  const v = value.replace(/\D/g, "").slice(0, 11);
  return v.replace(/(\d{3})(\d)/, "$1.$2").replace(/(\d{3})(\d)/, "$1.$2").replace(/(\d{3})(\d{1,2})$/, "$1-$2");
}
resetIdentifier.addEventListener("input", () => {
  if (resetKind === "patient") resetIdentifier.value = maskCpf(resetIdentifier.value);
});

function setResetStep(step) {
  resetVerifyForm.hidden = step !== 1;
  resetNewForm.hidden = step !== 2;
  document.getElementById("resetBar2").classList.toggle("on", step === 2);
  document.getElementById("resetStepLabel").textContent = step === 1 ? "Passo 1 de 2 · Confirme seus dados" : "Passo 2 de 2 · Nova senha";
}

function openPasswordReset(kind, origin) {
  resetKind = kind;
  resetOrigin = origin;
  resetVerified = false;
  resetVerifyForm.reset();
  resetNewForm.reset();
  const isPro = kind === "professional";
  const saved = JSON.parse(localStorage.getItem(ACCOUNT_KEYS[kind]) || "null");
  const registryName = isPro && saved ? (saved.profession === "Médico" ? "CRM" : "CRO") : "CRM / CRO";
  document.getElementById("resetIdentifierLabel").textContent = isPro ? registryName : "CPF";
  document.getElementById("resetIdentifierHint").textContent = isPro ? registryName : "CPF";
  resetIdentifier.placeholder = isPro ? "Número de registro" : "000.000.000-00";
  resetIdentifier.inputMode = isPro ? "text" : "numeric";
  resetIdentifier.maxLength = isPro ? 30 : 14;
  setResetStep(1);
  showScreen("resetPasswordScreen");
}

resetVerifyForm.addEventListener("submit", event => {
  event.preventDefault();
  const saved = JSON.parse(localStorage.getItem(ACCOUNT_KEYS[resetKind]) || "null");
  if (!saved) {
    showToast("Nenhum cadastro encontrado neste navegador. Cadastre-se primeiro.");
    return;
  }
  const email = resetEmail.value.trim().toLowerCase();
  const typed = resetIdentifier.value.trim();
  if (!email || !typed) { showToast("Preencha e-mail e " + document.getElementById("resetIdentifierLabel").textContent + "."); return; }
  const emailOk = email === String(saved.email).toLowerCase();
  const idOk = resetKind === "patient"
    ? typed.replace(/\D/g, "") === String(saved.cpf || "").replace(/\D/g, "")
    : typed.toLowerCase() === String(saved.registry || "").toLowerCase();
  if (!emailOk || !idOk) { showToast("Os dados não conferem com o cadastro."); return; }
  resetVerified = true;
  setResetStep(2);
  document.getElementById("resetNewPassword").focus();
});

resetNewForm.addEventListener("submit", event => {
  event.preventDefault();
  if (!resetVerified) { setResetStep(1); return; }
  const password = document.getElementById("resetNewPassword").value;
  const confirm = document.getElementById("resetConfirmPassword").value;
  if (password.length < 6) { showToast("A nova senha precisa ter no mínimo 6 caracteres."); return; }
  if (password !== confirm) { showToast("As senhas não coincidem."); return; }
  const key = ACCOUNT_KEYS[resetKind];
  const saved = JSON.parse(localStorage.getItem(key) || "null");
  if (!saved) { showToast("Cadastro não encontrado."); return; }
  saved.password = password;
  localStorage.setItem(key, JSON.stringify(saved));
  if (currentAccount && currentAccount.type === resetKind && currentAccount.email === saved.email) currentAccount.password = password;
  resetVerified = false;
  resetNewForm.reset();
  resetVerifyForm.reset();
  const loggedIn = currentAccount && currentAccount.type === resetKind;
  if (loggedIn) {
    showScreen(resetKind === "professional" ? "professionalHomeScreen" : "homeScreen", false);
  } else if (resetKind === "professional") {
    document.getElementById("professionalLoginEmail").value = saved.email;
    document.getElementById("professionalLoginPassword").value = "";
    showScreen("professionalLoginScreen", false);
  } else {
    document.getElementById("loginEmail").value = saved.email;
    document.getElementById("loginPassword").value = "";
    showScreen("loginScreen", false);
  }
  showToast("Senha redefinida com sucesso!");
});

document.getElementById("resetBackButton").addEventListener("click", () => {
  if (!resetNewForm.hidden) { resetVerified = false; setResetStep(1); return; }
  showScreen(resetOrigin, false);
});

// Entradas: "Esqueceu a senha?" (paciente e profissional) e "Alterar senha" (menu / área profissional).
document.getElementById("forgotPassword").addEventListener("click", () => openPasswordReset("patient", "loginScreen"));
document.getElementById("professionalForgotPassword").addEventListener("click", () => openPasswordReset("professional", "professionalLoginScreen"));
document.getElementById("professionalChangePassword").addEventListener("click", () => openPasswordReset("professional", "professionalHomeScreen"));

// Contas que entraram pelo Google (provider: "google") não usam senha.
function openChangePasswordFromMenu() {
  if (currentAccount && currentAccount.provider === "google") {
    document.getElementById("sideMenu").classList.remove("open");
    showToast("Você entrou com o Google, então sua conta não usa senha.");
    return;
  }
  openPasswordReset("patient", "homeScreen");
}

document.getElementById("menuButton").addEventListener("click", () => {
  document.getElementById("sideMenu").classList.toggle("open");
});

function openProfile() {
  const account = currentAccount || JSON.parse(localStorage.getItem("acompanhaSusDemoPatient") || "null");
  if (!account) { showToast("Entre na sua conta para visualizar o perfil."); return; }
  const fields = account.type === "professional"
    ? [["Nome completo",account.name],["E-mail",account.email],["Profissão",account.profession], [account.profession === "Médico" ? "CRM" : "CRO",account.registry]]
    : [["Nome completo",account.name],["E-mail",account.email],["CPF",account.cpf]];
  document.getElementById("profileDetails").innerHTML = fields.map(([label,value]) => `<div class="profile-field"><small>${escapeHtml(label)}</small><strong>${escapeHtml(value || "Não informado")}</strong></div>`).join("");
  showScreen("profileScreen");
}
document.getElementById("profileButton").addEventListener("click", openProfile);
document.getElementById("professionalProfileButton").addEventListener("click", openProfile);
document.getElementById("professionalLogout").addEventListener("click", () => { currentAccount = null; showScreen("professionalLoginScreen"); showToast("Você saiu da área profissional."); });

function handleService(service) {
  if (service === "Consultas") {
    setBookingMode("presencial");
    showScreen("bookingScreen");
    return;
  }
  if (service === "Teleconsulta") {
    openTele();
    return;
  }
  if (service === "Meus exames") {
    openExams();
    return;
  }
  if (service === "Receitas médicas") { openRecipes(); return; }
  if (service === "Minhas vacinas") { openVaccines(); return; }
  if (service === "Medicamentos") { openMedications(); return; }
  showToast(`${service}: esta funcionalidade será desenvolvida em uma próxima etapa.`);
}

// Seleção de data e horário para a demonstração do agendamento.
let selectedDate = "23 de setembro";
let selectedTime = "11:00";
let editingAppointmentId = null;
let bookingMode = "presencial";

const bookingInfo = {
  presencial: { doctor: "Dr. Fulano", specialty: "Cardiologista", unit: "Unidade Básica de Saúde", title: "Agende sua consulta", confirmTitle: "Consulta agendada" },
  tele: { doctor: "Dra. Beltrana", specialty: "Clínica geral", unit: "Atendimento por vídeo", title: "Agende sua teleconsulta", confirmTitle: "Teleconsulta agendada" }
};

function setBookingMode(mode) {
  bookingMode = mode;
  const info = bookingInfo[mode];
  document.getElementById("bookingTitle").textContent = info.title;
  document.getElementById("bookingDoctor").textContent = info.doctor;
  document.getElementById("bookingSpecialty").textContent = info.specialty;
  document.getElementById("bookingUnit").textContent = info.unit;
}

const dateList = document.getElementById("dateList");
const timeGrid = document.getElementById("timeGrid");

dateList.addEventListener("click", event => {
  const button = event.target.closest("[data-date]");
  if (!button) return;

  selectedDate = button.dataset.date;
  dateList.querySelectorAll(".date-option").forEach(option => {
    option.classList.toggle("selected", option === button);
  });
});

timeGrid.addEventListener("click", event => {
  const button = event.target.closest("[data-time]");
  if (!button) return;

  selectedTime = button.dataset.time;
  timeGrid.querySelectorAll(".time-option").forEach(option => {
    option.classList.toggle("selected", option === button);
  });
});

function getAppointments() {
  return JSON.parse(localStorage.getItem("acompanhaSusDemoAppointments") || "[]");
}

function saveAppointments(appointments) {
  localStorage.setItem("acompanhaSusDemoAppointments", JSON.stringify(appointments));
}

function updateSelectedOptions() {
  dateList.querySelectorAll(".date-option").forEach(option => {
    option.classList.toggle("selected", option.dataset.date === selectedDate);
  });
  timeGrid.querySelectorAll(".time-option").forEach(option => {
    option.classList.toggle("selected", option.dataset.time === selectedTime);
  });
}

document.getElementById("bookAppointmentButton").addEventListener("click", () => {
  const appointments = getAppointments();
  let appointment;

  if (editingAppointmentId !== null) {
    appointment = appointments.find(item => item.id === editingAppointmentId);
    if (appointment) {
      appointment.date = selectedDate;
      appointment.time = selectedTime;
    }
    editingAppointmentId = null;
  } else {
    const info = bookingInfo[bookingMode];
    appointment = {
      id: Date.now(),
      type: bookingMode,
      doctor: info.doctor,
      specialty: info.specialty,
      date: selectedDate,
      time: selectedTime,
      unit: info.unit,
      status: "upcoming"
    };
    appointments.push(appointment);
  }

  saveAppointments(appointments);
  document.getElementById("confirmedDate").textContent = appointment.date;
  document.getElementById("confirmedTime").textContent = `às ${appointment.time}`;
  const isTele = appointment.type === "tele";
  document.getElementById("confirmTitle").textContent = isTele ? "Teleconsulta agendada" : "Consulta agendada";
  document.getElementById("confirmDoctor").textContent = appointment.doctor;
  document.getElementById("confirmDetail").textContent = `${appointment.specialty} · ${appointment.unit}`;
  showScreen("confirmationScreen");
});

document.getElementById("viewAppointmentsButton").addEventListener("click", () => {
  renderAppointments("upcoming");
  showScreen("appointmentsScreen");
});

document.getElementById("newAppointmentButton").addEventListener("click", () => {
  setBookingMode("presencial");
  showScreen("bookingScreen");
});

function renderAppointments(tab = "upcoming") {
  const list = document.getElementById("appointmentList");
  const appointments = getAppointments();
  const filtered = appointments.filter(item => item.status === tab);

  document.querySelectorAll(".appointment-tab").forEach(button => {
    const isActive = button.dataset.tab === tab;
    button.classList.toggle("active", isActive);
    button.setAttribute("aria-selected", String(isActive));
  });

  if (filtered.length === 0) {
    list.innerHTML = `<div class="empty-state">${tab === "upcoming" ? "Você ainda não possui consultas agendadas." : "Você ainda não possui consultas anteriores."}</div>`;
    return;
  }

  list.innerHTML = filtered.map(item => `
    <article class="appointment-card">
      <div class="appointment-card-top">
        <div>
          <h2>${item.type === "tele" ? "Teleconsulta" : "Consulta"} com ${item.doctor}</h2>
          <p>${item.specialty}</p>
        </div>
        <span class="appointment-status">${tab === "upcoming" ? "Agendada" : "Realizada"}</span>
      </div>
      <div class="appointment-details">
        <span>▣ ${item.date}</span>
        <span>◷ ${item.time}</span>
        <span>⌂ ${item.unit}</span>
      </div>
      <div class="appointment-actions">
        ${tab === "upcoming" ? `${item.type === "tele" ? `<button class="small-action" type="button" data-join="${item.id}">Entrar na sala</button>` : ""}<button class="small-action ${item.type === "tele" ? "outline" : ""}" type="button" data-reschedule="${item.id}">Remarcar</button><button class="small-action outline" type="button" data-cancel="${item.id}">Cancelar</button>` : ""}
      </div>
    </article>
  `).join("");
}

document.querySelectorAll(".appointment-tab").forEach(button => {
  button.addEventListener("click", () => renderAppointments(button.dataset.tab));
});

document.getElementById("appointmentList").addEventListener("click", event => {
  const rescheduleButton = event.target.closest("[data-reschedule]");
  const cancelButton = event.target.closest("[data-cancel]");
  const joinButton = event.target.closest("[data-join]");
  const appointments = getAppointments();

  if (joinButton) {
    const appointment = appointments.find(item => item.id === Number(joinButton.dataset.join));
    if (appointment) openCall(appointment);
    return;
  }

  if (rescheduleButton) {
    const appointment = appointments.find(item => item.id === Number(rescheduleButton.dataset.reschedule));
    if (appointment) {
      editingAppointmentId = appointment.id;
      setBookingMode(appointment.type === "tele" ? "tele" : "presencial");
      selectedDate = appointment.date;
      selectedTime = appointment.time;
      updateSelectedOptions();
      showScreen("bookingScreen");
      showToast("Escolha uma nova data e um novo horário para remarcar.");
    }
  }

  if (cancelButton) {
    const updated = appointments.filter(item => item.id !== Number(cancelButton.dataset.cancel));
    saveAppointments(updated);
    renderAppointments("upcoming");
    showToast("Consulta removida da demonstração.");
  }
});

document.querySelectorAll("[data-service]").forEach(button => {
  button.addEventListener("click", () => handleService(button.dataset.service));
});

document.querySelectorAll("[data-home-action]").forEach(button => {
  button.addEventListener("click", () => {
    const action = button.dataset.homeAction;
    if (action === "logout") {
      showScreen("loginScreen");
      showToast("Você saiu da demonstração.");
    } else if (action === "password") {
      openChangePasswordFromMenu();
    } else if (action === "home") {
      showScreen("homeScreen");
    } else if (action === "tele") {
      openTele();
    } else if (action === "appointments") {
      renderAppointments("upcoming");
      showScreen("appointmentsScreen");
    } else if (action === "exams") { openExams();
    } else if (action === "recipes") { openRecipes();
    } else if (action === "vaccines") { openVaccines();
    } else if (action === "medications") { openMedications();
    }
  });
});

document.getElementById("homeSearch").addEventListener("input", event => {
  const query = event.target.value.trim().toLocaleLowerCase("pt-BR");
  document.querySelectorAll(".service-card").forEach(card => {
    card.hidden = !card.textContent.toLocaleLowerCase("pt-BR").includes(query);
  });
});


document.getElementById("bookingProfileButton").addEventListener("click", openProfile);

document.getElementById("appointmentsProfileButton").addEventListener("click", openProfile);


/* ============================================================
   MÍDIA (câmera e microfone) — usada no teste e na sala
   ============================================================ */
let mediaStream = null;
let audioContext = null;
let meterFrame = null;

function stopMedia() {
  if (mediaStream) {
    mediaStream.getTracks().forEach(track => track.stop());
    mediaStream = null;
  }
  if (meterFrame) cancelAnimationFrame(meterFrame);
  meterFrame = null;
  if (audioContext) {
    audioContext.close().catch(() => {});
    audioContext = null;
  }
  ["testVideo", "callVideo"].forEach(id => { document.getElementById(id).srcObject = null; });
  document.getElementById("micLevel").style.width = "0";
  document.getElementById("previewPlaceholder").parentElement.classList.remove("on");
}

// Tenta câmera e microfone separadamente para saber o que funcionou.
async function startMedia(videoEl) {
  stopMedia();
  const result = { camera: false, mic: false, stream: new MediaStream() };
  if (!navigator.mediaDevices || !navigator.mediaDevices.getUserMedia) return result;

  try {
    const video = await navigator.mediaDevices.getUserMedia({ video: true });
    video.getTracks().forEach(track => result.stream.addTrack(track));
    result.camera = true;
  } catch (error) { /* permissão negada ou sem câmera */ }

  try {
    const audio = await navigator.mediaDevices.getUserMedia({ audio: true });
    audio.getTracks().forEach(track => result.stream.addTrack(track));
    result.mic = true;
  } catch (error) { /* permissão negada ou sem microfone */ }

  mediaStream = result.stream;
  if (videoEl) videoEl.srcObject = result.stream;
  return result;
}

function watchMicLevel(stream, meterEl) {
  const AudioCtx = window.AudioContext || window.webkitAudioContext;
  if (!AudioCtx || stream.getAudioTracks().length === 0) return;
  audioContext = new AudioCtx();
  const analyser = audioContext.createAnalyser();
  analyser.fftSize = 256;
  audioContext.createMediaStreamSource(stream).connect(analyser);
  const data = new Uint8Array(analyser.frequencyBinCount);
  const tick = () => {
    analyser.getByteTimeDomainData(data);
    let peak = 0;
    data.forEach(v => { peak = Math.max(peak, Math.abs(v - 128)); });
    meterEl.style.width = `${Math.min(100, peak * 2.4)}%`;
    meterFrame = requestAnimationFrame(tick);
  };
  tick();
}

function setCheck(id, ok, text) {
  const item = document.getElementById(id);
  item.classList.toggle("ok", ok);
  item.classList.toggle("fail", !ok);
  item.querySelector("small").textContent = text;
}

function resetChecks() {
  [["checkCamera", "Câmera"], ["checkMic", "Microfone"], ["checkNet", "Conexão"]].forEach(([id]) => {
    const item = document.getElementById(id);
    item.classList.remove("ok", "fail");
    item.querySelector("small").textContent = "Aguardando teste";
  });
}

/* ============================================================
   TELECONSULTA
   ============================================================ */
const pastTeleconsultations = [
  { doctor: "Dra. Beltrana", specialty: "Clínica geral", date: "14 de agosto", time: "10:30", unit: "Atendimento por vídeo" },
  { doctor: "Dr. Ciclano", specialty: "Dermatologista", date: "02 de junho", time: "16:00", unit: "Atendimento por vídeo" }
];

function getTeleAppointments() {
  return getAppointments().filter(item => item.type === "tele" && item.status === "upcoming");
}

function renderTele() {
  const next = getTeleAppointments()[0];
  const box = document.getElementById("teleNext");

  if (next) {
    box.innerHTML = `
      <div class="tele-hero">
        <div class="tele-hero-top">
          <div class="doctor-avatar" aria-hidden="true">▣</div>
          <div>
            <p class="eyebrow">SUA PRÓXIMA TELECONSULTA</p>
            <h2>${next.doctor}</h2>
            <p>${next.specialty}</p>
          </div>
          <span class="live-chip">Sala abre 10 min antes</span>
        </div>
        <div class="tele-when"><span>▣ ${next.date}</span><span>◷ ${next.time}</span></div>
        <button class="primary-button" type="button" data-join-tele="${next.id}">Entrar na sala de espera</button>
      </div>`;
  } else {
    box.innerHTML = `
      <div class="tele-hero">
        <p class="eyebrow">NENHUMA TELECONSULTA MARCADA</p>
        <p class="empty-note">Agende um horário para conversar com um profissional por vídeo. Você receberá o acesso à sala de espera aqui mesmo.</p>
        <button class="primary-button" type="button" data-new-tele>Agendar teleconsulta</button>
      </div>`;
  }

  document.getElementById("teleHistory").innerHTML = pastTeleconsultations.map(item => `
    <article class="appointment-card">
      <div class="appointment-card-top">
        <div><h2>Teleconsulta com ${item.doctor}</h2><p>${item.specialty}</p></div>
        <span class="appointment-status">Realizada</span>
      </div>
      <div class="appointment-details"><span>▣ ${item.date}</span><span>◷ ${item.time}</span></div>
    </article>`).join("");
}

function openTele() {
  renderTele();
  resetChecks();
  showScreen("teleScreen");
}

function startTeleBooking() {
  setBookingMode("tele");
  showScreen("bookingScreen");
}

document.getElementById("newTeleButton").addEventListener("click", startTeleBooking);

document.getElementById("teleNext").addEventListener("click", event => {
  if (event.target.closest("[data-new-tele]")) {
    startTeleBooking();
    return;
  }
  const join = event.target.closest("[data-join-tele]");
  if (join) {
    const appointment = getAppointments().find(item => item.id === Number(join.dataset.joinTele));
    if (appointment) openCall(appointment);
  }
});

document.getElementById("testDevicesButton").addEventListener("click", async event => {
  const button = event.currentTarget;
  button.disabled = true;
  button.textContent = "Testando...";

  const result = await startMedia(document.getElementById("testVideo"));
  document.getElementById("testVideo").parentElement.classList.toggle("on", result.camera);
  setCheck("checkCamera", result.camera, result.camera ? "Funcionando" : "Não encontrada ou permissão negada");
  setCheck("checkMic", result.mic, result.mic ? "Funcionando · fale algo para ver o nível" : "Não encontrado ou permissão negada");
  if (result.mic) watchMicLevel(result.stream, document.getElementById("micLevel"));

  const connection = navigator.connection;
  const online = navigator.onLine;
  const slow = connection && ["slow-2g", "2g"].includes(connection.effectiveType);
  setCheck("checkNet", online && !slow, !online ? "Sem conexão com a internet" : slow ? "Conexão lenta — prefira uma rede Wi-Fi" : "Conectado");

  button.disabled = false;
  button.textContent = "Testar novamente";
});

/* ---------- Sala de consulta (simulada) ---------- */
let callTimerId = null;
let callSeconds = 0;
let callConnectTimeout = null;

function stopCallTimer() {
  window.clearInterval(callTimerId);
  window.clearTimeout(callConnectTimeout);
  callTimerId = null;
  callConnectTimeout = null;
}

function setToggle(button, off) {
  button.setAttribute("aria-pressed", String(off));
}

function applyTrackState() {
  const micOff = document.getElementById("waitMicBtn").getAttribute("aria-pressed") === "true";
  const camOff = document.getElementById("waitCamBtn").getAttribute("aria-pressed") === "true";
  if (mediaStream) {
    mediaStream.getAudioTracks().forEach(track => { track.enabled = !micOff; });
    mediaStream.getVideoTracks().forEach(track => { track.enabled = !camOff; });
  }
  document.querySelector(".self-view").classList.toggle("no-cam", camOff || !(mediaStream && mediaStream.getVideoTracks().length));
}

function toggleDevice(kind) {
  const ids = kind === "mic" ? ["waitMicBtn", "liveMicBtn"] : ["waitCamBtn", "liveCamBtn"];
  const off = document.getElementById(ids[0]).getAttribute("aria-pressed") !== "true";
  ids.forEach(id => setToggle(document.getElementById(id), off));
  applyTrackState();
}

["waitMicBtn", "liveMicBtn"].forEach(id => document.getElementById(id).addEventListener("click", () => toggleDevice("mic")));
["waitCamBtn", "liveCamBtn"].forEach(id => document.getElementById(id).addEventListener("click", () => toggleDevice("cam")));

async function openCall(appointment) {
  stopCallTimer();
  callScreen.classList.remove("live");
  document.getElementById("callTimer").hidden = true;
  ["waitMicBtn", "liveMicBtn", "waitCamBtn", "liveCamBtn"].forEach(id => setToggle(document.getElementById(id), false));

  document.getElementById("remoteName").textContent = appointment.doctor;
  document.getElementById("remoteAvatar").textContent = appointment.doctor.replace(/^(Dra|Dr)\.?\s*/, "").charAt(0).toUpperCase();
  document.getElementById("remoteStatus").textContent = "Aguardando você entrar";
  document.getElementById("waitingInfo").textContent = `Consulta às ${appointment.time}, ${appointment.date}. Confira sua imagem e seu som e entre quando estiver pronto.`;

  showScreen("callScreen");
  const result = await startMedia(document.getElementById("callVideo"));
  document.getElementById("selfLabel").textContent = result.camera ? "Você" : "Câmera indisponível";
  applyTrackState();
  if (!result.camera || !result.mic) {
    showToast("Não foi possível acessar a câmera ou o microfone. Verifique as permissões do navegador.");
  }
}

document.getElementById("joinCallButton").addEventListener("click", () => {
  callScreen.classList.add("live");
  const status = document.getElementById("remoteStatus");
  status.textContent = "Conectando...";
  document.getElementById("callTimer").hidden = false;
  document.getElementById("callTimer").textContent = "00:00";
  callSeconds = 0;

  callConnectTimeout = window.setTimeout(() => {
    status.textContent = "Em consulta";
    callTimerId = window.setInterval(() => {
      callSeconds += 1;
      const m = String(Math.floor(callSeconds / 60)).padStart(2, "0");
      const sec = String(callSeconds % 60).padStart(2, "0");
      document.getElementById("callTimer").textContent = `${m}:${sec}`;
    }, 1000);
  }, 2200);
});

document.getElementById("leaveWaitingButton").addEventListener("click", () => leaveCallScreen());

function leaveCallScreen() {
  if (currentAccount?.type === "professional") openProDetail("tele"); else openTele();
}
document.getElementById("endCallButton").addEventListener("click", () => {
  leaveCallScreen();
  showToast("Teleconsulta encerrada. Obrigado!");
});

/* ============================================================
   MEUS EXAMES
   ============================================================ */
let exams = [
  { id: 1, status: "scheduled", name: "Hemograma completo", type: "Laboratório", date: "03 de dezembro", time: "07:30", place: "Laboratório Municipal",
    prep: ["Jejum de 8 a 12 horas (pode beber água)", "Leve um documento com foto e o pedido médico", "Chegue 15 minutos antes do horário"] },
  { id: 2, status: "scheduled", name: "Eletrocardiograma", type: "Cardiologia", date: "05 de dezembro", time: "14:00", place: "Unidade Básica de Saúde",
    prep: ["Use roupas confortáveis, de fácil abertura", "Evite cremes ou óleos no corpo no dia", "Leve a lista dos medicamentos que usa"] },
  { id: 3, status: "scheduled", name: "Ultrassonografia abdominal", type: "Imagem", date: "10 de dezembro", time: "09:00", place: "Centro de Diagnóstico",
    prep: ["Jejum conforme orientação da unidade", "Pode ser pedido para chegar com a bexiga cheia", "Confirme o preparo com a unidade antes do exame"] },
  { id: 4, status: "done", name: "Glicemia em jejum", type: "Laboratório", date: "12 de novembro", time: "07:40", place: "Laboratório Municipal", result: "normal",
    rows: [["Glicose", "92 mg/dL", "ok", "Referência: 70 a 99 mg/dL"]] },
  { id: 5, status: "done", name: "Colesterol total e frações", type: "Laboratório", date: "12 de novembro", time: "07:40", place: "Laboratório Municipal", result: "attention",
    rows: [["Colesterol total", "214 mg/dL", "alert", "Referência: abaixo de 190 mg/dL"], ["HDL", "52 mg/dL", "ok", "Referência: acima de 40 mg/dL"], ["LDL", "138 mg/dL", "alert", "Referência: abaixo de 130 mg/dL"], ["Triglicerídeos", "120 mg/dL", "ok", "Referência: abaixo de 150 mg/dL"]] },
  { id: 6, status: "done", name: "Raio-X de tórax", type: "Imagem", date: "28 de outubro", time: "11:15", place: "Centro de Diagnóstico", result: "report",
    report: "Campos pulmonares sem alterações focais. Silhueta cardíaca de dimensões habituais. Sem derrame pleural." },
  { id: 7, status: "done", name: "Urina tipo I", type: "Laboratório", date: "28 de outubro", time: "07:50", place: "Laboratório Municipal", result: "normal",
    rows: [["Aspecto", "Límpido", "ok", "Referência: límpido"], ["Densidade", "1.020", "ok", "Referência: 1.005 a 1.030"], ["Proteínas", "Ausentes", "ok", "Referência: ausentes"]] }
];
let examTab = "scheduled";

const resultLabels = { normal: "Dentro do esperado", attention: "Atenção: converse com seu médico", report: "Laudo disponível" };

function renderExams(tab = examTab) {
  examTab = tab;
  const scheduled = exams.filter(item => item.status === "scheduled");
  const done = exams.filter(item => item.status === "done");
  const attention = done.filter(item => item.result === "attention").length;

  document.getElementById("examSummary").innerHTML = `
    <div class="exam-stat"><strong>${scheduled.length}</strong><small>agendados</small></div>
    <div class="exam-stat"><strong>${done.length}</strong><small>realizados</small></div>
    <div class="exam-stat"><strong>${attention}</strong><small>para revisar</small></div>`;

  document.querySelectorAll(".exam-tab").forEach(button => {
    const isActive = button.dataset.examTab === tab;
    button.classList.toggle("active", isActive);
    button.setAttribute("aria-selected", String(isActive));
  });

  const list = document.getElementById("examList");
  const items = tab === "scheduled" ? scheduled : done;

  if (items.length === 0) {
    list.innerHTML = `<div class="empty-state">${tab === "scheduled" ? "Você não possui exames agendados." : "Você ainda não possui exames realizados."}</div>`;
    return;
  }

  list.innerHTML = items.map(item => tab === "scheduled" ? `
    <article class="exam-card is-scheduled">
      <div class="appointment-card-top">
        <div><h2>${item.name}</h2><p>${item.type}</p></div>
        <span class="chip">Agendado</span>
      </div>
      <div class="appointment-details"><span>▣ ${item.date}</span><span>◷ ${item.time}</span><span>⌂ ${item.place}</span></div>
      <details class="prep"><summary>Como se preparar</summary><ul>${item.prep.map(p => `<li>${p}</li>`).join("")}</ul></details>
      <div class="appointment-actions"><button class="small-action outline" type="button" data-exam-cancel="${item.id}">Cancelar exame</button></div>
    </article>` : `
    <article class="exam-card">
      <div class="appointment-card-top">
        <div><h2>${item.name}</h2><p>${item.type}</p></div>
        <span class="chip ${item.result}">${resultLabels[item.result]}</span>
      </div>
      <div class="appointment-details"><span>▣ ${item.date}</span><span>⌂ ${item.place}</span></div>
      <div class="appointment-actions"><button class="small-action" type="button" data-exam-result="${item.id}">Ver resultado</button></div>
    </article>`).join("");
}

function openExams() {
  renderExams("scheduled");
  showScreen("examsScreen");
}

document.querySelectorAll(".exam-tab").forEach(button => {
  button.addEventListener("click", () => renderExams(button.dataset.examTab));
});

const examModal = document.getElementById("examModal");

function closeExamModal() { examModal.hidden = true; }

document.getElementById("examList").addEventListener("click", event => {
  const cancel = event.target.closest("[data-exam-cancel]");
  const view = event.target.closest("[data-exam-result]");

  if (cancel) {
    exams = exams.filter(item => item.id !== Number(cancel.dataset.examCancel));
    renderExams();
    showToast("Exame removido da demonstração.");
  }

  if (view) {
    const exam = exams.find(item => item.id === Number(view.dataset.examResult));
    if (!exam) return;
    document.getElementById("modalDownload").hidden = false;
    document.getElementById("modalTitle").textContent = exam.name;
    document.getElementById("modalMeta").textContent = `${exam.date} · ${exam.place}`;
    document.getElementById("modalBody").innerHTML = exam.rows
      ? exam.rows.map(([label, value, state, ref]) => `<div class="result-row"><span>${label}</span><b class="${state}">${value}</b><small>${ref}</small></div>`).join("")
      : `<p class="report-text">${exam.report}</p>`;
    examModal.hidden = false;
  }
});

document.getElementById("modalClose").addEventListener("click", closeExamModal);
examModal.addEventListener("click", event => { if (event.target === examModal) closeExamModal(); });
document.addEventListener("keydown", event => { if (event.key === "Escape") closeExamModal(); });
document.getElementById("modalDownload").addEventListener("click", () => {
  showToast("O download do PDF será implementado em uma próxima etapa.");
});

/* ============================================================
   RECEITAS, VACINAS E MEDICAMENTOS — DADOS LOCAIS DE DEMONSTRAÇÃO
   ============================================================ */
const demoRecipes = [
  { id: 1, title: "Prescrição de uso contínuo", doctor: "Dra. Ana Martins", specialty: "Clínica geral", date: "18 de novembro de 2026", validity: "Até 18 de maio de 2027", status: "Válida", items: ["Medicamento A — conforme orientação médica", "Medicamento B — conforme orientação médica"] },
  { id: 2, title: "Prescrição simples", doctor: "Dr. Paulo Costa", specialty: "Clínica geral", date: "02 de outubro de 2026", validity: "Validade a confirmar na unidade", status: "Emitida", items: ["Medicamento de exemplo — consultar orientação na receita original"] },
  { id: 3, title: "Receita anterior", doctor: "Dra. Ana Martins", specialty: "Clínica geral", date: "12 de agosto de 2026", validity: "Prazo encerrado", status: "Expirada", items: ["Prescrição demonstrativa arquivada"] }
];
function openRecipes() {
  document.getElementById("recipeList").innerHTML = demoRecipes.map(r => `
    <article class="record-card">
      <div class="record-card-top"><div class="record-symbol">▤</div><span class="chip ${r.status === "Válida" ? "normal" : r.status === "Expirada" ? "attention" : "report"}">${r.status}</span></div>
      <h3>${r.title}</h3><p class="record-subtitle">${r.doctor} · ${r.specialty}</p>
      <div class="record-meta"><span>Emissão: ${r.date}</span><span>${r.validity}</span></div>
      <button class="small-action" type="button" data-recipe="${r.id}">Ver prescrição</button>
    </article>`).join("");
  showScreen("recipesScreen");
}
document.getElementById("recipeList").addEventListener("click", event => {
  const btn = event.target.closest("[data-recipe]"); if (!btn) return;
  const recipe = demoRecipes.find(r => r.id === Number(btn.dataset.recipe)); if (!recipe) return;
  document.getElementById("modalTitle").textContent = recipe.title;
  document.getElementById("modalMeta").textContent = `${recipe.date} · ${recipe.doctor} · ${recipe.status}`;
  document.getElementById("modalBody").innerHTML = `<p class="report-text"><strong>Itens prescritos (exemplo):</strong></p><ul class="recipe-items">${recipe.items.map(item => `<li>${escapeHtml(item)}</li>`).join("")}</ul><p class="report-text">${escapeHtml(recipe.validity)}. Este conteúdo é fictício e não substitui uma prescrição oficial.</p>`;
  document.getElementById("modalDownload").hidden = true;
  examModal.hidden = false;
});

const demoVaccines = [
  { id: 1, name: "Influenza (gripe)", dose: "Dose anual", date: "15 de abril de 2026", place: "UBS — Unidade de demonstração", status: "done" },
  { id: 2, name: "COVID-19", dose: "Reforço", date: "20 de maio de 2026", place: "UBS — Unidade de demonstração", status: "done" },
  { id: 3, name: "Hepatite B", dose: "3ª dose", date: "A confirmar", place: "Consulte sua unidade de saúde", status: "pending" },
  { id: 4, name: "Dupla adulto (dT)", dose: "Reforço", date: "A verificar na caderneta", place: "Consulte sua unidade de saúde", status: "pending" }
];
function renderVaccines(tab = "all") {
  const done = demoVaccines.filter(v => v.status === "done").length;
  const pending = demoVaccines.length - done;
  document.getElementById("vaccineOverview").innerHTML = `<div class="exam-stat"><strong>${done}</strong><small>doses registradas</small></div><div class="exam-stat"><strong>${pending}</strong><small>para conferir</small></div>`;
  document.querySelectorAll(".vaccine-tab").forEach(b => { const active = b.dataset.vaccineTab === tab; b.classList.toggle("active", active); b.setAttribute("aria-selected", String(active)); });
  const items = demoVaccines.filter(v => tab === "all" || v.status === tab);
  document.getElementById("vaccineList").innerHTML = items.length ? items.map(v => `
    <article class="record-card vaccine-record"><div class="record-card-top"><div class="record-symbol">✳</div><span class="chip ${v.status === "done" ? "normal" : "attention"}">${v.status === "done" ? "Aplicada" : "A conferir"}</span></div>
    <h3>${v.name}</h3><p class="record-subtitle">${v.dose}</p><div class="record-meta"><span>${v.status === "done" ? "Aplicação" : "Situação"}: ${v.date}</span><span>${v.place}</span></div></article>`).join("") : `<div class="empty-state">Nenhum registro nesta categoria.</div>`;
}
function openVaccines() { renderVaccines("all"); showScreen("vaccinesScreen"); }
document.querySelectorAll(".vaccine-tab").forEach(b => b.addEventListener("click", () => renderVaccines(b.dataset.vaccineTab)));

const defaultMedications = [
  { id: 101, name: "Medicamento de exemplo A", dose: "1 comprimido", frequency: "1 vez ao dia", notes: "Após uma refeição", taken: false },
  { id: 102, name: "Medicamento de exemplo B", dose: "Conforme prescrição", frequency: "2 vezes ao dia", notes: "Seguir orientação do profissional", taken: true }
];
function getMedications() { try { return JSON.parse(localStorage.getItem("acompanhaSusDemoMedications") || "null") || defaultMedications; } catch { return defaultMedications; } }
function saveMedications(items) { localStorage.setItem("acompanhaSusDemoMedications", JSON.stringify(items)); }
function renderMedications() {
  const items = getMedications(); const taken = items.filter(m => m.taken).length;
  document.getElementById("medicationSummary").innerHTML = `<div class="exam-stat"><strong>${items.length}</strong><small>na sua lista</small></div><div class="exam-stat"><strong>${taken}</strong><small>marcados como tomados hoje</small></div>`;
  document.getElementById("medicationList").innerHTML = items.length ? items.map(m => `
    <article class="record-card medication-record ${m.taken ? "is-taken" : ""}"><div class="record-card-top"><div class="record-symbol">＋</div><span class="chip ${m.taken ? "normal" : "report"}">${m.taken ? "Tomado hoje" : "Pendente"}</span></div>
    <h3>${escapeHtml(m.name)}</h3><p class="record-subtitle">${escapeHtml(m.dose)} · ${escapeHtml(m.frequency)}</p>${m.notes ? `<div class="record-meta"><span>${escapeHtml(m.notes)}</span></div>` : ""}
    <div class="medication-actions"><button class="small-action ${m.taken ? "outline" : ""}" type="button" data-med-taken="${m.id}">${m.taken ? "Desmarcar" : "Marcar como tomado"}</button><button class="small-action outline" type="button" data-med-delete="${m.id}">Remover</button></div></article>`).join("") : `<div class="empty-state">Você ainda não adicionou medicamentos à sua lista.</div>`;
}
function escapeHtml(value) { return String(value).replace(/[&<>"']/g, c => ({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"}[c])); }
function openMedications() { renderMedications(); showScreen("medicationsScreen"); }
document.getElementById("medicationForm").addEventListener("submit", event => {
  event.preventDefault(); const data = new FormData(event.currentTarget); const items = getMedications();
  items.unshift({ id: Date.now(), name: data.get("name").trim(), dose: data.get("dose").trim(), frequency: data.get("frequency"), notes: data.get("notes").trim(), taken: false });
  saveMedications(items); event.currentTarget.reset(); renderMedications(); showToast("Medicamento adicionado à lista deste navegador.");
});
document.getElementById("medicationList").addEventListener("click", event => {
  const takenBtn = event.target.closest("[data-med-taken]"); const deleteBtn = event.target.closest("[data-med-delete]"); if (!takenBtn && !deleteBtn) return;
  let items = getMedications();
  if (takenBtn) items = items.map(m => m.id === Number(takenBtn.dataset.medTaken) ? { ...m, taken: !m.taken } : m);
  if (deleteBtn) items = items.filter(m => m.id !== Number(deleteBtn.dataset.medDelete));
  saveMedications(items); renderMedications(); showToast(deleteBtn ? "Medicamento removido da lista." : "Registro de uso atualizado.");
});



/* ============================================================
   ÁREA DO PROFISSIONAL: agenda, pacientes, teleconsultas e receitas
   Dados demonstrativos salvos apenas no navegador (localStorage).
   ============================================================ */
const esc = value => String(value ?? "").replace(/[&<>"']/g, ch => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[ch]));

function formatProDate(iso) {
  if (!iso) return "";
  const date = new Date(`${iso}T00:00:00`);
  if (Number.isNaN(date.getTime())) return iso;
  return date.toLocaleDateString("pt-BR", { weekday: "short", day: "2-digit", month: "long" });
}

function todayISO() {
  const d = new Date();
  return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, "0")}-${String(d.getDate()).padStart(2, "0")}`;
}

const byDateTime = (a, b) => `${a.date} ${a.time}`.localeCompare(`${b.date} ${b.time}`);

const proViews = {
  agenda: {
    title: "Agenda", subtitle: "Organize seus horários e compromissos.",
    addLabel: "+ Adicionar evento", formTitle: "Adicionar evento", saveLabel: "Salvar evento",
    emptyTitle: "Nenhum evento na agenda", emptyText: "Use o botão acima para adicionar consultas, reuniões ou procedimentos.",
    added: "Evento adicionado à agenda.", removed: "Evento removido da agenda.",
    sort: byDateTime,
    fields: [
      { name: "title", label: "Título do evento", type: "text", placeholder: "Ex.: Reunião de equipe", required: true, max: 70 },
      { row: [
        { name: "date", label: "Data", type: "date", required: true, default: todayISO },
        { name: "time", label: "Horário", type: "time", required: true }
      ] },
      { name: "kind", label: "Tipo", type: "select", options: ["Consulta", "Reunião", "Procedimento", "Plantão", "Outro"] },
      { name: "notes", label: "Observações (opcional)", type: "text", placeholder: "Ex.: sala 3", max: 100 }
    ],
    card: item => ({ title: item.title, sub: item.kind, chip: item.done ? ["Concluído", "normal"] : ["Agendado", "report"], details: [`▣ ${formatProDate(item.date)}`, `◷ ${item.time}`, item.notes ? `✎ ${item.notes}` : ""], doneLabel: item.done ? "Reabrir" : "Concluir" }),
    done: true
  },
  patients: {
    title: "Pacientes a serem atendidos", subtitle: "Acompanhe a fila dos seus atendimentos.",
    addLabel: "+ Adicionar paciente", formTitle: "Adicionar paciente", saveLabel: "Salvar paciente",
    emptyTitle: "Nenhum paciente na fila", emptyText: "Use o botão acima para incluir um paciente que aguarda atendimento.",
    added: "Paciente adicionado à fila.", removed: "Paciente removido da fila.",
    sort: (a, b) => (a.priority === "Prioritário" ? 0 : 1) - (b.priority === "Prioritário" ? 0 : 1) || byDateTime(a, b),
    fields: [
      { name: "name", label: "Nome do paciente", type: "text", placeholder: "Nome completo", required: true, max: 70 },
      { row: [
        { name: "date", label: "Data", type: "date", required: true, default: todayISO },
        { name: "time", label: "Horário previsto", type: "time", required: true }
      ] },
      { name: "reason", label: "Motivo do atendimento", type: "text", placeholder: "Ex.: retorno, dor de cabeça", required: true, max: 90 },
      { name: "priority", label: "Prioridade", type: "select", options: ["Normal", "Prioritário"] }
    ],
    card: item => ({ title: item.name, sub: item.reason, chip: item.done ? ["Atendido", "normal"] : item.priority === "Prioritário" ? ["Prioritário", "attention"] : ["Aguardando", "report"], details: [`▣ ${formatProDate(item.date)}`, `◷ ${item.time}`], doneLabel: item.done ? "Reabrir" : "Marcar como atendido" }),
    done: true
  },
  tele: {
    title: "Próximas teleconsultas", subtitle: "Acompanhe seus atendimentos por vídeo.",
    addLabel: "+ Adicionar teleconsulta", formTitle: "Adicionar teleconsulta", saveLabel: "Salvar teleconsulta",
    emptyTitle: "Nenhuma teleconsulta agendada", emptyText: "Use o botão acima para agendar uma teleconsulta com um paciente.",
    added: "Teleconsulta adicionada.", removed: "Teleconsulta removida.",
    sort: byDateTime,
    fields: [
      { name: "patient", label: "Nome do paciente", type: "text", placeholder: "Nome completo", required: true, max: 70 },
      { row: [
        { name: "date", label: "Data", type: "date", required: true, default: todayISO },
        { name: "time", label: "Horário", type: "time", required: true }
      ] },
      { name: "reason", label: "Motivo (opcional)", type: "text", placeholder: "Ex.: acompanhamento", max: 90 }
    ],
    card: item => ({ title: `Teleconsulta com ${item.patient}`, sub: item.reason || "Atendimento por vídeo", chip: ["Agendada", "report"], details: [`▣ ${formatProDate(item.date)}`, `◷ ${item.time}`], join: true })
  },
  prescriptions: {
    title: "Receitas médicas assinadas", subtitle: "Histórico de prescrições emitidas.",
    addLabel: "+ Adicionar receita", formTitle: "Adicionar receita", saveLabel: "Salvar receita",
    emptyTitle: "Nenhuma receita emitida", emptyText: "Use o botão acima para registrar uma receita. A assinatura digital real depende de integração externa.",
    added: "Receita adicionada ao histórico.", removed: "Receita removida do histórico.",
    sort: (a, b) => b.date.localeCompare(a.date),
    fields: [
      { name: "patient", label: "Nome do paciente", type: "text", placeholder: "Nome completo", required: true, max: 70 },
      { name: "medicine", label: "Medicamento", type: "text", placeholder: "Ex.: Medicamento de demonstração", required: true, max: 70 },
      { row: [
        { name: "dose", label: "Posologia", type: "text", placeholder: "Ex.: 1 comprimido a cada 8 horas", required: true, max: 80 },
        { name: "date", label: "Data de emissão", type: "date", required: true, default: todayISO }
      ] },
      { name: "notes", label: "Orientações (opcional)", type: "text", placeholder: "Ex.: por 7 dias", max: 100 }
    ],
    card: item => ({ title: item.medicine, sub: `Paciente: ${item.patient}`, chip: ["Assinada · demonstração", "normal"], details: [`▣ ${formatProDate(item.date)}`, `℞ ${item.dose}`, item.notes ? `✎ ${item.notes}` : ""] })
  }
};

let proAction = "agenda";
const proStoreKey = action => `acompanhaSusDemoPro_${action}`;
const getProItems = action => { try { return JSON.parse(localStorage.getItem(proStoreKey(action)) || "[]"); } catch { return []; } };
const saveProItems = (action, items) => localStorage.setItem(proStoreKey(action), JSON.stringify(items));

function renderProDetail() {
  const view = proViews[proAction];
  const items = getProItems(proAction).sort(view.sort);
  document.getElementById("proAddButton").textContent = view.addLabel;
  document.getElementById("professionalDetailContent").innerHTML = items.length ? items.map(item => {
    const card = view.card(item);
    return `<article class="appointment-card ${item.done ? "pro-done" : ""}">
      <div class="appointment-card-top"><div><h2>${esc(card.title)}</h2><p>${esc(card.sub)}</p></div><span class="chip ${card.chip[1]}">${esc(card.chip[0])}</span></div>
      <div class="appointment-details">${card.details.filter(Boolean).map(d => `<span>${esc(d)}</span>`).join("")}</div>
      <div class="appointment-actions">
        ${card.join ? `<button class="small-action" type="button" data-pro-join="${item.id}">Iniciar sala</button>` : ""}
        ${view.done ? `<button class="small-action ${item.done ? "outline" : ""}" type="button" data-pro-done="${item.id}">${esc(card.doneLabel)}</button>` : ""}
        <button class="small-action outline" type="button" data-pro-delete="${item.id}">Remover</button>
      </div>
    </article>`;
  }).join("") : `<div class="professional-detail-note"><h2>${esc(view.emptyTitle)}</h2><p>${esc(view.emptyText)}</p></div>`;
}

function openProDetail(action) {
  proAction = action;
  const view = proViews[action];
  document.getElementById("professionalDetailTitle").textContent = view.title;
  document.getElementById("professionalDetailSubtitle").textContent = view.subtitle;
  renderProDetail();
  showScreen("professionalDetailScreen");
}

document.querySelectorAll("[data-professional-action]").forEach(button => {
  button.addEventListener("click", () => openProDetail(button.dataset.professionalAction));
});

/* ---------- formulário em janela ---------- */
const proModal = document.getElementById("proModal");
const proForm = document.getElementById("proForm");

function fieldHTML(f) {
  const id = `pro_${f.name}`;
  const value = typeof f.default === "function" ? f.default() : (f.default ?? "");
  const control = f.type === "select"
    ? `<select id="${id}" name="${f.name}">${f.options.map(o => `<option>${esc(o)}</option>`).join("")}</select>`
    : `<input id="${id}" name="${f.name}" type="${f.type}" value="${esc(value)}" placeholder="${esc(f.placeholder || "")}" ${f.required ? "required" : ""} ${f.max ? `maxlength="${f.max}"` : ""}>`;
  return `<div><label for="${id}">${esc(f.label)}</label>${control}</div>`;
}

function openProModal() {
  const view = proViews[proAction];
  document.getElementById("proModalTitle").textContent = view.formTitle;
  proForm.innerHTML = view.fields.map(f => f.row ? `<div class="form-two-col">${f.row.map(fieldHTML).join("")}</div>` : fieldHTML(f)).join("")
    + `<button class="primary-button" type="submit">${esc(view.saveLabel)}</button>`;
  proModal.hidden = false;
  proForm.querySelector("input, select").focus();
}

function closeProModal() { proModal.hidden = true; }

document.getElementById("proAddButton").addEventListener("click", openProModal);
document.getElementById("proModalClose").addEventListener("click", closeProModal);
proModal.addEventListener("click", event => { if (event.target === proModal) closeProModal(); });
document.addEventListener("keydown", event => { if (event.key === "Escape") closeProModal(); });

proForm.addEventListener("submit", event => {
  event.preventDefault();
  const view = proViews[proAction];
  const data = Object.fromEntries(new FormData(proForm).entries());
  Object.keys(data).forEach(key => { data[key] = String(data[key]).trim(); });
  const items = getProItems(proAction);
  items.push({ id: Date.now(), done: false, ...data });
  saveProItems(proAction, items);
  closeProModal();
  renderProDetail();
  showToast(view.added);
});

document.getElementById("professionalDetailContent").addEventListener("click", event => {
  const del = event.target.closest("[data-pro-delete]");
  const done = event.target.closest("[data-pro-done]");
  const join = event.target.closest("[data-pro-join]");
  let items = getProItems(proAction);

  if (del) {
    items = items.filter(item => item.id !== Number(del.dataset.proDelete));
    saveProItems(proAction, items); renderProDetail(); showToast(proViews[proAction].removed);
  } else if (done) {
    items = items.map(item => item.id === Number(done.dataset.proDone) ? { ...item, done: !item.done } : item);
    saveProItems(proAction, items); renderProDetail();
  } else if (join) {
    const item = items.find(entry => entry.id === Number(join.dataset.proJoin));
    if (item) openCall({ doctor: item.patient, time: item.time, date: formatProDate(item.date) });
  }
});