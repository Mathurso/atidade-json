// script.js - lógica para carregar JSON, filtrar e comparar notebooks
document.addEventListener('DOMContentLoaded', () => {
  const PERFIL_SELECT = document.getElementById('perfil');
  const SEARCH = document.getElementById('search');
  const CLEAR = document.getElementById('clear');
  const CONTAINER = document.getElementById('notebooks-container');
  const COMPARE_PANEL = document.getElementById('compare-panel');
  const SELECTED_LIST = document.getElementById('selected-list');
  const SHOW_COMPARE = document.getElementById('show-compare');
  const CLEAR_SELECTION = document.getElementById('clear-selection');
  const COMPARISON_RESULT = document.getElementById('comparison-result');
  const COMP_GRID = document.getElementById('comparison-grid');
  const CLOSE_COMPARE = document.getElementById('close-compare');

  let notebooks = [];
  const selected = new Map(); 

  fetch('./data/notebooks.json')
    .then(r => r.json())
    .then(data => {
      notebooks = data;
      populatePerfilOptions(notebooks);
      renderNotebooks(notebooks);
    })
    .catch(err => {
      console.error('Erro ao carregar dados:', err);
      CONTAINER.innerHTML = '<p>Erro ao carregar dados. Abra via um servidor local (Live Server / GitHub Pages).</p>';
    });

  function populatePerfilOptions(list){
    const perfis = new Set();
    list.forEach(nb => (nb.uso_indicado || []).forEach(p => perfis.add(p)));
    Array.from(prefis = perfis).sort().forEach(p => {
      const opt = document.createElement('option');
      opt.value = p;
      opt.textContent = p;
      PERFIL_SELECT.appendChild(opt);
    });
  }

  PERFIL_SELECT.addEventListener('change', applyFilters);
  SEARCH.addEventListener('input', applyFilters);
  CLEAR.addEventListener('click', ()=>{PERFIL_SELECT.value=''; SEARCH.value=''; applyFilters();});

  function renderNotebooks(list){
    CONTAINER.innerHTML = '';
    list.forEach((nb, idx) => {
      const card = document.createElement('article');
      card.className = 'card';
      card.innerHTML = `
        <div class="thumb" aria-hidden="true">${nb.modelo.split(' ')[0]}</div>
        <h3>${nb.modelo}</h3>
        <div class="specs">
          <div><strong>CPU:</strong> ${nb.cpu}</div>
          <div><strong>RAM:</strong> ${nb.ram}</div>
          <div><strong>SSD:</strong> ${nb.ssd}</div>
          <div><strong>Tela:</strong> ${nb.tela}</div>
          <div><strong>GPU:</strong> ${nb.gpu}</div>
        </div>
        <div class="actions">
          <button class="select-compare" data-idx="${idx}">Selecionar</button>
          <button class="details">Ver detalhes</button>
        </div>
      `;
      const selBtn = card.querySelector('.select-compare');
      selBtn.addEventListener('click', () => toggleSelect(idx));

      card.querySelector('.details').addEventListener('click', ()=> showDetails(nb));

      CONTAINER.appendChild(card);
    });
    updateComparePanel();
  }

  function applyFilters(){
    const perfil = PERFIL_SELECT.value.toLowerCase();
    const q = SEARCH.value.trim().toLowerCase();
    const filtered = notebooks.filter(nb => {
      const matchPerfil = !perfil || (nb.uso_indicado || []).map(x=>x.toLowerCase()).includes(perfil);
      const text = `${nb.modelo} ${nb.cpu} ${nb.gpu} ${nb.descricao || ''}`.toLowerCase();
      const matchText = !q || text.includes(q);
      return matchPerfil && matchText;
    });
    renderNotebooks(filtered);
  }

  function toggleSelect(idx){
    const nb = notebooks[idx];
    if(selected.has(nb.modelo)){
      selected.delete(nb.modelo);
    } else {
      if(selected.size >= 3){
        alert('Você pode comparar no máximo 3 notebooks por vez.');
        return;
      }
      selected.set(nb.modelo, nb);
    }
    updateComparePanel();
  }

  function updateComparePanel(){
    if(selected.size === 0){
      COMPARE_PANEL.classList.add('hidden');
    } else {
      COMPARE_PANEL.classList.remove('hidden');
    }
    SELECTED_LIST.innerHTML = '';
    selected.forEach((nb)=>{
      const div = document.createElement('div');
      div.textContent = nb.modelo;
      const rem = document.createElement('button');
      rem.textContent = 'Remover';
      rem.style.marginLeft='8px';
      rem.addEventListener('click', ()=>{ selected.delete(nb.modelo); updateComparePanel(); });
      div.appendChild(rem);
      SELECTED_LIST.appendChild(div);
    });
  }

  SHOW_COMPARE.addEventListener('click', ()=>{
    if(selected.size < 2){
      alert('Selecione ao menos 2 notebooks para comparar.');
      return;
    }
    showComparison(Array.from(selected.values()));
  });

  CLEAR_SELECTION.addEventListener('click', ()=>{ selected.clear(); updateComparePanel(); });

  function showDetails(nb){
    const html = `
      <div style="padding:12px">
        <h3>${nb.modelo}</h3>
        <p>${nb.descricao || ''}</p>
        <ul>
          <li><strong>CPU:</strong> ${nb.cpu}</li>
          <li><strong>RAM:</strong> ${nb.ram}</li>
          <li><strong>SSD:</strong> ${nb.ssd}</li>
          <li><strong>Tela:</strong> ${nb.tela}</li>
          <li><strong>GPU:</strong> ${nb.gpu}</li>
        </ul>
        <p><strong>Uso indicado:</strong> ${(nb.uso_indicado||[]).join(', ')}</p>
      </div>
    `;
    const w = window.open('', '_blank', 'width=600,height=400');
    w.document.write(html);
  }

  function showComparison(items){
    COMPARISON_RESULT.classList.remove('hidden');
    COMP_GRID.innerHTML='';
    const attrs = ['modelo','cpu','ram','ssd','tela','gpu','peso','preco'];
    const table = document.createElement('table');
    table.className = 'compare-table';
    const thead = document.createElement('thead');
    const headerRow = document.createElement('tr');
    headerRow.appendChild(document.createElement('th')); 
    items.forEach(it => {
      const th = document.createElement('th');
      th.textContent = it.modelo;
      headerRow.appendChild(th);
    });
    thead.appendChild(headerRow);
    table.appendChild(thead);
    const tbody = document.createElement('tbody');
    attrs.forEach(attr => {
      const tr = document.createElement('tr');
      const th = document.createElement('th');
      th.textContent = attr.toUpperCase();
      tr.appendChild(th);
      items.forEach(it => {
        const td = document.createElement('td');
        td.textContent = it[attr] || '-';
        tr.appendChild(td);
      });
      tbody.appendChild(tr);
    });
    table.appendChild(tbody);
    COMP_GRID.appendChild(table);
  }

  CLOSE_COMPARE.addEventListener('click', ()=> COMPARISON_RESULT.classList.add('hidden'));

});
