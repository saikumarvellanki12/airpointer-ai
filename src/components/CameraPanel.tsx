
import { useEffect, useRef, useState } from 'react'
import { Camera, CameraOff } from 'lucide-react'

export default function CameraPanel() {
  const videoRef = useRef<HTMLVideoElement>(null)
  const streamRef = useRef<MediaStream | null>(null)

  const [active, setActive] = useState(false)
  const [error, setError] = useState('')

  const startCamera = async () => {
    try {
      setError('')

      const stream = await navigator.mediaDevices.getUserMedia({
        video: {
          facingMode: 'user',
          width: { ideal: 1280 },
          height: { ideal: 720 }
        },
        audio: false
      })

      streamRef.current = stream

      if (videoRef.current) {
        videoRef.current.srcObject = stream
        await videoRef.current.play()
      }

      setActive(true)
    } catch (err) {
      console.error(err)
      setError('Camera access denied or camera unavailable.')
    }
  }

  const stopCamera = () => {
    streamRef.current?.getTracks().forEach(track => track.stop())
    streamRef.current = null

    if (videoRef.current) {
      videoRef.current.srcObject = null
    }

    setActive(false)
  }

  useEffect(() => {
    return () => {
      streamRef.current?.getTracks().forEach(track => track.stop())
    }
  }, [])

  return (
    <section className="panel camera-panel">
      <div className="panel-heading">
        <div>
          <span className="eyebrow">INPUT DEVICE</span>
          <h2>Camera Preview</h2>
        </div>

        <span className={`status ${active ? 'online' : ''}`}>
          {active ? '● Live' : '● Offline'}
        </span>
      </div>

      <div className="camera-screen">
        <video
          ref={videoRef}
          autoPlay
          playsInline
          muted
          className={active ? 'camera-video' : 'hidden-video'}
        />

        {!active && (
          <div className="camera-placeholder">
            <Camera size={42} />
            <h3>Camera is not connected</h3>
            <p>Start your camera to see the live feed.</p>
          </div>
        )}

        {active && (
          <div className="camera-label">
            CAMERA ACTIVE
          </div>
        )}
      </div>

      {error && <p className="error-message">{error}</p>}

      <button
        className={`primary-button ${active ? 'stop-button' : ''}`}
        onClick={active ? stopCamera : startCamera}
      >
        {active ? <CameraOff size={18} /> : <Camera size={18} />}
        {active ? 'Stop Camera' : 'Start Camera'}
      </button>

      <p className="privacy-note">
        Your camera feed stays in your browser.
      </p>
    </section>
  )
}
