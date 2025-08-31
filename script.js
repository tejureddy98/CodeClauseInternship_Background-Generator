// DOM Elements
const gradientPreview = document.getElementById('gradient-preview');
const cssCode = document.getElementById('css-code');
const copyBtn = document.getElementById('copy-btn');
const typeButtons = document.querySelectorAll('.type-btn');
const gradientAngle = document.getElementById('gradient-angle');
const angleValue = document.getElementById('angle-value');
const radialShape = document.getElementById('radial-shape');
const stopsContainer = document.getElementById('stops-container');
const addStopBtn = document.getElementById('add-stop-btn');
const presets = document.querySelectorAll('.preset');
const notification = document.getElementById('notification');

// Gradient configuration
let gradientConfig = {
    type: 'linear',
    angle: 90,
    shape: 'ellipse',
    stops: [
        { color: '#6a11cb', position: 0 },
        { color: '#2575fc', position: 100 }
    ]
};

// Initialize the gradient
updateGradient();

// Event Listeners
typeButtons.forEach(button => {
    button.addEventListener('click', () => {
        // Update active button
        typeButtons.forEach(btn => btn.classList.remove('active'));
        button.classList.add('active');
        
        // Update gradient type
        gradientConfig.type = button.dataset.type;
        
        // Show/hide options
        document.querySelector('.linear-option').classList.toggle('hidden', gradientConfig.type !== 'linear');
        document.querySelector('.radial-option').classList.toggle('hidden', gradientConfig.type !== 'radial');
        
        updateGradient();
    });
});

gradientAngle.addEventListener('input', () => {
    angleValue.textContent = gradientAngle.value;
    gradientConfig.angle = parseInt(gradientAngle.value);
    updateGradient();
});

radialShape.addEventListener('change', () => {
    gradientConfig.shape = radialShape.value;
    updateGradient();
});

addStopBtn.addEventListener('click', addColorStop);

copyBtn.addEventListener('click', () => {
    // Copy CSS code to clipboard
    navigator.clipboard.writeText(cssCode.textContent)
        .then(() => {
            // Show notification
            notification.classList.add('show');
            setTimeout(() => {
                notification.classList.remove('show');
            }, 2000);
        });
});

presets.forEach(preset => {
    preset.addEventListener('click', () => {
        const colors = preset.dataset.colors.split(',');
        const angle = parseInt(preset.dataset.angle);
        
        // Update gradient config
        gradientConfig.stops = [];
        gradientConfig.type = 'linear';
        gradientConfig.angle = angle;
        
        // Reset type buttons
        typeButtons.forEach(btn => {
            btn.classList.remove('active');
            if (btn.dataset.type === 'linear') btn.classList.add('active');
        });
        
        // Show linear options, hide others
        document.querySelector('.linear-option').classList.remove('hidden');
        document.querySelector('.radial-option').classList.add('hidden');
        
        // Update angle slider
        gradientAngle.value = angle;
        angleValue.textContent = angle;
        
        // Create new stops
        stopsContainer.innerHTML = '';
        const positionStep = 100 / (colors.length - 1);
        
        colors.forEach((color, index) => {
            const position = Math.min(100, index * positionStep);
            gradientConfig.stops.push({ color, position });
            
            // Create and append stop element
            const stopElement = createStopElement(color, position, index);
            stopsContainer.appendChild(stopElement);
        });
        
        // Add event listeners to new stops
        addStopEventListeners();
        
        updateGradient();
    });
});

// Functions
function updateGradient() {
    let gradientString;
    
    switch(gradientConfig.type) {
        case 'linear':
            gradientString = `linear-gradient(${gradientConfig.angle}deg, `;
            break;
        case 'radial':
            gradientString = `radial-gradient(${gradientConfig.shape}, `;
            break;
        case 'conic':
            gradientString = `conic-gradient(`;
            break;
    }
    
    // Add color stops
    const stops = gradientConfig.stops.map(stop => {
        return `${stop.color} ${stop.position}%`;
    }).join(', ');
    
    gradientString += stops + ')';
    
    // Update preview
    gradientPreview.style.background = gradientString;
    
    // Update CSS code
    cssCode.textContent = `background: ${gradientString};`;
}

function createStopElement(color, position, id) {
    const stopElement = document.createElement('div');
    stopElement.className = 'color-stop';
    stopElement.dataset.id = id;
    
    stopElement.innerHTML = `
        <input type="color" class="color-picker" value="${color}">
        <input type="range" class="position-slider" min="0" max="100" value="${position}">
        <span class="position-value">${position}%</span>
        <button class="remove-btn"><i class="fas fa-times"></i></button>
    `;
    
    return stopElement;
}

function addColorStop() {
    // Find a position for the new stop (midpoint of the two adjacent stops)
    let newPosition = 50;
    
    if (gradientConfig.stops.length > 1) {
        // Sort stops by position
        const sortedStops = [...gradientConfig.stops].sort((a, b) => a.position - b.position);
        
        // Find the largest gap
        let largestGap = 0;
        let gapStart = 0;
        
        for (let i = 0; i < sortedStops.length - 1; i++) {
            const gap = sortedStops[i + 1].position - sortedStops[i].position;
            if (gap > largestGap) {
                largestGap = gap;
                gapStart = sortedStops[i].position;
            }
        }
        
        newPosition = gapStart + largestGap / 2;
    }
    
    // Add new stop to config
    const newStop = {
        color: getRandomColor(),
        position: newPosition
    };
    
    gradientConfig.stops.push(newStop);
    
    // Create and append stop element
    const stopElement = createStopElement(newStop.color, newStop.position, gradientConfig.stops.length - 1);
    stopsContainer.appendChild(stopElement);
    
    // Add event listeners
    addStopEventListeners();
    
    updateGradient();
}

function addStopEventListeners() {
    // Add event listeners to all color pickers
    document.querySelectorAll('.color-picker').forEach(picker => {
        picker.addEventListener('input', (e) => {
            const stopId = e.target.closest('.color-stop').dataset.id;
            gradientConfig.stops[stopId].color = e.target.value;
            updateGradient();
        });
    });
    
    // Add event listeners to all position sliders
    document.querySelectorAll('.position-slider').forEach(slider => {
        slider.addEventListener('input', (e) => {
            const stopId = e.target.closest('.color-stop').dataset.id;
            const position = parseInt(e.target.value);
            gradientConfig.stops[stopId].position = position;
            
            // Update position value display
            e.target.nextElementSibling.textContent = `${position}%`;
            
            updateGradient();
        });
    });
    
    // Add event listeners to all remove buttons
    document.querySelectorAll('.remove-btn').forEach(button => {
        button.addEventListener('click', (e) => {
            if (gradientConfig.stops.length <= 2) {
                // Show notification
                notification.textContent = "You need at least two color stops!";
                notification.style.background = 'var(--accent)';
                notification.classList.add('show');
                setTimeout(() => {
                    notification.classList.remove('show');
                    notification.style.background = 'var(--success)';
                    notification.textContent = "CSS copied to clipboard!";
                }, 2000);
                return;
            }
            
            const stopId = e.target.closest('.color-stop').dataset.id;
            
            // Remove from config
            gradientConfig.stops.splice(stopId, 1);
            
            // Remove from DOM
            e.target.closest('.color-stop').remove();
            
            // Update IDs
            document.querySelectorAll('.color-stop').forEach((stop, index) => {
                stop.dataset.id = index;
            });
            
            updateGradient();
        });
    });
}

function getRandomColor() {
    const letters = '0123456789ABCDEF';
    let color = '#';
    for (let i = 0; i < 6; i++) {
        color += letters[Math.floor(Math.random() * 16)];
    }
    return color;
}

// Initialize event listeners for existing stops
addStopEventListeners();