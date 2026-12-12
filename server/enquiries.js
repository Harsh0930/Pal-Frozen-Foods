import mysql from 'mysql2/promise';

export function createEnquiriesHandler({ saveEnquiry } = {}) {
  let pool;
  const save = saveEnquiry || (async (values) => {
    if (!process.env.MYSQL_HOST || !process.env.MYSQL_DATABASE || !process.env.MYSQL_USER || !process.env.MYSQL_PASSWORD) throw new Error('Database is not configured');
    pool ||= mysql.createPool({ host: process.env.MYSQL_HOST, port: Number(process.env.MYSQL_PORT || 3306), database: process.env.MYSQL_DATABASE, user: process.env.MYSQL_USER, password: process.env.MYSQL_PASSWORD, connectionLimit: 5, connectTimeout: 10000 });
    await pool.execute('INSERT INTO `generalqueries` (`Full name`, `Email`, `Phone`, `Subject`, `Tell Us A Little More`) VALUES (?, ?, ?, ?, ?)', values);
  });
  const attempts = new Map();
  return async (req, res, next) => {
    if (!['/api/general-enquiries', '/general-enquiry.php'].includes(req.url?.split('?')[0])) return next();
    const send = (status, message) => { res.writeHead(status, { 'Content-Type': 'application/json; charset=utf-8', 'Cache-Control': 'no-store', 'X-Content-Type-Options': 'nosniff' }); res.end(JSON.stringify({ message })); };
    if (req.method !== 'POST') { res.setHeader('Allow', 'POST'); return send(405, 'Use POST.'); }
    try {
      if (req.headers.origin && new URL(req.headers.origin).host !== req.headers.host) return send(403, 'Invalid origin.');
      const now = Date.now();
      for (const [key, entry] of attempts) if (entry.expires <= now) attempts.delete(key);
      const key = req.socket.remoteAddress || 'unknown';
      const entry = attempts.get(key) || { count: 0, expires: now + 15 * 60 * 1000 };
      if (entry.count >= 10 || attempts.size >= 10000) return send(429, 'Too many attempts.');
      entry.count++; attempts.set(key, entry);
      if (!/^application\/json(?:\s*;|$)/i.test(req.headers['content-type'] || '')) return send(415, 'Expected JSON.');
      let size = 0; const chunks = [];
      for await (const chunk of req) { size += chunk.length; if (size > 16384) return send(413, 'Request too large.'); chunks.push(chunk); }
      let body;
      try { body = JSON.parse(Buffer.concat(chunks).toString('utf8')); } catch { return send(400, 'Invalid request.'); }
      if (!body || typeof body !== 'object') return send(400, 'Invalid request.');
      const fields = [['name', 120, true], ['email', 254, true], ['phone', 30, false], ['subject', 200, true], ['message', 10000, true]];
      const values = [];
      for (const [name, max, required] of fields) {
        if (typeof body[name] !== 'string') return send(400, 'Invalid fields.');
        const value = body[name].trim();
        if ((required && !value) || value.length > max) return send(400, 'Invalid fields.');
        values.push(value || null);
      }
      if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(values[1])) return send(400, 'Invalid email.');
      await save(values);
      return send(201, 'Enquiry received.');
    } catch { return send(500, 'Unable to save enquiry.'); }
  };
}
