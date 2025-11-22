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
      whereClause = 'WHERE LOWER(nombre) LIKE ? OR CAST(precio AS CHAR) LIKE ?';
      const searchTerm = `%${term}%`;
      queryParams.push(searchTerm, searchTerm);
    }

    const [totalRows] = await db.query(
      `SELECT COUNT(*) as total FROM productos ${whereClause}`,
      queryParams
    );
    const total = totalRows[0].total;

    const [data] = await db.query(
      `SELECT * FROM productos ${whereClause} ORDER BY id DESC LIMIT ? OFFSET ?`,
      [...queryParams, limit, offset]
    );


    res.json({ total: total, data: data });
  } catch (error) {
    console.error('Error al obtener productos con paginación:', error);
    res.status(500).json({ error: 'Error al obtener productos' });
  }
});


router.get('/:id', async (req, res) => {
  try {
    const [rows] = await db.query('SELECT * FROM productos WHERE id =?', [req.params.id]);
    if (rows.length === 0) return res.status(404).json({ error: 'Producto no encontrado' });
    res.json(rows[0]);
  } catch (error) {
    res.status(500).json({ error: 'Error al obtener producto' });
  }
});

router.post('/', async (req, res) => {
  try {
    const { nombre, precio } = req.body;
    const [result] = await db.query(
      'INSERT INTO productos (nombre, precio) VALUES (?, ?)',
      [nombre, precio]
    );
    res.status(201).json({ id: result.insertId, nombre, precio });
  } catch (error) {
    console.error('Error al crear producto:', error);
    res.status(500).json({ error: 'Error al crear producto' });
  }
});

router.put('/:id', async (req, res) => {
  try {
    const { nombre, precio } = req.body;
    await db.query(
      'UPDATE productos SET nombre =?, precio =? WHERE id =? ',
      [nombre, precio, req.params.id]
    );
    res.json({ message: 'Producto actualizado' });
  } catch (error) {
    res.status(500).json({ error: 'Error al actualizar producto' });
  }
});

router.delete('/:id', async (req, res) => {
  try {
    await db.query('DELETE FROM productos WHERE id =?', [req.params.id]);
    res.json({ message: 'Producto eliminado' });
  } catch (error) {
    res.status(500).json({ error: 'Error al eliminar producto' });
  }
});

module.exports = router;