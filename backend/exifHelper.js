const exifr = require('exifr');

/**
 * Extracts EXIF date and GPS location from image buffer or path
 */
async function extractMetadata(imageSource) {
  try {
    const exifData = await exifr.parse(imageSource, {
      gps: true,
      exif: true,
      tiff: true,
      pick: ['DateTimeOriginal', 'CreateDate', 'ModifyDate', 'latitude', 'longitude']
    });

    let detectedDate = null;
    let detectedLocation = null;
    let lat = null;
    let lon = null;

    if (exifData) {
      // Date extraction
      const rawDate = exifData.DateTimeOriginal || exifData.CreateDate || exifData.ModifyDate;
      if (rawDate) {
        try {
          const d = new Date(rawDate);
          if (!isNaN(d.getTime())) {
            // Format YYYY-MM-DDTHH:mm
            detectedDate = d.toISOString().slice(0, 16);
          }
        } catch (e) {
          console.warn('Could not parse EXIF date:', e.message);
        }
      }

      // GPS extraction
      if (typeof exifData.latitude === 'number' && typeof exifData.longitude === 'number') {
        lat = exifData.latitude;
        lon = exifData.longitude;

        // Try reverse geocoding via Nominatim
        try {
          const response = await fetch(`https://nominatim.openstreetmap.org/reverse?format=json&lat=${lat}&lon=${lon}&zoom=12`, {
            headers: {
              'User-Agent': 'BeerTastingApp/1.0 (biere-note-app)'
            }
          });
          if (response.ok) {
            const data = await response.json();
            const addr = data.address || {};
            const city = addr.city || addr.town || addr.village || addr.municipality || addr.county;
            const country = addr.country;

            if (city && country) {
              detectedLocation = `${city}, ${country}`;
            } else if (data.display_name) {
              detectedLocation = data.display_name.split(',').slice(0, 2).join(',').trim();
            }
          }
        } catch (err) {
          console.warn('Reverse geocoding fetch failed or offline:', err.message);
        }

        if (!detectedLocation) {
          detectedLocation = `GPS (${lat.toFixed(4)}, ${lon.toFixed(4)})`;
        }
      }
    }

    return {
      date: detectedDate,
      location: detectedLocation,
      latitude: lat,
      longitude: lon
    };
  } catch (error) {
    console.error('EXIF extraction error:', error.message);
    return { date: null, location: null };
  }
}

module.exports = { extractMetadata };
