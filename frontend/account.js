// Account dashboard and secure session sign-out. Uses the existing shopping session.
(() => {
  const $ = id => document.getElementById(id);
  const token = () => sessionStorage.getItem(shoppingKeys.token);
  let signingOut = false;
  const dashboard = $('account-dashboard');
  const fields = [
    ['first_name','FirstName','First Name'], ['last_name','LastName','Last Name'],
    ['email','Email','Email Address'], ['phone','Phone','Phone Number'],
    ['address','Address','Street Address'], ['city','City','City'],
    ['state','State','State'], ['zip','ZipCode','ZIP Code']
  ];
  function refreshMenu() {
    document.querySelectorAll('#drop2 [data-signout], [data-account-purchases]')
      .forEach(element => { element.hidden = !token(); });
  }
  async function request(path, method = 'GET', data) {
    const activeToken = token();
    if (!activeToken) throw new Error('Please sign in.');
    const headers = { Authorization: `Bearer ${activeToken}` };
    const options = { method, headers, cache: 'no-store' };
    if (path === '/api/auth/logout' && typeof AbortSignal.timeout === 'function') options.signal = AbortSignal.timeout(15000);
    if (data !== undefined) {
      headers['Content-Type'] = 'application/json';
      options.body = JSON.stringify(data);
    }
    const response = await fetch(accountAPI + path, options);
    if (response.status === 401) {
      clearShoppingSession();
      refreshMenu();
      if (dashboard) showSignedOut('Your session expired. Please sign in again.');
      else if (!signingOut) location.href = 'account.html';
      throw new Error('Session expired. Please sign in again.');
    }
    const result = await response.json();
    if (!response.ok) throw new Error(result.error || 'Request failed. Please try again.');
    if (token() !== activeToken) throw new Error('Your session changed.');
    return result;
  }
  function showSignedOut(message = '') {
    customer = null;
    if (!dashboard) return;
    dashboard.hidden = true;
    $('profile-details').replaceChildren();
    $('orders-list').replaceChildren();
    $('edit-profile-form').reset();
    $('edit-profile-form').hidden = true;
    $('account-loading').hidden = !message;
    $('account-loading').textContent = message;
    $('login-form').reset();
    showLogin();
  }
  async function signOut() {
    if (signingOut) return;
    signingOut = true;
    document.querySelectorAll('[data-signout]').forEach(b => b.disabled = true);
    let warning = '';
    try {
      if (token()) await request('/api/auth/logout', 'POST');
    } catch (error) {
      if (token()) warning = 'Signed out on this browser, but the server session could not be revoked. The server token may remain valid until expiration.';
    } finally {
      clearShoppingSession();
      if (warning) alert(warning);
      location.replace('account.html');
    }
  }
  let customer = null;
  refreshMenu();
  document.querySelectorAll('[data-signout]').forEach(b => b.addEventListener('click', signOut));
  if (!dashboard) return;
  let ordersLoaded = false;
  let ordersLoading = false;
  let editing = false;
  function status(message, error = false) {
    const node = $('account-status');
    node.hidden = !message;
    node.textContent = message;
    node.dataset.error = String(error);
  }
  function showProfile() {
    $('account-welcome').textContent = `Hello, ${customer.FirstName || 'Customer'}`;
    document.querySelector('.account-avatar').textContent = ((customer.FirstName || 'D')[0] + (customer.LastName || 'M')[0]).toUpperCase();
    $('profile-details').replaceChildren();
    for (const [key, column, label] of fields) {
      const group = document.createElement('div');
      const dt = document.createElement('dt'); dt.textContent = label;
      const dd = document.createElement('dd'); dd.textContent = customer[column] || 'Not provided';
      group.append(dt, dd); $('profile-details').append(group);
      $('edit-profile-form').elements[key].value = customer[column] || '';
    }
    $('edit-current-password').value = '';
    toggleEmailPassword();
  }
  function toggleEmailPassword() {
    const changed = $('edit-email').value.trim().toLowerCase() !== (customer?.Email || '').toLowerCase();
    $('email-password-field').hidden = !changed;
    $('edit-current-password').required = changed;
    if (!changed) $('edit-current-password').value = '';
  }
  function editMode(value) {
    editing = value;
    $('profile-details').hidden = value;
    $('edit-profile-form').hidden = !value;
    $('edit-profile').hidden = value;
    if (value) $('edit-first_name').focus();
  }
  $('edit-profile').addEventListener('click', () => { showProfile(); status(''); editMode(true); });
  $('cancel-edit').addEventListener('click', () => { showProfile(); editMode(false); status(''); });
  $('edit-email').addEventListener('input', toggleEmailPassword);
  $('edit-profile-form').addEventListener('submit', async event => {
    event.preventDefault();
    const form = event.currentTarget;
    const submit = form.querySelector('[type="submit"]');
    if (submit.disabled || !customer) return;
    submit.disabled = true; $('cancel-edit').disabled = true;
    status('Saving your information...');
    try {
      const data = Object.fromEntries(new FormData(form));
      if (!data.current_password) delete data.current_password;
      customer = await request('/api/me', 'PATCH', data);
      showProfile(); editMode(false); status('Your information has been updated.');
    } catch (error) { if (token()) status(error.message, true); }
    finally { $('edit-current-password').value = ''; submit.disabled = false; $('cancel-edit').disabled = false; }
  });
  const money = value => new Intl.NumberFormat('en-US', {style:'currency',currency:'USD'}).format(Number(value));
  function node(tag, content, className = '') {
    const el = document.createElement(tag); el.textContent = content; el.className = className; return el;
  }
  function makeOrder(order) {
    const entry = node('article', '', 'order-entry');
    const header = node('div', '', 'order-entry-header');
    const left = node('div', '');
    const date = new Date(order.OrderDate);
    left.append(node('h3', `Order #${order.OrderID}`), node('p', `${Number.isNaN(date.getTime()) ? 'Date unavailable' : date.toLocaleDateString()} · ${order.Status || 'Status unavailable'}`));
    const button = node('button', 'View Details', 'account-outline'); button.type = 'button'; button.setAttribute('aria-expanded','false');
    header.append(left, node('strong', money(order.TotalAmount)), button);
    const detail = node('div', ''); detail.hidden = true;
    let loaded = false;
    button.addEventListener('click', async () => {
      if (!detail.hidden) { detail.hidden = true; button.textContent = 'View Details'; button.setAttribute('aria-expanded','false'); return; }
      detail.hidden = false; button.textContent = 'Hide Details'; button.setAttribute('aria-expanded','true');
      if (loaded) return;
      button.disabled = true; detail.textContent = 'Loading order details...';
      try {
        const result = await request(`/api/my/orders/${encodeURIComponent(order.OrderID)}`);
        detail.replaceChildren();
        const list = node('ul', '', 'order-lines');
        for (const item of result.items || []) {
          const li = node('li',''); li.append(node('span', `${item.ProductName} × ${item.Quantity}`), node('strong', money(item.Subtotal))); list.append(li);
        }
        detail.append(list, node('p', `Shipping address: ${result.ShippingAddress || 'Not provided'}`), node('p', 'Order totals do not indicate payment; online payments are not enabled.'));
        loaded = true;
      } catch (error) { detail.textContent = error.message; }
      finally { button.disabled = false; }
    });
    entry.append(header, detail); return entry;
  }
  async function loadOrders(force = false) {
    if (ordersLoading || (ordersLoaded && !force)) return;
    ordersLoading = true; $('refresh-orders').disabled = true;
    $('orders-status').textContent = 'Loading your orders...';
    $('orders-list').replaceChildren();
    try {
      const orders = await request('/api/my/orders');
      if (!Array.isArray(orders)) throw new Error('Invalid order history response.');
      orders.forEach(order => $('orders-list').append(makeOrder(order)));
      $('orders-status').textContent = orders.length ? '' : 'You have not placed any orders yet.';
      ordersLoaded = true;
    } catch (error) { ordersLoaded = false; $('orders-status').textContent = error.message; }
    finally { ordersLoading = false; $('refresh-orders').disabled = false; }
  }
  function selectTab(tab) {
    if (!customer) return;
    const purchases = tab === 'purchases';
    $('profile-view').hidden = purchases;
    $('purchases-view').hidden = !purchases;
    document.querySelectorAll('[data-account-tab]').forEach(b => b.setAttribute('aria-current', String(b.dataset.accountTab === tab)));
    if (purchases) loadOrders();
  }
  document.querySelectorAll('[data-account-tab]').forEach(b => b.addEventListener('click', () => {
    const tab = b.dataset.accountTab;
    if (editing && tab === 'purchases') { showProfile(); editMode(false); status(''); }
    location.hash = tab; selectTab(tab);
  }));
  window.addEventListener('hashchange', () => selectTab(location.hash === '#purchases' ? 'purchases' : 'profile'));
  $('refresh-orders').addEventListener('click', () => loadOrders(true));
  async function initialize() {
    if (!token()) { showSignedOut(); return; }
    try {
      customer = await request('/api/me');
      if (!customer || !('FirstName' in customer)) throw new Error('The updated profile API is not deployed yet.');
      $('account-loading').hidden = true;
      $('login-panel').hidden = true; $('register-panel').hidden = true;
      dashboard.hidden = false;
      showProfile(); editMode(false);
      selectTab(location.hash === '#purchases' ? 'purchases' : 'profile');
    } catch (error) {
      if (!token()) return;
      const loading = $('account-loading'); loading.textContent = error.message + ' ';
      const retry = node('button', 'Retry', 'account-outline'); retry.type = 'button'; retry.addEventListener('click', initialize);
      loading.append(retry);
    }
  }
  initialize();
})();
