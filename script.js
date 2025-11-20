import * as THREE from 'three';
import { OrbitControls } from 'three/addons/controls/OrbitControls.js';

// Configuration
const PHOTO_URLS = [
    'photos/photo_1.png',
    'photos/photo_2.png',
    'photos/photo_3.png',
    // Duplicate for more volume
    'photos/photo_1.png',
    'photos/photo_2.png',
    'photos/photo_3.png',
    'photos/photo_1.png',
    'photos/photo_2.png',
    'photos/photo_3.png',
    'photos/photo_1.png',
    'photos/photo_2.png',
    'photos/photo_3.png',
    'photos/photo_1.png',
    'photos/photo_2.png',
    'photos/photo_3.png',
];

// Creator messages for each photo
const CREATOR_MESSAGES = {
    'photos/photo_1.png': 'Created by Antigravity - Photo 1',
    'photos/photo_2.png': 'Created by Lumina Studios - Photo 2',
    'photos/photo_3.png': 'Created by Pixel Dreams - Photo 3'
};

const SPHERE_RADIUS = 8;
const PHOTO_SIZE = 2;

// Scene Setup
const scene = new THREE.Scene();
scene.background = new THREE.Color(0x111111);
scene.fog = new THREE.FogExp2(0x111111, 0.02);

const camera = new THREE.PerspectiveCamera(75, window.innerWidth / window.innerHeight, 0.1, 1000);
camera.position.z = 15;

const renderer = new THREE.WebGLRenderer({ antialias: true });
renderer.setSize(window.innerWidth, window.innerHeight);
renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
document.body.appendChild(renderer.domElement);

// Controls
const controls = new OrbitControls(camera, renderer.domElement);
controls.enableDamping = true;
controls.dampingFactor = 0.05;
controls.autoRotate = true;
controls.autoRotateSpeed = 0.5;

// Lighting
const ambientLight = new THREE.AmbientLight(0xffffff, 0.5);
scene.add(ambientLight);

const pointLight = new THREE.PointLight(0xffffff, 1);
pointLight.position.set(10, 10, 10);
scene.add(pointLight);

// Photo Sphere Generation
const textureLoader = new THREE.TextureLoader();
const photoGroup = new THREE.Group();
scene.add(photoGroup);

// Fibonacci Lattice for even distribution
const phi = Math.PI * (3 - Math.sqrt(5)); // Golden angle

PHOTO_URLS.forEach((url, i) => {
    const y = 1 - (i / (PHOTO_URLS.length - 1)) * 2; // y goes from 1 to -1
    const radiusAtY = Math.sqrt(1 - y * y); // Radius at y

    const theta = phi * i; // Golden angle increment

    const x = Math.cos(theta) * radiusAtY;
    const z = Math.sin(theta) * radiusAtY;

    // Create Plane
    const geometry = new THREE.PlaneGeometry(PHOTO_SIZE, PHOTO_SIZE * 0.75); // 4:3 aspect ratio
    
    textureLoader.load(url, (texture) => {
        texture.colorSpace = THREE.SRGBColorSpace;
        const material = new THREE.MeshBasicMaterial({ 
            map: texture,
            side: THREE.DoubleSide,
            transparent: true
        });
        
        const mesh = new THREE.Mesh(geometry, material);
        
        // Position on sphere surface
        mesh.position.set(x * SPHERE_RADIUS, y * SPHERE_RADIUS, z * SPHERE_RADIUS);
        
        // Look at center (or away from center)
        mesh.lookAt(0, 0, 0);
        
        // Store original position and creator message for hover effect
        mesh.userData = { 
            originalScale: mesh.scale.clone(),
            isHovered: false,
            creatorMessage: CREATOR_MESSAGES[url] || 'Created by Unknown'
        };
        
        photoGroup.add(mesh);
    });
});

// Raycaster for interaction
const raycaster = new THREE.Raycaster();
const mouse = new THREE.Vector2();
const creatorMessage = document.getElementById('creator-message');
let hoveredMesh = null;

function onMouseMove(event) {
    mouse.x = (event.clientX / window.innerWidth) * 2 - 1;
    mouse.y = -(event.clientY / window.innerHeight) * 2 + 1;

    // Update message position to follow mouse slightly or stay fixed?
    // Requirement: "When user hovers their mouse over display a message by the creator."
    // I'll make it follow the mouse slightly for a dynamic feel, or just appear.
    // The CSS centers it, let's keep it simple and centered for now, or maybe follow mouse.
    // Let's make it follow the mouse for better UX.
    
    const x = event.clientX;
    const y = event.clientY;
    
    // Update message position
    creatorMessage.style.left = `${x}px`;
    creatorMessage.style.top = `${y - 40}px`; // Offset above cursor
    creatorMessage.style.transform = 'translate(-50%, -50%)';
}

window.addEventListener('mousemove', onMouseMove);

// Animation Loop
function animate() {
    requestAnimationFrame(animate);

    controls.update();

    // Raycasting
    raycaster.setFromCamera(mouse, camera);
    const intersects = raycaster.intersectObjects(photoGroup.children);

    if (intersects.length > 0) {
        const object = intersects[0].object;
        
        if (hoveredMesh !== object) {
            // Reset previous
            if (hoveredMesh) {
                hoveredMesh.scale.set(1, 1, 1);
            }
            
            hoveredMesh = object;
            hoveredMesh.scale.set(1.2, 1.2, 1.2); // Scale up on hover
            
            // Update and show message
            creatorMessage.textContent = hoveredMesh.userData.creatorMessage;
            creatorMessage.classList.add('visible');
            document.body.style.cursor = 'pointer';
        }
    } else {
        if (hoveredMesh) {
            hoveredMesh.scale.set(1, 1, 1);
            hoveredMesh = null;
            
            // Hide message
            creatorMessage.classList.remove('visible');
            document.body.style.cursor = 'default';
        }
    }

    renderer.render(scene, camera);
}

// Handle Resize
window.addEventListener('resize', () => {
    camera.aspect = window.innerWidth / window.innerHeight;
    camera.updateProjectionMatrix();
    renderer.setSize(window.innerWidth, window.innerHeight);
});

animate();
