const db = require('./database');

async function check() {
  const rows = await db.all('SELECT id, brand, location, latitude, longitude, typeof(latitude) as lat_type, typeof(longitude) as lon_type FROM experiences');
  console.log(JSON.stringify(rows, null, 2));
  process.exit(0);
}

setTimeout(check, 500);
