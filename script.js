let img = new Image();
let canvas = document.getElementById("canvas");
let ctx = canvas.getContext("2d");
let uploadSection = document.getElementById("uploadSection");
let processBtn = document.getElementById("processBtn");
let imageContainer = document.getElementById("imageContainer");

// Preset colors
const PRESET_COLORS = {
	dark: "#165027",
	light: "#F99FD2",
};

// Initialize event listeners when DOM is loaded
document.addEventListener("DOMContentLoaded", function () {
	initializeEventListeners();
	initializeColorMode();
});

function initializeColorMode() {
	const toggle = document.getElementById("colorModeToggle");
	const colorControls = document.querySelector(".color-controls");
	const modeDescription = document.getElementById("modeDescription");

	// Set initial state
	updateColorMode();

	// Add toggle event listener
	toggle.addEventListener("change", updateColorMode);
}

function updateColorMode() {
	const toggle = document.getElementById("colorModeToggle");
	const colorControls = document.querySelector(".color-controls");
	const modeDescription = document.getElementById("modeDescription");
	const darkColorInput = document.getElementById("darkcolor");
	const lightColorInput = document.getElementById("lightcolor");
	const darkHexInput = document.getElementById("darkHex");
	const lightHexInput = document.getElementById("lightHex");

	if (toggle.checked) {
		// Custom mode
		colorControls.classList.remove("disabled");
		modeDescription.textContent =
			"Mode Custom: Pilih warna sesuai keinginan Anda";
	} else {
		// Preset mode
		colorControls.classList.add("disabled");
		modeDescription.textContent = `Mode Preset: Warna Gelap ${PRESET_COLORS.dark} - Warna Terang ${PRESET_COLORS.light}`;

		// Set preset colors
		darkColorInput.value = PRESET_COLORS.dark;
		lightColorInput.value = PRESET_COLORS.light;
		darkHexInput.value = PRESET_COLORS.dark;
		lightHexInput.value = PRESET_COLORS.light;
	}
}

function initializeEventListeners() {
	// Drag and drop functionality
	uploadSection.addEventListener("dragover", (e) => {
		e.preventDefault();
		uploadSection.classList.add("dragover");
	});

	uploadSection.addEventListener("dragleave", () => {
		uploadSection.classList.remove("dragover");
	});

	uploadSection.addEventListener("drop", (e) => {
		e.preventDefault();
		uploadSection.classList.remove("dragover");
		const files = e.dataTransfer.files;
		if (files.length > 0) {
			handleFile(files[0]);
		}
	});

	// File input handler
	document.getElementById("upload").onchange = function (e) {
		if (e.target.files && e.target.files[0]) {
			handleFile(e.target.files[0]);
		}
	};

	// Color picker synchronization
	document.getElementById("darkcolor").onchange = function () {
		document.getElementById("darkHex").value = this.value;
	};

	document.getElementById("lightcolor").onchange = function () {
		document.getElementById("lightHex").value = this.value;
	};

	document.getElementById("darkHex").oninput = function () {
		if (isValidHex(this.value)) {
			document.getElementById("darkcolor").value = this.value;
		}
	};

	document.getElementById("lightHex").oninput = function () {
		if (isValidHex(this.value)) {
			document.getElementById("lightcolor").value = this.value;
		}
	};
}

function isValidHex(hex) {
	return /^#[0-9A-Fa-f]{6}$/.test(hex);
}

function handleFile(file) {
	if (!file.type.startsWith("image/")) {
		alert("Silakan pilih file gambar yang valid!");
		return;
	}

	let reader = new FileReader();
	reader.onload = function (evt) {
		img.src = evt.target.result;
	};
	reader.readAsDataURL(file);
}

img.onload = function () {
	// Resize canvas untuk menampilkan gambar dengan ukuran yang tepat
	const maxWidth = 400;
	const maxHeight = 400;
	let { width, height } = calculateDimensions(
		img.width,
		img.height,
		maxWidth,
		maxHeight
	);

	// let { width, height } = { maxWidth, maxHeight };

	canvas.width = width;
	canvas.height = height;
	ctx.drawImage(img, 0, 0, width, height);

	processBtn.disabled = false;
	imageContainer.style.display = "grid";
};

function calculateDimensions(
	originalWidth,
	originalHeight,
	maxWidth,
	maxHeight
) {
	let width = originalWidth;
	let height = originalHeight;

	// if (width > maxWidth) {
	// 	height = (height * maxWidth) / width;
	// 	width = maxWidth;
	// }

	// if (height > maxHeight) {
	// 	width = (width * maxHeight) / height;
	// 	height = maxHeight;
	// }

	// return { width: Math.round(width), height: Math.round(height) };
	return { width, height };
}

function hexToRgb(hex) {
	let v = hex.replace("#", "");
	let bigint = parseInt(v, 16);
	let r = (bigint >> 16) & 255;
	let g = (bigint >> 8) & 255;
	let b = bigint & 255;
	return [r, g, b];
}

function processImage() {
	if (!img.src) {
		alert("Silakan pilih gambar terlebih dahulu!");
		return;
	}

	// Get colors based on mode
	const toggle = document.getElementById("colorModeToggle");
	let dark, light;

	// if (toggle.checked) {
	// 	// Custom mode - use selected colors
	// 	dark = hexToRgb(document.getElementById("darkcolor").value);
	// 	light = hexToRgb(document.getElementById("lightcolor").value);
	// } else {
	// 	// Preset mode - use hardcoded colors
	// }
	dark = hexToRgb(PRESET_COLORS.dark);
	light = hexToRgb(PRESET_COLORS.light);

	// Redraw image
	ctx.drawImage(img, 0, 0, canvas.width, canvas.height);

	let imageData = ctx.getImageData(0, 0, canvas.width, canvas.height);
	let data = imageData.data;

	for (let i = 0; i < data.length; i += 4) {
		// Konversi ke grayscale menggunakan perceptual luminance
		let gray = 0.2126 * data[i] + 0.7152 * data[i + 1] + 0.0722 * data[i + 2];

		// Normalisasi nilai gray (0-1)
		let t = gray / 255;

		// Linear interpolation antara warna gelap dan terang
		data[i] = Math.round(dark[0] + t * (light[0] - dark[0])); // Red
		data[i + 1] = Math.round(dark[1] + t * (light[1] - dark[1])); // Green
		data[i + 2] = Math.round(dark[2] + t * (light[2] - dark[2])); // Blue
		// data[i + 3] tetap sama (alpha)
	}

	ctx.putImageData(imageData, 0, 0);
	document.getElementById("output").src = canvas.toDataURL();
}

function downloadImage() {
	const link = document.createElement("a");
	link.download = "gambar-dua-warna.png";
	link.href = canvas.toDataURL();
	link.click();
}

// Global function untuk tombol upload
function openFileDialog() {
	document.getElementById("upload").click();
}
