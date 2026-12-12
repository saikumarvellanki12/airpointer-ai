# 🖐️ AirPointer AI

### Touchless Computer Interaction Using Real-Time Hand Tracking

AirPointer AI is a browser-based virtual mouse and air-drawing
application that enables touchless interaction through computer vision
and hand gesture recognition.

Using a standard webcam, users can move a virtual cursor, perform
clicks, drag objects, and draw on a digital canvas using hand movements.

-   **Live application:** https://airpointer-ai.vercel.app/
-   **GitHub repository:**
    https://github.com/saikumarvellanki12/airpointer-ai

------------------------------------------------------------------------

## 🎥 Project Demonstration

Watch the AirPointer AI demo:

**[▶ Watch the AirPointer AI Demo](ADD_YOUR_GITHUB_VIDEO_URL_HERE)**

> Replace `ADD_YOUR_GITHUB_VIDEO_URL_HERE` with the video URL after
> uploading your MP4 to GitHub or another video-hosting service.

------------------------------------------------------------------------

## ✨ Features

### Real-time hand tracking

-   Webcam-based hand detection.
-   Tracking of 21 hand landmarks.
-   Live hand-skeleton visualization.
-   Real-time tracking statistics.

### Virtual mouse

-   Index-fingertip cursor movement.
-   Pinch gesture for clicking.
-   Pinch-and-hold interaction for dragging.
-   Interactive browser-based playground.

### Air Drawing Studio

-   Draw using index-finger movement.
-   Pinch gesture to start and stop drawing.
-   Multiple brush colors.
-   Adjustable brush thickness.
-   Eraser functionality.
-   Clear canvas.
-   Export drawings as PNG images.

### Live dashboard

-   Detected hand count.
-   Cursor position.
-   Current gesture status.
-   Tracking FPS.

------------------------------------------------------------------------

## 🛠️ Technology Stack

  Technology               Purpose
  ------------------------ ----------------------------------------
  React                    Frontend application
  TypeScript               Type-safe development
  Vite                     Development server and build tooling
  MediaPipe Tasks Vision   Hand landmark detection
  HTML Canvas API          Landmark visualization and air drawing
  CSS                      User interface styling
  Lucide React             Interface icons
  GitHub                   Source-code management
  Vercel                   Deployment and hosting

------------------------------------------------------------------------

## 🏗️ Application Architecture

``` text
Laptop Webcam
     |
     v
Browser Camera API
     |
     v
MediaPipe Hand Landmarker
     |
     v
21 Hand Landmarks
     |
     v
Cursor and Gesture Processing
     |
     +---------------------+
     |                     |
     v                     v
Virtual Mouse          Air Drawing
     |                     |
     v                     v
Cursor Movement       Canvas Rendering
Pinch Click           Brush Selection
Object Dragging       Eraser and PNG Export
     |                     |
     +----------+----------+
                |
                v
          AirPointer AI UI
```

------------------------------------------------------------------------

## 🚀 Run Locally

### Prerequisites

-   Node.js and npm.
-   A modern web browser.
-   A webcam.

### 1. Clone the repository

``` bash
git clone https://github.com/saikumarvellanki12/airpointer-ai.git
```

### 2. Navigate to the project directory

``` bash
cd airpointer-ai
```

### 3. Install dependencies

``` bash
npm install
```

### 4. Start the development server

``` bash
npm run dev
```

Open the localhost URL printed in the terminal and allow camera access
when prompted.

### 5. Create a production build

``` bash
npm run build
```

To preview the production build locally:

``` bash
npm run preview
```

------------------------------------------------------------------------

## 🔒 Privacy

The application is designed to process webcam frames locally in the
browser using MediaPipe. The current application does not require a
backend service to process or upload webcam video.

Camera access requires the user's permission. On a deployed website, use
the HTTPS URL.

------------------------------------------------------------------------

## ⚙️ Current Limitations

-   Virtual cursor interactions are limited to the AirPointer web
    application; the native operating-system mouse is not controlled.
-   Tracking performance can vary with webcam quality, lighting, hand
    position, and computer hardware.
-   MediaPipe model and runtime assets may need to be downloaded by the
    browser, so an internet connection may be required.

------------------------------------------------------------------------

## 🌐 Deployment

AirPointer AI is deployed on Vercel:

**https://airpointer-ai.vercel.app/**

------------------------------------------------------------------------

## 🔮 Possible Future Improvements

-   Native desktop mouse integration.
-   Additional hand-gesture recognition.
-   Gesture-controlled media playback.
-   Presentation controls.
-   More interactive applications.
-   Improved tracking calibration and performance.

------------------------------------------------------------------------

## 👨‍💻 Author

**Sai Kumar Vellanki**

-   **GitHub:** https://github.com/saikumarvellanki12
-   **Project:** AirPointer AI

------------------------------------------------------------------------

## ⭐ Feedback

If you find this project interesting, consider starring the repository.
Suggestions and feedback are welcome.
