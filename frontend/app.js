
function list_function2() {
  const dropdown = document.getElementById('drop2');
  const expanded = dropdown.classList.toggle('show');
  document.querySelector('.dropbtn').setAttribute('aria-expanded', String(expanded));
}

function dropclick(event) {
  if (!event.target.matches('.dropbtn')) {
    let dropdowns = document.getElementsByClassName("dropdown");

    for (let i = 0; i < dropdowns.length; i++) {
      let openDropdown = dropdowns[i];

      if (openDropdown.classList.contains('show')) {
        openDropdown.classList.remove('show');
      }
    }
  }
}

let selectedCategory = 'all';
filterSelection('all');

function filterSelection(c) {
  selectedCategory = c;
  let x, i;
  x = document.getElementsByClassName("filterDiv");

  if (c == "all") c = "";

  for (i = 0; i < x.length; i++) {
    RemoveClass(x[i], "show");

    if (x[i].className.indexOf(c) > -1) {
      AddClass(x[i], "show");
    }
  }
}

function AddClass(element, name) {
  let i, arr1, arr2;

  arr1 = element.className.split(" ");
  arr2 = name.split(" ");

  for (i = 0; i < arr2.length; i++) {
    if (arr1.indexOf(arr2[i]) == -1) {
      element.className += " " + arr2[i];
    }
  }
}

function RemoveClass(element, name) {
  let i, arr1, arr2;

  arr1 = element.className.split(" ");
  arr2 = name.split(" ");

  for (i = 0; i < arr2.length; i++) {
    while (arr1.indexOf(arr2[i]) > -1) {
      arr1.splice(arr1.indexOf(arr2[i]), 1);
    }
  }

  element.className = arr1.join(" ");
}

const btnContainer = document.getElementById("products");

if (btnContainer) {
  const btns = btnContainer.getElementsByClassName("btn");

  for (let i = 0; i < btns.length; i++) {
    btns[i].addEventListener("click", function() {
      const current = btnContainer.getElementsByClassName("active");

      if (current.length > 0) {
        current[0].classList.remove("active");
      }

      this.className += " active";
    });
  }
}

async function productfetch() {
  const response = await fetch(
    'https://deli-mart-api.onrender.com/api/products',
    { cache: 'no-store' }
  );

  if (!response.ok) {
    throw new Error(`Product request failed: HTTP ${response.status}`);
  }

  const products = await response.json();

  if (!Array.isArray(products)) {
    throw new Error('Invalid product response');
  }

  return products;
}

const container = document.getElementById('data-container');

const categories = {
  1: 'beverages',
  2: 'snacks',
  3: 'dairy',
  4: 'bakery',
  5: 'frozen_foods',
  6: 'fruits_and_vegetables',
  7: 'meat'
};

const productImages = {
  'PROD-001': 'images/products/bananas.jpg',
  'PROD-002': 'images/products/apples.jpg',
  'PROD-003': 'images/products/whole-milk.jpg',
  'PROD-004': 'images/products/white-bread.jpg',
  'PROD-005': 'images/products/orange-juice.jpg'
};

function createProductImage(product) {
  const imageBox = document.createElement('div');
  imageBox.className = 'product-image';

  const sources = [...new Set([
    product.ImageURL,
    productImages[product.SKU]
  ].filter(Boolean))];

  const placeholder = document.createElement('span');
  placeholder.className = 'product-description';
  placeholder.textContent = 'Image unavailable';

  if (sources.length === 0) {
    imageBox.appendChild(placeholder);
    return imageBox;
  }

  const image = document.createElement('img');
  image.alt = product.ProductName;
  image.loading = 'lazy';

  let sourceIndex = 0;

  image.addEventListener('error', () => {
    sourceIndex++;

    if (sourceIndex < sources.length) {
      image.src = sources[sourceIndex];
    } else {
      imageBox.replaceChildren(placeholder);
    }
  });

  imageBox.appendChild(image);
  image.src = sources[sourceIndex];

  return imageBox;
}

function showCatalogStatus(message) {
  const status = document.createElement('p');
  status.className = 'catalog-status';
  status.textContent = message;
  status.setAttribute('role', 'status');
  container.replaceChildren(status);
}

function createProductCard(product) {
  const category = categories[product.CategoryID] || 'uncategorized';
  const card = document.createElement('article');
  card.classList.add('filterDiv', category);

  const imageBox = createProductImage(product);

  const name = document.createElement('h3');
  name.className = 'product-name';
  name.textContent = product.ProductName;

  const description = document.createElement('p');
  description.className = 'product-description';
  description.textContent = product.Description || '';

  const price = document.createElement('p');
  price.className = 'product-price';
  price.textContent = `$${Number(product.Price).toFixed(2)}`;

  if (product.Unit) {
    const unit = document.createElement('span');
    unit.className = 'product-unit';
    unit.textContent = ` / ${product.Unit}`;
    price.appendChild(unit);
  }

  const stock = document.createElement('p');
  stock.className = 'product-stock';
  stock.textContent = stockLimit(product) > 0
    ? `${stockLimit(product)} available` : 'Out of Stock';
  card.append(imageBox, name, description, price, stock, createLocalAddButton(product));
  return card;
}

if (container) {
  showCatalogStatus('Loading products...');

  loadShoppingCatalog()
    .then(products => {
      if (products.length === 0) {
        showCatalogStatus('No products found.');
        return;
      }

      products.sort((a, b) => a.CategoryID - b.CategoryID);
      container.replaceChildren();

      products.forEach(product => {
        container.appendChild(createProductCard(product));
      });

      filterSelection(selectedCategory);
    })
    .catch(error => {
      console.error('Error fetching products:', error);
      showCatalogStatus('Unable to load products. Refresh the page to try again.');
    });
}


// Customer registration and authentication
const accountAPI = 'https://deli-mart-api.onrender.com';

function showRegistration() {
  document.getElementById('login-panel').hidden = true;
  document.getElementById('register-panel').hidden = false;
}

function showLogin() {
  document.getElementById('register-panel').hidden = true;
  document.getElementById('login-panel').hidden = false;
}

async function accountRequest(endpoint, data) {
  const response = await fetch(accountAPI + endpoint, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(data)
  });
  const result = await response.json();
  if (!response.ok) throw new Error(result.error || result.message || 'Request failed.');
  return result;
}

const registration = document.getElementById('registration');
if (registration) {
  registration.addEventListener('submit', async event => {
    event.preventDefault();
    const data = Object.fromEntries(new FormData(registration));
    if (data.password !== data.confirm_password) {
      alert('Passwords do not match.');
      return;
    }
    for (const key of ['first_name', 'last_name', 'email', 'phone', 'address', 'city', 'state', 'zip']) {
      data[key] = data[key].trim();
      if (!data[key]) { alert('All customer information fields are required.'); return; }
    }
    const button = registration.querySelector('button[type="submit"]');
    button.disabled = true;
    try {
      const result = await accountRequest('/api/auth/register', data);
      alert(result.message || 'Account created successfully.');
      registration.reset();
      showLogin();
      document.getElementById('login-email').value = data.email;
    } catch (error) {
      alert(error.message);
    } finally {
      button.disabled = false;
    }
  });
}

const loginForm = document.getElementById('login-form');
if (loginForm) {
  loginForm.addEventListener('submit', async event => {
    event.preventDefault();
    const data = Object.fromEntries(new FormData(loginForm));
    const button = loginForm.querySelector('button[type="submit"]');
    button.disabled = true;
    try {
      const result = await accountRequest('/api/auth/login', data);
      if (!result.token) throw new Error('Login token was not received.');
      startShoppingSession(result.token);
      try { await loadShoppingCatalog(); }
      catch (error) { console.error('Initial inventory loading failed:', error); }
      if (location.hash === '#purchases') location.reload();
      else window.location.href = 'products.html';
    } catch (error) {
      alert(error.message);
    } finally {
      button.disabled = false;
    }
  });
}
