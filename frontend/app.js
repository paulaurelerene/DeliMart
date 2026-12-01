
function list_function2() {
  document.getElementById("drop2").classList.toggle("show");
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

function openform() {
  document.getElementById("form").style.display = "block";
}

function closeform() {
  document.getElementById("form").style.display = "none";
}

async function productfetch() {
  const response = await fetch(
    'https://deli-mart-api.onrender.com/api/products'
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

  card.append(imageBox, name, description, price);

  return card;
}

if (container) {
  showCatalogStatus('Loading products...');

  productfetch()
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

      showCatalogStatus(
        'Unable to load products. Refresh the page to try again.'
      );
    });
}

const registration = document.getElementById("registration");

if (registration) {
  registration.addEventListener("submit", async function(event) {
    event.preventDefault();

    const users = {
      email: document.getElementById("email").value,
      username: document.getElementById("username").value,
      password: document.getElementById("password").value
    };

    try {
      const response = await fetch(
        "https://deli-mart-api.onrender.com/api/auth/register",
        {
          method: "POST",
          headers: {
            "Content-Type": "application/json"
          },
          body: JSON.stringify(users)
        }
      );

      const result = await response.json();
      alert(result.message);

    } catch (error) {
      console.error("Registration error:", error);
      alert("Could not complete");
    }
  });
}
