// ════════════════════════════════════════
//  products.js  —  dashboard.html logic
// ════════════════════════════════════════

let allProducts = {};
let productsRef = null;

// Wait for guard.js to confirm login, then load products
auth.onAuthStateChanged(user => {
  if (!user) return;   // guard.js handles redirect
  loadProducts(user.uid);
});

// ─── LISTEN REALTIME ──────────────────
function loadProducts(uid) {
  productsRef = db.ref('products/' + uid);

  productsRef.on('value', snapshot => {
    allProducts = {};
    snapshot.forEach(child => {
      allProducts[child.key] = child.val();
    });

    document.getElementById('products-loading').classList.add('hidden');
    renderProducts(allProducts);
    updateStats(allProducts);
  }, err => {
    document.getElementById('products-loading').classList.add('hidden');
    console.error('DB error:', err);
  });
}

// ─── RENDER ───────────────────────────
function renderProducts(products) {
  const grid  = document.getElementById('products-grid');
  const empty = document.getElementById('products-empty');
  const keys  = Object.keys(products);

  if (keys.length === 0) {
    grid.innerHTML = '';
    empty.classList.remove('hidden');
    return;
  }
  empty.classList.add('hidden');
  grid.innerHTML = keys.map(id => buildCard(id, products[id])).join('');
}

function buildCard(id, p) {
  const price = parseFloat(p.price || 0).toFixed(2);
  const desc  = p.description
    ? `<p class="product-desc">${escHtml(p.description)}</p>` : '';
  return `
    <div class="product-card">
      <div class="product-card-top">
        <h4 class="product-name">${escHtml(p.name)}</h4>
        <span class="product-price">$${price}</span>
      </div>
      <span class="product-category">${escHtml(p.category)}</span>
      ${desc}
      <div class="product-footer">
        <span class="product-stock">Stock: <strong>${p.stock}</strong></span>
        <div class="product-actions">
          <button class="action-btn edit" onclick="openEditModal('${id}')">
            <i class="fa-solid fa-pen"></i> Edit
          </button>
          <button class="action-btn delete" onclick="deleteProduct('${id}')">
            <i class="fa-solid fa-trash"></i>
          </button>
        </div>
      </div>
    </div>`;
}

// ─── STATS ────────────────────────────
function updateStats(products) {
  const vals  = Object.values(products);
  const total = vals.length;
  const avg   = total
    ? (vals.reduce((s, p) => s + parseFloat(p.price || 0), 0) / total).toFixed(2)
    : '0.00';
  const cats  = new Set(vals.map(p => p.category)).size;

  document.getElementById('stat-total').textContent = total;
  document.getElementById('stat-avg').textContent   = '$' + avg;
  document.getElementById('stat-cats').textContent  = cats;
}

// ─── SEARCH ───────────────────────────
function filterProducts() {
  const q = document.getElementById('search-input').value.toLowerCase().trim();
  if (!q) { renderProducts(allProducts); return; }
  const filtered = {};
  Object.entries(allProducts).forEach(([id, p]) => {
    if (p.name.toLowerCase().includes(q) ||
        p.category.toLowerCase().includes(q) ||
        (p.description && p.description.toLowerCase().includes(q))) {
      filtered[id] = p;
    }
  });
  renderProducts(filtered);
}

// ─── MODAL ────────────────────────────
function openModal() {
  document.getElementById('modal-title').textContent = 'Add New Product';
  document.getElementById('product-form').reset();
  document.getElementById('edit-product-id').value  = '';
  document.getElementById('product-btn').querySelector('.btn-text').textContent = 'Save Product';
  hideEl('product-error');
  document.getElementById('product-modal').classList.remove('hidden');
}

function openEditModal(id) {
  const p = allProducts[id];
  if (!p) return;
  document.getElementById('modal-title').textContent             = 'Edit Product';
  document.getElementById('edit-product-id').value              = id;
  document.getElementById('product-name').value                 = p.name;
  document.getElementById('product-category').value             = p.category;
  document.getElementById('product-price').value                = p.price;
  document.getElementById('product-stock').value                = p.stock;
  document.getElementById('product-desc').value                 = p.description || '';
  document.getElementById('product-btn').querySelector('.btn-text').textContent = 'Update Product';
  hideEl('product-error');
  document.getElementById('product-modal').classList.remove('hidden');
}

function closeModal() {
  document.getElementById('product-modal').classList.add('hidden');
}

function closeModalOutside(e) {
  if (e.target.id === 'product-modal') closeModal();
}

// ─── SAVE / UPDATE ────────────────────
async function handleProductSubmit(e) {
  e.preventDefault();
  const user = auth.currentUser;
  if (!user) return;

  const editId  = document.getElementById('edit-product-id').value;
  const product = {
    name:        document.getElementById('product-name').value.trim(),
    category:    document.getElementById('product-category').value.trim(),
    price:       parseFloat(document.getElementById('product-price').value),
    stock:       parseInt(document.getElementById('product-stock').value),
    description: document.getElementById('product-desc').value.trim(),
    updatedAt:   Date.now()
  };

  if (!product.name || !product.category || isNaN(product.price) || isNaN(product.stock)) {
    showErrEl('product-error', 'Please fill in all required fields.');
    return;
  }

  setBtnLoading('product-btn', true);

  try {
    if (editId) {
      await db.ref(`products/${user.uid}/${editId}`).update(product);
      showToast('Product updated! ✏️');
    } else {
      product.createdAt = Date.now();
      await db.ref(`products/${user.uid}`).push(product);
      showToast('Product added to Firebase! 🚀');
    }
    closeModal();
  } catch (err) {
    showErrEl('product-error', 'Failed to save. Check your database rules.');
    console.error(err);
  } finally {
    setBtnLoading('product-btn', false);
  }
}

// ─── DELETE ───────────────────────────
async function deleteProduct(id) {
  if (!confirm('Delete this product? This cannot be undone.')) return;
  const user = auth.currentUser;
  if (!user) return;
  try {
    await db.ref(`products/${user.uid}/${id}`).remove();
    showToast('Product deleted.', true);
  } catch (err) {
    showToast('Failed to delete.', true);
  }
}

// ─── HELPERS ──────────────────────────
function setBtnLoading(btnId, loading) {
  const btn = document.getElementById(btnId);
  if (!btn) return;
  btn.disabled = loading;
  btn.querySelector('.btn-text').classList.toggle('hidden', loading);
  btn.querySelector('.btn-spinner').classList.toggle('hidden', !loading);
}

function showErrEl(id, msg) {
  const el = document.getElementById(id);
  if (!el) return;
  el.textContent = msg;
  el.classList.remove('hidden');
}

function hideEl(id) {
  const el = document.getElementById(id);
  if (el) { el.textContent = ''; el.classList.add('hidden'); }
}

function escHtml(str) {
  const d = document.createElement('div');
  d.textContent = str;
  return d.innerHTML;
}