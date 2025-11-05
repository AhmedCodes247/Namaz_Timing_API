document.getElementById('locationInput').addEventListener('keypress', function (e) {
  if (e.key === 'Enter') {
    getPrayerTimes();
  }
});

async function getPrayerTimes() {
  const location = document.getElementById('locationInput').value.trim();

  if (!location) {
    showError('Please enter a location!');
    return;
  }

  showLoading(true);
  hideError();
  hideResult();

  try {
    // Using timingsByCity endpoint which works better with CORS
    const url = `https://api.aladhan.com/v1/timingsByCity?city=${encodeURIComponent(location)}&country=&method=8`;

    const response = await fetch(url);

    if (!response.ok) {
      throw new Error('Location not found. Please try a different name.');
    }

    const data = await response.json();

    if (data.code !== 200 || !data.data) {
      throw new Error('Location not found. Please try a different name.');
    }

    displayResults(data.data);
    showLoading(false);

  } catch (error) {
    showLoading(false);
    showError(error.message || 'Connection error. Please check your internet and try again.');
    console.error('Error details:', error);
  }
}

function displayResults(data) {
  const timings = data.timings;
  const meta = data.meta;
  const date = data.date;

  document.getElementById('locationName').textContent = meta.timezone || 'Location';
  document.getElementById('locationDetails').textContent = `Method: ${meta.method.name}`;

  document.getElementById('gregorianDate').textContent = `📅 ${date.readable}`;
  document.getElementById('hijriDate').textContent = `🌙 ${date.hijri.date} ${date.hijri.month.en} ${date.hijri.year} Hijri`;

  const prayerNames = ['Fajr', 'Dhuhr', 'Asr', 'Maghrib', 'Isha'];
  const prayerIcons = {
    'Fajr': '🌅',
    'Dhuhr': '☀️',
    'Asr': '🌤️',
    'Maghrib': '🌇',
    'Isha': '🌙'
  };

  const timingsGrid = document.getElementById('timingsGrid');
  timingsGrid.innerHTML = '';

  prayerNames.forEach(prayer => {
    if (timings[prayer]) {
      const card = document.createElement('div');
      card.className = 'timing-card';
      card.innerHTML = `
                        <span class="timing-name">${prayerIcons[prayer]} ${prayer}</span>
                        <span class="timing-value">${timings[prayer]}</span>
                    `;
      timingsGrid.appendChild(card);
    }
  });

  showResult();
}

function showLoading(show) {
  document.getElementById('loading').style.display = show ? 'block' : 'none';
}

function showError(message) {
  const errorDiv = document.getElementById('error');
  errorDiv.textContent = message;
  errorDiv.style.display = 'block';
}

function hideError() {
  document.getElementById('error').style.display = 'none';
}

function showResult() {
  document.getElementById('result').style.display = 'block';
}

function hideResult() {
  document.getElementById('result').style.display = 'none';
}