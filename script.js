// Cardápio Inicial (Dados de Exemplo)
const initialMenu = [
    {
        id: 1,
        title: "Pizza Média Calabresa",
        desc: "Massa caseira, molho especial, queijo e calabresa.",
        price: 29.90,
        img: "https://img.freepik.com/fotos-gratis/pizza-de-pepperoni-fresca-e-saborosa_144627-24383.jpg",
        category: "pizzas"
    },
    {
        id: 2,
        title: "X-Bacon Artesanal",
        desc: "Hambúrguer 180g, queijo cheddar, bacon crocante.",
        price: 22.50,
        img: "https://img.freepik.com/fotos-gratis/hamburguer-saboroso-isolado-no-fundo-branco-fast-food-de-hamburguer-fresco-com-carne-e-queijo_90220-1063.jpg",
        category: "burgers"
    },
    {
        id: 3,
        title: "X-Salada Artesanal",
        desc: "Hambúrguer 180g, queijo cheddar, Alface, Tomate, Cebola.",
        price: 22.50,
        img: "https://t3.ftcdn.net/jpg/12/98/93/56/360_F_1298935654_5jgCT0UpdsWo2VV6f9aBXGKsFftGBDch.jpg",
        category: "burgers"
    },
    {
        id: 4,
        title: "Coca-Cola Lata",
        desc: "350ml bem gelada.",
        price: 5.00,
        img: "https://encrypted-tbn0.gstatic.com/images?q=tbn:ANd9GcR_u2C4xXVYxWkC0-mJ6xO1sX-J-k_X-k-X-k&usqp=CAU",
        category: "bebidas"
    }
];

// Estado da Aplicação
let menu = JSON.parse(localStorage.getItem('restaurantMenu')) || initialMenu;
let cart = [];

// Elementos DOM
const menuGrid = document.getElementById('menu-grid');
const cartModal = document.getElementById('cart-modal');
const cartItemsContainer = document.getElementById('cart-items');
const cartTotalElement = document.getElementById('cart-total');
const cartCountElement = document.getElementById('cart-count');
const adminPanel = document.getElementById('admin-panel');

// Renderizar Menu
function renderMenu(filter = 'all') {
    menuGrid.innerHTML = '';
    
    const itemsToShow = filter === 'all' 
        ? menu 
        : menu.filter(item => item.category === filter);

    itemsToShow.forEach(item => {
        const card = document.createElement('div');
        card.className = 'card';
        card.innerHTML = `
            <img src="${item.img}" alt="${item.title}" class="card-img">
            <div class="card-info">
                <h3>${item.title}</h3>
                <p>${item.desc}</p>
                <div class="card-footer">
                    <span class="price">R$ ${parseFloat(item.price).toFixed(2)}</span>
                    <button class="add-btn" onclick="addToCart(${item.id})">
                        <i class="fa-solid fa-plus"></i>
                    </button>
                </div>
            </div>
        `;
        menuGrid.appendChild(card);
    });
}

// Filtrar Categorias
function filterMenu(category) {
    // Atualizar classe ativa na sidebar
    document.querySelectorAll('.sidebar li').forEach(li => li.classList.remove('active'));
    event.currentTarget.classList.add('active');
    renderMenu(category);
}

// Carrinho: Adicionar
function addToCart(id) {
    const item = menu.find(p => p.id === id);
    const existingItem = cart.find(i => i.id === id);

    if (existingItem) {
        existingItem.qty++;
    } else {
        cart.push({ ...item, qty: 1 });
    }
    updateCart();
}

// Carrinho: Remover
function removeFromCart(id) {
    const index = cart.findIndex(i => i.id === id);
    if (cart[index].qty > 1) {
        cart[index].qty--;
    } else {
        cart.splice(index, 1);
    }
    updateCart();
}

// Atualizar UI do Carrinho
function updateCart() {
    cartItemsContainer.innerHTML = '';
    let total = 0;
    let count = 0;

    cart.forEach(item => {
        total += item.price * item.qty;
        count += item.qty;
        
        const itemElement = document.createElement('div');
        itemElement.className = 'cart-item';
        itemElement.innerHTML = `
            <div>
                <strong>${item.title}</strong>
                <br>
                <small>R$ ${item.price.toFixed(2)} x ${item.qty}</small>
            </div>
            <div>
                <button onclick="removeFromCart(${item.id})" style="background:red; color:white; border:none; border-radius:50%; width:25px; height:25px;">-</button>
                <button onclick="addToCart(${item.id})" style="background:green; color:white; border:none; border-radius:50%; width:25px; height:25px;">+</button>
            </div>
        `;
        cartItemsContainer.appendChild(itemElement);
    });

    cartTotalElement.innerText = `R$ ${total.toFixed(2)}`;
    cartCountElement.innerText = count;
}

// Alternar Visibilidade do Carrinho
function toggleCart() {
    cartModal.classList.toggle('hidden');
}

// --- LÓGICA DO ADMIN ---

function toggleAdminMode() {
    // Simples senha para evitar acesso acidental dos clientes
    const password = prompt("Digite a senha de administrador:");
    if (password === "admin123") { // Senha simples
        adminPanel.classList.toggle('hidden');
        alert("Modo Admin Ativado!");
    } else {
        alert("Senha incorreta.");
    }
}

function addItem() {
    const title = document.getElementById('new-title').value;
    const desc = document.getElementById('new-desc').value;
    const price = document.getElementById('new-price').value;
    const img = document.getElementById('new-img').value;
    const cat = document.getElementById('new-cat').value;

    if (!title || !price) {
        alert("Preencha pelo menos nome e preço!");
        return;
    }

    const newItem = {
        id: Date.now(), // ID único baseado no tempo
        title,
        desc,
        price: parseFloat(price),
        img: img || "https://via.placeholder.com/150", // Imagem padrão se vazia
        category: cat
    };

    menu.push(newItem);
    localStorage.setItem('restaurantMenu', JSON.stringify(menu)); // Salva no navegador
    renderMenu();
    
    // Limpar campos
    document.getElementById('new-title').value = '';
    document.getElementById('new-desc').value = '';
    document.getElementById('new-price').value = '';
    document.getElementById('new-img').value = '';
    
    alert("Item adicionado com sucesso!");
}

// --- WHATSAPP ---

function checkoutWhatsApp() {
    if (cart.length === 0) {
        alert("Seu carrinho está vazio!");
        return;
    }

    let message = "Olá! Gostaria de fazer um pedido:\n\n";
    let total = 0;

    cart.forEach(item => {
        const subtotal = item.price * item.qty;
        message += `*${item.qty}x ${item.title}* - R$ ${subtotal.toFixed(2)}\n`;
        total += subtotal;
    });

    message += `\n*Total: R$ ${total.toFixed(2)}*`;
    message += `\n\nAguardo confirmação!`;

    // COLOCAR SEU NÚMERO AQUI (DDD + NÚMERO, APENAS DÍGITOS)
    const phoneNumber = "5599984323844"; 
    
    const url = `https://wa.me/${phoneNumber}?text=${encodeURIComponent(message)}`;
    
    window.open(url, '_blank');
}

// Inicializar
renderMenu();