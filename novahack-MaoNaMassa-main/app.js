/* =========================================================
   Recicla Futuro — Lógica da aplicação
   ========================================================= */

// ---------- NAVEGAÇÃO ENTRE TELAS ----------
const screens = document.querySelectorAll('.screen');
const navLinks = document.querySelectorAll('[data-nav]');

function go(to) {
  screens.forEach(s => s.classList.toggle('active', s.id === to));
  document.querySelectorAll('.nav-link').forEach(b =>
    b.classList.toggle('active', b.dataset.nav === to)
  );
  window.scrollTo({ top: 0, behavior: 'smooth' });
  document.getElementById('mainNav').classList.remove('open');
}
navLinks.forEach(b => b.addEventListener('click', () => go(b.dataset.nav)));

// Menu mobile
document.getElementById('menuToggle').addEventListener('click', () => {
  document.getElementById('mainNav').classList.toggle('open');
});

// ---------- TOAST ----------
const toast = document.getElementById('toast');
function showToast(msg) {
  toast.textContent = msg;
  toast.classList.add('show');
  setTimeout(() => toast.classList.remove('show'), 2400);
}

// ---------- QR CODE ESTILIZADO (decorativo) ----------
(function buildQR() {
  const qr = document.getElementById('qrBox');
  const size = 11;
  // padrão pseudo-aleatório fixo (semente)
  const seed = 'RF7A29X';
  let h = 0;
  for (let i = 0; i < seed.length; i++) h = (h * 31 + seed.charCodeAt(i)) >>> 0;
  for (let i = 0; i < size * size; i++) {
    const cell = document.createElement('i');
    h = (h * 1103515245 + 12345) >>> 0;
    if ((h >>> 16) % 100 < 48) {
      qr.appendChild(cell);
    } else {
      const empty = document.createElement('i');
      empty.style.background = 'transparent';
      qr.appendChild(empty);
    }
  }
  // marcadores nos cantos (3 quadrados como QR real)
  [[0,0],[0,size-3],[size-3,0]].forEach(([r,c]) => {
    for (let dr = 0; dr < 3; dr++)
      for (let dc = 0; dc < 3; dc++) {
        const idx = (r+dr) * size + (c+dc);
        const cell = qr.children[idx];
        const isBorder = dr===0||dr===2||dc===0||dc===2;
        cell.style.background = isBorder ? '#0f172a' : 'transparent';
      }
  });
})();

document.getElementById('printQr').addEventListener('click', () => window.print());

// ---------- ESTADO DO USUÁRIO ----------
const state = {
  saldo: 120,
  totalKg: 1240,
  totalBrl: 8500,
  alunos: 320,
};

function refreshHome() {
  document.getElementById('kgCount').textContent = `+${state.totalKg.toLocaleString('pt-BR')}`;
  document.getElementById('brlCount').textContent = `+R$ ${state.totalBrl.toLocaleString('pt-BR')}`;
  document.getElementById('alunosCount').textContent = `+${state.alunos}`;
}
function refreshPerfil() {
  document.getElementById('saldoPerfil').textContent = state.saldo;
}
refreshHome(); refreshPerfil();

// ---------- ENTREGA / PONTUAÇÃO ----------
document.getElementById('registrarBtn').addEventListener('click', () => {
  const peso = parseFloat(document.getElementById('pesoInput').value);
  const taxa = parseInt(document.getElementById('materialSelect').value, 10);
  if (!peso || peso <= 0) { showToast('Informe um peso válido'); return; }
  const cred = Math.round(peso * taxa);
  state.saldo += cred;
  state.totalKg += peso;
  state.totalBrl += cred * 2; // valor simbólico

  const fb = document.getElementById('feedback');
  fb.hidden = false;
  document.getElementById('fbKg').textContent = `${peso.toFixed(1)} kg`;
  document.getElementById('fbCred').textContent = `+${cred} cr`;
  document.getElementById('fbSaldo').textContent = `${state.saldo} cr`;

  // Adiciona ao histórico
  const matName = document.getElementById('materialSelect').selectedOptions[0].text.split(' ')[0];
  const li = document.createElement('li');
  li.innerHTML = `<span>${matName} • ${peso.toFixed(1)} kg</span><b>+${cred} cr</b>`;
  document.getElementById('historyList').prepend(li);

  refreshHome(); refreshPerfil();
  showToast(`✅ Entrega registrada! +${cred} créditos`);
});

// ---------- RANKING TABS ----------
document.querySelectorAll('.tab').forEach(t => {
  t.addEventListener('click', () => {
    document.querySelectorAll('.tab').forEach(x => x.classList.remove('active'));
    t.classList.add('active');
    const isTurmas = t.dataset.tab === 'turmas';
    document.getElementById('rankTurmas').hidden = !isTurmas;
    document.getElementById('rankEscolas').hidden = isTurmas;
  });
});

// ---------- CURSOS ----------
const cursos = [
  { cat:'prog', empresa:'Alura', nome:'Lógica de Programação', dur:'20h', nivel:'Iniciante', cr:80, icon:'💻' },
  { cat:'prog', empresa:'Rocketseat', nome:'JavaScript Moderno', dur:'30h', nivel:'Intermediário', cr:120, icon:'⚡' },
  { cat:'dados',empresa:'DIO', nome:'Análise de Dados com Python', dur:'40h', nivel:'Intermediário', cr:160, icon:'📊' },
  { cat:'dados',empresa:'Coursera', nome:'Excel para Negócios', dur:'15h', nivel:'Iniciante', cr:60, icon:'📈' },
  { cat:'empre',empresa:'Sebrae', nome:'Empreendedorismo Digital', dur:'12h', nivel:'Iniciante', cr:50, icon:'🚀' },
  { cat:'empre',empresa:'Endeavor', nome:'Gestão para Iniciantes', dur:'18h', nivel:'Iniciante', cr:70, icon:'💡' },
  { cat:'tec',  empresa:'Fundação Bradesco', nome:'Informática Básica', dur:'10h', nivel:'Iniciante', cr:40, icon:'🖥️' },
  { cat:'tec',  empresa:'Microsoft', nome:'Internet & Segurança', dur:'8h',  nivel:'Iniciante', cr:35, icon:'🔒' },
];

function renderCursos(filter = 'todos') {
  const grid = document.getElementById('cursosGrid');
  grid.innerHTML = '';
  cursos
    .filter(c => filter === 'todos' || c.cat === filter)
    .forEach(c => {
      const el = document.createElement('div');
      el.className = 'curso';
      el.innerHTML = `
        <div class="curso-cover">${c.icon}</div>
        <div class="curso-body">
          <small>${c.empresa}</small>
          <h4>${c.nome}</h4>
          <p>${c.dur} • ${c.nivel}</p>
          <div class="curso-cred">
            <b>${c.cr} cr</b>
            <button class="btn btn-primary btn-sm">Desbloquear</button>
          </div>
        </div>`;
      el.querySelector('button').addEventListener('click', () => {
        if (state.saldo < c.cr) { showToast('Créditos insuficientes 😕'); return; }
        state.saldo -= c.cr;
        refreshPerfil();
        showToast(`🎓 Curso desbloqueado: ${c.nome}`);
      });
      grid.appendChild(el);
    });
}
renderCursos();

document.querySelectorAll('.chip').forEach(ch => {
  ch.addEventListener('click', () => {
    document.querySelectorAll('.chip').forEach(x => x.classList.remove('active'));
    ch.classList.add('active');
    renderCursos(ch.dataset.cat);
  });
});
