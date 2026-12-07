const API_NOTES_URL = '/api/notes';

document.addEventListener('DOMContentLoaded', () => {
  if (window.location.pathname.includes('index.html') || window.location.pathname === '/') {
    setupNoteEvents();
    fetchNotes();
  }
});

function setupNoteEvents() {
  const formCreateNote = document.getElementById('form-create-note');
  const btnSearch = document.getElementById('btn-search');

  if (formCreateNote) {
    formCreateNote.addEventListener('submit', async (e) => {
      e.preventDefault();

      const title = document.getElementById('note-title').value;
      const content = document.getElementById('note-content').value;
      const tags = document.getElementById('note-tags').value;
      const category = document.getElementById('note-category').value;
      const isPublic = document.getElementById('note-public').checked;
      const token = localStorage.getItem('token');

      try {
        const res = await fetch(API_NOTES_URL, {
          method: 'POST',
          headers: {
            'Content-Type': 'application/json',
            'Authorization': `Bearer ${token}`
          },
          body: JSON.stringify({ title, content, tags, category, isPublic })
        });

        const data = await res.json();
        if (!res.ok) throw new Error(data.error);

        formCreateNote.reset();
        fetchNotes();
      } catch (err) {
        alert(err.message);
      }
    });
  }

  if (btnSearch) {
    btnSearch.addEventListener('click', fetchNotes);
  }
}

async function fetchNotes() {
  const query = document.getElementById('search-query')?.value || '';
  const tag = document.getElementById('search-tag')?.value || '';
  const category = document.getElementById('search-category')?.value || '';
  const startDate = document.getElementById('search-start')?.value || '';
  const endDate = document.getElementById('search-end')?.value || '';
  const userId = localStorage.getItem('userId');

  const params = new URLSearchParams();
  if (query) params.append('query', query);
  if (tag) params.append('tag', tag);
  if (category) params.append('category', category);
  if (startDate) params.append('startDate', startDate);
  if (endDate) params.append('endDate', endDate);
  if (userId) params.append('userId', userId);

  try {
    const res = await fetch(`${API_NOTES_URL}/search?${params.toString()}`);
    const notes = await res.json();
    renderNotes(notes);
  } catch (err) {
    console.error(err);
  }
}

function renderNotes(notes) {
  const container = document.getElementById('notes-container');
  if (!container) return;

  container.innerHTML = '';

  if (notes.length === 0) {
    container.innerHTML = '<p style="color: var(--text-muted)">No se encontraron notas.</p>';
    return;
  }

  const currentUserId = localStorage.getItem('userId');

  notes.forEach(note => {
    const card = document.createElement('div');
    card.className = 'note-card';

    const isOwner = note.owner._id === currentUserId || note.owner === currentUserId;
    const isPrivate = !note.isPublic;

    card.innerHTML = `
      <div>
        <div class="note-card-header">
          <h3>${escapeHtml(note.title)}</h3>
          <span class="badge ${note.isPublic ? 'public' : 'private'}">
            ${note.isPublic ? 'Publica' : 'Privada'}
          </span>
        </div>
        <p style="white-space: pre-wrap; margin-bottom: 12px;">${escapeHtml(note.content)}</p>
        <div>
          ${note.tags.map(t => `<span class="tag">#${escapeHtml(t)}</span>`).join('')}
        </div>
      </div>

      <div>
        <div class="note-meta">
          <span>Autor: @${escapeHtml(note.owner.username || 'Usuario')}</span>
          <span>Cat: ${escapeHtml(note.category)}</span>
        </div>

        ${isOwner && isPrivate ? `
          <div class="share-box">
            <input type="text" id="share-user-${note._id}" placeholder="Usuario a compartir...">
            <button onclick="shareNote('${note._id}')">Compartir</button>
          </div>
        ` : ''}
      </div>
    `;

    container.appendChild(card);
  });
}

async function shareNote(noteId) {
  const input = document.getElementById(`share-user-${noteId}`);
  const targetUsername = input?.value.trim();
  const token = localStorage.getItem('token');

  if (!targetUsername) {
    alert('Ingresa un nombre de usuario');
    return;
  }

  try {
    const res = await fetch(`${API_NOTES_URL}/${noteId}/share`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'Authorization': `Bearer ${token}`
      },
      body: JSON.stringify({ targetUsername })
    });

    const data = await res.json();
    if (!res.ok) throw new Error(data.error);

    alert(data.message);
    input.value = '';
  } catch (err) {
    alert(err.message);
  }
}

function escapeHtml(str) {
  return str ? str.replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;").replace(/"/g, "&quot;") : '';
}