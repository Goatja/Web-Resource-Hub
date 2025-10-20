document.addEventListener('DOMContentLoaded', () => {
    const resourceForm = document.getElementById('resource-form');
    const resourceIdInput = document.getElementById('resource-id');
    const resourceUrlInput = document.getElementById('resource-url');
    const resourceTitleInput = document.getElementById('resource-title');
    const resourceDescriptionInput = document.getElementById('resource-description');
    const resourcesList = document.getElementById('resources-list');
    const cancelEditButton = document.getElementById('cancel-edit');
    const formTitle = document.querySelector('.form-container h2');
    const submitButton = resourceForm.querySelector('button[type="submit"]');

    // Cargar recursos al iniciar
    renderResources();

    // Manejar el envío del formulario (Crear/Actualizar)
    resourceForm.addEventListener('submit', (e) => {
        e.preventDefault();

        const id = resourceIdInput.value;
        const url = resourceUrlInput.value;
        const title = resourceTitleInput.value;
        const description = resourceDescriptionInput.value;

        let resources = getResources();

        if (id) {
            // Actualizar
            resources = resources.map(resource => 
                resource.id === id ? { ...resource, url, title, description } : resource
            );
        } else {
            // Crear
            const newResource = {
                id: `res-${Date.now()}`,
                url,
                title,
                description
            };
            resources.push(newResource);
        }

        saveResources(resources);
        renderResources();
        resetForm();
    });

    // Manejar clics en la lista de recursos (Editar/Eliminar)
    resourcesList.addEventListener('click', (e) => {
        const target = e.target;
        const card = target.closest('.card');
        if (!card) return;

        const id = card.dataset.id;

        // Botón de Editar
        if (target.closest('.btn-edit')) {
            const resource = getResources().find(r => r.id === id);
            if (resource) {
                formTitle.textContent = 'Editar Recurso';
                submitButton.textContent = 'Actualizar Recurso';
                resourceIdInput.value = resource.id;
                resourceUrlInput.value = resource.url;
                resourceTitleInput.value = resource.title;
                resourceDescriptionInput.value = resource.description;
                cancelEditButton.style.display = 'inline-block';
                window.scrollTo({ top: 0, behavior: 'smooth' });
            }
        }

        // Botón de Eliminar
        if (target.closest('.btn-delete')) {
            if (confirm('¿Estás seguro de que quieres eliminar este recurso?')) {
                let resources = getResources();
                resources = resources.filter(r => r.id !== id);
                saveResources(resources);
                renderResources();
            }
        }
    });

    // Cancelar edición
    cancelEditButton.addEventListener('click', resetForm);

    // --- Funciones Auxiliares ---

    function getResources() {
        return JSON.parse(localStorage.getItem('resources')) || [];
    }

    function saveResources(resources) {
        localStorage.setItem('resources', JSON.stringify(resources));
    }

    function renderResources() {
        const resources = getResources();
        resourcesList.innerHTML = '';
        if (resources.length === 0) {
            resourcesList.innerHTML = '<p>No tienes recursos guardados. ¡Añade uno!</p>';
            return;
        }

        resources.forEach(resource => {
            const card = document.createElement('div');
            card.className = 'card';
            card.dataset.id = resource.id;

            // Simple URL validation/cleanup
            let displayUrl = resource.url;
            try {
                const urlObject = new URL(resource.url);
                displayUrl = urlObject.hostname;
            } catch (error) {
                // Keep original URL if it's not valid
            }

            card.innerHTML = `
                <div class="card-content">
                    <h3>${escapeHTML(resource.title)}</h3>
                    <p>${escapeHTML(resource.description)}</p>
                    <a href="${escapeHTML(resource.url)}" target="_blank" rel="noopener noreferrer">${escapeHTML(displayUrl)}</a>
                </div>
                <div class="card-actions">
                    <button class="card-btn btn-edit" title="Editar">✏️</button>
                    <button class="card-btn btn-delete" title="Eliminar">🗑️</button>
                </div>
            `;
            resourcesList.appendChild(card);
        });
    }

    function resetForm() {
        resourceForm.reset();
        resourceIdInput.value = '';
        formTitle.textContent = 'Agregar Nuevo Recurso';
        submitButton.textContent = 'Guardar Recurso';
        cancelEditButton.style.display = 'none';
    }

    function escapeHTML(str) {
        return str.replace(/[&<>"']/g, function (match) {
            return {
                '&': '&amp;',
                '<': '&lt;',
                '>': '&gt;',
                '"': '&quot;',
                "'": '&#39;'
            }[match];
        });
    }
});