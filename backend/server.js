const express = require('express');
const cors = require('cors');
const clientesRoutes = require('./routes/clientes.routes');
const productosRoutes = require('./routes/productos.routes');
const documentosRoutes = require('./routes/documentos.routes');

const app = express();
app.use(cors());
app.use(express.json());

app.use('/api/clientes', clientesRoutes);
app.use('/api/productos', productosRoutes);
app.use('/api/documentos', documentosRoutes);

const PORT = 3000
app.listen(PORT, () => {
  console.log(`Servidor backend en http://localhost:${PORT}`);
});