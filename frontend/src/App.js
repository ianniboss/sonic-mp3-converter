import React from "react";
import "@/App.css";
import { BrowserRouter, Routes, Route } from "react-router-dom";
import { Toaster } from "@/components/ui/sonner";
import ParallaxBackground from "@/components/ParallaxBackground";
import SonicConverter from "@/components/SonicConverter";

function App() {
  return (
    <div className="App relative min-h-screen overflow-hidden">
      {/* Parallax Background */}
      <ParallaxBackground />
      
      {/* Main Content */}
      <BrowserRouter>
        <Routes>
          <Route path="/" element={<SonicConverter />} />
        </Routes>
      </BrowserRouter>
      
      {/* Toast Notifications */}
      <Toaster 
        position="top-center"
        toastOptions={{
          style: {
            background: 'rgba(0, 51, 153, 0.95)',
            border: '2px solid #FFD700',
            color: 'white',
            fontFamily: "'Chakra Petch', sans-serif",
          },
        }}
      />
    </div>
  );
}

export default App;
