require ('dotenv').config();
const app = require('./app');
const productModel = require('./models/productModel');

const PORT = process.env.PORT || 3000

async function startServer() {
    try {
        await productModel.seedCatalogProducts();
    } catch (error) {
        console.error('Gagal menyiapkan katalog produk:', error.message);
        process.exit(1);
    }

    app.listen(PORT, () => {
        console.log(`Product service berjalan di http://localhost:${PORT}`);
    });
}

startServer();