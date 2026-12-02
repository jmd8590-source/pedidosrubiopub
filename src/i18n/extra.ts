import type { Locale } from "@/types/menu";

export interface TourStep {
  target: string;
  title: string;
  body: string;
}

export interface ExtraTranslationDictionary {
  authx: {
    forgotPassword: string;
    noAccount: string;
    register: string;
    haveAccount: string;
    titleForgot: string;
    forgotSubtitle: string;
    sendResetLink: string;
    resetSent: string;
    backToLogin: string;
    verifyEmailSent: string;
    passwordHint: string;
    showPassword: string;
    hidePassword: string;
    acceptPrivacy: string;
    privacyLink: string;
  };
  errors: Record<
    | "NOT_CONFIGURED"
    | "LOGIN_REQUIRED"
    | "EMAIL_EXISTS"
    | "INVALID_CREDENTIALS"
    | "EMAIL_NOT_VERIFIED"
    | "WEAK_PASSWORD"
    | "RATE_LIMIT"
    | "PRODUCT_UNAVAILABLE"
    | "NETWORK"
    | "UNKNOWN",
    string
  >;
  cartx: {
    loginToOrder: string;
  };
  reset: {
    title: string;
    subtitle: string;
    newPassword: string;
    confirmPassword: string;
    mismatch: string;
    save: string;
    done: string;
    invalidLink: string;
    goHome: string;
  };
  alert: {
    newOrder: string;
    newOrders: string;
    accept: string;
    later: string;
    customer: string;
    total: string;
    pickup: string;
    enableTitle: string;
    enableBody: string;
    enableButton: string;
    enabled: string;
    testSound: string;
    live: string;
    reconnecting: string;
    pendingCount: string;
    notificationBody: string;
  };
  customerLive: {
    statusChanged: string;
    readyNow: string;
  };
  tour: {
    button: string;
    next: string;
    prev: string;
    finish: string;
    skip: string;
    stepOf: string;
    homeSteps: TourStep[];
    adminSteps: TourStep[];
  };
  privacy: {
    link: string;
    title: string;
    updated: string;
    sections: { heading: string; body: string }[];
  };
}

const es: ExtraTranslationDictionary = {
  authx: {
    forgotPassword: "¿Has olvidado la contraseña?",
    noAccount: "¿No tienes cuenta?",
    register: "Regístrate",
    haveAccount: "¿Ya tienes cuenta?",
    titleForgot: "Recuperar contraseña",
    forgotSubtitle: "Te enviaremos un enlace a tu correo para crear una nueva contraseña.",
    sendResetLink: "Enviar enlace",
    resetSent: "Si el correo está registrado, recibirás un enlace en unos minutos. Revisa también la carpeta de spam.",
    backToLogin: "Volver a iniciar sesión",
    verifyEmailSent: "Cuenta creada. Te hemos enviado un correo para verificarla: ábrelo y después inicia sesión.",
    passwordHint: "Mínimo 9 caracteres.",
    showPassword: "Mostrar contraseña",
    hidePassword: "Ocultar contraseña",
    acceptPrivacy: "He leído y acepto la",
    privacyLink: "política de privacidad",
  },
  errors: {
    NOT_CONFIGURED: "El servidor de pedidos no está configurado todavía.",
    LOGIN_REQUIRED: "Inicia sesión para continuar.",
    EMAIL_EXISTS: "Ya existe una cuenta con ese correo.",
    INVALID_CREDENTIALS: "Correo o contraseña incorrectos.",
    EMAIL_NOT_VERIFIED: "Verifica tu correo antes de iniciar sesión (revisa tu bandeja de entrada).",
    WEAK_PASSWORD: "La contraseña es demasiado débil o aparece en filtraciones conocidas. Elige otra.",
    RATE_LIMIT: "Demasiados intentos seguidos. Espera unos minutos y vuelve a probar.",
    PRODUCT_UNAVAILABLE: "Algún plato del carrito se ha agotado. Revísalo y vuelve a intentarlo.",
    NETWORK: "Sin conexión. Comprueba tu internet e inténtalo de nuevo.",
    UNKNOWN: "Algo ha fallado. Inténtalo de nuevo.",
  },
  cartx: {
    loginToOrder: "Inicia sesión para pedir",
  },
  reset: {
    title: "Nueva contraseña",
    subtitle: "Escribe tu nueva contraseña dos veces.",
    newPassword: "Nueva contraseña",
    confirmPassword: "Repite la contraseña",
    mismatch: "Las contraseñas no coinciden.",
    save: "Guardar contraseña",
    done: "Contraseña cambiada. Ya puedes seguir pidiendo.",
    invalidLink: "El enlace no es válido o ha caducado. Solicita otro desde «¿Has olvidado la contraseña?».",
    goHome: "Ir a la carta",
  },
  alert: {
    newOrder: "¡NUEVO PEDIDO!",
    newOrders: "pedidos sin atender",
    accept: "Aceptar y pasar a cocina",
    later: "Visto, lo atiendo luego",
    customer: "Cliente",
    total: "Total",
    pickup: "Recogida",
    enableTitle: "Activa los avisos de pedidos",
    enableBody: "Pulsa una vez para permitir sonido, vibración y notificaciones. El navegador no deja sonar alarmas sin este paso.",
    enableButton: "Activar avisos",
    enabled: "Avisos activos",
    testSound: "Probar sonido",
    live: "En directo",
    reconnecting: "Reconectando…",
    pendingCount: "pendientes",
    notificationBody: "Abre el panel para aceptarlo.",
  },
  customerLive: {
    statusChanged: "Tu pedido {code} ahora está: {status}",
    readyNow: "¡Tu pedido {code} está listo! Pásate por la barra.",
  },
  tour: {
    button: "Tour",
    next: "Siguiente",
    prev: "Anterior",
    finish: "Terminar",
    skip: "Saltar tour",
    stepOf: "Paso {n} de {total}",
    homeSteps: [
      { target: "brand", title: "Bienvenido a Pub Rubio", body: "Desde aquí puedes pedir cualquier plato de la carta y recogerlo recién hecho en la barra." },
      { target: "language", title: "Idioma", body: "Cambia entre español, inglés y portugués. Toda la app se traduce al instante." },
      { target: "theme", title: "Modo claro / oscuro", body: "Elige el aspecto que mejor se lea en tu pantalla." },
      { target: "account", title: "Tu cuenta", body: "Inicia sesión o regístrate. Es necesario para hacer pedidos y ver su estado en tiempo real." },
      { target: "filters", title: "Buscar y filtrar", body: "Busca por nombre o ingrediente, cambia de categoría y oculta los platos con los alérgenos que no puedas tomar." },
      { target: "menu", title: "La carta", body: "Pulsa «Añadir» para pedir un plato o «Personalizar» para quitar ingredientes y dejar notas a cocina." },
      { target: "cart", title: "Tu pedido", body: "Revisa el carrito, elige cómo pagar en barra y confirma. Te avisaremos cuando esté listo." },
      { target: "a11y", title: "Accesibilidad", body: "Agranda el texto, activa alto contraste, fuente para dislexia o reduce las animaciones." },
    ],
    adminSteps: [
      { target: "alerts", title: "Avisos de pedidos", body: "Actívalos al empezar el turno: cada pedido nuevo hará sonar una alarma y llenará la pantalla hasta que lo aceptes." },
      { target: "admin-tabs", title: "Secciones del panel", body: "Facturación, productos, pedidos y el cartel QR para imprimir." },
      { target: "tab-billing", title: "Facturación", body: "Ingresos del mes, ticket medio, evolución de 6 meses y exportación a CSV." },
      { target: "tab-products", title: "Productos", body: "Marca platos como agotados o novedad, cambia precios, ingredientes y alérgenos." },
      { target: "tab-orders", title: "Pedidos", body: "Cambia el estado de cada pedido: en cocina, listo para recoger, entregado o cancelado. El cliente lo ve al momento." },
      { target: "tab-qr", title: "Cartel QR", body: "Imprime en A4 el QR para que los clientes abran la carta desde la mesa." },
    ],
  },
  privacy: {
    link: "Privacidad",
    title: "Política de privacidad y cookies",
    updated: "Última actualización: diciembre de 2026",
    sections: [
      { heading: "Responsable", body: "El responsable del tratamiento es el titular del establecimiento Pub Rubio. Puedes contactar en el propio local para ejercer tus derechos." },
      { heading: "Qué datos tratamos", body: "Nombre, correo electrónico y, si lo indicas, teléfono; además del contenido de tus pedidos (platos, notas, importe, fecha y estado)." },
      { heading: "Finalidad y base legal", body: "Gestionar tu cuenta y preparar tus pedidos (ejecución de un contrato, art. 6.1.b RGPD) y cumplir obligaciones contables y fiscales (art. 6.1.c RGPD)." },
      { heading: "Conservación", body: "Los datos de la cuenta se conservan mientras la mantengas activa. Los pedidos se conservan el tiempo exigido por la normativa fiscal." },
      { heading: "Encargados del tratamiento", body: "Los datos se alojan en Nhost (base de datos y autenticación, región de la UE) y la web se sirve desde Vercel. No vendemos ni cedemos tus datos a terceros." },
      { heading: "Tus derechos", body: "Puedes solicitar acceso, rectificación, supresión, oposición, limitación y portabilidad. También puedes reclamar ante la Agencia Española de Protección de Datos (aepd.es)." },
      { heading: "Cookies y almacenamiento local", body: "Solo usamos almacenamiento técnico necesario (sesión, carrito y preferencias que tú eliges). No usamos cookies publicitarias. Puedes cambiar tu elección en cualquier momento desde «Gestionar cookies»." },
    ],
  },
};

const en: ExtraTranslationDictionary = {
  authx: {
    forgotPassword: "Forgot your password?",
    noAccount: "Don't have an account?",
    register: "Sign up",
    haveAccount: "Already have an account?",
    titleForgot: "Reset password",
    forgotSubtitle: "We'll email you a link to create a new password.",
    sendResetLink: "Send link",
    resetSent: "If that email is registered you'll receive a link in a few minutes. Check your spam folder too.",
    backToLogin: "Back to sign in",
    verifyEmailSent: "Account created. We've sent you an email to verify it: open it and then sign in.",
    passwordHint: "At least 9 characters.",
    showPassword: "Show password",
    hidePassword: "Hide password",
    acceptPrivacy: "I have read and accept the",
    privacyLink: "privacy policy",
  },
  errors: {
    NOT_CONFIGURED: "The ordering server isn't configured yet.",
    LOGIN_REQUIRED: "Please sign in to continue.",
    EMAIL_EXISTS: "An account with that email already exists.",
    INVALID_CREDENTIALS: "Invalid email or password.",
    EMAIL_NOT_VERIFIED: "Please verify your email before signing in (check your inbox).",
    WEAK_PASSWORD: "That password is too weak or appears in known leaks. Choose another one.",
    RATE_LIMIT: "Too many attempts. Wait a few minutes and try again.",
    PRODUCT_UNAVAILABLE: "An item in your cart is sold out. Please review it and try again.",
    NETWORK: "You're offline. Check your connection and try again.",
    UNKNOWN: "Something went wrong. Please try again.",
  },
  cartx: {
    loginToOrder: "Sign in to order",
  },
  reset: {
    title: "New password",
    subtitle: "Type your new password twice.",
    newPassword: "New password",
    confirmPassword: "Repeat password",
    mismatch: "Passwords don't match.",
    save: "Save password",
    done: "Password changed. You can keep ordering.",
    invalidLink: "This link is invalid or has expired. Request a new one from “Forgot your password?”.",
    goHome: "Go to the menu",
  },
  alert: {
    newOrder: "NEW ORDER!",
    newOrders: "unattended orders",
    accept: "Accept and send to kitchen",
    later: "Seen, I'll handle it later",
    customer: "Customer",
    total: "Total",
    pickup: "Pickup",
    enableTitle: "Turn on order alerts",
    enableBody: "Tap once to allow sound, vibration and notifications. Browsers won't play alarms without this step.",
    enableButton: "Turn on alerts",
    enabled: "Alerts on",
    testSound: "Test sound",
    live: "Live",
    reconnecting: "Reconnecting…",
    pendingCount: "pending",
    notificationBody: "Open the dashboard to accept it.",
  },
  customerLive: {
    statusChanged: "Your order {code} is now: {status}",
    readyNow: "Your order {code} is ready! Come to the bar.",
  },
  tour: {
    button: "Tour",
    next: "Next",
    prev: "Back",
    finish: "Finish",
    skip: "Skip tour",
    stepOf: "Step {n} of {total}",
    homeSteps: [
      { target: "brand", title: "Welcome to Pub Rubio", body: "Order anything on the menu here and pick it up freshly made at the bar." },
      { target: "language", title: "Language", body: "Switch between Spanish, English and Portuguese. The whole app translates instantly." },
      { target: "theme", title: "Light / dark mode", body: "Pick whichever look reads best on your screen." },
      { target: "account", title: "Your account", body: "Sign in or sign up. You need it to place orders and follow their status live." },
      { target: "filters", title: "Search and filter", body: "Search by name or ingredient, switch categories and hide dishes with allergens you can't have." },
      { target: "menu", title: "The menu", body: "Tap “Add” to order a dish or “Customize” to remove ingredients and leave notes for the kitchen." },
      { target: "cart", title: "Your order", body: "Review the cart, choose how you'll pay at the bar and confirm. We'll let you know when it's ready." },
      { target: "a11y", title: "Accessibility", body: "Enlarge text, enable high contrast, a dyslexia-friendly font or reduce motion." },
    ],
    adminSteps: [
      { target: "alerts", title: "Order alerts", body: "Turn them on when your shift starts: every new order sounds an alarm and fills the screen until you accept it." },
      { target: "admin-tabs", title: "Dashboard sections", body: "Billing, products, orders and the printable QR poster." },
      { target: "tab-billing", title: "Billing", body: "Monthly revenue, average ticket, 6-month trend and CSV export." },
      { target: "tab-products", title: "Products", body: "Mark dishes as sold out or new, change prices, ingredients and allergens." },
      { target: "tab-orders", title: "Orders", body: "Change each order's status: preparing, ready for pickup, completed or cancelled. Customers see it instantly." },
      { target: "tab-qr", title: "QR poster", body: "Print the A4 QR so customers can open the menu from their table." },
    ],
  },
  privacy: {
    link: "Privacy",
    title: "Privacy and cookies policy",
    updated: "Last updated: December 2026",
    sections: [
      { heading: "Controller", body: "The data controller is the owner of Pub Rubio. You can exercise your rights at the venue." },
      { heading: "Data we process", body: "Name, email and, if you provide it, phone number; plus the content of your orders (items, notes, amount, date and status)." },
      { heading: "Purpose and legal basis", body: "Managing your account and preparing your orders (performance of a contract, Art. 6(1)(b) GDPR) and meeting accounting and tax obligations (Art. 6(1)(c) GDPR)." },
      { heading: "Retention", body: "Account data is kept while your account is active. Orders are kept for the period required by tax law." },
      { heading: "Processors", body: "Data is hosted on Nhost (database and authentication, EU region) and the website is served by Vercel. We never sell or share your data with third parties." },
      { heading: "Your rights", body: "You can request access, rectification, erasure, objection, restriction and portability. You may also complain to the Spanish Data Protection Agency (aepd.es)." },
      { heading: "Cookies and local storage", body: "We only use strictly necessary storage (session, cart and preferences you choose). No advertising cookies. You can change your choice at any time from “Manage cookies”." },
    ],
  },
};

const pt: ExtraTranslationDictionary = {
  authx: {
    forgotPassword: "Esqueceu-se da palavra-passe?",
    noAccount: "Não tem conta?",
    register: "Registe-se",
    haveAccount: "Já tem conta?",
    titleForgot: "Recuperar palavra-passe",
    forgotSubtitle: "Enviaremos um link para o seu e-mail para criar uma nova palavra-passe.",
    sendResetLink: "Enviar link",
    resetSent: "Se o e-mail estiver registado, receberá um link dentro de minutos. Verifique também o spam.",
    backToLogin: "Voltar ao início de sessão",
    verifyEmailSent: "Conta criada. Enviámos um e-mail para a verificar: abra-o e depois inicie sessão.",
    passwordHint: "Mínimo de 9 caracteres.",
    showPassword: "Mostrar palavra-passe",
    hidePassword: "Ocultar palavra-passe",
    acceptPrivacy: "Li e aceito a",
    privacyLink: "política de privacidade",
  },
  errors: {
    NOT_CONFIGURED: "O servidor de pedidos ainda não está configurado.",
    LOGIN_REQUIRED: "Inicie sessão para continuar.",
    EMAIL_EXISTS: "Já existe uma conta com esse e-mail.",
    INVALID_CREDENTIALS: "E-mail ou palavra-passe incorretos.",
    EMAIL_NOT_VERIFIED: "Verifique o seu e-mail antes de iniciar sessão.",
    WEAK_PASSWORD: "A palavra-passe é demasiado fraca ou aparece em fugas conhecidas. Escolha outra.",
    RATE_LIMIT: "Demasiadas tentativas. Aguarde uns minutos e tente de novo.",
    PRODUCT_UNAVAILABLE: "Um prato do carrinho esgotou. Reveja-o e tente de novo.",
    NETWORK: "Sem ligação. Verifique a internet e tente de novo.",
    UNKNOWN: "Algo correu mal. Tente de novo.",
  },
  cartx: {
    loginToOrder: "Inicie sessão para pedir",
  },
  reset: {
    title: "Nova palavra-passe",
    subtitle: "Escreva a nova palavra-passe duas vezes.",
    newPassword: "Nova palavra-passe",
    confirmPassword: "Repita a palavra-passe",
    mismatch: "As palavras-passe não coincidem.",
    save: "Guardar palavra-passe",
    done: "Palavra-passe alterada. Pode continuar a pedir.",
    invalidLink: "O link não é válido ou expirou. Peça outro em «Esqueceu-se da palavra-passe?».",
    goHome: "Ir para a carta",
  },
  alert: {
    newOrder: "NOVO PEDIDO!",
    newOrders: "pedidos por atender",
    accept: "Aceitar e enviar para a cozinha",
    later: "Visto, trato depois",
    customer: "Cliente",
    total: "Total",
    pickup: "Levantamento",
    enableTitle: "Ative os avisos de pedidos",
    enableBody: "Toque uma vez para permitir som, vibração e notificações. O navegador não deixa tocar alarmes sem este passo.",
    enableButton: "Ativar avisos",
    enabled: "Avisos ativos",
    testSound: "Testar som",
    live: "Em direto",
    reconnecting: "A religar…",
    pendingCount: "pendentes",
    notificationBody: "Abra o painel para o aceitar.",
  },
  customerLive: {
    statusChanged: "O seu pedido {code} está agora: {status}",
    readyNow: "O seu pedido {code} está pronto! Venha ao balcão.",
  },
  tour: {
    button: "Tour",
    next: "Seguinte",
    prev: "Anterior",
    finish: "Terminar",
    skip: "Saltar tour",
    stepOf: "Passo {n} de {total}",
    homeSteps: [
      { target: "brand", title: "Bem-vindo ao Pub Rubio", body: "Aqui pode pedir qualquer prato da carta e levantá-lo acabado de fazer no balcão." },
      { target: "language", title: "Idioma", body: "Alterne entre espanhol, inglês e português. Toda a app é traduzida de imediato." },
      { target: "theme", title: "Modo claro / escuro", body: "Escolha o aspeto que melhor se lê no seu ecrã." },
      { target: "account", title: "A sua conta", body: "Inicie sessão ou registe-se. É necessário para fazer pedidos e ver o estado em tempo real." },
      { target: "filters", title: "Pesquisar e filtrar", body: "Pesquise por nome ou ingrediente, mude de categoria e oculte pratos com alergénios que não pode comer." },
      { target: "menu", title: "A carta", body: "Toque em «Adicionar» para pedir ou «Personalizar» para retirar ingredientes e deixar notas à cozinha." },
      { target: "cart", title: "O seu pedido", body: "Reveja o carrinho, escolha como pagar no balcão e confirme. Avisamos quando estiver pronto." },
      { target: "a11y", title: "Acessibilidade", body: "Aumente o texto, ative alto contraste, fonte para dislexia ou reduza as animações." },
    ],
    adminSteps: [
      { target: "alerts", title: "Avisos de pedidos", body: "Ative-os no início do turno: cada pedido novo faz soar um alarme e enche o ecrã até o aceitar." },
      { target: "admin-tabs", title: "Secções do painel", body: "Faturação, produtos, pedidos e o cartaz QR para imprimir." },
      { target: "tab-billing", title: "Faturação", body: "Receitas do mês, talão médio, evolução de 6 meses e exportação CSV." },
      { target: "tab-products", title: "Produtos", body: "Marque pratos como esgotados ou novidade, altere preços, ingredientes e alergénios." },
      { target: "tab-orders", title: "Pedidos", body: "Altere o estado de cada pedido: na cozinha, pronto, entregue ou cancelado. O cliente vê de imediato." },
      { target: "tab-qr", title: "Cartaz QR", body: "Imprima em A4 o QR para os clientes abrirem a carta na mesa." },
    ],
  },
  privacy: {
    link: "Privacidade",
    title: "Política de privacidade e cookies",
    updated: "Última atualização: dezembro de 2026",
    sections: [
      { heading: "Responsável", body: "O responsável pelo tratamento é o titular do Pub Rubio. Pode exercer os seus direitos no próprio estabelecimento." },
      { heading: "Dados tratados", body: "Nome, e-mail e, se o indicar, telefone; além do conteúdo dos pedidos (pratos, notas, valor, data e estado)." },
      { heading: "Finalidade e base legal", body: "Gerir a conta e preparar os pedidos (execução de contrato, art. 6.º, n.º 1, al. b) RGPD) e cumprir obrigações contabilísticas e fiscais (al. c))." },
      { heading: "Conservação", body: "Os dados da conta são mantidos enquanto a conta estiver ativa. Os pedidos durante o prazo exigido pela lei fiscal." },
      { heading: "Subcontratantes", body: "Os dados estão alojados na Nhost (base de dados e autenticação, região da UE) e o site é servido pela Vercel. Não vendemos nem cedemos dados a terceiros." },
      { heading: "Os seus direitos", body: "Pode pedir acesso, retificação, apagamento, oposição, limitação e portabilidade, e reclamar junto da autoridade de controlo (AEPD em Espanha)." },
      { heading: "Cookies e armazenamento local", body: "Usamos apenas armazenamento técnico necessário (sessão, carrinho e preferências escolhidas). Sem cookies publicitários. Pode alterar a escolha em «Gerir cookies»." },
    ],
  },
};

export const EXTRA_TRANSLATIONS: Record<Locale, ExtraTranslationDictionary> = { es, en, pt };

export function fillTemplate(template: string, values: Record<string, string | number>): string {
  return template.replace(/\{(\w+)\}/g, (_, k) => String(values[k] ?? ""));
}
