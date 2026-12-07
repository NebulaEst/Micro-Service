const pool = require('../config/db');
const CATALOG_IMAGE = 'iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAQAAAC1HAwCAAAAC0lEQVR42mP8/x8AAwMCAO+/SuoAAAAASUVORK5CYII=';

const CATALOG_PRODUCTS = [
    { name: 'Lampu Pintar Wi-Fi', description: 'Smart Home | Lampu RGB dengan pengaturan jadwal melalui aplikasi.', price: 179000, stock: 12 },
    { name: 'Kamera Keamanan Pintar', description: 'Smart Home | Kamera indoor dengan deteksi gerak dan night vision.', price: 499000, stock: 8 },
    { name: 'Smart Plug Wi-Fi', description: 'Smart Home | Colokan pintar dengan pengaturan daya dan jadwal otomatis.', price: 129000, stock: 15 },
    { name: 'Sensor Pintu Pintar', description: 'Smart Home | Sensor pintu dan jendela dengan notifikasi real-time.', price: 89000, stock: 20 },
    { name: 'Speaker Asisten Pintar', description: 'Smart Home | Speaker ringkas untuk kontrol perangkat rumah.', price: 599000, stock: 6 },
    { name: 'Smartwatch Pulse Pro', description: 'Wearables | Jam pintar dengan pemantau detak jantung dan notifikasi.', price: 899000, stock: 10 },
    { name: 'Fitness Band Active', description: 'Wearables | Gelang kebugaran dengan penghitung langkah dan pemantau tidur.', price: 399000, stock: 15 },
    { name: 'Smart Ring Health', description: 'Wearables | Cincin pintar untuk memantau aktivitas dan kualitas tidur.', price: 699000, stock: 7 },
    { name: 'GPS Tracker FitClip', description: 'Wearables | Pelacak aktivitas ringan dengan GPS dan koneksi Bluetooth.', price: 249000, stock: 18 },
    { name: 'Smart Scale BodyTrack', description: 'Wearables | Timbangan pintar dengan sinkronisasi data kesehatan.', price: 549000, stock: 6 },
    { name: 'USB-C Hub 7-in-1', description: 'Aksesoris | Hub USB-C dengan HDMI, USB-A, dan pembaca kartu.', price: 349000, stock: 14 },
    { name: 'Stand Laptop Aluminium', description: 'Aksesoris | Dudukan laptop aluminium yang kokoh dan dapat dilipat.', price: 279000, stock: 11 },
    { name: 'Charger GaN 65W', description: 'Aksesoris | Pengisi daya GaN ringkas dengan port USB-C dan USB-A.', price: 499000, stock: 10 },
    { name: 'Keyboard Mechanical Compact', description: 'Aksesoris | Keyboard mekanis ringkas dengan lampu latar.', price: 799000, stock: 8 },
    { name: 'Mouse Wireless Precision', description: 'Aksesoris | Mouse nirkabel dengan sensor presisi dan baterai tahan lama.', price: 229000, stock: 17 },
];

//ambil senua product
async function getAllProducts() {
    const [rows] = await pool.query('SELECT * FROM products ORDER BY created_at DESC');
    return rows;
}

//ambil product berdasarkan id
async function getProductById(id) {
    const [rows] = await pool.query('SELECT * FROM products WHERE id = ?', [id]);
    return rows[0];
}

//simpan product ke database
async function createProduct(product) {
    const { name, description, price, stock, image } = product;
    const [result] = await pool.query(
        'INSERT INTO products (name, description, price, stock, image) VALUES (?, ?, ?, ?, ?)',
        [name, description, price, stock, image]
    );
    return getProductById(result.insertId);
}

//update product berdasarkan id
async function updateProduct(id, product) {
    const { name, description, price, stock, image } = product;
    await pool.query(
        'UPDATE products SET name = ?, description = ?, price = ?, stock = ?, image = ? WHERE id = ?',
        [name, description, price, stock, image, id]
    );
    return getProductById(id);
}

//hapus product berdasarkan id
async function deleteProduct(id) {
    const [result] = await pool.query('DELETE FROM products WHERE id = ?', [id]);
    return result.affectedRows > 0;
}

async function seedCatalogProducts() {
    for (const product of CATALOG_PRODUCTS) {
        await pool.query(
            `INSERT INTO products (name, description, price, stock, image)
             SELECT ?, ?, ?, ?, ?
             FROM DUAL
             WHERE NOT EXISTS (SELECT 1 FROM products WHERE name = ? LIMIT 1)`,
            [
                product.name,
                product.description,
                product.price,
                product.stock,
                CATALOG_IMAGE,
                product.name
            ]
        );
    }
}

module.exports = {
    getAllProducts,
    getProductById,
    createProduct,
    updateProduct,
    deleteProduct,
    seedCatalogProducts
};