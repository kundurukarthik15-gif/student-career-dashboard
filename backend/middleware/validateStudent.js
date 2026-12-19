export const ALLOWED_CLASS_LEVELS = ['XI', 'XII'];
export const ALLOWED_STREAMS = [
  'Science PCM',
  'Science PCB',
  'Commerce',
  'Arts/Humanities',
];

const MAX_BIGINT = 9223372036854775807n;

export function validateStudentId(req, res, next) {
  const { id } = req.params;

  if (typeof id !== 'string' || !/^[1-9]\d*$/.test(id) || BigInt(id) > MAX_BIGINT) {
    return res.status(400).json({
      error: 'Validation failed',
      details: ['id must be a positive integer'],
    });
  }

  return next();
}

function validateStudentPayload(req, res, next) {
  const body = req.body;
  const details = [];

  if (!body || typeof body !== 'object' || Array.isArray(body)) {
    return res.status(400).json({
      error: 'Validation failed',
      details: ['Request body must be a JSON object'],
    });
  }

  // name: trimmed, non-empty, <= 100 chars
  let name = '';
  if (typeof body.name !== 'string') {
    details.push('name is required and must be a string');
  } else {
    name = body.name.trim();
    if (name.length === 0) {
      details.push('name must not be empty');
    } else if (name.length > 100) {
      details.push('name must be 100 characters or fewer');
    }
  }

  // class_level: 'XI' or 'XII'
  let class_level = '';
  if (typeof body.class_level !== 'string') {
    details.push(`class_level is required and must be one of: ${ALLOWED_CLASS_LEVELS.join(', ')}`);
  } else {
    class_level = body.class_level.trim();
    if (!ALLOWED_CLASS_LEVELS.includes(class_level)) {
      details.push(`class_level must be one of: ${ALLOWED_CLASS_LEVELS.join(', ')}`);
    }
  }

  // stream: one of the 4 allowed values
  let stream = '';
  if (typeof body.stream !== 'string') {
    details.push(`stream is required and must be one of: ${ALLOWED_STREAMS.join(', ')}`);
  } else {
    stream = body.stream.trim();
    if (!ALLOWED_STREAMS.includes(stream)) {
      details.push(`stream must be one of: ${ALLOWED_STREAMS.join(', ')}`);
    }
  }

  // interests: array of trimmed non-empty strings, 1..10 items, each <= 60 chars
  const interests = [];
  if (!Array.isArray(body.interests)) {
    details.push('interests is required and must be an array of strings');
  } else {
    if (body.interests.length < 1 || body.interests.length > 10) {
      details.push('interests must contain between 1 and 10 items');
    }

    body.interests.forEach((item, index) => {
      if (typeof item !== 'string') {
        details.push(`interests[${index}] must be a string`);
        return;
      }
      const trimmed = item.trim();
      if (trimmed.length === 0) {
        details.push(`interests[${index}] must not be empty`);
      } else if (trimmed.length > 60) {
        details.push(`interests[${index}] must be 60 characters or fewer`);
      } else {
        interests.push(trimmed);
      }
    });
  }

  if (details.length > 0) {
    return res.status(400).json({
      error: 'Validation failed',
      details,
    });
  }

  req.body = { name, class_level, stream, interests };
  return next();
}

export const validateCreateStudent = validateStudentPayload;
export const validateUpdateStudent = validateStudentPayload;
