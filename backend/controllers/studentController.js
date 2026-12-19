import { query } from '../config/database.js';

function escapeLikePattern(value) {
  return value.replace(/[\\%_]/g, '\\$&');
}

export async function createStudent(req, res, next) {
  try {
    const { name, class_level, stream, interests } = req.body;
    const result = await query(
      `INSERT INTO public.students (name, class_level, stream, interests)
       VALUES ($1, $2, $3, $4)
       RETURNING *`,
      [name, class_level, stream, interests]
    );
    return res.status(201).json(result.rows[0]);
  } catch (err) {
    return next(err);
  }
}

export async function getStudents(req, res, next) {
  try {
    const search = typeof req.query.search === 'string' ? req.query.search.trim() : '';
    const classLevel = typeof req.query.class === 'string' ? req.query.class.trim() : '';
    const stream = typeof req.query.stream === 'string' ? req.query.stream.trim() : '';

    const conditions = [];
    const values = [];

    if (search) {
      values.push(`%${escapeLikePattern(search)}%`);
      conditions.push(`name ILIKE $${values.length} ESCAPE '\\'`);
    }

    if (classLevel) {
      values.push(classLevel);
      conditions.push(`class_level = $${values.length}`);
    }

    if (stream) {
      values.push(stream);
      conditions.push(`stream = $${values.length}`);
    }

    const whereClause = conditions.length > 0 ? `WHERE ${conditions.join(' AND ')}` : '';
    const sql = `SELECT * FROM public.students ${whereClause} ORDER BY created_at DESC, id DESC`;

    const result = await query(sql, values);
    const statsResult = await query(`
      SELECT
        COUNT(*)::int AS total,
        COUNT(*) FILTER (WHERE class_level = 'XI')::int AS xi,
        COUNT(*) FILTER (WHERE class_level = 'XII')::int AS xii,
        COUNT(DISTINCT stream)::int AS streams
      FROM public.students
    `);
    const stats = statsResult.rows[0] || { total: 0, xi: 0, xii: 0, streams: 0 };

    return res.status(200).json({
      data: result.rows,
      meta: {
        total: result.rows.length,
        filters: {
          search: search || null,
          class: classLevel || null,
          stream: stream || null,
        },
        stats,
      },
    });
  } catch (err) {
    return next(err);
  }
}

export async function getStudentById(req, res, next) {
  try {
    const { id } = req.params;
    const result = await query('SELECT * FROM public.students WHERE id = $1', [id]);

    if (result.rows.length === 0) {
      return res.status(404).json({ error: 'Student not found' });
    }

    return res.status(200).json(result.rows[0]);
  } catch (err) {
    return next(err);
  }
}

export async function updateStudent(req, res, next) {
  try {
    const { id } = req.params;
    const { name, class_level, stream, interests } = req.body;

    const result = await query(
      `UPDATE public.students
       SET name = $1,
           class_level = $2,
           stream = $3,
           interests = $4,
           updated_at = now()
       WHERE id = $5
       RETURNING *`,
      [name, class_level, stream, interests, id]
    );

    if (result.rows.length === 0) {
      return res.status(404).json({ error: 'Student not found' });
    }

    return res.status(200).json(result.rows[0]);
  } catch (err) {
    return next(err);
  }
}

export async function deleteStudent(req, res, next) {
  try {
    const { id } = req.params;
    const result = await query(
      'DELETE FROM public.students WHERE id = $1 RETURNING id',
      [id]
    );

    if (result.rows.length === 0) {
      return res.status(404).json({ error: 'Student not found' });
    }

    return res.status(204).send();
  } catch (err) {
    return next(err);
  }
}
