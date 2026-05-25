const app = document.querySelector("#app");

let state = {
  board: null,
  loading: false,
  participant: null,
  editingCandidateId: null
};

const boardTypeConfigs = {
  lodging: {
    name: "宿泊先",
    statusDone: "宿決定済み",
    boardAria: "旅行ボードの状況",
    createTitle: "候補をまとめて、みんなで決める。",
    createCopy: "宿泊先、お店、観光スポットなどのURLをひとつのボードに集約。共有URLを送るだけで、友人同士で比較・投票・コメントできます。",
    titleLabel: "ボード名",
    titlePlaceholder: "例: 草津温泉 週末旅行",
    destinationLabel: "エリア・目的地",
    destinationPlaceholder: "例: 群馬県 草津",
    dateLabel: "予定日・期限",
    datePlaceholder: "例: 7/12 - 7/13",
    noteLabel: "参加メモ",
    notePlaceholder: "例: 4人、車移動、予算は1人2万円まで",
    candidateLabel: "宿候補",
    addCandidate: "宿候補を追加",
    editCandidate: "宿候補を編集",
    itemNameLabel: "宿名",
    itemNamePlaceholder: "例: 湯畑近くの温泉宿",
    urlLabel: "宿泊先URL",
    linkLabel: "宿ページを開く",
    imageFallback: "宿候補",
    facts: ["料金", "場所", "食事・温泉"],
    meta: ["部屋", "評価", "メモ"],
    detailLabels: ["部屋・設備", "口コミ・評価", "自由メモ"],
    detailPlaceholders: ["例: 和室、4名同室", "例: 口コミ4.4、接客が良さそう", "気になる点、メリット、デメリット"],
    decideLabel: "この宿に決定",
    decidedHeading: "決定した宿",
    finalAction: "予約サイトを開く",
    legalNote: "料金・空室・キャンセル条件は変動します。予約前にリンク先の公式情報を確認してください。"
  },
  restaurant: {
    name: "お店",
    statusDone: "お店決定済み",
    boardAria: "お店選びボードの状況",
    createTitle: "候補をまとめて、みんなで決める。",
    createCopy: "行きたいお店やスポットのURLをひとつのボードに集約。共有URLを送るだけで、友人同士で比較・投票・コメントできます。",
    titleLabel: "ボード名",
    titlePlaceholder: "例: 渋谷で夜ごはん",
    destinationLabel: "エリア・テーマ",
    destinationPlaceholder: "例: 渋谷 / 肉か魚 / 予算5,000円",
    dateLabel: "予定日・期限",
    datePlaceholder: "例: 金曜 19:00",
    noteLabel: "メンバーメモ",
    notePlaceholder: "例: 4人、駅近、辛すぎる料理は避けたい",
    candidateLabel: "お店候補",
    addCandidate: "お店候補を追加",
    editCandidate: "お店候補を編集",
    itemNameLabel: "お店名",
    itemNamePlaceholder: "例: 駅近のビストロ",
    urlLabel: "お店URL",
    linkLabel: "お店ページを開く",
    imageFallback: "お店候補",
    facts: ["予算", "場所", "料理・雰囲気"],
    meta: ["席・設備", "評価", "メモ"],
    detailLabels: ["席・設備", "口コミ・評価", "自由メモ"],
    detailPlaceholders: ["例: 個室あり、テーブル席", "例: 食べログ3.6、雰囲気が良さそう", "気になる点、メリット、デメリット"],
    decideLabel: "このお店に決定",
    decidedHeading: "決定したお店",
    finalAction: "お店ページを開く",
    legalNote: "営業時間・空席・メニュー・料金は変動します。行く前にリンク先の公式情報を確認してください。"
  },
  activity: {
    name: "観光・遊び",
    statusDone: "行き先決定済み",
    boardAria: "行き先ボードの状況",
    createTitle: "候補をまとめて、みんなで決める。",
    createCopy: "観光地、体験、カフェ、二次会などの候補をひとつのボードに集約。友人同士で比較・投票・コメントできます。",
    titleLabel: "ボード名",
    titlePlaceholder: "例: 京都2日目の行き先",
    destinationLabel: "エリア・テーマ",
    destinationPlaceholder: "例: 京都 / 雨でも行ける場所",
    dateLabel: "予定日・期限",
    datePlaceholder: "例: 2日目 午後",
    noteLabel: "メンバーメモ",
    notePlaceholder: "例: 徒歩多めOK、屋内も候補に入れる",
    candidateLabel: "行き先候補",
    addCandidate: "行き先候補を追加",
    editCandidate: "行き先候補を編集",
    itemNameLabel: "候補名",
    itemNamePlaceholder: "例: 展望台とカフェ",
    urlLabel: "候補URL",
    linkLabel: "詳細ページを開く",
    imageFallback: "行き先候補",
    facts: ["予算", "場所", "楽しさ・雰囲気"],
    meta: ["所要時間・設備", "評価", "メモ"],
    detailLabels: ["所要時間・設備", "口コミ・評価", "自由メモ"],
    detailPlaceholders: ["例: 90分、屋内、予約不要", "例: 雨の日でも良さそう", "気になる点、メリット、デメリット"],
    decideLabel: "この行き先に決定",
    decidedHeading: "決定した行き先",
    finalAction: "詳細ページを開く",
    legalNote: "営業時間・料金・予約可否は変動します。行く前にリンク先の公式情報を確認してください。"
  },
  general: {
    name: "汎用",
    statusDone: "候補決定済み",
    boardAria: "比較ボードの状況",
    createTitle: "候補をまとめて、みんなで決める。",
    createCopy: "URL、メモ、コメント、投票をひとつのボードに集約。宿、お店、観光、買い物など、複数人の候補選びに使えます。",
    titleLabel: "ボード名",
    titlePlaceholder: "例: みんなで決める候補リスト",
    destinationLabel: "テーマ・場所",
    destinationPlaceholder: "例: 新宿 / 予算 / 条件",
    dateLabel: "予定日・期限",
    datePlaceholder: "例: 今週中",
    noteLabel: "メンバーメモ",
    notePlaceholder: "例: 4人、予算、譲れない条件",
    candidateLabel: "候補",
    addCandidate: "候補を追加",
    editCandidate: "候補を編集",
    itemNameLabel: "候補名",
    itemNamePlaceholder: "例: 候補A",
    urlLabel: "候補URL",
    linkLabel: "詳細ページを開く",
    imageFallback: "候補",
    facts: ["予算", "場所", "特徴"],
    meta: ["条件", "評価", "メモ"],
    detailLabels: ["条件・設備", "口コミ・評価", "自由メモ"],
    detailPlaceholders: ["例: 必須条件、設備、所要時間", "例: 評価や評判", "気になる点、メリット、デメリット"],
    decideLabel: "この候補に決定",
    decidedHeading: "決定した候補",
    finalAction: "詳細ページを開く",
    legalNote: "価格・空き状況・営業時間などは変動します。決定前にリンク先の公式情報を確認してください。"
  }
};

function boardConfig(board = state.board) {
  return boardTypeConfigs[board?.boardType] || boardTypeConfigs.lodging;
}

function pathParts() {
  return window.location.pathname.split("/").filter(Boolean);
}

function escapeHtml(value = "") {
  return String(value)
    .replaceAll("&", "&amp;")
    .replaceAll("<", "&lt;")
    .replaceAll(">", "&gt;")
    .replaceAll('"', "&quot;")
    .replaceAll("'", "&#039;");
}

function formData(form) {
  return Object.fromEntries(new FormData(form).entries());
}

async function api(path, options = {}) {
  const response = await fetch(path, {
    headers: {
      "content-type": "application/json",
      ...(options.headers || {})
    },
    ...options,
    body: options.body ? JSON.stringify(options.body) : undefined
  });
  const data = await response.json().catch(() => ({}));
  if (!response.ok) throw new Error(data.error || "エラーが発生しました");
  return data;
}

function participantStorageKey(boardId) {
  return `lodging-vote-participant:${boardId}`;
}

function getSavedParticipant(boardId) {
  try {
    return JSON.parse(localStorage.getItem(participantStorageKey(boardId)) || "null");
  } catch {
    return null;
  }
}

function saveParticipant(boardId, participant) {
  localStorage.setItem(participantStorageKey(boardId), JSON.stringify(participant));
}

function getTokenFromRoute() {
  const parts = pathParts();
  if ((parts[0] === "admin" || parts[0] === "b") && parts[1]) {
    return parts[1];
  }
  return null;
}

function isAdminRoute() {
  return pathParts()[0] === "admin";
}

function adminUrl(board) {
  return `${window.location.origin}/admin/${board.adminToken}`;
}

function shareUrl(board) {
  return `${window.location.origin}/b/${board.shareToken}`;
}

function toast(message) {
  const node = document.createElement("div");
  node.className = "toast";
  node.textContent = message;
  document.body.append(node);
  setTimeout(() => node.remove(), 2400);
}

async function copyText(text) {
  await navigator.clipboard.writeText(text);
  toast("コピーしました");
}

function shell(content) {
  app.innerHTML = `
    <div class="app-shell">
      <header class="topbar">
        <a class="brand" href="/">
          <span class="brand-mark">選</span>
          <span>候補比較ボード</span>
        </a>
        <button class="btn ghost" data-action="new-board">新しいボード</button>
      </header>
      <main class="page">${content}</main>
    </div>
  `;
}

function renderCreatePage() {
  const config = boardTypeConfigs.general;
  shell(`
    <div class="create-layout">
      <section class="hero-copy">
        <h1>${config.createTitle}</h1>
        <p>${config.createCopy}</p>
        <div class="stat-strip" aria-label="MVPでできること">
          <div class="stat">
            <strong>URL共有</strong>
            <span>ボードごとに共有URLを発行</span>
          </div>
          <div class="stat">
            <strong>比較</strong>
            <span>予算・場所・特徴をカードで確認</span>
          </div>
          <div class="stat">
            <strong>投票</strong>
            <span>ニックネーム参加で意思決定</span>
          </div>
        </div>
      </section>
      <section class="panel">
        <div class="panel-body">
          <div class="panel-title">
            <h2>比較ボードを作成</h2>
          </div>
          <form id="create-board-form" class="form-grid">
            <div class="field full">
              <label for="boardType">何を決める？</label>
              <select id="boardType" name="boardType">
                <option value="restaurant">お店選び</option>
                <option value="lodging">宿泊先選び</option>
                <option value="activity">観光・遊び選び</option>
                <option value="general">その他の候補選び</option>
              </select>
            </div>
            <div class="field full">
              <label for="title">${config.titleLabel}</label>
              <input id="title" name="title" placeholder="${config.titlePlaceholder}" required />
            </div>
            <div class="field">
              <label for="destination">${config.destinationLabel}</label>
              <input id="destination" name="destination" placeholder="${config.destinationPlaceholder}" />
            </div>
            <div class="field">
              <label for="travelDate">${config.dateLabel}</label>
              <input id="travelDate" name="travelDate" placeholder="${config.datePlaceholder}" />
            </div>
            <div class="field full">
              <label for="ownerNickname">幹事ニックネーム</label>
              <input id="ownerNickname" name="ownerNickname" placeholder="例: たかつき" required />
            </div>
            <div class="field full">
              <label for="participantNote">${config.noteLabel}</label>
              <textarea id="participantNote" name="participantNote" placeholder="${config.notePlaceholder}"></textarea>
            </div>
            <div class="field full">
              <button class="btn green" type="submit">比較ボードを作る</button>
            </div>
          </form>
        </div>
      </section>
    </div>
  `);
}

async function loadBoard() {
  const routeToken = getTokenFromRoute();
  if (!routeToken) {
    renderCreatePage();
    return;
  }
  state.loading = true;
  renderLoading();
  try {
    const board = await api(`/api/boards/${routeToken}`);
    state.board = board;
    state.participant = getSavedParticipant(board.id);
    renderBoard();
  } catch (error) {
    renderError(error.message);
  } finally {
    state.loading = false;
  }
}

function renderLoading() {
  shell(`<div class="empty-state">読み込み中です。</div>`);
}

function renderError(message) {
  shell(`
    <div class="empty-state">
      <div>
        <h1>旅行ボードが見つかりません</h1>
        <p>${escapeHtml(message)}</p>
        <a class="btn" href="/">トップへ戻る</a>
      </div>
    </div>
  `);
}

function candidateVoteCount(candidateId) {
  return state.board.votes.filter((vote) => vote.candidateId === candidateId).length;
}

function participantName(participantId) {
  return state.board.participants.find((participant) => participant.id === participantId)?.nickname || "参加者";
}

function hasMyVote(candidateId) {
  if (!state.participant) return false;
  const participant = state.board.participants.find((item) => item.id === state.participant.id);
  if (!participant) return false;
  return state.board.votes.some(
    (vote) => vote.candidateId === candidateId && vote.participantId === participant.id
  );
}

function renderBoard() {
  const board = state.board;
  const config = boardConfig(board);
  const isAdmin = board.role === "admin";
  const decided = board.candidates.find((candidate) => candidate.id === board.decidedCandidateId);
  const sortedCandidates = [...board.candidates].sort((a, b) => a.sortOrder - b.sortOrder);
  const totalVotes = board.votes.length;

  shell(`
    <section class="board-header">
      <div class="board-title">
        <div class="chips">
          <span class="chip ${isAdmin ? "blue" : ""}">${isAdmin ? "幹事管理" : "共有参加"}</span>
          <span class="chip">${board.status === "decided" ? config.statusDone : "投票受付中"}</span>
          <span class="chip coral">${config.name}</span>
        </div>
        <h1>${escapeHtml(board.title)}</h1>
        <p>${escapeHtml([board.destination, board.travelDate, board.participantNote].filter(Boolean).join(" / "))}</p>
        <div class="board-stats" aria-label="${escapeHtml(config.boardAria)}">
          <div class="board-stat">
            <strong>${board.candidates.length}</strong>
            <span>候補</span>
          </div>
          <div class="board-stat">
            <strong>${totalVotes}</strong>
            <span>投票</span>
          </div>
          <div class="board-stat">
            <strong>${board.participants.length}</strong>
            <span>参加者</span>
          </div>
        </div>
      </div>
      <div class="panel share-panel">
        <div class="panel-body share-box">
          <div class="panel-title">
            <h2>共有URL</h2>
          </div>
          <div class="share-row">
            <div class="readonly-url">${escapeHtml(shareUrl(board))}</div>
            <button class="btn blue" data-copy="${escapeHtml(shareUrl(board))}">共有URLをコピー</button>
          </div>
          ${
            isAdmin
              ? `<div class="share-row">
                  <div class="readonly-url">${escapeHtml(adminUrl(board))}</div>
                  <button class="btn secondary" data-copy="${escapeHtml(adminUrl(board))}">管理URLをコピー</button>
                </div>`
              : ""
          }
          <div class="notice">共有URLを知っている人は閲覧・投票できます。個人情報や予約情報は入力しすぎないでください。</div>
          <div class="notice subtle">${escapeHtml(config.legalNote)}</div>
        </div>
      </div>
    </section>

    ${
      decided
        ? `<section class="section-band panel">
            <div class="panel-body">
              <div class="panel-title">
                <h2>${escapeHtml(config.decidedHeading)}</h2>
                ${isAdmin ? `<button class="btn ghost" data-action="reopen-board">決定を解除</button>` : ""}
              </div>
              <strong>${escapeHtml(decided.name)}</strong>
              <p>${escapeHtml(decided.priceMemo || "料金メモなし")} / ${escapeHtml(decided.locationMemo || "場所メモなし")}</p>
              ${decided.url ? `<a class="btn green" href="${escapeHtml(decided.url)}" target="_blank" rel="noreferrer">${escapeHtml(config.finalAction)}</a>` : ""}
            </div>
          </section>`
        : ""
    }

    <section class="board-grid">
      <div class="candidate-area">
        ${
          sortedCandidates.length
            ? `<div class="candidate-grid">${sortedCandidates.map((candidate, index) => renderCandidate(candidate, index)).join("")}</div>`
            : `<div class="empty-state">${escapeHtml(config.candidateLabel)}を追加すると、ここに比較カードが並びます。</div>`
        }
      </div>
      <aside class="panel board-tools">
        <div class="panel-body">
          ${renderParticipantPanel()}
          ${renderCandidateForm()}
        </div>
      </aside>
    </section>
  `);
}

function renderParticipantPanel() {
  if (state.participant) {
    return `
      <div class="participant-card">
        <div>
          <span class="eyebrow">参加中</span>
          <strong>${escapeHtml(state.participant.nickname)}</strong>
        </div>
        <span class="chip">投票できます</span>
      </div>
    `;
  }
  return `
    <div class="panel-title compact-title">
      <h2>投票に参加</h2>
    </div>
    <form id="join-form" class="form-grid">
      <div class="field full">
        <label for="nickname">ニックネーム</label>
        <input id="nickname" name="nickname" placeholder="例: たかつき" required />
      </div>
      <div class="field full">
        <button class="btn green" type="submit">参加する</button>
      </div>
    </form>
  `;
}

function renderCandidateForm() {
  const board = state.board;
  const config = boardConfig(board);
  const candidate = board.candidates.find((item) => item.id === state.editingCandidateId);
  const canAdd = board.role === "admin" || state.participant;
  if (!canAdd) {
    return `<div class="notice">${escapeHtml(config.candidateLabel)}の追加・投票・コメントにはニックネーム参加が必要です。</div>`;
  }
  const shouldOpen = Boolean(candidate) || board.candidates.length === 0;
  return `
    <hr />
    <details class="candidate-form-shell" ${shouldOpen ? "open" : ""}>
      <summary>
        <span>${candidate ? escapeHtml(config.editCandidate) : escapeHtml(config.addCandidate)}</span>
        <small>${candidate ? "内容を更新" : "URLと比較メモを登録"}</small>
      </summary>
      <form id="candidate-form" class="form-grid">
        <div class="field full">
          <label for="url">${escapeHtml(config.urlLabel)}</label>
          <input id="url" name="url" value="${escapeHtml(candidate?.url || "")}" placeholder="https://..." />
        </div>
        <div class="field full">
          <label for="name">${escapeHtml(config.itemNameLabel)}</label>
          <input id="name" name="name" value="${escapeHtml(candidate?.name || "")}" placeholder="${escapeHtml(config.itemNamePlaceholder)}" required />
        </div>
        <div class="field full">
          <label for="imageUrl">画像URL</label>
          <input id="imageUrl" name="imageUrl" value="${escapeHtml(candidate?.imageUrl || "")}" placeholder="https://..." />
        </div>
        <div class="field">
          <label for="priceMemo">${escapeHtml(config.facts[0])}</label>
          <input id="priceMemo" name="priceMemo" value="${escapeHtml(candidate?.priceMemo || "")}" placeholder="例: 1人5,000円" />
        </div>
        <div class="field">
          <label for="locationMemo">${escapeHtml(config.facts[1])}</label>
          <input id="locationMemo" name="locationMemo" value="${escapeHtml(candidate?.locationMemo || "")}" placeholder="例: 駅から徒歩8分" />
        </div>
        <div class="field">
          <label for="roomMemo">${escapeHtml(config.detailLabels[0])}</label>
          <input id="roomMemo" name="roomMemo" value="${escapeHtml(candidate?.roomMemo || "")}" placeholder="${escapeHtml(config.detailPlaceholders[0])}" />
        </div>
        <div class="field">
          <label for="mealBathMemo">${escapeHtml(config.facts[2])}</label>
          <input id="mealBathMemo" name="mealBathMemo" value="${escapeHtml(candidate?.mealBathMemo || "")}" placeholder="例: 雰囲気が良い、駅近" />
        </div>
        <div class="field full">
          <label for="reviewMemo">${escapeHtml(config.detailLabels[1])}</label>
          <input id="reviewMemo" name="reviewMemo" value="${escapeHtml(candidate?.reviewMemo || "")}" placeholder="${escapeHtml(config.detailPlaceholders[1])}" />
        </div>
        <div class="field full">
          <label for="freeMemo">${escapeHtml(config.detailLabels[2])}</label>
          <textarea id="freeMemo" name="freeMemo" placeholder="${escapeHtml(config.detailPlaceholders[2])}">${escapeHtml(candidate?.freeMemo || "")}</textarea>
        </div>
        <div class="field full form-actions">
          <button class="btn green" type="submit">${candidate ? "保存する" : "候補に追加"}</button>
          ${candidate ? `<button class="btn ghost" type="button" data-action="cancel-edit">編集をやめる</button>` : ""}
        </div>
      </form>
    </details>
  `;
}

function renderCandidate(candidate, index = 0) {
  const board = state.board;
  const config = boardConfig(board);
  const isAdmin = board.role === "admin";
  const voteCount = candidateVoteCount(candidate.id);
  const candidateVotes = board.votes.filter((vote) => vote.candidateId === candidate.id);
  const voters = candidateVotes.map((vote) => participantName(vote.participantId));
  const comments = board.comments.filter((comment) => comment.candidateId === candidate.id);
  const decided = board.decidedCandidateId === candidate.id;
  const myVote = hasMyVote(candidate.id);
  const canInteract = Boolean(state.participant) && board.status !== "decided";
  const voteLabel = board.status === "decided"
    ? "投票終了"
    : state.participant
      ? myVote
        ? "投票済み"
        : `この${config.name === "汎用" ? "候補" : config.name}に投票`
      : "参加して投票";

  return `
    <article class="candidate-card ${decided ? "decided" : ""}">
      <div class="candidate-image">
        <span class="candidate-rank">候補 ${index + 1}</span>
        <span class="image-vote-badge"><strong>${voteCount}</strong>票</span>
        ${
          candidate.imageUrl
            ? `<img src="${escapeHtml(candidate.imageUrl)}" alt="${escapeHtml(candidate.name)}" onerror="this.remove()" />`
            : `<span class="image-fallback">${escapeHtml(config.imageFallback)}</span>`
        }
      </div>
      <div class="candidate-content">
        <div class="candidate-heading">
          <div>
            <div class="chips compact-chips">
              ${decided ? `<span class="chip">決定</span>` : ""}
              ${myVote ? `<span class="chip blue">自分の投票先</span>` : ""}
            </div>
            <h3>${escapeHtml(candidate.name)}</h3>
          </div>
        </div>
        ${candidate.url ? `<a class="candidate-url" href="${escapeHtml(candidate.url)}" target="_blank" rel="noreferrer">${escapeHtml(config.linkLabel)}</a>` : ""}
        <div class="quick-facts" aria-label="主要比較項目">
          ${fact(config.facts[0], candidate.priceMemo)}
          ${fact(config.facts[1], candidate.locationMemo)}
          ${fact(config.facts[2], candidate.mealBathMemo)}
        </div>
        <div class="meta-list">
          ${meta(config.meta[0], candidate.roomMemo)}
          ${meta(config.meta[1], candidate.reviewMemo)}
          ${meta(config.meta[2], candidate.freeMemo)}
        </div>
        <div class="vote-box ${myVote ? "voted" : ""}">
          <div class="vote-copy">
            <strong>${voteCount}票</strong>
            <span>${voters.length ? escapeHtml(voters.join("、")) : "まだ投票はありません"}</span>
          </div>
          <button class="btn vote-button ${myVote ? "secondary" : "blue"}" data-vote="${candidate.id}" ${canInteract ? "" : "disabled"}>${voteLabel}</button>
        </div>
        <div class="comments">
          ${comments.map((comment) => `<div class="comment"><b>${escapeHtml(participantName(comment.participantId))}</b>${escapeHtml(comment.body)}</div>`).join("")}
        </div>
        ${
          canInteract
            ? `<form class="comment-form" data-comment-form="${candidate.id}">
                <textarea name="body" placeholder="コメントを書く"></textarea>
                <button class="btn ghost" type="submit">コメントする</button>
              </form>`
            : ""
        }
        <div class="actions candidate-admin-actions">
          ${isAdmin ? `<button class="btn ghost" data-edit="${candidate.id}">編集</button>` : ""}
          ${isAdmin && board.status !== "decided" ? `<button class="btn green" data-decide="${candidate.id}">${escapeHtml(config.decideLabel)}</button>` : ""}
          ${isAdmin ? `<button class="btn ghost" data-delete="${candidate.id}">削除</button>` : ""}
        </div>
      </div>
    </article>
  `;
}

function fact(label, value) {
  return `
    <div class="fact-item">
      <span>${label}</span>
      <strong>${escapeHtml(value || "未入力")}</strong>
    </div>
  `;
}

function meta(label, value) {
  return value ? `<div class="meta-item"><b>${label}</b><span>${escapeHtml(value)}</span></div>` : "";
}

async function refreshBoard() {
  const token = getTokenFromRoute();
  state.board = await api(`/api/boards/${token}`);
  state.participant = getSavedParticipant(state.board.id);
  renderBoard();
}

document.addEventListener("submit", async (event) => {
  event.preventDefault();
  const form = event.target;

  try {
    if (form.id === "create-board-form") {
      const board = await api("/api/boards", {
        method: "POST",
        body: formData(form)
      });
      window.location.href = `/admin/${board.adminToken}`;
      return;
    }

    if (form.id === "join-form") {
      const participant = await api(`/api/boards/${getTokenFromRoute()}/participants`, {
        method: "POST",
        body: formData(form)
      });
      saveParticipant(state.board.id, participant);
      state.participant = participant;
      await refreshBoard();
      return;
    }

    if (form.id === "candidate-form") {
      const body = formData(form);
      if (state.editingCandidateId) {
        await api(`/api/boards/${getTokenFromRoute()}/candidates/${state.editingCandidateId}`, {
          method: "PATCH",
          body
        });
        state.editingCandidateId = null;
      } else {
        await api(`/api/boards/${getTokenFromRoute()}/candidates`, {
          method: "POST",
          body
        });
      }
      await refreshBoard();
      return;
    }

    if (form.dataset.commentForm) {
      const body = formData(form);
      await api(`/api/boards/${getTokenFromRoute()}/comments`, {
        method: "POST",
        body: {
          candidateId: form.dataset.commentForm,
          participantToken: state.participant?.participantToken,
          body: body.body
        }
      });
      await refreshBoard();
    }
  } catch (error) {
    toast(error.message);
  }
});

document.addEventListener("click", async (event) => {
  const target = event.target.closest("button, a");
  if (!target) return;

  try {
    if (target.dataset.copy) {
      await copyText(target.dataset.copy);
      return;
    }

    if (target.dataset.vote) {
      await api(`/api/boards/${getTokenFromRoute()}/votes`, {
        method: "POST",
        body: {
          candidateId: target.dataset.vote,
          participantToken: state.participant?.participantToken
        }
      });
      await refreshBoard();
      return;
    }

    if (target.dataset.decide) {
      await api(`/api/boards/${getTokenFromRoute()}/decide`, {
        method: "POST",
        body: { candidateId: target.dataset.decide }
      });
      await refreshBoard();
      return;
    }

    if (target.dataset.edit) {
      state.editingCandidateId = target.dataset.edit;
      renderBoard();
      document.querySelector("#candidate-form")?.scrollIntoView({ behavior: "smooth", block: "start" });
      return;
    }

    if (target.dataset.delete) {
      if (!confirm("この宿候補を削除しますか？")) return;
      await api(`/api/boards/${getTokenFromRoute()}/candidates/${target.dataset.delete}`, {
        method: "DELETE"
      });
      await refreshBoard();
      return;
    }

    if (target.dataset.action === "reopen-board") {
      await api(`/api/boards/${getTokenFromRoute()}/reopen`, { method: "POST" });
      await refreshBoard();
      return;
    }

    if (target.dataset.action === "cancel-edit") {
      state.editingCandidateId = null;
      renderBoard();
      return;
    }

    if (target.dataset.action === "new-board") {
      window.location.href = "/";
    }
  } catch (error) {
    toast(error.message);
  }
});

loadBoard();
