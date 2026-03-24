

auth.onAuthStateChanged(user => {
  if (!user) return;
  loadAnalytics(user.uid);
});

function loadAnalytics(uid) {
  db.ref('products/' + uid).once('value', snapshot => {
    const products = [];
    snapshot.forEach(child => products.push(child.val()));
    renderAnalytics(products);
  });
}

function renderAnalytics(products) {
  const total     = products.length;
  const totalVal  = products.reduce((s, p) => s + (parseFloat(p.price || 0) * parseInt(p.stock || 0)), 0);
  const totalStock= products.reduce((s, p) => s + parseInt(p.stock || 0), 0);
  const catSet    = new Set(products.map(p => p.category));


  document.getElementById('a-total').textContent = total;
  document.getElementById('a-value').textContent = '$' + totalVal.toFixed(2);
  document.getElementById('a-cats').textContent  = catSet.size;
  document.getElementById('a-stock').textContent = totalStock;


  const catMap = {};
  products.forEach(p => {
    catMap[p.category] = (catMap[p.category] || 0) + 1;
  });

  const catList = document.getElementById('category-list');
  if (Object.keys(catMap).length === 0) {
    catList.innerHTML = '<p class="no-data">No products yet.</p>';
  } else {
    catList.innerHTML = Object.entries(catMap)
      .sort((a, b) => b[1] - a[1])
      .map(([cat, count]) => {
        const pct = total > 0 ? Math.round((count / total) * 100) : 0;
        return `
          <div class="cat-item">
            <div class="cat-top">
              <span class="cat-name">${escHtml(cat)}</span>
              <span class="cat-count">${count} product${count > 1 ? 's' : ''} (${pct}%)</span>
            </div>
            <div class="progress-bar"><div class="progress-fill" style="width:${pct}%"></div></div>
          </div>`;
      }).join('');
  }


  const topList = document.getElementById('top-products');
  if (products.length === 0) {
    topList.innerHTML = '<p class="no-data">No products yet.</p>';
  } else {
    const sorted = [...products].sort((a, b) => parseFloat(b.price) - parseFloat(a.price)).slice(0, 5);
    topList.innerHTML = sorted.map((p, i) => `
      <div class="top-item">
        <span class="top-rank">#${i + 1}</span>
        <div class="top-info">
          <span class="top-name">${escHtml(p.name)}</span>
          <span class="top-cat">${escHtml(p.category)}</span>
        </div>
        <span class="top-price">$${parseFloat(p.price).toFixed(2)}</span>
      </div>`).join('');
  }


  const lowItems = products.filter(p => parseInt(p.stock) < 5);
  document.getElementById('low-count').textContent = lowItems.length;

  const lowList = document.getElementById('low-stock-list');
  if (lowItems.length === 0) {
    lowList.innerHTML = '<p class="no-alert">✓ All products have sufficient stock.</p>';
  } else {
    lowList.innerHTML = lowItems.map(p => `
      <div class="low-item">
        <i class="fa-solid fa-circle-exclamation"></i>
        <span>${escHtml(p.name)}</span>
        <span class="low-stock-num">${p.stock} left</span>
      </div>`).join('');
  }
}

function escHtml(str) {
  const d = document.createElement('div');
  d.textContent = str || '';
  return d.innerHTML;
}