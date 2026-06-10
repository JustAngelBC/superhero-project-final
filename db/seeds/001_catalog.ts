import type { Knex } from 'knex';

const categories = [
  { name: 'Computadoras', slug: 'computadoras', accent_color: '#ffe600' },
  { name: 'Audio', slug: 'audio', accent_color: '#ffffff' },
  { name: 'Gaming', slug: 'gaming', accent_color: '#ffef75' },
  { name: 'Accesorios', slug: 'accesorios', accent_color: '#f8f8f8' },
];

const products = [
  {
    categorySlug: 'computadoras',
    name: 'BubbleBook Pro 14',
    slug: 'bubblebook-pro-14',
    description: 'Laptop ligera para estudiar, programar y editar proyectos sin quedarse corta.',
    price: 18999,
    stock: 12,
    image_url: '/assets/products/laptop.svg',
    badge: 'Favorita',
    specs: { CPU: 'Ryzen 7', RAM: '16 GB', SSD: '1 TB' },
    is_featured: true,
  },
  {
    categorySlug: 'computadoras',
    name: 'Mini Dock Station Pop',
    slug: 'mini-dock-station-pop',
    description: 'Dock USB-C compacto con HDMI, lector SD y carga rapida para setups limpios.',
    price: 1299,
    stock: 25,
    image_url: '/assets/products/dock.svg',
    badge: 'Setup limpio',
    specs: { Puertos: '7 en 1', Video: '4K HDMI', Carga: '100W' },
    is_featured: false,
  },
  {
    categorySlug: 'audio',
    name: 'Headphones Bubbly ANC',
    slug: 'headphones-bubbly-anc',
    description: 'Audifonos con cancelacion activa, sonido potente y acabado cartoon premium.',
    price: 2499,
    stock: 18,
    image_url: '/assets/products/headphones.svg',
    badge: 'Noise off',
    specs: { Bateria: '40 h', Bluetooth: '5.3', ANC: 'Si' },
    is_featured: true,
  },
  {
    categorySlug: 'audio',
    name: 'Speaker Yellow Boom',
    slug: 'speaker-yellow-boom',
    description: 'Bocina portatil resistente a salpicaduras con graves grandes y look divertido.',
    price: 1599,
    stock: 30,
    image_url: '/assets/products/speaker.svg',
    badge: 'Boom',
    specs: { Potencia: '20W', Bateria: '18 h', Resistencia: 'IPX5' },
    is_featured: false,
  },
  {
    categorySlug: 'gaming',
    name: 'PixelPad Controller',
    slug: 'pixelpad-controller',
    description: 'Control inalambrico comodo para PC y consola, con sticks precisos y vibracion.',
    price: 1399,
    stock: 22,
    image_url: '/assets/products/controller.svg',
    badge: 'Gaming',
    specs: { Conexion: 'Bluetooth/USB-C', Bateria: '16 h', Compatibilidad: 'PC' },
    is_featured: true,
  },
  {
    categorySlug: 'gaming',
    name: 'Keyboard PopSwitch',
    slug: 'keyboard-popswitch',
    description: 'Teclado mecanico compacto con switches tactiles, RGB suave y teclas redondeadas.',
    price: 2199,
    stock: 16,
    image_url: '/assets/products/keyboard.svg',
    badge: 'Clicky',
    specs: { Formato: '75%', Switches: 'Tactiles', Layout: 'ES' },
    is_featured: false,
  },
  {
    categorySlug: 'accesorios',
    name: 'Mouse CloudClick',
    slug: 'mouse-cloudclick',
    description: 'Mouse ergonomico con baja latencia, sensor preciso y patines suaves.',
    price: 899,
    stock: 40,
    image_url: '/assets/products/mouse.svg',
    badge: 'Ligero',
    specs: { DPI: '12000', Peso: '68g', Conexion: '2.4G' },
    is_featured: false,
  },
  {
    categorySlug: 'accesorios',
    name: 'PowerBank Bolt 20K',
    slug: 'powerbank-bolt-20k',
    description: 'Bateria portatil de alta capacidad para mantener tus gadgets vivos todo el dia.',
    price: 1199,
    stock: 28,
    image_url: '/assets/products/powerbank.svg',
    badge: 'Energia',
    specs: { Capacidad: '20000 mAh', Salida: 'PD 30W', Puertos: 'USB-C/USB-A' },
    is_featured: true,
  },
];

export async function seed(knex: Knex): Promise<void> {
  await knex('categories').insert(categories).onConflict('slug').merge();

  const savedCategories = await knex<{ id: number; slug: string }>('categories').select('id', 'slug');
  const categoryBySlug = new Map(savedCategories.map((category) => [category.slug, category.id]));

  const productRows = products.map(({ categorySlug, ...product }) => {
    const categoryId = categoryBySlug.get(categorySlug);

    if (!categoryId) {
      throw new Error(`Categoria no encontrada para seed: ${categorySlug}`);
    }

    return {
      ...product,
      category_id: categoryId,
    };
  });

  await knex('products').insert(productRows).onConflict('slug').merge();
}
