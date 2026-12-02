import type { AllergenId, CategoryId, Locale, OrderStatus } from "@/types/menu";
import { EXTRA_TRANSLATIONS, type ExtraTranslationDictionary } from "@/i18n/extra";

export const CATEGORY_ORDER: CategoryId[] = [
  "montados",
  "pannini",
  "hamburguesas",
  "pizzas",
  "acompanamientos",
];

export const ALLERGEN_ORDER: AllergenId[] = [
  "gluten",
  "crustaceans",
  "eggs",
  "fish",
  "dairy",
];

const INGREDIENT_TRANSLATIONS: Record<string, { en: string; pt: string }> = {
  Pollo: { en: "Chicken", pt: "Frango" },
  Lechuga: { en: "Lettuce", pt: "Alface" },
  Queso: { en: "Cheese", pt: "Queijo" },
  Mahonesa: { en: "Mayonnaise", pt: "Maionese" },
  "Chorizo picante": { en: "Spicy chorizo", pt: "Chouriço picante" },
  Langostino: { en: "King prawn", pt: "Camarão" },
  "Ali-oli": { en: "Ali-oli", pt: "Ali-oli" },
  Lomo: { en: "Pork loin", pt: "Lombo" },
  "Tomate natural": { en: "Fresh tomato", pt: "Tomate natural" },
  "Salsa verde": { en: "Green sauce", pt: "Molho verde" },
  Bacón: { en: "Bacon", pt: "Bacon" },
  Melva: { en: "Frigate tuna", pt: "Melva" },
  "Pimiento rojo": { en: "Roasted red pepper", pt: "Pimento vermelho" },
  "Jamón serrano": { en: "Serrano ham", pt: "Presunto" },
  Atún: { en: "Tuna", pt: "Atum" },
  "Tortilla de patatas": { en: "Spanish potato omelette", pt: "Tortilha de batata" },
  "Mojo picón": { en: "Mojo picón sauce", pt: "Molho mojo picón" },
  Salchicha: { en: "Sausage", pt: "Salsicha" },
  Salchichas: { en: "Sausages", pt: "Salsichas" },
  "Pan de perrito": { en: "Hot dog bun", pt: "Pão de cachorro" },
  "Huevo a la plancha": { en: "Fried egg", pt: "Ovo na chapa" },
  Huevo: { en: "Egg", pt: "Ovo" },
  Chorizo: { en: "Chorizo", pt: "Chouriço" },
  Anchoa: { en: "Anchovy", pt: "Anchova" },
  "Queso fresco": { en: "Fresh cheese", pt: "Queijo fresco" },
  Kebab: { en: "Kebab", pt: "Kebab" },
  "Patatas fritas": { en: "French fries", pt: "Batatas fritas" },
  "Salsa de yogur": { en: "Yogurt sauce", pt: "Molho de iogurte" },
  Calamares: { en: "Calamari", pt: "Lulas" },
  "Salsa de tomate": { en: "Tomato sauce", pt: "Molho de tomate" },
  "Jamón york": { en: "Cooked ham", pt: "Fiambre" },
  "Queso rallado": { en: "Grated cheese", pt: "Queijo ralado" },
  Peperoni: { en: "Pepperoni", pt: "Pepperoni" },
  Tomate: { en: "Tomato", pt: "Tomate" },
  Mozzarella: { en: "Mozzarella", pt: "Mozzarella" },
  "Carne ibérica": { en: "Iberian pork patty", pt: "Carne ibérica" },
  Cebolla: { en: "Onion", pt: "Cebola" },
  "Prueba de chorizo picante": {
    en: "Spicy chorizo mince",
    pt: "Picado de chouriço picante",
  },
  "Salsa de 4 quesos": { en: "Four-cheese sauce", pt: "Molho de 4 queijos" },
  "Ingredientes de la casa": { en: "House special blend", pt: "Ingredientes da casa" },
};

export function translateIngredient(ingredient: string, locale: Locale): string {
  if (locale === "es") return ingredient;
  return INGREDIENT_TRANSLATIONS[ingredient]?.[locale] ?? ingredient;
}

export interface BaseTranslationDictionary {
  brand: {
    title: string;
    since: string;
    tagline: string;
    selfService: string;
    heroTitleLine1: string;
    heroTitleLine2: string;
    heroSubtitle: string;
    exploreMenu: string;
    myOrders: string;
    adminPanel: string;
    installApp: string;
  };
  nav: {
    menu: string;
    orders: string;
    admin: string;
    cart: string;
    signIn: string;
    signOut: string;
    account: string;
    skipToContent: string;
    toggleTheme: string;
    language: string;
    accessibility: string;
  };
  categories: Record<CategoryId, { label: string; subtitle: string }>;
  allergens: Record<AllergenId, { label: string; short: string }>;
  menu: {
    searchPlaceholder: string;
    allCategories: string;
    onlyNew: string;
    allergenFilterTitle: string;
    allergenFilterHint: string;
    hideAllergen: string;
    clearFilters: string;
    inStock: string;
    outOfStock: string;
    novelty: string;
    add: string;
    customize: string;
    ingredients: string;
    allergensLabel: string;
    noResults: string;
    itemsCount: string;
    showingOf: string;
  };
  customizeModal: {
    title: string;
    removeIngredientsHint: string;
    removedBadge: string;
    kitchenNotes: string;
    notesPlaceholder: string;
    quantity: string;
    addToOrder: string;
    close: string;
  };
  cart: {
    title: string;
    emptyTitle: string;
    emptySubtitle: string;
    subtotal: string;
    payAtPickup: string;
    customerName: string;
    customerNamePlaceholder: string;
    customerPhone: string;
    customerPhonePlaceholder: string;
    pickupType: string;
    pickupBar: string;
    pickupTakeaway: string;
    paymentMethod: string;
    paymentCash: string;
    paymentCard: string;
    orderNotes: string;
    orderNotesPlaceholder: string;
    confirmOrder: string;
    placingOrder: string;
    without: string;
    orderSuccessTitle: string;
    orderSuccessSubtitle: string;
    orderCodeLabel: string;
    newOrder: string;
    guestNote: string;
    loginForHistory: string;
  };
  auth: {
    titleLogin: string;
    titleRegister: string;
    subtitle: string;
    nameLabel: string;
    emailLabel: string;
    passwordLabel: string;
    submitLogin: string;
    submitRegister: string;
    switchToRegister: string;
    switchToLogin: string;
    continueAsGuest: string;
    errorInvalid: string;
    errorExists: string;
    errorGeneric: string;
  };
  orders: {
    title: string;
    subtitle: string;
    empty: string;
    repeatOrder: string;
    status: Record<OrderStatus, string>;
    pickupBar: string;
    pickupTakeaway: string;
    paymentCash: string;
    paymentCard: string;
  };
  admin: {
    title: string;
    subtitle: string;
    backToStore: string;
    lockedTitle: string;
    lockedSubtitle: string;
    tabs: {
      billing: string;
      products: string;
      orders: string;
      qr: string;
    };
    kpis: {
      monthlyRevenue: string;
      monthlyOrders: string;
      avgTicket: string;
      inStockCount: string;
    };
    billing: {
      chartTitle: string;
      chartSubtitle: string;
      monthFilter: string;
      exportCsv: string;
      topProducts: string;
      unitsSold: string;
      noData: string;
    };
    products: {
      addProduct: string;
      editProduct: string;
      deleteProduct: string;
      confirmDelete: string;
      numberLabel: string;
      categoryLabel: string;
      priceLabel: string;
      nameEs: string;
      nameEn: string;
      namePt: string;
      descEs: string;
      ingredientsLabel: string;
      addIngredientPlaceholder: string;
      addIngredientBtn: string;
      allergensLabel: string;
      inStockLabel: string;
      isNewLabel: string;
      save: string;
      cancel: string;
      stockToggle: string;
      noveltyToggle: string;
    };
    orders: {
      title: string;
      allStatuses: string;
      changeStatus: string;
      noOrders: string;
    };
    qr: {
      title: string;
      subtitle: string;
      targetUrlLabel: string;
      printA4: string;
      downloadPng: string;
      posterHeading: string;
      posterSubheading: string;
      posterStep1: string;
      posterStep2: string;
      posterStep3: string;
      posterFooter: string;
    };
    modeLocalBadge: string;
    modeLiveBadge: string;
  };
  accessibility: {
    title: string;
    fontSize: string;
    highContrast: string;
    dyslexicFont: string;
    reduceMotion: string;
    highlightLinks: string;
    reset: string;
    close: string;
  };
  cookies: {
    title: string;
    description: string;
    acceptAll: string;
    rejectOptional: string;
    configure: string;
    savePreferences: string;
    necessaryTitle: string;
    necessaryDesc: string;
    preferencesTitle: string;
    preferencesDesc: string;
    analyticsTitle: string;
    analyticsDesc: string;
    alwaysActive: string;
    manageLink: string;
  };
  footer: {
    rights: string;
    securityNote: string;
    allergensDisclaimer: string;
  };
}

const BASE_TRANSLATIONS: Record<Locale, BaseTranslationDictionary> = {
  es: {
    brand: {
      title: "PUB RUBIO",
      since: "Desde 1987",
      tagline: "Montados, panninis, hamburguesas ibéricas y pizzas recién hechas",
      selfService: "Autoservicio · Pago al recoger en barra",
      heroTitleLine1: "La carta de siempre,",
      heroTitleLine2: "lista sin esperas.",
      heroSubtitle:
        "Elige tus montados, panninis, hamburguesas de carne ibérica o pizzas, personaliza los ingredientes, filtra por alérgenos y recoge tu pedido recién hecho en barra.",
      exploreMenu: "Ver la carta",
      myOrders: "Mis pedidos",
      adminPanel: "Panel Admin",
      installApp: "Instalar App",
    },
    nav: {
      menu: "Carta",
      orders: "Mis Pedidos",
      admin: "Admin",
      cart: "Pedido",
      signIn: "Entrar",
      signOut: "Salir",
      account: "Cuenta",
      skipToContent: "Saltar al contenido principal",
      toggleTheme: "Cambiar modo claro/oscuro",
      language: "Idioma",
      accessibility: "Accesibilidad",
    },
    categories: {
      montados: {
        label: "Montados",
        subtitle: "Clásicos calientes en pan crujiente",
      },
      pannini: {
        label: "Pannini",
        subtitle: "Gratinados al horno al momento",
      },
      hamburguesas: {
        label: "Hamburguesas",
        subtitle: "100% carne ibérica a la plancha",
      },
      pizzas: {
        label: "Pizzas",
        subtitle: "Artesanales con masa crujiente · 9,00€",
      },
      acompanamientos: {
        label: "Acompañamientos",
        subtitle: "Para compartir o completar tu pedido",
      },
    },
    allergens: {
      gluten: { label: "Cereales con gluten", short: "Gluten" },
      crustaceans: { label: "Crustáceos / Marisco", short: "Marisco" },
      eggs: { label: "Huevo", short: "Huevo" },
      fish: { label: "Pescado", short: "Pescado" },
      dairy: { label: "Lácteos", short: "Lácteos" },
    },
    menu: {
      searchPlaceholder: "Buscar por nº, plato o ingrediente (ej. 15, bacón, kebab)...",
      allCategories: "Toda la carta",
      onlyNew: "Solo novedades",
      allergenFilterTitle: "Filtro de alérgenos",
      allergenFilterHint: "Pulsa para ocultar platos que contengan:",
      hideAllergen: "Ocultar",
      clearFilters: "Limpiar filtros",
      inStock: "Disponible",
      outOfStock: "Agotado",
      novelty: "Novedad",
      add: "Añadir",
      customize: "Personalizar",
      ingredients: "Ingredientes",
      allergensLabel: "Alérgenos",
      noResults: "No hay platos que coincidan con tus filtros actuales.",
      itemsCount: "platos",
      showingOf: "Mostrando",
    },
    customizeModal: {
      title: "Personalizar plato",
      removeIngredientsHint: "Desmarca cualquier ingrediente que prefieras quitar:",
      removedBadge: "Sin",
      kitchenNotes: "Notas para cocina (opcional)",
      notesPlaceholder: "Ej. Carne muy hecha, sin sal, cortar por la mitad...",
      quantity: "Cantidad",
      addToOrder: "Añadir al pedido",
      close: "Cerrar",
    },
    cart: {
      title: "Tu pedido",
      emptyTitle: "Tu bandeja está vacía",
      emptySubtitle: "Añade montados, pizzas o hamburguesas desde la carta.",
      subtotal: "Total a pagar en barra",
      payAtPickup: "Pago en efectivo o tarjeta al recoger en barra",
      customerName: "Tu nombre",
      customerNamePlaceholder: "Ej. Ana García",
      customerPhone: "Teléfono (opcional)",
      customerPhonePlaceholder: "Ej. 600 000 000",
      pickupType: "Tipo de recogida",
      pickupBar: "Consumo en local / barra",
      pickupTakeaway: "Para llevar",
      paymentMethod: "Forma de pago al recoger",
      paymentCash: "Efectivo",
      paymentCard: "Tarjeta",
      orderNotes: "Observaciones generales (opcional)",
      orderNotesPlaceholder: "Ej. Todo junto en bolsa, servilletas extra...",
      confirmOrder: "Confirmar pedido",
      placingOrder: "Enviando pedido...",
      without: "Sin",
      orderSuccessTitle: "¡Pedido registrado!",
      orderSuccessSubtitle:
        "Tu pedido ya está en nuestro sistema. Muestra este código en barra al recogerlo.",
      orderCodeLabel: "Código de recogida",
      newOrder: "Hacer otro pedido",
      guestNote: "Para hacer el pedido necesitas una cuenta",
      loginForHistory: "Entrar o registrarse",
    },
    auth: {
      titleLogin: "Iniciar sesión",
      titleRegister: "Crear cuenta",
      subtitle: "Accede a tu historial de pedidos o entra como administrador.",
      nameLabel: "Nombre completo",
      emailLabel: "Correo electrónico",
      passwordLabel: "Contraseña",
      submitLogin: "Entrar",
      submitRegister: "Crear cuenta",
      switchToRegister: "¿No tienes cuenta? Regístrate",
      switchToLogin: "¿Ya tienes cuenta? Inicia sesión",
      continueAsGuest: "Seguir viendo la carta",
      errorInvalid: "Correo o contraseña incorrectos.",
      errorExists: "Ya existe una cuenta con ese correo.",
      errorGeneric: "No se pudo completar la operación. Revisa los datos.",
    },
    orders: {
      title: "Historial de pedidos",
      subtitle: "Consulta tus pedidos realizados y repítelos con un solo clic.",
      empty: "Todavía no has realizado ningún pedido.",
      repeatOrder: "Repetir pedido",
      status: {
        pending: "Recibido",
        preparing: "En cocina",
        ready: "Listo para recoger",
        completed: "Entregado",
        cancelled: "Cancelado",
      },
      pickupBar: "En barra / local",
      pickupTakeaway: "Para llevar",
      paymentCash: "Efectivo",
      paymentCard: "Tarjeta",
    },
    admin: {
      title: "Panel de Administración",
      subtitle: "Control de carta, existencias, novedades, facturación mensual y QR A4",
      backToStore: "Volver a la carta",
      lockedTitle: "Acceso restringido a administradores",
      lockedSubtitle:
        "Inicia sesión con la cuenta de administrador de Pub Rubio para gestionar existencias, carta y facturación.",
      tabs: {
        billing: "Facturación",
        products: "Carta y Stock",
        orders: "Pedidos",
        qr: "Cartel QR A4",
      },
      kpis: {
        monthlyRevenue: "Facturación del mes",
        monthlyOrders: "Pedidos del mes",
        avgTicket: "Ticket medio",
        inStockCount: "Platos disponibles",
      },
      billing: {
        chartTitle: "Evolución de facturación mensual",
        chartSubtitle: "Últimos 6 meses (excluyendo pedidos cancelados)",
        monthFilter: "Mes seleccionado",
        exportCsv: "Exportar CSV",
        topProducts: "Productos más vendidos del mes",
        unitsSold: "uds.",
        noData: "Sin ventas registradas en este periodo.",
      },
      products: {
        addProduct: "Nuevo producto",
        editProduct: "Editar producto",
        deleteProduct: "Eliminar",
        confirmDelete: "¿Seguro que quieres eliminar este producto de la carta?",
        numberLabel: "Número en carta (opcional)",
        categoryLabel: "Categoría",
        priceLabel: "Precio (€)",
        nameEs: "Nombre (Español)",
        nameEn: "Nombre (Inglés)",
        namePt: "Nombre (Portugués)",
        descEs: "Descripción corta (Español, opcional)",
        ingredientsLabel: "Ingredientes del producto",
        addIngredientPlaceholder: "Añadir ingrediente (ej. Queso cheddar)...",
        addIngredientBtn: "Añadir",
        allergensLabel: "Alérgenos presentes",
        inStockLabel: "Disponible en stock",
        isNewLabel: "Marcar como Novedad",
        save: "Guardar cambios",
        cancel: "Cancelar",
        stockToggle: "En stock",
        noveltyToggle: "Novedad",
      },
      orders: {
        title: "Gestión de pedidos",
        allStatuses: "Todos los estados",
        changeStatus: "Estado",
        noOrders: "No hay pedidos registrados todavía.",
      },
      qr: {
        title: "Generador de Cartel QR imprimible en A4",
        subtitle:
          "Imprime este cartel en un folio A4 para colgar en mesas, barra o escaparate. Al escanearlo, los clientes acceden directamente a la app.",
        targetUrlLabel: "Enlace de destino del QR",
        printA4: "Imprimir folio A4",
        downloadPng: "Descargar QR (PNG)",
        posterHeading: "PIDE DESDE TU MÓVIL",
        posterSubheading: "Escanea el código QR para ver la carta y hacer tu pedido",
        posterStep1: "1. Escanea el QR con tu cámara",
        posterStep2: "2. Elige tus platos y alérgenos",
        posterStep3: "3. Recoge y paga en barra",
        posterFooter: "Carta disponible en Español · English · Português",
      },
      modeLocalBadge: "Sin conexión al servidor (configura Nhost)",
      modeLiveBadge: "Conectado a Nhost · tiempo real",
    },
    accessibility: {
      title: "Accesibilidad (WCAG 2.1)",
      fontSize: "Tamaño del texto",
      highContrast: "Alto contraste",
      dyslexicFont: "Fuente legible (dislexia)",
      reduceMotion: "Reducir animaciones",
      highlightLinks: "Resaltar enlaces y foco",
      reset: "Restablecer",
      close: "Cerrar panel",
    },
    cookies: {
      title: "Privacidad y Cookies",
      description:
        "Usamos cookies técnicas necesarias para tu sesión y carrito, y opcionales para recordar idioma, tema y accesibilidad.",
      acceptAll: "Aceptar todas",
      rejectOptional: "Solo necesarias",
      configure: "Configurar",
      savePreferences: "Guardar preferencias",
      necessaryTitle: "Cookies estrictamente necesarias",
      necessaryDesc: "Mantienen tu sesión segura, tu carrito y el consentimiento.",
      preferencesTitle: "Cookies de preferencias",
      preferencesDesc: "Recuerdan tu idioma, modo claro/oscuro y ajustes de accesibilidad.",
      analyticsTitle: "Analítica interna anónima",
      analyticsDesc: "Ayuda a Pub Rubio a conocer los platos más consultados sin rastreo externo.",
      alwaysActive: "Siempre activas",
      manageLink: "Preferencias de cookies",
    },
    footer: {
      rights: "Pub Rubio · Desde 1987 · Todos los derechos reservados.",
      securityNote: "Conexión cifrada · PWA instalable",
      allergensDisclaimer:
        "Información de alérgenos conforme al Reglamento (UE) 1169/2011. Si tienes una alergia severa, avisa en barra.",
    },
  },

  en: {
    brand: {
      title: "PUB RUBIO",
      since: "Since 1987",
      tagline: "Hot montados, grilled panninis, Iberian burgers & stone-baked pizzas",
      selfService: "Self-service · Pay at the bar on pickup",
      heroTitleLine1: "The classic menu,",
      heroTitleLine2: "ready without the wait.",
      heroSubtitle:
        "Choose your montados, panninis, Iberian pork burgers or pizzas, customize ingredients, filter allergens, and pick up your order fresh at the bar.",
      exploreMenu: "Browse menu",
      myOrders: "My orders",
      adminPanel: "Admin Panel",
      installApp: "Install App",
    },
    nav: {
      menu: "Menu",
      orders: "My Orders",
      admin: "Admin",
      cart: "Order",
      signIn: "Sign in",
      signOut: "Sign out",
      account: "Account",
      skipToContent: "Skip to main content",
      toggleTheme: "Toggle light/dark mode",
      language: "Language",
      accessibility: "Accessibility",
    },
    categories: {
      montados: {
        label: "Montados",
        subtitle: "Classic hot toasted Spanish rolls",
      },
      pannini: {
        label: "Pannini",
        subtitle: "Oven-melted to order",
      },
      hamburguesas: {
        label: "Burgers",
        subtitle: "100% griddled Iberian pork",
      },
      pizzas: {
        label: "Pizzas",
        subtitle: "Crisp handmade crust · €9.00",
      },
      acompanamientos: {
        label: "Sides",
        subtitle: "Perfect to share or complete your meal",
      },
    },
    allergens: {
      gluten: { label: "Cereals containing gluten", short: "Gluten" },
      crustaceans: { label: "Crustaceans / Shellfish", short: "Shellfish" },
      eggs: { label: "Eggs", short: "Eggs" },
      fish: { label: "Fish", short: "Fish" },
      dairy: { label: "Milk / Dairy", short: "Dairy" },
    },
    menu: {
      searchPlaceholder: "Search by nº, dish or ingredient (e.g. 15, bacon, kebab)...",
      allCategories: "Full menu",
      onlyNew: "New arrivals",
      allergenFilterTitle: "Allergen filter",
      allergenFilterHint: "Click to hide dishes containing:",
      hideAllergen: "Hide",
      clearFilters: "Clear filters",
      inStock: "Available",
      outOfStock: "Sold out",
      novelty: "New",
      add: "Add",
      customize: "Customize",
      ingredients: "Ingredients",
      allergensLabel: "Allergens",
      noResults: "No dishes match your current filters.",
      itemsCount: "dishes",
      showingOf: "Showing",
    },
    customizeModal: {
      title: "Customize dish",
      removeIngredientsHint: "Uncheck any ingredient you would like removed:",
      removedBadge: "No",
      kitchenNotes: "Kitchen notes (optional)",
      notesPlaceholder: "E.g. Well done, no salt, cut in half...",
      quantity: "Quantity",
      addToOrder: "Add to order",
      close: "Close",
    },
    cart: {
      title: "Your order",
      emptyTitle: "Your tray is empty",
      emptySubtitle: "Add montados, pizzas or burgers from the menu.",
      subtotal: "Total to pay at bar",
      payAtPickup: "Pay by cash or card when collecting at the bar",
      customerName: "Your name",
      customerNamePlaceholder: "E.g. Alex Smith",
      customerPhone: "Phone (optional)",
      customerPhonePlaceholder: "E.g. 600 000 000",
      pickupType: "Pickup option",
      pickupBar: "Dine-in / Bar pickup",
      pickupTakeaway: "Takeaway",
      paymentMethod: "Payment at pickup",
      paymentCash: "Cash",
      paymentCard: "Card",
      orderNotes: "General notes (optional)",
      orderNotesPlaceholder: "E.g. Extra napkins, pack together...",
      confirmOrder: "Place order",
      placingOrder: "Sending order...",
      without: "No",
      orderSuccessTitle: "Order received!",
      orderSuccessSubtitle:
        "Your order is registered in our system. Show this code at the bar when picking it up.",
      orderCodeLabel: "Pickup code",
      newOrder: "Start another order",
      guestNote: "You need an account to place your order",
      loginForHistory: "Sign in or register",
    },
    auth: {
      titleLogin: "Sign in",
      titleRegister: "Create account",
      subtitle: "Access your order history or sign in as administrator.",
      nameLabel: "Full name",
      emailLabel: "Email address",
      passwordLabel: "Password",
      submitLogin: "Sign in",
      submitRegister: "Create account",
      switchToRegister: "Don't have an account? Register",
      switchToLogin: "Already have an account? Sign in",
      continueAsGuest: "Keep browsing the menu",
      errorInvalid: "Invalid email or password.",
      errorExists: "An account with that email already exists.",
      errorGeneric: "Could not complete request. Please check your details.",
    },
    orders: {
      title: "Order history",
      subtitle: "Review your past orders and reorder in one click.",
      empty: "You haven't placed any orders yet.",
      repeatOrder: "Reorder",
      status: {
        pending: "Received",
        preparing: "Preparing",
        ready: "Ready for pickup",
        completed: "Completed",
        cancelled: "Cancelled",
      },
      pickupBar: "Bar / Dine-in",
      pickupTakeaway: "Takeaway",
      paymentCash: "Cash",
      paymentCard: "Card",
    },
    admin: {
      title: "Admin Dashboard",
      subtitle: "Manage menu, stock, novelties, monthly billing & printable A4 QR",
      backToStore: "Back to menu",
      lockedTitle: "Administrator access required",
      lockedSubtitle:
        "Sign in with the Pub Rubio administrator account to manage inventory, menu items and billing.",
      tabs: {
        billing: "Monthly Billing",
        products: "Menu & Stock",
        orders: "Orders",
        qr: "A4 QR Poster",
      },
      kpis: {
        monthlyRevenue: "Monthly revenue",
        monthlyOrders: "Monthly orders",
        avgTicket: "Average ticket",
        inStockCount: "In-stock dishes",
      },
      billing: {
        chartTitle: "Monthly revenue trend",
        chartSubtitle: "Last 6 months (excluding cancelled orders)",
        monthFilter: "Selected month",
        exportCsv: "Export CSV",
        topProducts: "Top selling dishes this month",
        unitsSold: "units",
        noData: "No sales recorded in this period.",
      },
      products: {
        addProduct: "New product",
        editProduct: "Edit product",
        deleteProduct: "Delete",
        confirmDelete: "Are you sure you want to remove this dish from the menu?",
        numberLabel: "Menu number (optional)",
        categoryLabel: "Category",
        priceLabel: "Price (€)",
        nameEs: "Name (Spanish)",
        nameEn: "Name (English)",
        namePt: "Name (Portuguese)",
        descEs: "Short description (Spanish, optional)",
        ingredientsLabel: "Product ingredients",
        addIngredientPlaceholder: "Add ingredient (e.g. Cheddar cheese)...",
        addIngredientBtn: "Add",
        allergensLabel: "Allergens present",
        inStockLabel: "In stock",
        isNewLabel: "Mark as New",
        save: "Save changes",
        cancel: "Cancel",
        stockToggle: "In stock",
        noveltyToggle: "New",
      },
      orders: {
        title: "Order management",
        allStatuses: "All statuses",
        changeStatus: "Status",
        noOrders: "No orders recorded yet.",
      },
      qr: {
        title: "Printable A4 QR Poster Generator",
        subtitle:
          "Print this poster on an A4 sheet for tables, the bar, or storefront. Customers scan it to jump straight to the ordering app.",
        targetUrlLabel: "QR destination URL",
        printA4: "Print A4 sheet",
        downloadPng: "Download QR (PNG)",
        posterHeading: "ORDER FROM YOUR PHONE",
        posterSubheading: "Scan the QR code to browse the menu and place your order",
        posterStep1: "1. Scan the QR with your camera",
        posterStep2: "2. Pick dishes & filter allergens",
        posterStep3: "3. Collect & pay at the bar",
        posterFooter: "Menu available in Español · English · Português",
      },
      modeLocalBadge: "Not connected to the server (configure Nhost)",
      modeLiveBadge: "Connected to Nhost · real time",
    },
    accessibility: {
      title: "Accessibility (WCAG 2.1)",
      fontSize: "Text size",
      highContrast: "High contrast",
      dyslexicFont: "Dyslexia-friendly font",
      reduceMotion: "Reduce motion",
      highlightLinks: "Highlight links & focus",
      reset: "Reset",
      close: "Close panel",
    },
    cookies: {
      title: "Privacy & Cookies",
      description:
        "We use strictly necessary cookies for your session and cart, and optional cookies to remember language, theme and accessibility settings.",
      acceptAll: "Accept all",
      rejectOptional: "Necessary only",
      configure: "Configure",
      savePreferences: "Save preferences",
      necessaryTitle: "Strictly necessary cookies",
      necessaryDesc: "Keep your session, order tray and consent choices working securely.",
      preferencesTitle: "Preference cookies",
      preferencesDesc: "Remember your language, dark/light theme and accessibility settings.",
      analyticsTitle: "Anonymous internal analytics",
      analyticsDesc: "Helps Pub Rubio understand popular dishes with zero third-party tracking.",
      alwaysActive: "Always active",
      manageLink: "Cookie preferences",
    },
    footer: {
      rights: "Pub Rubio · Since 1987 · All rights reserved.",
      securityNote: "Encrypted connection · Installable PWA",
      allergensDisclaimer:
        "Allergen details per EU Regulation 1169/2011. Please notify our bar staff in case of severe allergies.",
    },
  },

  pt: {
    brand: {
      title: "PUB RUBIO",
      since: "Desde 1987",
      tagline: "Montados quentes, panninis, hambúrgueres ibéricos e pizzas artesanais",
      selfService: "Autoatendimento · Pagamento ao levantar no balcão",
      heroTitleLine1: "A carta de sempre,",
      heroTitleLine2: "pronta sem esperas.",
      heroSubtitle:
        "Escolha os seus montados, panninis, hambúrgueres de carne ibérica ou pizzas, personalize os ingredientes, filtre alergénios e levante o pedido acabado de fazer no balcão.",
      exploreMenu: "Ver a carta",
      myOrders: "Os meus pedidos",
      adminPanel: "Painel Admin",
      installApp: "Instalar App",
    },
    nav: {
      menu: "Carta",
      orders: "Pedidos",
      admin: "Admin",
      cart: "Pedido",
      signIn: "Entrar",
      signOut: "Sair",
      account: "Conta",
      skipToContent: "Ir para o conteúdo principal",
      toggleTheme: "Alternar modo claro/escuro",
      language: "Idioma",
      accessibility: "Acessibilidade",
    },
    categories: {
      montados: {
        label: "Montados",
        subtitle: "Clássicos quentes em pão crocante",
      },
      pannini: {
        label: "Pannini",
        subtitle: "Gratinados no forno na hora",
      },
      hamburguesas: {
        label: "Hambúrgueres",
        subtitle: "100% carne ibérica na chapa",
      },
      pizzas: {
        label: "Pizzas",
        subtitle: "Massa artesanal crocante · 9,00€",
      },
      acompanamientos: {
        label: "Acompanhamentos",
        subtitle: "Para partilhar ou completar o pedido",
      },
    },
    allergens: {
      gluten: { label: "Cereais com glúten", short: "Glúten" },
      crustaceans: { label: "Crustáceos / Marisco", short: "Marisco" },
      eggs: { label: "Ovo", short: "Ovo" },
      fish: { label: "Peixe", short: "Peixe" },
      dairy: { label: "Laticínios", short: "Laticínios" },
    },
    menu: {
      searchPlaceholder: "Pesquisar por nº, prato ou ingrediente (ex. 15, bacon, kebab)...",
      allCategories: "Toda a carta",
      onlyNew: "Só novidades",
      allergenFilterTitle: "Filtro de alergénios",
      allergenFilterHint: "Clique para ocultar pratos que contenham:",
      hideAllergen: "Ocultar",
      clearFilters: "Limpar filtros",
      inStock: "Disponível",
      outOfStock: "Esgotado",
      novelty: "Novidade",
      add: "Adicionar",
      customize: "Personalizar",
      ingredients: "Ingredientes",
      allergensLabel: "Alergénios",
      noResults: "Nenhum prato corresponde aos filtros selecionados.",
      itemsCount: "pratos",
      showingOf: "A mostrar",
    },
    customizeModal: {
      title: "Personalizar prato",
      removeIngredientsHint: "Desmarque os ingredientes que prefere retirar:",
      removedBadge: "Sem",
      kitchenNotes: "Notas para a cozinha (opcional)",
      notesPlaceholder: "Ex. Bem passado, sem sal, cortar ao meio...",
      quantity: "Quantidade",
      addToOrder: "Adicionar ao pedido",
      close: "Fechar",
    },
    cart: {
      title: "O seu pedido",
      emptyTitle: "O seu tabuleiro está vazio",
      emptySubtitle: "Adicione montados, pizzas ou hambúrgueres a partir da carta.",
      subtotal: "Total a pagar no balcão",
      payAtPickup: "Pagamento em dinheiro ou cartão ao levantar no balcão",
      customerName: "O seu nome",
      customerNamePlaceholder: "Ex. João Silva",
      customerPhone: "Telefone (opcional)",
      customerPhonePlaceholder: "Ex. 600 000 000",
      pickupType: "Tipo de levantamento",
      pickupBar: "Consumo no local / balcão",
      pickupTakeaway: "Para levar",
      paymentMethod: "Forma de pagamento ao levantar",
      paymentCash: "Dinheiro",
      paymentCard: "Cartão",
      orderNotes: "Observações gerais (opcional)",
      orderNotesPlaceholder: "Ex. Guardanapos extra, tudo junto...",
      confirmOrder: "Confirmar pedido",
      placingOrder: "A enviar pedido...",
      without: "Sem",
      orderSuccessTitle: "Pedido registado!",
      orderSuccessSubtitle:
        "O seu pedido já está no nosso sistema. Mostre este código no balcão ao levantar.",
      orderCodeLabel: "Código de levantamento",
      newOrder: "Fazer outro pedido",
      guestNote: "Precisa de uma conta para fazer o pedido",
      loginForHistory: "Entrar ou registar-se",
    },
    auth: {
      titleLogin: "Iniciar sessão",
      titleRegister: "Criar conta",
      subtitle: "Aceda ao seu histórico de pedidos ou entre como administrador.",
      nameLabel: "Nome completo",
      emailLabel: "Endereço de e-mail",
      passwordLabel: "Palavra-passe",
      submitLogin: "Entrar",
      submitRegister: "Criar conta",
      switchToRegister: "Não tem conta? Registe-se",
      switchToLogin: "Já tem conta? Inicie sessão",
      continueAsGuest: "Continuar a ver a carta",
      errorInvalid: "E-mail ou palavra-passe incorretos.",
      errorExists: "Já existe uma conta com este e-mail.",
      errorGeneric: "Não foi possível concluir o pedido. Verifique os dados.",
    },
    orders: {
      title: "Histórico de pedidos",
      subtitle: "Consulte os seus pedidos anteriores e repita-os com um clique.",
      empty: "Ainda não realizou nenhum pedido.",
      repeatOrder: "Repetir pedido",
      status: {
        pending: "Recebido",
        preparing: "Na cozinha",
        ready: "Pronto para levantar",
        completed: "Entregue",
        cancelled: "Cancelado",
      },
      pickupBar: "No balcão / local",
      pickupTakeaway: "Para levar",
      paymentCash: "Dinheiro",
      paymentCard: "Cartão",
    },
    admin: {
      title: "Painel de Administração",
      subtitle: "Gestão de carta, stock, novidades, faturação mensal e QR A4",
      backToStore: "Voltar à carta",
      lockedTitle: "Acesso restrito a administradores",
      lockedSubtitle:
        "Inicie sessão com a conta de administrador do Pub Rubio para gerir stock, carta e faturação.",
      tabs: {
        billing: "Faturação",
        products: "Carta e Stock",
        orders: "Pedidos",
        qr: "Cartaz QR A4",
      },
      kpis: {
        monthlyRevenue: "Faturação do mês",
        monthlyOrders: "Pedidos do mês",
        avgTicket: "Ticket médio",
        inStockCount: "Pratos disponíveis",
      },
      billing: {
        chartTitle: "Evolução da faturação mensal",
        chartSubtitle: "Últimos 6 meses (excluindo pedidos cancelados)",
        monthFilter: "Mês selecionado",
        exportCsv: "Exportar CSV",
        topProducts: "Produtos mais vendidos do mês",
        unitsSold: "un.",
        noData: "Sem vendas registadas neste período.",
      },
      products: {
        addProduct: "Novo produto",
        editProduct: "Editar produto",
        deleteProduct: "Eliminar",
        confirmDelete: "Tem a certeza de que deseja eliminar este produto da carta?",
        numberLabel: "Número na carta (opcional)",
        categoryLabel: "Categoria",
        priceLabel: "Preço (€)",
        nameEs: "Nome (Espanhol)",
        nameEn: "Nome (Inglês)",
        namePt: "Nome (Português)",
        descEs: "Descrição curta (Espanhol, opcional)",
        ingredientsLabel: "Ingredientes do produto",
        addIngredientPlaceholder: "Adicionar ingrediente (ex. Queijo cheddar)...",
        addIngredientBtn: "Adicionar",
        allergensLabel: "Alergénios presentes",
        inStockLabel: "Disponível em stock",
        isNewLabel: "Marcar como Novidade",
        save: "Guardar alterações",
        cancel: "Cancelar",
        stockToggle: "Em stock",
        noveltyToggle: "Novidade",
      },
      orders: {
        title: "Gestão de pedidos",
        allStatuses: "Todos os estados",
        changeStatus: "Estado",
        noOrders: "Ainda não existem pedidos registados.",
      },
      qr: {
        title: "Gerador de Cartaz QR imprimível em A4",
        subtitle:
          "Imprima este cartaz numa folha A4 para mesas, balcão ou montra. Ao ler o código, os clientes entram diretamente na aplicação.",
        targetUrlLabel: "Link de destino do QR",
        printA4: "Imprimir folha A4",
        downloadPng: "Descarregar QR (PNG)",
        posterHeading: "PEÇA NO SEU TELEMÓVEL",
        posterSubheading: "Leia o código QR para ver a carta e fazer o seu pedido",
        posterStep1: "1. Leia o QR com a câmara",
        posterStep2: "2. Escolha pratos e alergénios",
        posterStep3: "3. Levante e pague no balcão",
        posterFooter: "Carta disponível em Español · English · Português",
      },
      modeLocalBadge: "Sem ligação ao servidor (configure o Nhost)",
      modeLiveBadge: "Ligado ao Nhost · tempo real",
    },
    accessibility: {
      title: "Acessibilidade (WCAG 2.1)",
      fontSize: "Tamanho do texto",
      highContrast: "Alto contraste",
      dyslexicFont: "Fonte legível (dislexia)",
      reduceMotion: "Reduzir animações",
      highlightLinks: "Destacar links e foco",
      reset: "Repor",
      close: "Fechar painel",
    },
    cookies: {
      title: "Privacidade e Cookies",
      description:
        "Utilizamos cookies técnicos necessários para a sessão e carrinho, e opcionais para recordar idioma, tema e acessibilidade.",
      acceptAll: "Aceitar todos",
      rejectOptional: "Só necessários",
      configure: "Configurar",
      savePreferences: "Guardar preferências",
      necessaryTitle: "Cookies estritamente necessários",
      necessaryDesc: "Mantêm a sua sessão segura, o carrinho e o consentimento.",
      preferencesTitle: "Cookies de preferências",
      preferencesDesc: "Recordam o idioma, tema claro/escuro e ajustes de acessibilidade.",
      analyticsTitle: "Analítica interna anónima",
      analyticsDesc: "Ajuda o Pub Rubio a conhecer os pratos mais procurados sem rastreio externo.",
      alwaysActive: "Sempre ativos",
      manageLink: "Preferências de cookies",
    },
    footer: {
      rights: "Pub Rubio · Desde 1987 · Todos os direitos reservados.",
      securityNote: "Ligação cifrada · PWA instalável",
      allergensDisclaimer:
        "Informação sobre alergénios segundo o Regulamento (UE) 1169/2011. Em caso de alergia grave, avise no balcão.",
    },
  },
};

export function formatPrice(amount: number): string {
  return `${amount.toFixed(2).replace(".", ",")}€`;
}

export type TranslationDictionary = BaseTranslationDictionary &
  ExtraTranslationDictionary;

export const TRANSLATIONS: Record<Locale, TranslationDictionary> = {
  es: { ...BASE_TRANSLATIONS.es, ...EXTRA_TRANSLATIONS.es },
  en: { ...BASE_TRANSLATIONS.en, ...EXTRA_TRANSLATIONS.en },
  pt: { ...BASE_TRANSLATIONS.pt, ...EXTRA_TRANSLATIONS.pt },
};
