const express = require('express');
const cors = require('cors');
const path = require('path');
const fs = require('fs');

const app = express();
const PORT = process.env.PORT || 3000;

// Enable CORS for all routes
app.use(cors());

// Serve static files (HTML, CSS, JS)
app.use(express.static('.'));

// Serve PMTiles with proper headers
app.get('*.pmtiles', (req, res) => {
  const filePath = path.join(__dirname, req.path);
  
  if (!fs.existsSync(filePath)) {
    return res.status(404).send('PMTiles file not found');
  }

  // Set proper headers for PMTiles
  res.setHeader('Content-Type', 'application/octet-stream');
  res.setHeader('Access-Control-Allow-Origin', '*');
  res.setHeader('Access-Control-Allow-Headers', 'Range');
  res.setHeader('Access-Control-Expose-Headers', 'Accept-Ranges, Content-Encoding, Content-Length, Content-Range');
  res.setHeader('Accept-Ranges', 'bytes');
  
  // Handle range requests for PMTiles
  const stat = fs.statSync(filePath);
  const fileSize = stat.size;
  const range = req.headers.range;

  if (range) {
    const parts = range.replace(/bytes=/, "").split("-");
    const start = parseInt(parts[0], 10);
    const end = parts[1] ? parseInt(parts[1], 10) : fileSize - 1;
    const chunksize = (end - start) + 1;
    const file = fs.createReadStream(filePath, { start, end });
    const head = {
      'Content-Range': `bytes ${start}-${end}/${fileSize}`,
      'Content-Length': chunksize,
    };
    res.writeHead(206, head);
    file.pipe(res);
  } else {
    const head = {
      'Content-Length': fileSize,
    };
    res.writeHead(200, head);
    fs.createReadStream(filePath).pipe(res);
  }
});

// Serve GeoJSON files
app.get('*.geojson', (req, res) => {
  const filePath = path.join(__dirname, req.path);
  
  if (!fs.existsSync(filePath)) {
    return res.status(404).send('GeoJSON file not found');
  }

  res.setHeader('Content-Type', 'application/json');
  res.setHeader('Access-Control-Allow-Origin', '*');
  res.sendFile(filePath);
});

// Default route to serve index.html
app.get('/', (req, res) => {
  res.sendFile(path.join(__dirname, 'index.html'));
});

app.listen(PORT, () => {
  console.log(`Server running on http://localhost:${PORT}`);
  console.log('Available files:');
  console.log('- PMTiles: pakistan.pmtiles');
  console.log('- GeoJSON: pakistan.geojson');
  console.log('- Features: features/WATER.geojson, features/TRAFFIC.geojson, features/trafac.geojson');
  console.log('- Features: features/trafac.geojson, features/trafac.geojson');
});