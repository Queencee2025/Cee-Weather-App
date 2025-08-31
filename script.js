// Weather API: https://openweathermap.org/api
// Replace 'YOUR_API_KEY_HERE' below with your actual API key
// Example endpoint:
// http://api.openweathermap.org/data/2.5/weather?q=London&appid=YOUR_API_KEY
// Example One Call 3.0 endpoint:
// https://api.openweathermap.org/data/3.0/onecall?lat={lat}&lon={lon}&exclude={part}&appid={API key}
// Handle entrance transition
document.addEventListener('DOMContentLoaded', function() {
	const entrance = document.getElementById('entrance');
	const mainApp = document.getElementById('main-app');
	const enterBtn = document.getElementById('enter-btn');
	if (enterBtn) {
		enterBtn.addEventListener('click', function() {
			entrance.style.display = 'none';
			if (mainApp) {
				mainApp.style.display = 'block';
			}
		});
	}

	// Example: You can later fetch weather data and update these elements
	// For now, static demo data is shown in HTML
	// To update, use:
	// document.querySelector('.weather-location').textContent = 'Your City';
	// document.querySelector('.weather-temp').textContent = '25°';
	// document.querySelector('.weather-desc').textContent = 'Sunny';
	// etc.

	// --- Weather API Integration ---
	const API_KEY = 'YOUR_API_KEY_HERE'; // Replace with your OpenWeatherMap API key
	const searchBtn = document.getElementById('search-btn');
	const cityInput = document.getElementById('city-input');

	async function fetchWeather(city) {
		try {
			// Current weather
			const currentRes = await fetch(`https://api.openweathermap.org/data/2.5/weather?q=${city}&appid=${API_KEY}&units=metric`);
			const currentData = await currentRes.json();
			if (currentData.cod !== 200) throw new Error(currentData.message);

			// 7-day forecast (One Call API)
			const { lon, lat } = currentData.coord;
			const forecastRes = await fetch(`https://api.openweathermap.org/data/2.5/onecall?lat=${lat}&lon=${lon}&exclude=minutely,alerts&appid=${API_KEY}&units=metric`);
			const forecastData = await forecastRes.json();

			// Update UI
			document.querySelector('.weather-location').textContent = currentData.name;
			document.querySelector('.weather-temp').textContent = Math.round(currentData.main.temp) + '°';
			document.querySelector('.weather-desc').textContent = currentData.weather[0].description;
			document.querySelector('.weather-main-icon').src = `https://openweathermap.org/img/wn/${currentData.weather[0].icon}@4x.png`;

			// Details
			const details = document.querySelectorAll('.weather-details div');
			details[0].querySelector('span').textContent = Math.round(currentData.wind.speed) + ' km/h';
			details[1].querySelector('span').textContent = currentData.main.humidity + '%';
			details[2].querySelector('span').textContent = (currentData.rain ? currentData.rain['1h'] : 0) + '%';

			// Hourly forecast (next 4 hours)
			const hourly = forecastData.hourly.slice(0, 4);
			const hourlyContainer = document.querySelector('.weather-forecast-hourly');
			hourlyContainer.innerHTML = '';
			hourly.forEach((h, i) => {
				const date = new Date(h.dt * 1000);
				const hour = date.getHours().toString().padStart(2, '0') + ':00';
				hourlyContainer.innerHTML += `
					<div class="hour-card${i === 0 ? ' active' : ''}">
						<span>${Math.round(h.temp)}°</span>
						<img src="https://openweathermap.org/img/wn/${h.weather[0].icon}.png" alt="" class="hour-icon">
						<span>${hour}</span>
					</div>
				`;
			});

			// 7-day forecast
			const days = ['Sun','Mon','Tue','Wed','Thu','Fri','Sat'];
			const daily = forecastData.daily.slice(0, 7);
			const dailyContainer = document.querySelector('.weather-7days-list');
			dailyContainer.innerHTML = '';
			daily.forEach((d, i) => {
				const date = new Date(d.dt * 1000);
				const day = days[date.getDay()];
				dailyContainer.innerHTML += `
					<div class="weather-7days-item">
						<span>${day}</span>
						<img src="https://openweathermap.org/img/wn/${d.weather[0].icon}.png" alt="" class="weather-7days-icon">
						<span>${d.weather[0].main}</span>
						<span class="weather-7days-temp">+${Math.round(d.temp.max)}°/+${Math.round(d.temp.min)}°</span>
					</div>
				`;
			});

			// Tomorrow section
			const tomorrow = daily[1];
			document.querySelector('.weather-7days-tomorrow img').src = `https://openweathermap.org/img/wn/${tomorrow.weather[0].icon}.png`;
			document.querySelector('.weather-7days-tomorrow span:nth-child(2)').textContent = 'Tomorrow';
			document.querySelector('.weather-7days-tomorrow .weather-7days-temp').textContent = `+${Math.round(tomorrow.temp.max)}°/+${Math.round(tomorrow.temp.min)}°`;

			// Tomorrow details
			const tomorrowDetails = document.querySelectorAll('.weather-7days-details div');
			tomorrowDetails[0].querySelector('span').textContent = Math.round(tomorrow.wind_speed) + ' km/h';
			tomorrowDetails[1].querySelector('span').textContent = tomorrow.humidity + '%';
			tomorrowDetails[2].querySelector('span').textContent = (tomorrow.rain ? tomorrow.rain : 0) + '%';
		} catch (err) {
			alert('Weather not found: ' + err.message);
		}
	}

	if (searchBtn && cityInput) {
		searchBtn.addEventListener('click', function() {
			const city = cityInput.value.trim();
			if (city) fetchWeather(city);
		});
		cityInput.addEventListener('keydown', function(e) {
			if (e.key === 'Enter') {
				const city = cityInput.value.trim();
				if (city) fetchWeather(city);
			}
		});
	}
});
