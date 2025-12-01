"use client"

import { useEffect, useRef, useState } from "react"
import * as THREE from "three"
import { Button } from "@/components/ui/button"

export default function BikeRacingGame() {
  const containerRef = useRef<HTMLDivElement>(null)
  const [gameStarted, setGameStarted] = useState(false)
  const [score, setScore] = useState(0)
  const [speed, setSpeed] = useState(0)
  const [gameOver, setGameOver] = useState(false)
  const [restartKey, setRestartKey] = useState(0)

  useEffect(() => {
    if (!containerRef.current || !gameStarted) return

    let crashed = false

    const scene = new THREE.Scene()
    const skyColor = new THREE.Color(0x87ceeb)
    const horizonColor = new THREE.Color(0xffa07a)
    scene.background = skyColor
    scene.fog = new THREE.FogExp2(0x87ceeb, 0.015)

    const camera = new THREE.PerspectiveCamera(75, window.innerWidth / window.innerHeight, 0.1, 1000)
    camera.position.set(0, 3, 8)
    camera.lookAt(0, 1, 0)

    const renderer = new THREE.WebGLRenderer({ antialias: true, powerPreference: "high-performance" })
    renderer.setSize(window.innerWidth, window.innerHeight)
    renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2))
    renderer.shadowMap.enabled = true
    renderer.shadowMap.type = THREE.PCFSoftShadowMap
    renderer.toneMapping = THREE.ACESFilmicToneMapping
    renderer.toneMappingExposure = 1.2
    renderer.outputColorSpace = THREE.SRGBColorSpace
    containerRef.current.appendChild(renderer.domElement)

    const ambientLight = new THREE.AmbientLight(0xffffff, 0.4)
    scene.add(ambientLight)

    const sunLight = new THREE.DirectionalLight(0xfff5e6, 1.5)
    sunLight.position.set(20, 30, 10)
    sunLight.castShadow = true
    sunLight.shadow.camera.left = -60
    sunLight.shadow.camera.right = 60
    sunLight.shadow.camera.top = 60
    sunLight.shadow.camera.bottom = -60
    sunLight.shadow.mapSize.width = 4096
    sunLight.shadow.mapSize.height = 4096
    sunLight.shadow.bias = -0.0001
    scene.add(sunLight)

    const hemisphereLight = new THREE.HemisphereLight(0x87ceeb, 0x8b7355, 0.6)
    scene.add(hemisphereLight)

    const roadGeometry = new THREE.PlaneGeometry(8, 200, 50, 50)
    const roadMaterial = new THREE.MeshStandardMaterial({
      color: 0x2a2a2a,
      roughness: 0.9,
      metalness: 0.1,
    })
    const road = new THREE.Mesh(roadGeometry, roadMaterial)
    road.rotation.x = -Math.PI / 2
    road.receiveShadow = true
    scene.add(road)

    const markingGeometry = new THREE.PlaneGeometry(0.3, 3)
    const markingMaterial = new THREE.MeshStandardMaterial({
      color: 0xffff00,
      emissive: 0xffff00,
      emissiveIntensity: 0.3,
    })
    const markings: THREE.Mesh[] = []

    for (let i = 0; i < 20; i++) {
      const marking = new THREE.Mesh(markingGeometry, markingMaterial)
      marking.rotation.x = -Math.PI / 2
      marking.position.set(0, 0.02, -i * 10)
      scene.add(marking)
      markings.push(marking)
    }

    for (let i = 0; i < 20; i++) {
      const leftLane = new THREE.Mesh(markingGeometry.clone(), markingMaterial)
      leftLane.rotation.x = -Math.PI / 2
      leftLane.position.set(-2, 0.02, -i * 10)
      scene.add(leftLane)
      markings.push(leftLane)

      const rightLane = new THREE.Mesh(markingGeometry.clone(), markingMaterial)
      rightLane.rotation.x = -Math.PI / 2
      rightLane.position.set(2, 0.02, -i * 10)
      scene.add(rightLane)
      markings.push(rightLane)
    }

    const bikeGroup = new THREE.Group()

    const bodyGeometry = new THREE.BoxGeometry(0.4, 0.3, 1.2)
    const bodyMaterial = new THREE.MeshStandardMaterial({
      color: 0xff0000,
      metalness: 0.9,
      roughness: 0.2,
      emissive: 0x330000,
      emissiveIntensity: 0.2,
    })
    const body = new THREE.Mesh(bodyGeometry, bodyMaterial)
    body.position.y = 0.5
    body.castShadow = true
    bikeGroup.add(body)

    const seatGeometry = new THREE.BoxGeometry(0.5, 0.2, 0.4)
    const seatMaterial = new THREE.MeshStandardMaterial({
      color: 0x1a1a1a,
      roughness: 0.7,
      metalness: 0.1,
    })
    const seat = new THREE.Mesh(seatGeometry, seatMaterial)
    seat.position.set(0, 0.75, -0.2)
    seat.castShadow = true
    bikeGroup.add(seat)

    const wheelGeometry = new THREE.CylinderGeometry(0.35, 0.35, 0.2, 32)
    const wheelMaterial = new THREE.MeshStandardMaterial({
      color: 0x0a0a0a,
      metalness: 0.3,
      roughness: 0.8,
    })
    const frontWheel = new THREE.Mesh(wheelGeometry, wheelMaterial)
    frontWheel.rotation.z = Math.PI / 2
    frontWheel.position.set(0, 0.35, 0.5)
    frontWheel.castShadow = true
    bikeGroup.add(frontWheel)

    const rearWheel = new THREE.Mesh(wheelGeometry, wheelMaterial)
    rearWheel.rotation.z = Math.PI / 2
    rearWheel.position.set(0, 0.35, -0.5)
    rearWheel.castShadow = true
    bikeGroup.add(rearWheel)

    const rimGeometry = new THREE.TorusGeometry(0.25, 0.05, 16, 32)
    const rimMaterial = new THREE.MeshStandardMaterial({
      color: 0xffffff,
      metalness: 1.0,
      roughness: 0.1,
      emissive: 0x888888,
      emissiveIntensity: 0.2,
    })
    const frontRim = new THREE.Mesh(rimGeometry, rimMaterial)
    frontRim.rotation.y = Math.PI / 2
    frontRim.position.set(0, 0.35, 0.5)
    bikeGroup.add(frontRim)

    const rearRim = new THREE.Mesh(rimGeometry, rimMaterial)
    rearRim.rotation.y = Math.PI / 2
    rearRim.position.set(0, 0.35, -0.5)
    bikeGroup.add(rearRim)

    const handlebarGeometry = new THREE.CylinderGeometry(0.05, 0.05, 0.8)
    const handlebarMaterial = new THREE.MeshStandardMaterial({
      color: 0x1a1a1a,
      metalness: 0.8,
      roughness: 0.3,
    })
    const handlebar = new THREE.Mesh(handlebarGeometry, handlebarMaterial)
    handlebar.rotation.z = Math.PI / 2
    handlebar.position.set(0, 0.9, 0.4)
    bikeGroup.add(handlebar)

    const headlightGeometry = new THREE.SphereGeometry(0.1, 16, 16)
    const headlightMaterial = new THREE.MeshStandardMaterial({
      color: 0xffffee,
      emissive: 0xffff88,
      emissiveIntensity: 1.0,
    })
    const bikeHeadlight = new THREE.Mesh(headlightGeometry, headlightMaterial)
    bikeHeadlight.position.set(0, 0.6, 0.6)
    bikeGroup.add(bikeHeadlight)

    const bikeLight = new THREE.SpotLight(0xffffee, 2, 15, Math.PI / 6, 0.5)
    bikeLight.position.set(0, 0.6, 0.6)
    bikeLight.target.position.set(0, 0, -10)
    bikeLight.castShadow = true
    bikeGroup.add(bikeLight)
    bikeGroup.add(bikeLight.target)

    bikeGroup.position.y = 0
    scene.add(bikeGroup)

    const cars: THREE.Group[] = []

    const createCar = (color: number) => {
      const carGroup = new THREE.Group()

      const carBodyGeometry = new THREE.BoxGeometry(1.5, 0.8, 3, 2, 2, 2)
      const carBodyMaterial = new THREE.MeshStandardMaterial({
        color: color,
        metalness: 0.95,
        roughness: 0.15,
        emissive: color,
        emissiveIntensity: 0.1,
      })
      const carBody = new THREE.Mesh(carBodyGeometry, carBodyMaterial)
      carBody.position.y = 0.6
      carBody.castShadow = true
      carGroup.add(carBody)

      const carRoofGeometry = new THREE.BoxGeometry(1.3, 0.6, 1.5)
      const carRoof = new THREE.Mesh(carRoofGeometry, carBodyMaterial)
      carRoof.position.y = 1.3
      carRoof.position.z = -0.3
      carRoof.castShadow = true
      carGroup.add(carRoof)

      const windowMaterial = new THREE.MeshStandardMaterial({
        color: 0x111111,
        metalness: 0.95,
        roughness: 0.05,
        transparent: true,
        opacity: 0.7,
      })
      const windowGeometry = new THREE.BoxGeometry(1.31, 0.5, 1.4)
      const windows = new THREE.Mesh(windowGeometry, windowMaterial)
      windows.position.y = 1.3
      windows.position.z = -0.3
      carGroup.add(windows)

      const carWheelGeometry = new THREE.CylinderGeometry(0.35, 0.35, 0.3, 32)
      const carWheelMaterial = new THREE.MeshStandardMaterial({
        color: 0x000000,
        metalness: 0.2,
        roughness: 0.9,
      })

      const wheelPositions = [
        { x: -0.7, z: 1 },
        { x: 0.7, z: 1 },
        { x: -0.7, z: -1 },
        { x: 0.7, z: -1 },
      ]

      wheelPositions.forEach((pos) => {
        const wheel = new THREE.Mesh(carWheelGeometry, carWheelMaterial)
        wheel.rotation.z = Math.PI / 2
        wheel.position.set(pos.x, 0.35, pos.z)
        wheel.castShadow = true
        carGroup.add(wheel)
      })

      const headlightGeometry = new THREE.SphereGeometry(0.15, 16, 16)
      const headlightMaterial = new THREE.MeshStandardMaterial({
        color: 0xffffee,
        emissive: 0xffffaa,
        emissiveIntensity: 1.5,
      })
      const headlightLeft = new THREE.Mesh(headlightGeometry, headlightMaterial)
      headlightLeft.position.set(-0.5, 0.5, 1.5)
      carGroup.add(headlightLeft)

      const headlightRight = new THREE.Mesh(headlightGeometry, headlightMaterial)
      headlightRight.position.set(0.5, 0.5, 1.5)
      carGroup.add(headlightRight)

      const taillightMaterial = new THREE.MeshStandardMaterial({
        color: 0xff0000,
        emissive: 0xff0000,
        emissiveIntensity: 0.8,
      })
      const taillightGeometry = new THREE.SphereGeometry(0.1, 16, 16)
      const taillightLeft = new THREE.Mesh(taillightGeometry, taillightMaterial)
      taillightLeft.position.set(-0.5, 0.5, -1.5)
      carGroup.add(taillightLeft)

      const taillightRight = new THREE.Mesh(taillightGeometry, taillightMaterial)
      taillightRight.position.set(0.5, 0.5, -1.5)
      carGroup.add(taillightRight)

      return carGroup
    }

    const carColors = [0x0066ff, 0xff0033, 0x00ff66, 0xffcc00, 0xaa00ff, 0xff6600]
    const lanes = [-2, 0, 2]

    for (let i = 0; i < 8; i++) {
      const car = createCar(carColors[Math.floor(Math.random() * carColors.length)])
      const lane = lanes[Math.floor(Math.random() * lanes.length)]
      car.position.set(lane, 0, -15 - i * 20 - Math.random() * 10)
      car.userData.speed = 0.1 + Math.random() * 0.15
      car.userData.lane = lane
      scene.add(car)
      cars.push(car)
    }

    const canvas = document.createElement("canvas")
    const context = canvas.getContext("2d")!
    canvas.width = 2048
    canvas.height = 512
    const gradient = context.createLinearGradient(0, 0, canvas.width, canvas.height)
    gradient.addColorStop(0, "#ff0000")
    gradient.addColorStop(0.5, "#ff8800")
    gradient.addColorStop(1, "#ffff00")
    context.fillStyle = gradient
    context.font = "bold 140px Arial"
    context.textAlign = "center"
    context.strokeStyle = "#000000"
    context.lineWidth = 8
    context.strokeText("OMRAJE MATSAGAR", canvas.width / 2, canvas.height / 2 + 50)
    context.fillText("OMRAJE MATSAGAR", canvas.width / 2, canvas.height / 2 + 50)

    const texture = new THREE.CanvasTexture(canvas)
    const textMaterial = new THREE.MeshStandardMaterial({
      map: texture,
      transparent: true,
      side: THREE.DoubleSide,
      emissive: 0xff4400,
      emissiveIntensity: 0.3,
    })
    const textGeometry = new THREE.PlaneGeometry(12, 3)
    const textMesh = new THREE.Mesh(textGeometry, textMaterial)
    textMesh.position.set(0, 8, -20)
    scene.add(textMesh)

    const textMesh2 = new THREE.Mesh(textGeometry, textMaterial)
    textMesh2.position.set(6, 2, -10)
    textMesh2.rotation.y = -Math.PI / 4
    scene.add(textMesh2)

    const textMesh3 = new THREE.Mesh(textGeometry, textMaterial)
    textMesh3.position.set(-6, 2, -10)
    textMesh3.rotation.y = Math.PI / 4
    scene.add(textMesh3)

    const obstacles: THREE.Mesh[] = []
    const treeGeometry = new THREE.CylinderGeometry(0.3, 0.5, 4, 8)
    const treeMaterial = new THREE.MeshStandardMaterial({
      color: 0x5d4037,
      roughness: 0.9,
      metalness: 0.1,
    })
    const foliageGeometry = new THREE.SphereGeometry(1.2, 12, 12)
    const foliageMaterial = new THREE.MeshStandardMaterial({
      color: 0x2e7d32,
      roughness: 0.8,
      metalness: 0.0,
    })

    for (let i = 0; i < 20; i++) {
      const tree = new THREE.Group()
      const trunk = new THREE.Mesh(treeGeometry, treeMaterial)
      trunk.position.y = 2
      trunk.castShadow = true
      tree.add(trunk)

      const foliage = new THREE.Mesh(foliageGeometry, foliageMaterial)
      foliage.position.y = 4.5
      foliage.castShadow = true
      tree.add(foliage)

      const foliage2 = new THREE.Mesh(foliageGeometry.clone(), foliageMaterial)
      foliage2.position.y = 3.8
      foliage2.scale.set(0.8, 0.8, 0.8)
      foliage2.castShadow = true
      tree.add(foliage2)

      const side = Math.random() > 0.5 ? 6 : -6
      tree.position.set(side + (Math.random() - 0.5) * 3, 0, -i * 12 - 10)
      scene.add(tree)
      obstacles.push(trunk)
    }

    const particleGeometry = new THREE.BufferGeometry()
    const particleCount = 2000
    const positions = new Float32Array(particleCount * 3)
    const colors = new Float32Array(particleCount * 3)

    for (let i = 0; i < particleCount * 3; i += 3) {
      positions[i] = (Math.random() - 0.5) * 25
      positions[i + 1] = Math.random() * 8
      positions[i + 2] = -Math.random() * 120

      colors[i] = 0.8 + Math.random() * 0.2
      colors[i + 1] = 0.8 + Math.random() * 0.2
      colors[i + 2] = 1.0
    }

    particleGeometry.setAttribute("position", new THREE.BufferAttribute(positions, 3))
    particleGeometry.setAttribute("color", new THREE.BufferAttribute(colors, 3))
    const particleMaterial = new THREE.PointsMaterial({
      size: 0.15,
      transparent: true,
      opacity: 0.8,
      vertexColors: true,
      blending: THREE.AdditiveBlending,
    })
    const particles = new THREE.Points(particleGeometry, particleMaterial)
    scene.add(particles)

    const grassGeometry = new THREE.PlaneGeometry(100, 200)
    const grassMaterial = new THREE.MeshStandardMaterial({
      color: 0x4a7c3a,
      roughness: 0.95,
      metalness: 0.0,
    })
    const grassLeft = new THREE.Mesh(grassGeometry, grassMaterial)
    grassLeft.rotation.x = -Math.PI / 2
    grassLeft.position.x = -54
    grassLeft.receiveShadow = true
    scene.add(grassLeft)

    const grassRight = new THREE.Mesh(grassGeometry, grassMaterial)
    grassRight.rotation.x = -Math.PI / 2
    grassRight.position.x = 54
    grassRight.receiveShadow = true
    scene.add(grassRight)

    const mountainGeometry = new THREE.ConeGeometry(15, 25, 4)
    const mountainMaterial = new THREE.MeshStandardMaterial({
      color: 0x5a5a5a,
      roughness: 0.9,
      metalness: 0.1,
    })

    for (let i = 0; i < 5; i++) {
      const mountain = new THREE.Mesh(mountainGeometry, mountainMaterial)
      mountain.position.set((Math.random() - 0.5) * 100, 10, -80 - Math.random() * 40)
      mountain.rotation.y = Math.random() * Math.PI
      mountain.receiveShadow = true
      scene.add(mountain)
    }

    const keys: { [key: string]: boolean } = {}
    const handleKeyDown = (e: KeyboardEvent) => {
      keys[e.key.toLowerCase()] = true
    }
    const handleKeyUp = (e: KeyboardEvent) => {
      keys[e.key.toLowerCase()] = false
    }
    window.addEventListener("keydown", handleKeyDown)
    window.addEventListener("keyup", handleKeyUp)

    let bikeSpeed = 0
    let bikeX = 0
    let roadOffset = 0
    let gameScore = 0
    let wheelRotation = 0

    const checkCollision = (bikePos: THREE.Vector3, carPos: THREE.Vector3) => {
      const distance = Math.sqrt(Math.pow(bikePos.x - carPos.x, 2) + Math.pow(bikePos.z - carPos.z, 2))
      return distance < 2
    }

    const triggerCrash = () => {
      crashed = true
      setGameOver(true)

      const explosionGeometry = new THREE.BufferGeometry()
      const explosionCount = 200
      const explosionPositions = new Float32Array(explosionCount * 3)
      const explosionColors = new Float32Array(explosionCount * 3)

      for (let i = 0; i < explosionCount * 3; i += 3) {
        explosionPositions[i] = bikeGroup.position.x + (Math.random() - 0.5) * 3
        explosionPositions[i + 1] = bikeGroup.position.y + Math.random() * 3
        explosionPositions[i + 2] = bikeGroup.position.z + (Math.random() - 0.5) * 3

        explosionColors[i] = 1.0
        explosionColors[i + 1] = Math.random() * 0.5
        explosionColors[i + 2] = 0
      }

      explosionGeometry.setAttribute("position", new THREE.BufferAttribute(explosionPositions, 3))
      explosionGeometry.setAttribute("color", new THREE.BufferAttribute(explosionColors, 3))
      const explosionMaterial = new THREE.PointsMaterial({
        size: 0.4,
        transparent: true,
        opacity: 1,
        vertexColors: true,
        blending: THREE.AdditiveBlending,
      })
      const explosion = new THREE.Points(explosionGeometry, explosionMaterial)
      scene.add(explosion)

      bikeGroup.rotation.x = Math.PI / 4
      bikeGroup.rotation.z = Math.PI / 6

      let explosionTime = 0
      const explosionInterval = setInterval(() => {
        explosionTime += 0.05
        const positions = explosionGeometry.attributes.position.array as Float32Array
        for (let i = 0; i < positions.length; i += 3) {
          positions[i + 1] += 0.15
          positions[i] += (Math.random() - 0.5) * 0.3
          positions[i + 2] += (Math.random() - 0.5) * 0.3
        }
        explosionGeometry.attributes.position.needsUpdate = true
        explosionMaterial.opacity = Math.max(0, 1 - explosionTime * 2)

        if (explosionTime > 1) {
          clearInterval(explosionInterval)
          scene.remove(explosion)
        }
      }, 50)
    }

    const animate = () => {
      requestAnimationFrame(animate)

      if (!crashed) {
        if (keys["arrowup"] || keys["w"]) {
          bikeSpeed = Math.min(bikeSpeed + 0.02, 0.8)
        } else {
          bikeSpeed = Math.max(bikeSpeed - 0.01, 0)
        }

        if (keys["arrowleft"] || keys["a"]) {
          bikeX = Math.max(bikeX - 0.1, -3)
        }
        if (keys["arrowright"] || keys["d"]) {
          bikeX = Math.min(bikeX + 0.1, 3)
        }

        bikeGroup.position.x = bikeX

        wheelRotation += bikeSpeed * 0.5
        frontWheel.rotation.x = wheelRotation
        rearWheel.rotation.x = wheelRotation
        frontRim.rotation.x = wheelRotation
        rearRim.rotation.x = wheelRotation

        roadOffset += bikeSpeed
        markings.forEach((marking) => {
          marking.position.z += bikeSpeed
          if (marking.position.z > 10) {
            marking.position.z -= 200
          }
        })

        cars.forEach((car) => {
          car.position.z += bikeSpeed + car.userData.speed

          if (checkCollision(bikeGroup.position, car.position)) {
            triggerCrash()
          }

          if (car.position.z > 15) {
            car.position.z = -60 - Math.random() * 40
            car.userData.lane = lanes[Math.floor(Math.random() * lanes.length)]
            car.position.x = car.userData.lane
          }

          if (car.position.x < car.userData.lane) {
            car.position.x += 0.05
          } else if (car.position.x > car.userData.lane) {
            car.position.x -= 0.05
          }

          car.children.forEach((child) => {
            if (child instanceof THREE.Mesh && child.geometry instanceof THREE.CylinderGeometry) {
              child.rotation.x += (bikeSpeed + car.userData.speed) * 0.5
            }
          })
        })

        obstacles.forEach((obstacle) => {
          if (obstacle.parent) {
            obstacle.parent.position.z += bikeSpeed
            if (obstacle.parent.position.z > 10) {
              obstacle.parent.position.z -= 240
            }
          }
        })

        const positions = particleGeometry.attributes.position.array as Float32Array
        for (let i = 0; i < positions.length; i += 3) {
          positions[i + 2] += bikeSpeed * 2.5
          if (positions[i + 2] > 10) {
            positions[i + 2] = -120
          }
        }
        particleGeometry.attributes.position.needsUpdate = true

        gameScore += bikeSpeed * 10
        setScore(Math.floor(gameScore))
        setSpeed(Math.floor(bikeSpeed * 200))

        textMesh.rotation.y = Math.sin(Date.now() * 0.001) * 0.1
      }

      renderer.render(scene, camera)
    }

    animate()

    const handleResize = () => {
      camera.aspect = window.innerWidth / window.innerHeight
      camera.updateProjectionMatrix()
      renderer.setSize(window.innerWidth, window.innerHeight)
    }
    window.addEventListener("resize", handleResize)

    return () => {
      window.removeEventListener("keydown", handleKeyDown)
      window.removeEventListener("keyup", handleKeyUp)
      window.removeEventListener("resize", handleResize)
      containerRef.current?.removeChild(renderer.domElement)
      renderer.dispose()
    }
  }, [gameStarted, restartKey])

  const handleRestart = () => {
    setGameOver(false)
    setScore(0)
    setSpeed(0)
    setGameStarted(false)

    setTimeout(() => {
      setGameStarted(true)
      setRestartKey((prev) => prev + 1)
    }, 100)
  }

  return (
    <div className="relative w-full h-screen overflow-hidden">
      <div ref={containerRef} className="w-full h-full" />

      <div className="absolute top-4 left-4 bg-black/50 backdrop-blur-md text-white p-6 rounded-lg space-y-2">
        <div className="text-3xl font-bold text-yellow-400">OMRAJE MATSAGAR</div>
        <div className="text-xl">
          Score: <span className="font-bold text-green-400">{score}</span>
        </div>
        <div className="text-xl">
          Speed: <span className="font-bold text-blue-400">{speed} km/h</span>
        </div>
      </div>

      <div className="absolute top-4 right-4 bg-black/50 backdrop-blur-md text-white p-4 rounded-lg text-sm">
        <p>↑/W: Accelerate</p>
        <p>←/A →/D: Steer</p>
      </div>

      {!gameStarted && !gameOver && (
        <div className="absolute inset-0 flex items-center justify-center bg-gradient-to-br from-black/90 via-blue-900/50 to-black/90 backdrop-blur-sm">
          <div className="text-center space-y-8 p-12">
            <h1 className="text-8xl font-bold text-transparent bg-clip-text bg-gradient-to-r from-red-500 via-yellow-500 to-red-500 animate-pulse">
              OMRAJE MATSAGAR
            </h1>
            <h2 className="text-5xl font-bold text-white">BIKE RACING</h2>
            <Button
              onClick={() => setGameStarted(true)}
              className="mt-8 px-12 py-6 text-2xl font-bold bg-gradient-to-r from-red-500 to-orange-500 hover:from-red-600 hover:to-orange-600 text-white rounded-full shadow-lg transform hover:scale-105 transition-all"
            >
              START RACE
            </Button>
          </div>
        </div>
      )}

      {gameOver && (
        <div className="absolute inset-0 flex items-center justify-center bg-black/80 backdrop-blur-sm">
          <div className="text-center space-y-6 p-12 bg-red-900/50 backdrop-blur-md rounded-2xl shadow-2xl border-4 border-red-500">
            <h1 className="text-7xl font-bold text-red-500 mb-4 animate-pulse">CRASH!</h1>
            <h2 className="text-5xl font-bold text-white mb-4">GAME OVER</h2>
            <p className="text-3xl text-yellow-300">Player: OMRAJE MATSAGAR</p>
            <div className="text-2xl text-white space-y-2 my-6">
              <p>
                Final Score: <span className="font-bold text-green-400">{score}</span>
              </p>
              <p>
                Top Speed: <span className="font-bold text-blue-400">{speed} km/h</span>
              </p>
            </div>
            <Button
              onClick={handleRestart}
              className="mt-8 px-12 py-6 text-2xl font-bold bg-gradient-to-r from-green-500 to-blue-500 hover:from-green-600 hover:to-blue-600 text-white rounded-full shadow-lg transform hover:scale-105 transition-all"
            >
              RACE AGAIN
            </Button>
          </div>
        </div>
      )}
    </div>
  )
}
