const express = require('express');
const router = express.Router();
const db = require('../db');

router.get('/', async (req, res) => {
  try {
    const page = parseInt(req.query.page) || 1;
    const limit = parseInt(req.query.limit) || 10;
    const term = req.query.term ? req.query.term.toLowerCase() : '';
    const offset = (page - 1) * limit;

    let whereClause = '';
    let queryParams = [];

    if (term) {
      whereClause = 'WHERE LOWER(d.tipo) LIKE ? OR d.documento_id = ? OR LOWER(c.nombre) LIKE ?';
      const searchTerm = `%${term}%`;
      queryParams.push(searchTerm, term, searchTerm);
    }

    const [totalRows] = await db.query(
      `SELECT COUNT(d.documento_id) as total 
       FROM documentos d 
       JOIN clientes c ON d.cliente_id = c.id
       ${whereClause}`,
      queryParams
    );
    const total = totalRows[0].total;

    const [data] = await db.query(
      `SELECT 
         d.documento_id, 
         d.tipo, 
         d.fecha, 
         d.cliente_id, 
         c.nombre AS cliente_nombre,
         (SELECT SUM(precio_unitario * cantidad) FROM detalle_documento WHERE documento_id = d.documento_id) AS total_documento
       FROM documentos d 
       JOIN clientes c ON d.cliente_id = c.id
       ${whereClause} 
       ORDER BY d.fecha DESC, d.documento_id DESC 
       LIMIT ? OFFSET ?`,
      [...queryParams, limit, offset]
    );

    res.json({ total: total, data: data });

  } catch (error) {
    console.error('Error al obtener documentos con paginación:', error);
    res.status(500).json({ error: 'Error al obtener documentos' });
  }
});

router.get('/:id/detalles', async (req, res) => {
  try {
    const [rows] = await db.query(
      `SELECT 
         dd.cantidad, 
         dd.precio_unitario, 
         p.nombre AS producto_nombre
       FROM detalle_documento dd
       JOIN productos p ON dd.id_producto = p.id
       WHERE dd.documento_id = ?`,
      [req.params.id]
    );
    res.json(rows);
  } catch (error) {
    res.status(500).json({ error: 'Error al obtener detalles' });
  }
});

router.post('/', async (req, res) => {
  try {
    const { tipo, fecha, cliente_id, detalles } = req.body;

    console.log('Detalles recibidos:', detalles);  // Verifica los datos recibidos

    // Verificar si hay algún problema con los datos antes de insertar
    if (!detalles || detalles.length === 0) {
      return res.status(400).json({ error: 'No se recibieron detalles válidos' });
    }

    const [resultDoc] = await db.query(
      'INSERT INTO documentos (tipo, fecha, cliente_id) VALUES (?, ?, ?)',
      [tipo, fecha, cliente_id]
    );
    const documentoId = resultDoc.insertId;

    // Verificar que todos los productos tienen id_producto
    const detailValues = detalles.map(d => {
      if (!d.id_producto) {
        console.log('Error: id_producto es null o no está presente', d);
        return null;  // No insertar detalles que no tengan id_producto válido
      }
      return [documentoId, d.id_producto, d.cantidad, d.precio_unitario];
    }).filter(value => value !== null);  // Filtrar valores nulos

    console.log('Valores a insertar en detalle_documento:', detailValues);

    console.log('Valores a insertar en detalle_documento:', detailValues);

    // Inserción de los detalles
    if (detailValues.length > 0) {
      await db.query(
        'INSERT INTO detalle_documento (documento_id, id_producto, cantidad, precio_unitario) VALUES ?',
        [detailValues]
      );
    }

    res.status(201).json({ id: documentoId, message: 'Documento creado' });
  } catch (error) {
    console.error('Error al crear documento:', error);
    res.status(500).json({ error: 'Error al crear documento' });
  }
});

module.exports = router;