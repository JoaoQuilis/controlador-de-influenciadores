// ============================================================
// GERADOR DE EMAILS — Outreach para influenciadores
// ============================================================

// Chaves usadas no localStorage do navegador
const STORAGE_KEYS = {
  apps: 'outreach_apps',
  selectedApp: 'outreach_selected_app',
  language: 'outreach_language',
  influencers: 'outreach_influencers',
  activeTab: 'outreach_active_tab',
};

// Idioma de origem dos templates (o texto que você cadastra)
const SOURCE_LANG = 'pt';

// Mapeamento dos códigos de idioma
const LANG_LABELS = {
  pt: 'Português',
  en: 'Inglês',
  fr: 'Francês',
  es: 'Espanhol',
};

const PROFILE_TYPE_LABELS = {
  individual: 'Individual',
  grupo: 'Dupla / Grupo',
};

const SORT_LABELS = {
  asc: 'Crescente',
  desc: 'Decrescente',
};

// ============================================================
// ELEMENTOS DA PÁGINA
// Pegamos referências aos elementos HTML para manipulá-los depois
// ============================================================
const el = {
  selectApp: document.getElementById('selectApp'),
  inputName: document.getElementById('inputName'),
  langGrid: document.getElementById('langGrid'),
  btnGenerate: document.getElementById('btnGenerate'),
  outputSection: document.getElementById('outputSection'),
  outputTitle: document.getElementById('outputTitle'),
  outputMessage: document.getElementById('outputMessage'),
  modalOverlay: document.getElementById('modalOverlay'),
  headerActions: document.getElementById('headerActions'),
  btnOpenModal: document.getElementById('btnOpenModal'),
  btnCloseModal: document.getElementById('btnCloseModal'),
  btnCancelModal: document.getElementById('btnCancelModal'),
  formApp: document.getElementById('formApp'),
  inputAppName: document.getElementById('inputAppName'),
  inputEmailTitle: document.getElementById('inputEmailTitle'),
  inputEmailMessage: document.getElementById('inputEmailMessage'),
  btnInsertNome: document.getElementById('btnInsertNome'),
  appsListItems: document.getElementById('appsListItems'),
  inputSearchInfluencer: document.getElementById('inputSearchInfluencer'),
  searchStatus: document.getElementById('searchStatus'),
  tabsNav: document.getElementById('tabsNav'),
  tabGenerate: document.getElementById('tabGenerate'),
  tabInfluencers: document.getElementById('tabInfluencers'),
  influencersTableBody: document.getElementById('influencersTableBody'),
  crmCount: document.getElementById('crmCount'),
  btnFilterLang: document.getElementById('btnFilterLang'),
  langDropdown: document.getElementById('langDropdown'),
  langFilterIndicator: document.getElementById('langFilterIndicator'),
  btnSortViews: document.getElementById('btnSortViews'),
  viewsDropdown: document.getElementById('viewsDropdown'),
  viewsSortIndicator: document.getElementById('viewsSortIndicator'),
  btnSortDate: document.getElementById('btnSortDate'),
  dateDropdown: document.getElementById('dateDropdown'),
  dateSortIndicator: document.getElementById('dateSortIndicator'),
  influencerModalOverlay: document.getElementById('influencerModalOverlay'),
  btnOpenInfluencerModal: document.getElementById('btnOpenInfluencerModal'),
  btnCloseInfluencerModal: document.getElementById('btnCloseInfluencerModal'),
  btnCancelInfluencerModal: document.getElementById('btnCancelInfluencerModal'),
  formInfluencer: document.getElementById('formInfluencer'),
  inputInfluencerName: document.getElementById('inputInfluencerName'),
  inputInfluencerEmail: document.getElementById('inputInfluencerEmail'),
  inputInfluencerTiktok: document.getElementById('inputInfluencerTiktok'),
  selectInfluencerLang: document.getElementById('selectInfluencerLang'),
  inputInfluencerViews: document.getElementById('inputInfluencerViews'),
  selectInfluencerProfile: document.getElementById('selectInfluencerProfile'),
  toast: document.getElementById('toast'),
  generateSection: document.getElementById('generateSection'),
};

// Idioma atualmente selecionado
let currentLang = 'pt';

// Último campo de email com foco (título ou mensagem)
let lastEmailField = null;

const VARIABLE_NOME = '{NOME}';

// Estado de filtros e ordenação da tabela de influenciadores
const tableState = {
  languageFilter: 'all',
  viewsSort: null,
  dateSort: null,
};

// ============================================================
// LOCALSTORAGE — salvar e carregar dados no navegador
// ============================================================

/** Lê a lista de aplicativos salvos */
function getApps() {
  const raw = localStorage.getItem(STORAGE_KEYS.apps);
  return raw ? JSON.parse(raw) : [];
}

/** Salva a lista de aplicativos */
function saveApps(apps) {
  localStorage.setItem(STORAGE_KEYS.apps, JSON.stringify(apps));
}

/** Gera um ID único simples para cada aplicativo */
function generateId() {
  return Date.now().toString(36) + Math.random().toString(36).slice(2, 7);
}

// ============================================================
// INTERFACE — atualizar dropdown, lista e idioma
// ============================================================

/** Atualiza o dropdown de aplicativos */
function renderAppSelect() {
  const apps = getApps();
  const savedId = localStorage.getItem(STORAGE_KEYS.selectedApp);

  el.selectApp.innerHTML = '<option value="">Selecione um aplicativo</option>';

  apps.forEach((app) => {
    const option = document.createElement('option');
    option.value = app.id;
    option.textContent = app.name;
    el.selectApp.appendChild(option);
  });

  // Restaura a seleção salva, se o app ainda existir
  if (savedId && apps.some((a) => a.id === savedId)) {
    el.selectApp.value = savedId;
  }
}

/** Atualiza a lista de apps dentro do modal */
function renderAppsList() {
  const apps = getApps();

  if (apps.length === 0) {
    el.appsListItems.innerHTML =
      '<li class="apps-list__empty">Nenhum aplicativo cadastrado ainda.</li>';
    return;
  }

  el.appsListItems.innerHTML = apps
    .map(
      (app) => `
      <li class="app-item">
        <span class="app-item__name" title="${escapeHtml(app.name)}">${escapeHtml(app.name)}</span>
        <div class="app-item__actions">
          <button type="button" class="btn-icon" data-delete="${app.id}" title="Excluir">Excluir</button>
        </div>
      </li>`
    )
    .join('');
}

/** Evita que caracteres especiais quebrem o HTML */
function escapeHtml(text) {
  const div = document.createElement('div');
  div.textContent = text;
  return div.innerHTML;
}

/** Marca o botão de idioma correto como ativo */
function setLanguage(lang) {
  currentLang = lang;
  localStorage.setItem(STORAGE_KEYS.language, lang);

  el.langGrid.querySelectorAll('.lang-btn').forEach((btn) => {
    btn.classList.toggle('active', btn.dataset.lang === lang);
  });
}

/** Carrega idioma salvo ao abrir a página */
function loadSavedLanguage() {
  const saved = localStorage.getItem(STORAGE_KEYS.language);
  setLanguage(saved && LANG_LABELS[saved] ? saved : 'pt');
}

// ============================================================
// MODAL — abrir e fechar
// ============================================================

function openModal() {
  el.modalOverlay.hidden = false;
  renderAppsList();
  el.inputAppName.focus();
}

function closeModal() {
  el.modalOverlay.hidden = true;
  el.formApp.reset();
  lastEmailField = null;
}

/** Insere {NOME} na posição do cursor do campo de texto */
function insertAtCursor(field, text) {
  const start = field.selectionStart;
  const end = field.selectionEnd;
  const value = field.value;

  field.value = value.slice(0, start) + text + value.slice(end);

  const newPos = start + text.length;
  field.setSelectionRange(newPos, newPos);
  field.focus();
}

function handleInsertNome() {
  const field = lastEmailField || el.inputEmailMessage;
  insertAtCursor(field, VARIABLE_NOME);
}

// ============================================================
// CADASTRO DE APLICATIVOS
// ============================================================

function handleSaveApp(e) {
  e.preventDefault();

  const name = el.inputAppName.value.trim();
  const title = el.inputEmailTitle.value.trim();
  const message = el.inputEmailMessage.value.trim();

  if (!name || !title || !message) return;

  const newId = generateId();
  const apps = getApps();
  apps.push({ id: newId, name, title, message });
  saveApps(apps);

  localStorage.setItem(STORAGE_KEYS.selectedApp, newId);
  renderAppSelect();
  closeModal();
  focusGenerateSection();
  showToast('Aplicativo salvo com sucesso!');
}

function handleDeleteApp(id) {
  const apps = getApps().filter((a) => a.id !== id);
  saveApps(apps);

  const savedId = localStorage.getItem(STORAGE_KEYS.selectedApp);
  if (savedId === id) {
    localStorage.removeItem(STORAGE_KEYS.selectedApp);
    el.selectApp.value = '';
  }

  renderAppSelect();
  renderAppsList();
  showToast('Aplicativo removido.');
}

// ============================================================
// GERENCIAMENTO DE INFLUENCIADORES
// ============================================================

/** Lê a lista de influenciadores salvos */
function getInfluencers() {
  const raw = localStorage.getItem(STORAGE_KEYS.influencers);
  return raw ? JSON.parse(raw) : [];
}

/** Salva a lista de influenciadores */
function saveInfluencers(influencers) {
  localStorage.setItem(STORAGE_KEYS.influencers, JSON.stringify(influencers));
}

/** Normaliza link do TikTok para comparação na pesquisa */
function normalizeTiktok(url) {
  return url
    .toLowerCase()
    .trim()
    .replace(/^https?:\/\//, '')
    .replace(/^www\./, '')
    .replace(/\/$/, '');
}

/** Converte texto (10k, 100k, 1M) em número */
function parseViewsInput(input) {
  const text = input.trim().replace(/\s/g, '').replace(',', '.');
  if (!text) return NaN;

  const match = text.match(/^([\d.]+)([kKmM])?$/);
  if (!match) return NaN;

  const value = parseFloat(match[1]);
  const suffix = (match[2] || '').toLowerCase();

  if (suffix === 'k') return Math.round(value * 1000);
  if (suffix === 'm') return Math.round(value * 1000000);
  return Math.round(value);
}

/** Formata número no padrão de redes sociais (10k, 100k, 1M) */
function formatViews(views) {
  const num = typeof views === 'string' ? parseViewsInput(views) : Number(views);
  if (Number.isNaN(num) || num < 0) return '—';

  if (num >= 1000000) {
    const m = num / 1000000;
    const formatted = m % 1 === 0 ? String(m) : m.toFixed(1).replace(/\.0$/, '');
    return `${formatted}M`;
  }

  if (num >= 1000) {
    const k = num / 1000;
    const formatted = k % 1 === 0 ? String(k) : k.toFixed(1).replace(/\.0$/, '');
    return `${formatted}k`;
  }

  return String(num);
}

/** Formata data de cadastro para exibição */
function formatDate(isoDate) {
  return new Date(isoDate).toLocaleDateString('pt-BR', {
    day: '2-digit',
    month: '2-digit',
    year: 'numeric',
  });
}

/** Retorna o valor numérico de views para ordenação */
function getViewsNumber(inf) {
  const value = inf.avgViews;
  if (typeof value === 'number' && !Number.isNaN(value)) return value;
  return parseViewsInput(String(value ?? '')) || 0;
}

/** Pesquisa influenciadores — prioriza link do TikTok */
function searchInfluencers(query) {
  const influencers = getInfluencers();
  const term = query.trim();

  if (!term) return [...influencers];

  const normalizedQuery = normalizeTiktok(term);
  const lowerTerm = term.toLowerCase();

  return influencers.filter((inf) => {
    const normalizedTiktok = normalizeTiktok(inf.tiktok);
    if (normalizedTiktok.includes(normalizedQuery)) return true;
    if (inf.tiktok.toLowerCase().includes(lowerTerm)) return true;
    if (inf.name.toLowerCase().includes(lowerTerm)) return true;
    if (inf.email.toLowerCase().includes(lowerTerm)) return true;
    return false;
  });
}

/** Ordena lista conforme estado da tabela (views + data combinados) */
function sortInfluencerList(list) {
  const sorted = [...list];

  sorted.sort((a, b) => {
    if (tableState.viewsSort) {
      const diff = getViewsNumber(a) - getViewsNumber(b);
      if (diff !== 0) {
        return tableState.viewsSort === 'asc' ? diff : -diff;
      }
    }

    if (tableState.dateSort) {
      const diff = new Date(a.createdAt) - new Date(b.createdAt);
      return tableState.dateSort === 'asc' ? diff : -diff;
    }

    return 0;
  });

  return sorted;
}

/** Aplica pesquisa, filtro de idioma e ordenação */
function getDisplayedInfluencers() {
  let list = searchInfluencers(el.inputSearchInfluencer.value);

  if (tableState.languageFilter !== 'all') {
    list = list.filter((inf) => inf.language === tableState.languageFilter);
  }

  return sortInfluencerList(list);
}

/** Verifica se já existe influenciador com o mesmo TikTok */
function findInfluencerByTiktok(tiktok) {
  const normalized = normalizeTiktok(tiktok);
  return getInfluencers().find(
    (inf) => normalizeTiktok(inf.tiktok) === normalized
  );
}

/** Atualiza o texto de status da barra de pesquisa */
function updateSearchStatus() {
  const query = el.inputSearchInfluencer.value.trim();
  const total = getInfluencers().length;
  const filtered = searchInfluencers(query);

  el.searchStatus.className = 'search-bar__status';

  if (!query) {
    el.searchStatus.textContent =
      total === 0
        ? 'Nenhum influenciador cadastrado ainda.'
        : `${total} influenciador${total !== 1 ? 'es' : ''} cadastrado${total !== 1 ? 's' : ''}.`;
    return;
  }

  if (filtered.length === 0) {
    el.searchStatus.textContent =
      'Nenhum encontrado — este influenciador ainda não está cadastrado.';
    el.searchStatus.classList.add('search-bar__status--empty');
    return;
  }

  el.searchStatus.textContent =
    `${filtered.length} encontrado${filtered.length !== 1 ? 's' : ''} — influenciador já cadastrado.`;
  el.searchStatus.classList.add('search-bar__status--found');
}

/** Atualiza indicadores visuais nos títulos das colunas */
function updateTableHeaders() {
  const langActive = tableState.languageFilter !== 'all';
  el.btnFilterLang.classList.toggle('active', langActive);
  el.langFilterIndicator.textContent = langActive
    ? `· ${LANG_LABELS[tableState.languageFilter]}`
    : '';

  el.viewsSortIndicator.textContent = tableState.viewsSort
    ? `· ${SORT_LABELS[tableState.viewsSort]}`
    : '';
  el.btnSortViews.classList.toggle('active', !!tableState.viewsSort);

  el.dateSortIndicator.textContent = tableState.dateSort
    ? `· ${SORT_LABELS[tableState.dateSort]}`
    : '';
  el.btnSortDate.classList.toggle('active', !!tableState.dateSort);

  el.langDropdown.querySelectorAll('[data-lang-filter]').forEach((btn) => {
    btn.classList.toggle('active', btn.dataset.langFilter === tableState.languageFilter);
  });

  el.viewsDropdown.querySelectorAll('[data-views-sort]').forEach((btn) => {
    const value = btn.getAttribute('data-views-sort');
    const normalized = value === '' || value === null ? null : value;
    btn.classList.toggle('active', normalized === tableState.viewsSort);
  });

  el.dateDropdown.querySelectorAll('[data-date-sort]').forEach((btn) => {
    const value = btn.getAttribute('data-date-sort');
    const normalized = value === '' || value === null ? null : value;
    btn.classList.toggle('active', normalized === tableState.dateSort);
  });
}

function closeAllDropdowns() {
  el.langDropdown.hidden = true;
  el.viewsDropdown.hidden = true;
  el.dateDropdown.hidden = true;
}

function closeDropdownsExcept(name) {
  if (name !== 'lang') el.langDropdown.hidden = true;
  if (name !== 'views') el.viewsDropdown.hidden = true;
  if (name !== 'date') el.dateDropdown.hidden = true;
}

function setLanguageFilter(lang) {
  tableState.languageFilter = lang;
  closeAllDropdowns();
  updateTableHeaders();
  renderInfluencersTable();
}

function setViewsSort(sort) {
  tableState.viewsSort = sort || null;
  closeAllDropdowns();
  updateTableHeaders();
  renderInfluencersTable();
}

function setDateSort(sort) {
  tableState.dateSort = sort || null;
  closeAllDropdowns();
  updateTableHeaders();
  renderInfluencersTable();
}

/** Renderiza a tabela CRM na aba Influenciadores */
function renderInfluencersTable() {
  const query = el.inputSearchInfluencer.value.trim();
  const displayed = getDisplayedInfluencers();
  const total = getInfluencers().length;
  const hasFilters =
    query ||
    tableState.languageFilter !== 'all' ||
    tableState.viewsSort ||
    tableState.dateSort;

  el.crmCount.textContent = hasFilters
    ? `${displayed.length} de ${total}`
    : `${total} total`;

  updateTableHeaders();

  if (displayed.length === 0) {
    let message = 'Nenhum influenciador cadastrado ainda.';
    if (total > 0) message = 'Nenhum influenciador encontrado com os filtros atuais.';

    el.influencersTableBody.innerHTML = `
      <tr>
        <td colspan="7" class="crm-table__empty">${message}</td>
      </tr>`;
    return;
  }

  el.influencersTableBody.innerHTML = displayed
    .map(
      (inf) => `
      <tr>
        <td class="crm-table__name">${escapeHtml(inf.name)}</td>
        <td>${escapeHtml(inf.email)}</td>
        <td>
          <a href="${escapeHtml(inf.tiktok)}" target="_blank" rel="noopener noreferrer" class="crm-table__link">
            ${escapeHtml(inf.tiktok)}
          </a>
        </td>
        <td>${escapeHtml(LANG_LABELS[inf.language] || inf.language)}</td>
        <td>${formatViews(inf.avgViews)}</td>
        <td>${formatDate(inf.createdAt)}</td>
        <td class="crm-table__actions">
          <button type="button" class="btn-icon" data-delete-influencer="${inf.id}">Excluir</button>
        </td>
      </tr>`
    )
    .join('');
}

/** Troca entre as abas Gerador de Mensagens e Influenciadores */
function switchTab(tabName) {
  const isGenerate = tabName === 'generate';

  el.tabGenerate.hidden = !isGenerate;
  el.tabInfluencers.hidden = isGenerate;

  el.tabsNav.querySelectorAll('.tab').forEach((btn) => {
    btn.classList.toggle('active', btn.dataset.tab === tabName);
  });

  // Mostra botão de cadastro de aplicativo só na aba do gerador
  el.headerActions.hidden = !isGenerate;

  localStorage.setItem(STORAGE_KEYS.activeTab, tabName);

  if (!isGenerate) {
    updateSearchStatus();
    updateTableHeaders();
    renderInfluencersTable();
  } else {
    closeAllDropdowns();
    focusGenerateSection();
  }
}

function loadSavedTab() {
  const saved = localStorage.getItem(STORAGE_KEYS.activeTab);
  switchTab(saved === 'influencers' ? 'influencers' : 'generate');
}

function openInfluencerModal() {
  const searchValue = el.inputSearchInfluencer.value.trim();
  el.influencerModalOverlay.hidden = false;

  if (searchValue && !findInfluencerByTiktok(searchValue)) {
    el.inputInfluencerTiktok.value = searchValue.startsWith('http')
      ? searchValue
      : `https://tiktok.com/${searchValue.replace(/^@/, '@')}`;
  }

  el.inputInfluencerName.focus();
}

function closeInfluencerModal() {
  el.influencerModalOverlay.hidden = true;
  el.formInfluencer.reset();
}

function handleSaveInfluencer(e) {
  e.preventDefault();

  const name = el.inputInfluencerName.value.trim();
  const email = el.inputInfluencerEmail.value.trim();
  const tiktok = el.inputInfluencerTiktok.value.trim();
  const language = el.selectInfluencerLang.value;
  const viewsInput = el.inputInfluencerViews.value.trim();
  const avgViews = parseViewsInput(viewsInput);
  const profileType = el.selectInfluencerProfile.value;

  if (!name || !email || !tiktok) return;

  if (Number.isNaN(avgViews) || avgViews < 0) {
    showToast('Formato inválido. Use ex: 10k, 100k ou 1M');
    el.inputInfluencerViews.focus();
    return;
  }

  if (findInfluencerByTiktok(tiktok)) {
    showToast('Este influenciador já está cadastrado.');
    switchTab('influencers');
    el.inputSearchInfluencer.value = tiktok;
    updateSearchStatus();
    renderInfluencersTable();
    closeInfluencerModal();
    return;
  }

  const influencers = getInfluencers();
  influencers.push({
    id: generateId(),
    name,
    email,
    tiktok,
    language,
    avgViews,
    profileType,
    createdAt: new Date().toISOString(),
  });
  saveInfluencers(influencers);

  closeInfluencerModal();
  updateSearchStatus();
  renderInfluencersTable();
  showToast('Influenciador cadastrado com sucesso');
}

function handleDeleteInfluencer(id) {
  const influencers = getInfluencers().filter((inf) => inf.id !== id);
  saveInfluencers(influencers);
  updateSearchStatus();
  renderInfluencersTable();
  showToast('Influenciador removido.');
}

function handleSearchInput() {
  updateSearchStatus();
  if (!el.tabInfluencers.hidden) {
    renderInfluencersTable();
  }
}

// ============================================================
// TRADUÇÃO — usa API gratuita MyMemory
// ============================================================

/**
 * Traduz um texto de um idioma para outro.
 * Se o idioma de destino for o mesmo da origem, retorna o texto sem alterar.
 */
async function translateText(text, targetLang) {
  if (targetLang === SOURCE_LANG) return text;

  const url = new URL('https://api.mymemory.translated.net/get');
  url.searchParams.set('q', text);
  url.searchParams.set('langpair', `${SOURCE_LANG}|${targetLang}`);

  const response = await fetch(url);
  const data = await response.json();

  if (data.responseStatus === 200 && data.responseData?.translatedText) {
    return data.responseData.translatedText;
  }

  throw new Error('Falha na tradução');
}

/**
 * Traduz textos longos dividindo em partes (a API tem limite de caracteres).
 */
async function translateLongText(text, targetLang) {
  if (targetLang === SOURCE_LANG) return text;

  const MAX_CHUNK = 450;
  const paragraphs = text.split('\n');
  const translated = [];

  for (const paragraph of paragraphs) {
    if (!paragraph.trim()) {
      translated.push('');
      continue;
    }

    if (paragraph.length <= MAX_CHUNK) {
      translated.push(await translateText(paragraph, targetLang));
    } else {
      // Divide parágrafos muito longos em pedaços menores
      const chunks = [];
      for (let i = 0; i < paragraph.length; i += MAX_CHUNK) {
        chunks.push(paragraph.slice(i, i + MAX_CHUNK));
      }
      const parts = await Promise.all(
        chunks.map((chunk) => translateText(chunk, targetLang))
      );
      translated.push(parts.join(''));
    }
  }

  return translated.join('\n');
}

// ============================================================
// GERAÇÃO DA MENSAGEM
// ============================================================

async function handleGenerate() {
  const appId = el.selectApp.value;
  const name = el.inputName.value.trim();

  if (!appId) {
    showToast('Selecione um aplicativo.');
    return;
  }

  if (!name) {
    showToast('Digite o nome do influenciador.');
    el.inputName.focus();
    return;
  }

  const app = getApps().find((a) => a.id === appId);
  if (!app) {
    showToast('Aplicativo não encontrado.');
    return;
  }

  // Substitui {NOME} pelo nome digitado (case-insensitive)
  const replaceName = (text) =>
    text.replace(/\{NOME\}/gi, name);

  let title = replaceName(app.title);
  let message = replaceName(app.message);

  // Desabilita o botão enquanto traduz
  el.btnGenerate.disabled = true;
  el.btnGenerate.textContent = 'Gerando...';

  try {
    if (currentLang !== SOURCE_LANG) {
      [title, message] = await Promise.all([
        translateText(title, currentLang),
        translateLongText(message, currentLang),
      ]);
    }

    el.outputTitle.textContent = title;
    el.outputMessage.textContent = message;
    el.outputSection.hidden = false;
    el.outputSection.scrollIntoView({ behavior: 'smooth', block: 'nearest' });
    showToast(`Mensagem gerada em ${LANG_LABELS[currentLang]}!`);
  } catch {
    showToast('Erro ao traduzir. Verifique sua conexão e tente novamente.');
  } finally {
    el.btnGenerate.disabled = false;
    el.btnGenerate.textContent = 'Gerar Mensagem';
  }
}

// ============================================================
// COPIAR PARA ÁREA DE TRANSFERÊNCIA
// ============================================================

async function copyToClipboard(text, message = 'Copiado!') {
  try {
    await navigator.clipboard.writeText(text);
    showToast(message, true);
  } catch {
    // Fallback para navegadores mais antigos
    const textarea = document.createElement('textarea');
    textarea.value = text;
    document.body.appendChild(textarea);
    textarea.select();
    document.execCommand('copy');
    document.body.removeChild(textarea);
    showToast(message, true);
  }
}

function showToast(message, success = false) {
  el.toast.textContent = message;
  el.toast.className = 'toast' + (success ? ' toast--success' : '');
  el.toast.hidden = false;

  clearTimeout(showToast._timer);
  showToast._timer = setTimeout(() => {
    el.toast.hidden = true;
  }, 2500);
}

// ============================================================
// EVENTOS — conectar botões e campos às funções
// ============================================================

function initEvents() {
  // Modal
  el.btnOpenModal.addEventListener('click', openModal);
  el.btnCloseModal.addEventListener('click', closeModal);
  el.btnCancelModal.addEventListener('click', closeModal);
  el.modalOverlay.addEventListener('click', (e) => {
    if (e.target === el.modalOverlay) closeModal();
  });

  // Cadastro
  el.formApp.addEventListener('submit', handleSaveApp);

  [el.inputEmailTitle, el.inputEmailMessage].forEach((field) => {
    field.addEventListener('focus', () => {
      lastEmailField = field;
    });
  });

  // Evita que o botão tire o foco antes de ler a posição do cursor
  el.btnInsertNome.addEventListener('mousedown', (e) => e.preventDefault());
  el.btnInsertNome.addEventListener('click', handleInsertNome);

  // Excluir app (delegação de evento na lista)
  el.appsListItems.addEventListener('click', (e) => {
    const btn = e.target.closest('[data-delete]');
    if (!btn) return;
    if (confirm('Excluir este aplicativo?')) {
      handleDeleteApp(btn.dataset.delete);
    }
  });

  // Abas
  el.tabsNav.addEventListener('click', (e) => {
    const btn = e.target.closest('.tab');
    if (!btn) return;
    switchTab(btn.dataset.tab);
  });

  // Pesquisa de influenciadores
  el.inputSearchInfluencer.addEventListener('input', handleSearchInput);

  // Modal de cadastro de influenciador
  el.btnOpenInfluencerModal.addEventListener('click', openInfluencerModal);
  el.btnCloseInfluencerModal.addEventListener('click', closeInfluencerModal);
  el.btnCancelInfluencerModal.addEventListener('click', closeInfluencerModal);
  el.influencerModalOverlay.addEventListener('click', (e) => {
    if (e.target === el.influencerModalOverlay) closeInfluencerModal();
  });

  el.formInfluencer.addEventListener('submit', handleSaveInfluencer);

  el.influencersTableBody.addEventListener('click', (e) => {
    const btn = e.target.closest('[data-delete-influencer]');
    if (!btn) return;
    if (confirm('Excluir este influenciador?')) {
      handleDeleteInfluencer(btn.dataset.deleteInfluencer);
    }
  });

  // Filtro e ordenação da tabela
  el.btnFilterLang.addEventListener('click', (e) => {
    e.stopPropagation();
    closeDropdownsExcept('lang');
    el.langDropdown.hidden = !el.langDropdown.hidden;
  });

  el.langDropdown.addEventListener('click', (e) => {
    const btn = e.target.closest('[data-lang-filter]');
    if (!btn) return;
    setLanguageFilter(btn.dataset.langFilter);
  });

  el.btnSortViews.addEventListener('click', (e) => {
    e.stopPropagation();
    closeDropdownsExcept('views');
    el.viewsDropdown.hidden = !el.viewsDropdown.hidden;
  });

  el.viewsDropdown.addEventListener('click', (e) => {
    const btn = e.target.closest('[data-views-sort]');
    if (!btn) return;
    setViewsSort(btn.dataset.viewsSort || null);
  });

  el.btnSortDate.addEventListener('click', (e) => {
    e.stopPropagation();
    closeDropdownsExcept('date');
    el.dateDropdown.hidden = !el.dateDropdown.hidden;
  });

  el.dateDropdown.addEventListener('click', (e) => {
    const btn = e.target.closest('[data-date-sort]');
    if (!btn) return;
    setDateSort(btn.dataset.dateSort || null);
  });

  document.addEventListener('click', (e) => {
    if (!e.target.closest('.crm-th__wrap')) closeAllDropdowns();
  });

  // Seleção de app — salva no localStorage ao mudar
  el.selectApp.addEventListener('change', () => {
    const value = el.selectApp.value;
    if (value) {
      localStorage.setItem(STORAGE_KEYS.selectedApp, value);
    } else {
      localStorage.removeItem(STORAGE_KEYS.selectedApp);
    }
  });

  // Seleção de idioma
  el.langGrid.addEventListener('click', (e) => {
    const btn = e.target.closest('.lang-btn');
    if (!btn) return;
    setLanguage(btn.dataset.lang);
  });

  // Gerar mensagem
  el.btnGenerate.addEventListener('click', handleGenerate);

  // Enter no campo de nome também gera
  el.inputName.addEventListener('keydown', (e) => {
    if (e.key === 'Enter') handleGenerate();
  });

  // Botões de copiar título e mensagem
  document.querySelectorAll('[data-copy]').forEach((btn) => {
    btn.addEventListener('click', () => {
      const targetId = btn.dataset.copy;
      const text = document.getElementById(targetId).textContent;
      const label = targetId === 'outputTitle' ? 'Título copiado!' : 'Mensagem copiada!';
      copyToClipboard(text, label);
    });
  });

  // Fechar modais com Escape
  document.addEventListener('keydown', (e) => {
    if (e.key !== 'Escape') return;
    if (!el.modalOverlay.hidden) closeModal();
    if (!el.influencerModalOverlay.hidden) closeInfluencerModal();
  });
}

// ============================================================
// INICIALIZAÇÃO — roda quando a página carrega
// ============================================================
function init() {
  closeModal();
  closeInfluencerModal();
  loadSavedLanguage();
  renderAppSelect();
  initEvents();
  updateSearchStatus();
  loadSavedTab();
}

/** Garante que a página abre na área de geração de mensagem */
function focusGenerateSection() {
  el.generateSection.scrollIntoView({ block: 'start' });
  el.inputName.focus({ preventScroll: true });
}

init();
