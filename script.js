// Replace with your OpenWeatherMap API key
const API_KEY = "YOUR_API_KEY"; // <-- put your key here

// DOM
const cityInput = document.getElementById("cityInput");
const searchBtn = document.getElementById("searchBtn");
const locBtn = document.getElementById("locBtn");
const unitToggle = document.getElementById("unitToggle");
const unitLabel = document.getElementById("unitLabel");

const card = document.getElementById("card");
const loadingEl = document.getElementById("loading");
const errorEl = document.getElementById("error");
const resultEl = document.getElementById("result");

const cityEl = document.getElementById("city");
const descEl = document.getElementById("desc");
const iconEl = document.getElementById("icon");
const tempValueEl = document.getElementById("tempValue");
const unitEl = document.getElementById("unit");
const feelsEl = document.getElementById("feels");
const humidityEl = document.getElementById("humidity");
const windEl = document.getElementById("wind");

let units = "metric"; // metric = °C, imperial = °F

function showLoading(on = true){
  loadingEl.classList.toggle("hidden", !on);
  errorEl.classList.add("hidden");
  resultEl.classList.add("hidden");
  card.classList.remove("hidden");
}

function showError(msg){
  loadingEl.classList.add("hidden");
  errorEl.textContent = msg;
  errorEl.classList.remove("hidden");
  resultEl.classList.add("hidden");
  card.classList.remove("hidden");
}

function showResult(){
  loadingEl.classList.add("hidden");
  errorEl.classList.add("hidden");
  resultEl.classList.remove("hidden");
  card.classList.remove("hidden");
}

function setUnitLabel(){
  unitLabel.textContent = units === "metric" ? "°C" : "°F";
  unitEl.textContent = units === "metric" ? "°C" : "°F";
}

async function fetchWeatherByCity(city){
  if(!city) return showError("Please enter a city name.");
  showLoading(true);
  try{
    const url = `https://api.openweathermap.org/data/2.5/weather?q=${encodeURIComponent(city)}&units=${units}&appid=${API_KEY}`;
    const res = await fetch(url);
    if(!res.ok){
      if(res.status === 404) throw new Error("City not found.");
      throw new Error("Failed to fetch weather.");
    }
    const data = await res.json();
    updateUI(data);
  }catch(err){
    showError(err.message);
  }
}

async function fetchWeatherByCoords(lat, lon){
  showLoading(true);
  try{
    const url = `https://api.openweathermap.org/data/2.5/weather?lat=${lat}&lon=${lon}&units=${units}&appid=${API_KEY}`;
    const res = await fetch(url);
    if(!res.ok) throw new Error("Failed to fetch weather for your location.");
    const data = await res.json();
    updateUI(data);
  }catch(err){
    showError(err.message);
  }
}

function updateUI(data){
  if(!data) return showError("No data available.");
  const { name } = data;
  const { description, icon } = data.weather[0];
  const temp = Math.round(data.main.temp);
  const feels = Math.round(data.main.feels_like);
  const humidity = data.main.humidity;
  const wind = data.wind.speed;

  cityEl.textContent = name + (data.sys && data.sys.country ? `, ${data.sys.country}` : "");
  descEl.textContent = description[0].toUpperCase() + description.slice(1);
  iconEl.src = `https://openweathermap.org/img/wn/${icon}@2x.png`;
  iconEl.alt = description;
  tempValueEl.textContent = temp;
  feelsEl.textContent = `${feels} ${units === "metric" ? "°C" : "°F"}`;
  humidityEl.textContent = humidity;
  windEl.textContent = wind;

  setUnitLabel();
  showResult();
}

// Events
searchBtn.addEventListener("click", () => {
  fetchWeatherByCity(cityInput.value.trim());
});

cityInput.addEventListener("keydown", (e) => {
  if(e.key === "Enter") fetchWeatherByCity(cityInput.value.trim());
});

locBtn.addEventListener("click", () => {
  if(!navigator.geolocation) return showError("Geolocation not supported by your browser.");
  showLoading(true);
  navigator.geolocation.getCurrentPosition(
    (pos) => fetchWeatherByCoords(pos.coords.latitude, pos.coords.longitude),
    (err) => showError("Unable to retrieve your location.")
  );
});

unitToggle.addEventListener("change", () => {
  units = unitToggle.checked ? "imperial" : "metric";
  setUnitLabel();
  // If there is a visible result, re-fetch with new units
  const currentCity = cityEl.textContent;
  if(currentCity) {
    // cityEl may include country; extract city part
    const cityOnly = currentCity.split(",")[0];
    fetchWeatherByCity(cityOnly);
  }
});

// Initialize labels
setUnitLabel();