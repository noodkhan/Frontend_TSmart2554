<template>
  <div class="camera-page">
    <div class="camera-container">
      <div class="camera-header">
        <h1>📸 Camera App</h1>
        <p>Capture memories with style</p>
      </div>

      <div v-if="statusMessage" :class="['status-message', statusClass]">
        {{ statusMessage }}
      </div>

      <div class="video-container" :class="{ captured: showCapturedImage }">
        <video 
          ref="videoRef" 
          autoplay 
          playsinline 
          muted
          v-show="!showCapturedImage"
        ></video>
        <div class="capture-animation" ref="flashAnimationRef"></div>
      </div>

      <div class="canvas-container" :class="{ active: showCapturedImage }">
        <canvas ref="canvasRef"></canvas>
      </div>

      <div class="controls">
        <button 
          v-if="!cameraStarted" 
          @click="startCamera" 
          class="btn btn-primary"
          :disabled="loading"
        >
          {{ loading ? 'Starting...' : '🎥 Start Camera' }}
        </button>

        <template v-if="cameraStarted">
          <button 
            v-if="!showCapturedImage"
            @click="capturePhoto" 
            class="btn btn-secondary"
          >
            📷 Capture Photo
          </button>

          <button 
            v-if="showCapturedImage"
            @click="retakePhoto" 
            class="btn btn-primary"
          >
            🔄 Retake
          </button>

          <button 
            v-if="showCapturedImage"
            @click="downloadPhoto" 
            class="btn btn-success"
          >
            💾 Download
          </button>

          <button 
            @click="stopCamera" 
            class="btn btn-secondary"
          >
            ⏹️ Stop Camera
          </button>
        </template>
      </div>
    </div>
  </div>
</template>

<script setup>
import { ref, onBeforeUnmount } from 'vue'

// Template refs
const videoRef = ref(null)
const canvasRef = ref(null)
const flashAnimationRef = ref(null)

// Reactive data
const cameraStarted = ref(false)
const loading = ref(false)
const stream = ref(null)
const showCapturedImage = ref(false)
const statusMessage = ref('')
const statusClass = ref('')
const capturedImageData = ref(null)

// Methods
const startCamera = async () => {
  loading.value = true
  setStatus('Requesting camera access...', 'info')

  try {
    // Request camera access
    stream.value = await navigator.mediaDevices.getUserMedia({ 
      video: { 
        width: { ideal: 1280 },
        height: { ideal: 720 },
        facingMode: 'user'
      } 
    })
    
    // Set video source
    videoRef.value.srcObject = stream.value
    
    // Wait for video to load
    await new Promise((resolve) => {
      videoRef.value.onloadedmetadata = resolve
    })

    cameraStarted.value = true
    setStatus('Camera ready! Click capture to take a photo.', 'success')
    
  } catch (error) {
    console.error('Error accessing camera:', error)
    setStatus(
      'Unable to access camera. Please ensure you have granted camera permissions.',
      'error'
    )
  } finally {
    loading.value = false
  }
}

const capturePhoto = () => {
  const video = videoRef.value
  const canvas = canvasRef.value
  const ctx = canvas.getContext('2d')

  // Set canvas dimensions to match video
  canvas.width = video.videoWidth
  canvas.height = video.videoHeight

  // Draw video frame to canvas
  ctx.drawImage(video, 0, 0, canvas.width, canvas.height)

  // Get image data
  capturedImageData.value = canvas.toDataURL('image/png')

  // Show flash effect
  flashEffect()

  // Show captured image
  showCapturedImage.value = true
  setStatus('Photo captured successfully!', 'success')
}

const retakePhoto = () => {
  showCapturedImage.value = false
  capturedImageData.value = null
  setStatus('Ready to capture another photo.', 'info')
}

const downloadPhoto = () => {
  if (!capturedImageData.value) return

  const link = document.createElement('a')
  link.download = `camera-photo-${new Date().getTime()}.png`
  link.href = capturedImageData.value
  document.body.appendChild(link)
  link.click()
  document.body.removeChild(link)

  setStatus('Photo downloaded successfully!', 'success')
}

const stopCamera = () => {
  if (stream.value) {
    stream.value.getTracks().forEach(track => track.stop())
    stream.value = null
  }
  
  cameraStarted.value = false
  showCapturedImage.value = false
  capturedImageData.value = null
  setStatus('Camera stopped.', 'info')
}

const flashEffect = () => {
  const flash = flashAnimationRef.value
  flash.classList.add('flash')
  setTimeout(() => {
    flash.classList.remove('flash')
  }, 300)
}

const setStatus = (message, type) => {
  statusMessage.value = message
  statusClass.value = `status-${type}`
  
  // Auto-clear success and info messages
  if (type === 'success' || type === 'info') {
    setTimeout(() => {
      statusMessage.value = ''
      statusClass.value = ''
    }, 3000)
  }
}

// Cleanup on unmount
onBeforeUnmount(() => {
  stopCamera()
})
</script>

<style scoped>
.camera-page {
  min-height: 100vh;
  background: linear-gradient(135deg, #667eea 0%, #764ba2 100%);
  display: flex;
  justify-content: center;
  align-items: center;
  padding: 1rem;
  font-family: 'Segoe UI', Tahoma, Geneva, Verdana, sans-serif;
}

.camera-container {
  background: rgba(255, 255, 255, 0.95);
  backdrop-filter: blur(10px);
  border-radius: 20px;
  padding: 2rem;
  box-shadow: 0 20px 40px rgba(0, 0, 0, 0.1);
  max-width: 600px;
  width: 100%;
  text-align: center;
}

.camera-header {
  margin-bottom: 2rem;
}

.camera-header h1 {
  color: #333;
  font-size: 2.5rem;
  margin-bottom: 0.5rem;
  background: linear-gradient(45deg, #667eea, #764ba2);
  -webkit-background-clip: text;
  -webkit-text-fill-color: transparent;
  background-clip: text;
}

.camera-header p {
  color: #666;
  font-size: 1.1rem;
}

.video-container {
  position: relative;
  margin-bottom: 2rem;
  border-radius: 15px;
  overflow: hidden;
  box-shadow: 0 10px 30px rgba(0, 0, 0, 0.2);
}

video, canvas {
  width: 100%;
  height: auto;
  display: block;
  border-radius: 15px;
}

.canvas-container {
  display: none;
  margin-bottom: 2rem;
  border-radius: 15px;
  overflow: hidden;
  box-shadow: 0 10px 30px rgba(0, 0, 0, 0.2);
}

.canvas-container.active {
  display: block;
}

.video-container.captured {
  display: none;
}

.controls {
  display: flex;
  justify-content: center;
  gap: 1rem;
  margin-bottom: 2rem;
  flex-wrap: wrap;
}

.btn {
  padding: 0.8rem 2rem;
  border: none;
  border-radius: 50px;
  font-size: 1rem;
  font-weight: 600;
  cursor: pointer;
  transition: all 0.3s ease;
  text-transform: uppercase;
  letter-spacing: 0.5px;
}

.btn-primary {
  background: linear-gradient(45deg, #667eea, #764ba2);
  color: white;
  box-shadow: 0 5px 15px rgba(102, 126, 234, 0.4);
}

.btn-primary:hover {
  transform: translateY(-2px);
  box-shadow: 0 8px 25px rgba(102, 126, 234, 0.6);
}

.btn-secondary {
  background: linear-gradient(45deg, #f093fb, #f5576c);
  color: white;
  box-shadow: 0 5px 15px rgba(245, 87, 108, 0.4);
}

.btn-secondary:hover {
  transform: translateY(-2px);
  box-shadow: 0 8px 25px rgba(245, 87, 108, 0.6);
}

.btn-success {
  background: linear-gradient(45deg, #4facfe, #00f2fe);
  color: white;
  box-shadow: 0 5px 15px rgba(79, 172, 254, 0.4);
}

.btn-success:hover {
  transform: translateY(-2px);
  box-shadow: 0 8px 25px rgba(79, 172, 254, 0.6);
}

.btn:disabled {
  opacity: 0.6;
  cursor: not-allowed;
  transform: none !important;
}

.status-message {
  padding: 1rem;
  border-radius: 10px;
  margin-bottom: 1rem;
  font-weight: 500;
}

.status-error {
  background: linear-gradient(45deg, #ff9a9e, #fecfef);
  color: #d63384;
}

.status-success {
  background: linear-gradient(45deg, #a8edea, #fed6e3);
  color: #198754;
}

.status-info {
  background: linear-gradient(45deg, #d299c2, #fef9d7);
  color: #0f5132;
}

.capture-animation {
  position: absolute;
  top: 0;
  left: 0;
  right: 0;
  bottom: 0;
  background: white;
  opacity: 0;
  pointer-events: none;
  border-radius: 15px;
}

.capture-animation.flash {
  animation: flashEffect 0.3s ease-out;
}

@keyframes flashEffect {
  0% { opacity: 0; }
  50% { opacity: 0.8; }
  100% { opacity: 0; }
}

@media (max-width: 480px) {
  .camera-container {
    padding: 1.5rem;
    margin: 1rem;
  }
  
  .camera-header h1 {
    font-size: 2rem;
  }
  
  .controls {
    flex-direction: column;
    align-items: center;
  }
  
  .btn {
    width: 100%;
    max-width: 250px;
  }
}
</style>