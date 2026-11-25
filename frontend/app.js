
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

filterSelection('all');

function filterSelection(c) {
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
  try {
    const response = await fetch(
      'https://deli-mart-api.onrender.com/api/products'
    );

    if (!response.ok) {
      throw new Error('Failed to load products');
    }

    const products = await response.json();

    return products;

  } catch (error) {
    console.error('Error fetching products:', error);
    return [];
  }
}

const container = document.getElementById('data-container');

const categories = {
  1: "beverages",
  2: "snacks",
  3: "dairy",
  4: "bakery",
  5: "frozen_foods",
  6: "fruits_and_vegetables",
  7: "meat"
};

if (container) {
  productfetch().then(products => {

    if (products.length === 0) {
      container.textContent = 'No products found.';
      return;
    }

    products.sort(function(a, b) {
      return a.CategoryID - b.CategoryID;
    });

    products.forEach(product => {
      const listitem = document.createElement('div');

      listitem.classList.add('filterDiv');
      listitem.classList.add(categories[product.CategoryID]);

      listitem.textContent = `${product.ProductName} - $${product.Price}`;

      container.appendChild(listitem);
    });

    filterSelection("all");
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
