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
      whereClause = 'WHERE LOWER(nombre) LIKE ? OR documento LIKE ?';
      const searchTerm = `%${term}%`;
      queryParams.push(searchTerm, searchTerm);
    }
    const [totalRows] = await db.query(
      `SELECT COUNT(*) as total FROM clientes ${whereClause}`,
      queryParams
    );
    const total = totalRows[0].total;
    const [data] = await db.query(
      `SELECT * FROM clientes ${whereClause} ORDER BY id DESC LIMIT ? OFFSET ?`,
      [...queryParams, limit, offset] // Añadir limit y offset al final de los parámetros
    );

    // 5. Devolver el objeto de respuesta esperado por el frontend
    res.json({ total: total, data: data });
  } catch (error) {
    console.error('Error al obtener clientes con paginación:', error);
    res.status(500).json({ error: 'Error al obtener clientes' });
  }
});

router.get('/:id', async (req, res) => {
  try {
    const [rows] = await db.query('SELECT * FROM clientes WHERE id =?', [req.params.id]);
    if (rows.length === 0) return res.status(404).json({ error: 'Cliente no encontrado' });
    res.json(rows[0]);
  } catch (error) {
    res.status(500).json({ error: 'Error al obtener cliente' });
  }
});

// Crear nuevo cliente
router.post('/', async (req, res) => {
  try {
    const { nombre, documento, email } = req.body;
    const [result] = await db.query(
      'INSERT INTO clientes (nombre, documento, email) VALUES (?, ?, ?)',
      [nombre, documento, email]
    );
    // Usar insertId (corregido de insertld)
    res.status(201).json({ id: result.insertId, nombre, documento, email });
  } catch (error) {
    console.error('Error al crear cliente:', error);
    res.status(500).json({ error: 'Error al crear cliente' });
  }
});

// Actualizar cliente
router.put('/:id', async (req, res) => {
  try {
    const { nombre, documento, email } = req.body;
    await db.query(
      'UPDATE clientes SET nombre =?, documento =?, email =? WHERE id =?',
      [nombre, documento, email, req.params.id]
    );
    res.json({ message: 'Cliente actualizado' });
  } catch (error) {
    res.status(500).json({ error: 'Error al actualizar cliente' });
  }
});

// Eliminar cliente
router.delete('/:id', async (req, res) => {
  try {
    await db.query('DELETE FROM clientes WHERE id =?', [req.params.id]);
    res.json({ message: 'Cliente eliminado' });
  } catch (error) {
    // Si hay un error de clave foránea, se atrapa aquí.
    res.status(500).json({ error: 'Error al eliminar cliente' });
  }
});

module.exports = router;