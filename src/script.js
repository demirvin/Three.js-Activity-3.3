import * as THREE from 'three'
import * as dat from 'lil-gui'
import gsap from 'gsap'

/**
 * Debug
 */
const gui = new dat.GUI()

const parameters = {
    materialColor: '#87CEEB' // Space blue
}

gui
    .addColor(parameters, 'materialColor')

/**
 * Base
 */
// Canvas
const canvas = document.querySelector('canvas.webgl')

// Scene
const scene = new THREE.Scene()

/**
 * Sizes
 */
const sizes = {
    width: window.innerWidth,
    height: window.innerHeight
}

window.addEventListener('resize', () =>
{
    // Update sizes
    sizes.width = window.innerWidth
    sizes.height = window.innerHeight

    // Update camera
    camera.aspect = sizes.width / sizes.height
    camera.updateProjectionMatrix()

    // Update renderer
    renderer.setSize(sizes.width, sizes.height)
    renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2))
})

/**
 * Camera
 */
// Base camera
const camera = new THREE.PerspectiveCamera(35, sizes.width / sizes.height, 0.1, 100)
camera.position.z = 6
scene.add(camera)

/**
 * Renderer
 */
const renderer = new THREE.WebGLRenderer({
    canvas: canvas,
    alpha: true
})
renderer.setSize(sizes.width, sizes.height)
renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2))
renderer.setClearAlpha(0)

/**
 * Texture
 */
const textureLoader = new THREE.TextureLoader()
const gradientTexture = textureLoader.load('./static/textures/gradients/3.jpg')
gradientTexture.magFilter = THREE.NearestFilter

/**
 * Material
 */
const material = new THREE.MeshToonMaterial({
    color: parameters.materialColor,
    gradientMap: gradientTexture
})

/**
 * Light
 */
const directionalLight = new THREE.DirectionalLight('#ffffff', 1)
directionalLight.position.set(1, 1, 0)
scene.add(directionalLight)

// Add ambient light for better 3D visibility
const ambientLight = new THREE.AmbientLight('#404040', 0.4)
scene.add(ambientLight)

// Add additional point lights for better 3D effect
const pointLight1 = new THREE.PointLight('#87CEEB', 0.5, 20)
pointLight1.position.set(5, 5, 5)
scene.add(pointLight1)

const pointLight2 = new THREE.PointLight('#FFD700', 0.3, 15)
pointLight2.position.set(-5, -5, -5)
scene.add(pointLight2)

/**
 * Objects
 */
const objectsDistance = 4

// Create planet geometries
const createPlanetGeometry = (planetType) => {
    const group = new THREE.Group()
    
    // Planet configurations with enhanced 3D properties
    const planetConfigs = {
        earth: { 
            radius: 1.2, 
            color: '#4A90E2', 
            hasRings: false,
            emissive: '#001122',
            emissiveIntensity: 0.1,
            shininess: 120
        },
        mars: { 
            radius: 1.0, 
            color: '#CD5C5C', 
            hasRings: false,
            emissive: '#220000',
            emissiveIntensity: 0.05,
            shininess: 80
        },
        jupiter: { 
            radius: 1.8, 
            color: '#D2691E', 
            hasRings: false,
            emissive: '#331100',
            emissiveIntensity: 0.15,
            shininess: 150
        },
        saturn: { 
            radius: 1.5, 
            color: '#F4A460', 
            hasRings: true,
            emissive: '#221100',
            emissiveIntensity: 0.1,
            shininess: 100
        }
    }
    
    const config = planetConfigs[planetType]
    
    // Main planet sphere with enhanced 3D material
    const planetGeometry = new THREE.SphereGeometry(config.radius, 64, 64)
    const planetMaterial = new THREE.MeshPhongMaterial({ 
        color: config.color,
        emissive: config.emissive,
        emissiveIntensity: config.emissiveIntensity,
        shininess: config.shininess,
        specular: new THREE.Color(0x222222)
    })
    const planet = new THREE.Mesh(planetGeometry, planetMaterial)
    group.add(planet)
    
    // Add rings for Saturn
    if (config.hasRings) {
        const ringGeometry = new THREE.RingGeometry(config.radius * 1.2, config.radius * 1.6, 32)
        const ringMaterial = new THREE.MeshPhongMaterial({ 
            color: '#C0C0C0',
            side: THREE.DoubleSide,
            transparent: true,
            opacity: 0.7,
            shininess: 50,
            specular: new THREE.Color(0x444444)
        })
        const ring = new THREE.Mesh(ringGeometry, ringMaterial)
        ring.rotation.x = Math.PI / 2
        group.add(ring)
    }
    
    // Add some moons (small spheres)
    const moonCount = Math.floor(Math.random() * 3) + 1
    for (let i = 0; i < moonCount; i++) {
        const moonGeometry = new THREE.SphereGeometry(0.2, 32, 32)
        const moon = new THREE.Mesh(moonGeometry, new THREE.MeshPhongMaterial({ 
            color: '#C0C0C0',
            emissive: '#111111',
            emissiveIntensity: 0.05,
            shininess: 80,
            specular: new THREE.Color(0x333333)
        }))
        
        // Position moons in orbit
        const angle = (i / moonCount) * Math.PI * 2
        const distance = config.radius * 2 + Math.random() * 0.5
        moon.position.x = Math.cos(angle) * distance
        moon.position.z = Math.sin(angle) * distance
        moon.position.y = (Math.random() - 0.5) * 0.3
        
        group.add(moon)
    }
    
    return group
}

// Create four different planets (one for each section)
const mesh1 = createPlanetGeometry('earth')
const mesh2 = createPlanetGeometry('mars')
const mesh3 = createPlanetGeometry('jupiter')
const mesh4 = createPlanetGeometry('saturn')

// Position meshes
mesh1.position.y = -objectsDistance * 0
mesh2.position.y = -objectsDistance * 1
mesh3.position.y = -objectsDistance * 2
mesh4.position.y = -objectsDistance * 3

mesh1.position.x = 2
mesh2.position.x = -2
mesh3.position.x = 2
mesh4.position.x = -2

scene.add(mesh1, mesh2, mesh3, mesh4)

const sectionMeshes = [mesh1, mesh2, mesh3, mesh4]

/**
 * Space Particles (Stars and Comets)
 */
const particlesCount = 300
const positions = new Float32Array(particlesCount * 3)
const colors = new Float32Array(particlesCount * 3)

// Space colors
const spaceColors = ['#FFFFFF', '#87CEEB', '#FFD700', '#FF6347', '#9370DB', '#00CED1']

for (let i = 0; i < particlesCount; i++) {
    positions[i * 3 + 0] = (Math.random() - 0.5) * 20
    positions[i * 3 + 1] = Math.random() * 20
    positions[i * 3 + 2] = (Math.random() - 0.5) * 20
    
    // Random space color
    const color = new THREE.Color(spaceColors[Math.floor(Math.random() * spaceColors.length)])
    colors[i * 3 + 0] = color.r
    colors[i * 3 + 1] = color.g
    colors[i * 3 + 2] = color.b
}

const particlesGeometry = new THREE.BufferGeometry()
particlesGeometry.setAttribute('position', new THREE.BufferAttribute(positions, 3))
particlesGeometry.setAttribute('color', new THREE.BufferAttribute(colors, 3))

const particlesMaterial = new THREE.PointsMaterial({
    sizeAttenuation: true,
    size: 0.05,
    vertexColors: true,
    transparent: true,
    opacity: 0.9,
    blending: THREE.AdditiveBlending
})

const particles = new THREE.Points(particlesGeometry, particlesMaterial)
scene.add(particles)

// Create comet trails
const createCometTrail = () => {
    const cometGroup = new THREE.Group()
    
    // Comet head
    const cometHeadGeometry = new THREE.SphereGeometry(0.2, 16, 16)
    const cometHeadMaterial = new THREE.MeshPhongMaterial({ 
        color: '#87CEEB',
        emissive: '#87CEEB',
        emissiveIntensity: 0.3,
        shininess: 100,
        specular: new THREE.Color(0x666666)
    })
    const cometHead = new THREE.Mesh(cometHeadGeometry, cometHeadMaterial)
    cometGroup.add(cometHead)
    
    // Comet tail (elongated particles)
    const tailParticles = 20
    const tailPositions = new Float32Array(tailParticles * 3)
    const tailColors = new Float32Array(tailParticles * 3)
    
    for (let i = 0; i < tailParticles; i++) {
        const progress = i / tailParticles
        tailPositions[i * 3 + 0] = -progress * 2
        tailPositions[i * 3 + 1] = (Math.random() - 0.5) * 0.3
        tailPositions[i * 3 + 2] = (Math.random() - 0.5) * 0.3
        
        const tailColor = new THREE.Color('#87CEEB')
        tailColor.multiplyScalar(1 - progress)
        tailColors[i * 3 + 0] = tailColor.r
        tailColors[i * 3 + 1] = tailColor.g
        tailColors[i * 3 + 2] = tailColor.b
    }
    
    const tailGeometry = new THREE.BufferGeometry()
    tailGeometry.setAttribute('position', new THREE.BufferAttribute(tailPositions, 3))
    tailGeometry.setAttribute('color', new THREE.BufferAttribute(tailColors, 3))
    
    const tailMaterial = new THREE.PointsMaterial({
        sizeAttenuation: true,
        size: 0.02,
        vertexColors: true,
        transparent: true,
        opacity: 0.7,
        blending: THREE.AdditiveBlending
    })
    
    const tail = new THREE.Points(tailGeometry, tailMaterial)
    cometGroup.add(tail)
    
    return cometGroup
}

// Add a few comets
for (let i = 0; i < 3; i++) {
    const comet = createCometTrail()
    comet.position.set(
        (Math.random() - 0.5) * 15,
        Math.random() * 15,
        (Math.random() - 0.5) * 15
    )
    scene.add(comet)
}

/**
 * Scroll
 */
let scrollY = window.scrollY
let currentSection = 0

window.addEventListener('scroll', () => {
    scrollY = window.scrollY
    const newSection = Math.round(scrollY / sizes.height)

    if (newSection != currentSection) {
        currentSection = newSection
        
        // GSAP triggered rotation
        gsap.to(sectionMeshes[currentSection].rotation, {
            duration: 1.5,
            ease: 'power2.inOut',
            x: '+=6',
            y: '+=3',
            z: '+=1.5'
        })
    }
})

/**
 * Camera Group
 */
const cameraGroup = new THREE.Group()
scene.add(cameraGroup)

// Move camera to group
scene.remove(camera)
cameraGroup.add(camera)

/**
 * Cursor
 */
const cursor = { x: 0, y: 0 }

window.addEventListener('mousemove', (event) => {
    cursor.x = event.clientX / sizes.width - 0.5
    cursor.y = event.clientY / sizes.height - 0.5
})

/**
 * GUI
 */
gui
    .addColor(parameters, 'materialColor')
    .onChange(() => {
        particlesMaterial.color.set(parameters.materialColor)
    })

/**
 * Animate
 */
const clock = new THREE.Clock()
let previousTime = 0

const tick = () =>
{
    const elapsedTime = clock.getElapsedTime()
    const deltaTime = elapsedTime - previousTime
    previousTime = elapsedTime

    // Animate camera scroll
    camera.position.y = -scrollY / sizes.height * objectsDistance

    // Parallax
    const parallaxX = cursor.x * 0.5
    const parallaxY = -cursor.y * 0.5

    cameraGroup.position.x += (parallaxX - cameraGroup.position.x) * 5 * deltaTime
    cameraGroup.position.y += (parallaxY - cameraGroup.position.y) * 5 * deltaTime

    // Animate meshes
    for (const mesh of sectionMeshes) {
        mesh.rotation.x = elapsedTime * 0.1
        mesh.rotation.y = elapsedTime * 0.12
    }

    // Render
    renderer.render(scene, camera)

    // Call tick again on the next frame
    window.requestAnimationFrame(tick)
}

tick()